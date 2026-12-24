// Exercise the actual presentation helpers with authorized fixture views.
// No modifications to state, actions, or the case solver.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const src=readFileSync(new URL('../games/expansion-ui/kronologic/table.mjs',import.meta.url),'utf8');
const code=src.slice(src.indexOf('function historySlips('),src.indexOf('function privateClues('))+'\n'+src.slice(src.indexOf('function endPanel('),src.indexOf('function showReview('));
function fixture(v){
 const ctx={V:v,G:()=>v.game,E:x=>String(x??''),sname:id=>'调查员'+id,
  formatQuery:c=>c.locationId,answerText:()=> '复盘结论',B:(_action,label)=>'<button>'+label+'</button>'};
 runInNewContext(code+'\nthis.ledger=publicClues;this.final=endPanel;',ctx);
 return ctx;
}
test('时空神探按全部实际查问连续编号，跳过指控等非查问回合，折叠旧记录不改变序号',()=>{
 const publicClues=Array.from({length:13},(_,i)=>({round:Math.floor(i/3)+1,turnNumber:i>=8?i+2:i+1,seatId:['甲','乙','丙'][i%3],axis:i%2?'person':'time',locationId:'地点'+i,count:i%6}));
 delete publicClues[4].turnNumber; // old persisted view without this display field
 const html=fixture({game:{publicClues}}).ledger();
 assert.match(html,/第 1 轮 · 第 1 次查问 · 调查员甲/);
 assert.match(html,/第 1 轮 · 第 2 次查问 · 调查员乙/);
 assert.match(html,/第 1 轮 · 第 3 次查问 · 调查员丙/);
 assert.match(html,/第 5 轮 · 第 13 次查问 · 调查员甲/);
 assert.doesNotMatch(html,/第 14 次查问/);
 assert.match(html,/更早 5 条记录/);
 assert.deepEqual([...html.matchAll(/第 (\d+) 次查问/g)].map(m=>Number(m[1])),Array.from({length:13},(_,i)=>13-i));
});
test('时空神探结案标题区分本席正确、其他席正确及调查失败',()=>{
 const base={answer:{},summary:'公共结案正文',scores:[]};
 for(const [outcome,title] of [
  [{...base,reason:'solved',winners:['本席']},'结案 · 推理成功'],
  [{...base,reason:'solved',winners:['同伴']},'结案 · 其他调查员推理成功'],
  [{...base,reason:'all-eliminated',winners:[]},'结案 · 调查失败']
 ]){
  const rendered=fixture({me:'本席',outcome,game:{}}).final();
  assert.ok(rendered.includes(title));assert.ok(rendered.includes(base.summary));
 }
});
