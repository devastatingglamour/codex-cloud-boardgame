// Offline, dependency-free build on Node 24. The matching Node binary's bundled
// Acorn is used only at build time to parse real ES modules, never in the Worker.
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {games} from '../games/registry.mjs';
import {engines} from '../games/expansion-core/engines.mjs';
import {fileTypes} from '../games/seven-cities/ops/web.mjs';
fileTypes['.wav']='audio/wav';
const file=fileURLToPath(import.meta.url),root=path.resolve(path.dirname(file),'..');
if(!process.execArgv.includes('--expose-internals')) {
 const r=spawnSync(process.execPath,['--expose-internals',file,...process.argv.slice(2)],{stdio:'inherit'});
 if(r.error)throw r.error;process.exit(r.status??1);
}
const require=createRequire(import.meta.url);
const {parse}=require('internal/deps/acorn/acorn/dist/acorn');
const output=path.join(root,'dist'),entry=path.join(root,'worker','index.mjs');
const graph=new Map, visiting=new Set, built=[];
const stringName=k=>k?.name??k?.value;
const ident=s=>typeof s==='string'&&/^[$A-Z_a-z][$\w]*$/.test(s);
function bindingNames(p) {
 if(p.type==='Identifier')return [p.name];
 if(p.type==='ObjectPattern')return p.properties.flatMap(x=>bindingNames(x.type==='RestElement'?x.argument:x.value));
 if(p.type==='ArrayPattern')return p.elements.filter(Boolean).flatMap(bindingNames);
 if(p.type==='AssignmentPattern')return bindingNames(p.left);
 if(p.type==='RestElement')return bindingNames(p.argument);
 throw Error('Unsupported binding: '+p.type);
}
async function visit(file) {
 if(visiting.has(file))throw Error('Circular import not supported in this deployment graph: '+path.relative(root,file));
 if(graph.has(file))return graph.get(file);
 visiting.add(file);
 const rel=path.relative(root,file).split(path.sep).join('/');
 if(!/^(?:games|public|worker)\/[\w./-]+\.(m?js)$/.test(rel)||rel.split('/').some(s=>s.startsWith('.')))throw Error('Not a permitted Worker source: '+rel);
 const src=await fs.readFile(file,'utf8'),ast=parse(src,{ecmaVersion:'latest',sourceType:'module'});
 const edits=[],exports=new Map;let def=0;
 function expose(name,expr){if(exports.has(name))throw Error('Duplicate export '+name+' in '+rel);exports.set(name,expr);}
 async function dep(s) {
  if(typeof s!=='string'||!s.startsWith('.'))throw Error('Only local static Worker imports are allowed: '+s+' in '+rel);
  const p=path.resolve(path.dirname(file),s);return await visit(p);
 }
 for(const n of ast.body){
  if(n.type==='ImportDeclaration'){
    const d=await dep(n.source.value);
    const lines=n.specifiers.map(t=> t.type==='ImportNamespaceSpecifier'?'const '+t.local.name+'='+d+';':
      'const '+t.local.name+'='+d+'['+JSON.stringify(t.type==='ImportDefaultSpecifier'?'default':stringName(t.imported))+'];').join('\n');
    edits.push([n.start,n.end,lines]);
  }else if(n.type==='ExportNamedDeclaration'){
    if(n.declaration){
      const d=n.declaration;
      const ns=d.type==='VariableDeclaration'?d.declarations.flatMap(v=>bindingNames(v.id)):[d.id.name];
      for(const k of ns)expose(k,k);
      edits.push([n.start,d.start,'']);
    }else{
      const d=n.source?await dep(n.source.value):null;
      for(const t of n.specifiers)expose(stringName(t.exported),d?d+'['+JSON.stringify(stringName(t.local))+']':stringName(t.local));
      edits.push([n.start,n.end,'']);
    }
  }else if(n.type==='ExportDefaultDeclaration'){
    const d=n.declaration,name=d.id?.name??'__default'+(++def);
    if(d.id&&['FunctionDeclaration','ClassDeclaration'].includes(d.type))edits.push([n.start,d.start,'']);
    else edits.push([n.start,d.start,'const '+name+' = ']);
    expose('default',name);
  }else if(n.type==='ExportAllDeclaration')throw Error('Use explicit re-exports in '+rel);
 }
 function inspect(x){
  if(!x||typeof x!=='object')return;
  if(x.type==='ImportExpression'||x.type==='MetaProperty'&&x.meta?.name==='import')throw Error('Worker module cannot use dynamic imports/import.meta: '+rel);
  for(const value of Object.values(x))if(Array.isArray(value))value.forEach(inspect);else if(value&&typeof value==='object')inspect(value);
 }
 inspect(ast);
 visiting.delete(file);
 const key='__wmod'+built.length;graph.set(file,key);
 let body=src;
 for(const [start,end,replacement] of edits.sort((a,b)=>b[0]-a[0]))body=body.slice(0,start)+replacement+body.slice(end);
 built.push('const '+key+'=(()=>{\n'+body+'\n;return {'+[...exports].map(([k,v])=>'get '+(ident(k)?k:JSON.stringify(k))+'(){return '+v+'}').join(',')+'};\n})();\n');
 return key;
}
const key=await visit(entry),assets={};
async function add(file,rel) {
 const type=fileTypes[path.extname(file).toLowerCase()];if(!type)throw Error('Unsupported public asset type: '+rel);
 const bytes=await fs.readFile(file),etag='"'+createHash('sha256').update(bytes).digest('hex')+'"';
 assets[rel]=[type,bytes.toString('base64'),etag,bytes.length];
}
async function collect(dir,assetPrefix,base=dir) {
 for(const e of (await fs.readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name,'en'))){
  if(e.name.startsWith('.'))continue;
  const file=path.join(dir,e.name);
  if(e.isDirectory()){await collect(file,assetPrefix,base);continue;}
  if(!e.isFile())throw Error('Refusing a non-regular public asset');
  await add(file,assetPrefix+path.relative(base,file).split(path.sep).join('/'));
 }
}
for(const rel of ['/kingdom.css','/crest.svg','/sfx/click_001.wav','/sfx/click_003.wav',...games.map(g=>g.art)])await add(path.join(root,'public',rel),rel);
for(const [slug,engine] of Object.entries(engines)){
 const registered=games.find(g=>g.slug===slug);
 if(!registered||registered.version!==engine.meta?.version||engine.meta?.slug!==slug)throw Error('Incomplete registry metadata: '+slug);
}
if(games.some(g=>Object.hasOwn(engines,g.slug))) {
 const shared=path.join(root,'games','expansion-ui','shared');
 if(await fs.stat(shared).then(s=>s.isDirectory()).catch(e=>{if(e.code==='ENOENT')return false;throw e;}))await collect(shared,'/expansion-ui/');
}
for(const game of games){
 const expanded=Object.hasOwn(engines,game.slug);
 if(!expanded&&!['skull-king','seven-cities'].includes(game.slug))throw Error('Missing engine for registered game: '+game.slug);
 const dir=expanded?path.join(root,'games','expansion-ui',game.slug):path.join(root,'games',game.slug,'public');
 await collect(dir,game.mount);
 const entry=game.mount+'index.html';
 if(!assets[entry])throw Error('Missing '+entry);
 const html=Buffer.from(assets[entry][1],'base64').toString('utf8');
 for(const hit of html.matchAll(/<(?:script|link|img)\b[^>]*?\s(?:src|href)=["']([^"']+)["']/gi)){
  const raw=hit[1];if(/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(raw))continue;
  const link=new URL(raw,'https://build.invalid'+game.mount).pathname;if(link!=='/'&&!Object.hasOwn(assets,link))throw Error('Missing linked file: '+link);
 }
}
const {version}=JSON.parse(await fs.readFile(path.join(root,'package.json'),'utf8'));
// A source checkout may build a test-only Worker without a deployment binding.
// Never invent or copy somebody else's project ID into the artifact.
const manifestPath=path.join(root,'.openai','hosting.json');
let hosting=null;
try{hosting=JSON.parse(await fs.readFile(manifestPath,'utf8'));}
catch(e){if(e.code!=='ENOENT')throw e;}
if(hosting&&(!hosting.project_id||hosting.static||hosting.d1!=='DB'))throw Error('Expected registered Worker with DB binding and without static');
const bundle='/* 桌游王国 · deterministic worker */\n'+built.join('\n')+'\nexport default '+key+'.createWorker('+JSON.stringify(assets)+','+JSON.stringify(version)+');\n';
const d=path.join(output,'server');await fs.mkdir(d,{recursive:true});await fs.mkdir(path.join(output,'.openai'),{recursive:true});await fs.mkdir(path.join(output,'drizzle'),{recursive:true});
await fs.writeFile(path.join(d,'index.js'),bundle);
if(hosting)await fs.writeFile(path.join(output,'.openai','hosting.json'),JSON.stringify(hosting,null,2)+'\n');
else {
 await fs.rm(path.join(output,'.openai','hosting.json'),{force:true});
 console.log('Candidate preview only: no hosting manifest; this bundle is not deployment-authorized.');
}
await fs.cp(path.join(root,'drizzle'),path.join(output,'drizzle'),{recursive:true});
const validate=spawnSync(process.execPath,['--check',path.join(d,'index.js')],{stdio:'inherit'});if(validate.status!==0)process.exit(validate.status??1);
console.log('Built '+built.length+' ES modules, '+Object.keys(assets).length+' public assets, '+gzipSync(bundle).length+' gzip bytes; D1 migration included.');
