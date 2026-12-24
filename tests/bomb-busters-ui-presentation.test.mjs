// Presentation checks use the actual end-transition handlers, no rule-state mutations.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const src=readFileSync(new URL('../games/expansion-ui/bomb-busters/table.mjs',import.meta.url),'utf8');
const handlers=src.slice(src.indexOf('function revealFinal(){'),src.indexOf('function selectOwn('));
const playing={code:'ABCDEF',me:'A',status:'playing',rev:22};
const finished={...playing,status:'finished',rev:23};
function harness(view=playing){
 const frames=[],events=[];
 let currentTitle;
 const ctx={V:view,busy:false,selected:'',source:'',modalType:'',modalRef:'',finalFocusPending:null,finalFocusScheduled:null,localEvent:null,pendingEvent:null,
  URL,location:{href:'https://example.invalid/play/bomb-busters/'},history:{replaceState(){}},dlg:{open:false},
  requestAnimationFrame:f=>frames.push(f),app:{toggleAttribute(){},querySelectorAll(){return []}},
  $:s=>s==='#final-title'?currentTitle:null,
  close(){events.push('close')},draw(){events.push('draw');currentTitle=ctx.V?.status==='finished'?{focus:o=>events.push(['focus',o.preventScroll]),scrollIntoView:o=>events.push(['scroll',o.block,o.behavior])}:null}};
 runInNewContext(handlers+'\nthis.update=updated;this.setBusy=setBusy;this.reveal=revealFinal;',ctx);
 const advance=()=>frames.splice(0).forEach(f=>f());
 return {ctx,events,frames,advance};
}
const entries=e=>e.filter(x=>Array.isArray(x));
test('direct terminal action waits until all action-response renders and layout settle, then cancels inherited smooth scroll',()=>{
 const {ctx,events,frames,advance}=harness();ctx.setBusy(true);ctx.update(finished);assert.equal(frames.length,0);
 ctx.draw();ctx.setBusy(false);ctx.reveal();assert.equal(frames.length,1);advance();assert.equal(entries(events).length,0);
 advance();assert.deepEqual(entries(events),[['focus',true],['scroll','start','instant']]);
 ctx.update({...finished,rev:24});ctx.reveal();advance();advance();assert.equal(entries(events).length,2);
});
test('teammate/robot terminal poll reveals once after layout, including a redundant finished view',()=>{
 const {ctx,events,advance}=harness();ctx.update(finished);advance();ctx.update({...finished,rev:24});advance();
 assert.deepEqual(entries(events),[['focus',true],['scroll','start','instant']]);
 ctx.update({...finished,rev:25});advance();advance();assert.equal(entries(events).length,2);
});
test('opening an already-finished room, leaving or switching seats never steals focus',()=>{
 const h=harness(null);h.ctx.update(finished);h.advance();h.advance();assert.equal(entries(h.events).length,0);
 for(const replacement of [null,{...finished,code:'GHIJKL'},{...finished,me:'B'}]){
  const {ctx,events,advance}=harness();ctx.update(finished);advance();
  if(replacement)ctx.update(replacement);else{ctx.V=null;ctx.finalFocusPending=null;ctx.draw()}
  advance();assert.equal(entries(events).length,0);
 }
});
