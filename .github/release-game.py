"""Package only the named game's tree. Never run code from historical tags."""
import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile
import time
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
REPO = 'devastatingglamour/codex-cloud-boardgame'
BASE = 'https://github.com/' + REPO
# Only these historical commits predate the top-level per-game directories.
LEGACY = {
    'skull-king-v1.0.0': 'f101f040778555388adc0c83dafe6bc459f47e33',
    'skull-king-v1.1.0': 'edfa18e2f06820c1fb1daad5c5d0213fba593d50',
}

def need(condition, reason):
    if not condition:
        raise ValueError(reason)

def run(*args):
    return subprocess.check_output(args, cwd=ROOT)

def git(*args):
    return run('git', *args)

def gh(*args):
    return run('gh', *args)

def api(route):
    # Reads after a write must not reuse a cached list of drafts or assets.
    join='&' if '?' in route else '?'
    return json.loads(gh('api', 'repos/' + REPO + '/' + route + join + 'verify=' + str(time.time_ns())))

def digest(data):
    return hashlib.sha256(data).hexdigest()

def package(entry, folder):
    tag, sha, path = (entry[key] for key in ('tag', 'commit', 'path'))
    m = re.fullmatch(r'([a-z0-9]+(?:-[a-z0-9]+)*)-v(\d+\.\d+\.\d+)', tag)
    need(m and re.fullmatch(r'[0-9a-f]{40}', sha), 'Invalid release identity')
    slug, version = m.groups()
    ref = 'refs/tags/' + tag
    need(git('rev-parse', ref + '^{commit}').decode().strip() == sha, 'Tag moved: ' + tag)
    need(path == slug or (path == '.' and LEGACY.get(tag) == sha), 'Unexpected project root')
    tree = sha + (':'+path if path != '.' else '^{tree}')
    entries = [rec.split(b'\t', 1) for rec in git('ls-tree','-rz',tree).split(b'\0') if rec]
    files = {}
    for meta, name in entries:
        mode, kind, oid = meta.split()
        name = name.decode()
        parts = pathlib.PurePosixPath(name).parts
        need(kind == b'blob' and mode in (b'100644', b'100755') and parts and not name.startswith('/')
             and '..' not in parts and '\\' not in name, 'Unsupported tree entry: ' + name)
        need(not (set(parts) & {'.github','.git','node_modules','data','skills','.agents','.codex'})
             and not name.lower().endswith(('.sqlite','.sqlite3','.db','.pem','.pfx'))
             and not any(p.startswith('.env') and p != '.env.example' for p in parts)
             and not (parts[0]=='.openai' and name!='.openai/hosting.example.json'), 'Unexpected private/build file: '+name)
        files[name] = (oid, mode)
    need({'README.md','package.json','server.mjs','start-windows.cmd'} <= files.keys(), 'Not a standalone game')
    manifest = json.loads(git('cat-file','blob',files['package.json'][0].decode()))
    need((manifest['name'],manifest['version']) == (entry['package'],version), 'Wrong package or version')
    out = folder / (tag + '.zip')
    # Stable, uncompressed ZIP with a fixed timestamp; output bytes are reproducible across hosts.
    with zipfile.ZipFile(out,'w') as z:
        for name,(oid,mode) in sorted(files.items()):
            i = zipfile.ZipInfo(tag + '/' + name, (1980,1,1,0,0,0))
            i.create_system = 3
            i.external_attr = int(mode,8) << 16
            z.writestr(i, git('cat-file','blob',oid.decode()))
    with zipfile.ZipFile(out) as z:
        need(set(z.namelist()) == {tag+'/'+p for p in files}, 'ZIP has foreign or missing files')
        for name,(oid,mode) in files.items():
            need(z.read(tag+'/'+name) == git('cat-file','blob',oid.decode()), 'ZIP byte mismatch')
    checksum = folder / (out.name + '.sha256')
    checksum.write_bytes((digest(out.read_bytes()) + '  ' + out.name + '\n').encode())
    source = BASE + '/tree/' + tag + (('/' + path) if path != '.' else '')
    body = (entry['summary'] + '\n\n### 这个版本有什么变化\n' + '\n'.join('- '+x for x in entry['changes'])
            + '\n\n**验证：** '+entry['validation']
            + '\n\n**下载 / Download:** Assets → `'+out.name+'`（本游戏独立源码，可运行）。'
            + ' 解压后使用 Node.js 24，在项目目录双击 `start-windows.cmd` 或运行 `node server.mjs`。'
            + ' 同名 `.sha256` 可校验下载。\n\n[本版游戏源码 / Tagged game source]('+source+') · `'+sha+'`。'
            + ' GitHub 自动附带的 “Source code” 是整库快照；只玩本游戏请选上面的同名 ZIP。\n')
    return out, checksum, body

def publish(entry, folder, files, body, review_only=False):
    tag = entry['tag']
    repair = entry.get('notes_repair')
    # Listing includes drafts when authorized; do not silently create duplicate releases.
    items = json.loads(gh('api','--paginate','--slurp','repos/'+REPO+'/releases?per_page=100&verify='+str(time.time_ns())))
    matches = [r for page in items for r in page if r['tag_name'] == tag]
    need(len(matches) <= 1,'Multiple releases for tag')
    if not matches:
        need(not repair, 'Existing published release required for notes repair: '+tag)
        r = json.loads(gh('api','--method','POST','repos/'+REPO+'/releases',
            '-f','tag_name='+tag,'-f','name='+entry['title'],'-f','body='+body,
            '-F','draft=true','-F','prerelease=false','-f','make_latest=false'))
        matches = [r]
    need(len(matches)==1,'Cannot identify release')
    r = matches[0]
    current = (r['body'] or '').replace('\r\n','\n').strip()
    matches_notes = r['name']==entry['title'] and current==body.strip()
    if repair:
        need(not r['draft'] and not r['prerelease'] and r['published_at']==repair['published_at'],
             'Historical release identity differs: '+tag)
        need(matches_notes or (r['name']==repair['from_title'] and digest(current.encode())==repair['from_body_sha256']),
             'Historical notes differ from the explicitly approved repair: '+tag)
    else:
        need(matches_notes and not r['prerelease'], 'Release metadata differs; review instead of overwriting: '+tag)
    def assets():
        return {a['name']:a for a in api('releases/'+str(r['id'])+'/assets?per_page=100')}
    prior_assets = assets()
    if repair:
        need(set(prior_assets)=={f.name for f in files}, 'Historical attachments differ: '+tag)
    for f in files:
        a = prior_assets.get(f.name)
        if not a:
            need(not repair,'Notes repair may not upload assets: '+tag)
            endpoint=r['upload_url'].split('{',1)[0]+'?name='+f.name
            a=json.loads(gh('api','--method','POST',endpoint,'-H','Content-Type: application/octet-stream','--input',str(f)))
        need(a and a['state']=='uploaded' and a['size']==f.stat().st_size,'Asset missing: '+f.name)
        expected = digest(f.read_bytes())
        if a.get('digest'):
            need(a['digest']=='sha256:'+expected, 'Conflicting asset: '+f.name)
        else:
            raw = gh('api','--header','Accept: application/octet-stream','repos/'+REPO+'/releases/assets/'+str(a['id']))
            need(digest(raw)==expected,'Download mismatch: '+f.name)
    need(set(assets())=={f.name for f in files}, 'Unexpected release attachment')
    if review_only:
        return
    if repair and not matches_notes:
        # Explicitly scoped metadata-only correction after checking every attachment.
        gh('api','--method','PATCH','repos/'+REPO+'/releases/'+str(r['id']),
           '-f','name='+entry['title'],'-f','body='+body)
    elif r['draft']:
        gh('api','--method','PATCH','repos/'+REPO+'/releases/'+str(r['id']),'-F','draft=false','-f','make_latest=false')
    public = api('releases/tags/'+tag)
    need(not public['draft'] and not public['prerelease'] and public['id']==r['id'],'Not publicly released')
    need(public['name']==entry['title'] and (public['body'] or '').replace('\r\n','\n').strip()==body.strip(),
         'Published release text differs: '+tag)
    if repair:
        need(public['published_at']==r['published_at'], 'Historical publish date changed: '+tag)
        def identity(items):
            return {k:(v['id'],v['size'],v.get('digest'),v['created_at'],v['updated_at']) for k,v in items.items()}
        need(identity(assets())==identity(prior_assets), 'Historical attachments changed: '+tag)
    print(public['html_url'],flush=True)

if __name__=='__main__':
    mode=sys.argv[1]
    need(mode in ('package','publish'), 'Use package <directory> or publish')
    if mode=='publish':
        need(os.environ.get('GITHUB_REPOSITORY')==REPO and os.environ.get('GITHUB_REF')=='refs/heads/main','Publish only from this repository main')
    manifest=json.loads((ROOT/'.github/game-releases.json').read_text(encoding='utf-8'))
    need(manifest['format']==1,'Unsupported release manifest')
    all_entries=manifest['releases']
    need(len({x['tag'] for x in all_entries})==len(all_entries),'Duplicate tag')
    with tempfile.TemporaryDirectory() as tmp:
        target=pathlib.Path(sys.argv[2]) if mode=='package' else pathlib.Path(tmp)
        target.mkdir(exist_ok=True,parents=True)
        prepared = []
        for x in all_entries:
            z,s,body=package(x,target)
            print(x['tag'],z.stat().st_size,digest(z.read_bytes()),flush=True)
            prepared.append((x,(z,s),body))
        if mode=='publish':
            # Verify every explicitly identified old release before any metadata changes.
            for x,files,body in prepared:
                if x.get('notes_repair'):
                    publish(x,target,files,body,review_only=True)
            for x,files,body in prepared:
                publish(x,target,files,body)
