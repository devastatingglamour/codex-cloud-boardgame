import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

// Test the actual client rendering helpers in isolation, without replacing
// engine state or touching real rooms. UI actions remain bound to real slot IDs.
const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const helpers=src.slice(src.indexOf('const duelCardKinds='),src.indexOf('function actOption('));
const board=src.slice(src.indexOf('function tableDuel('),src.indexOf('function neighbors('));
function fixture(v){
 const ctx={view:v,selected:'',E:x=>String(x??''),fam:c=>c.family,family:c=>['市政建筑','temple','市政'],ic:()=>'',familyArt:()=>'',chosen:()=>false,dat:(k,x)=>'data-'+k+'="'+x+'"',tag:()=>'',head:()=>'',actOption:a=>'<b>'+a.label+'</b>',
   findCard:id=>v.table.find(s=>s.card?.id===id)?.card,notice:()=>{},open:html=>{ctx.dialog=html},
   btn:(op,body,cls,attrs)=>'<button class="'+cls+'" '+attrs+'>'+body+'</button>'};
 runInNewContext(helpers+'\n'+board+'\nthis.display=tableDuel;this.inspect=pickCard;this.can=duelSlotSelectable;',ctx);
 return ctx;
}
const slot=(id,covered=false,cardId=id)=>({id,row:0,col:id==='open'?0:1,covered,faceUp:true,card:{id:cardId,name:'建筑'+id,family:'blue'},unlocks:[]});
const cards=[slot('open'),slot('blocked',true)];
const own=actions=>({mode:'duel',me:'a',turn:'a',age:2,meta:{phase:'cards'},table:cards,actions});
test('all genuine non-slot pending choices leave every face-up card view-only',()=>{
 for(const [kind,reason] of [
 ['chooseFirst','先手选择完成前'],['progress','选定发展标记前'],['library','选定发展标记前'],['recover','选择要免费建造的弃牌前'],['demolish','选择要拆除的对方建筑前'],['draft','奇迹选择完成前']
 ]){
  const v=own([{kind,label:'真实待选',targetId:'open',enabled:true}]);if(kind==='chooseFirst')v.meta.phase='chooseFirst';
  const c=fixture(v),html=c.display();
  assert.ok(html.includes(reason));assert.ok(html.includes('正面牌仅可查看'));assert.ok(html.includes('board-card f-blue viewonly'));
  assert.doesNotMatch(html,/board-card f-blue exposed|亮边表示本席当前|· 可选/);
  c.inspect('open');assert.ok(c.dialog.includes(reason));assert.doesNotMatch(c.dialog,/真实待选|action-list/);
 }
});
test('waiting and disabled/mismatched slot IDs never expose cards; legal own slot restores display and options',()=>{
 const plausible={kind:'build',enabled:true,slotId:'wrong',cardId:'open',label:'不属于真实槽'};
 let c=fixture({...own([plausible]),turn:'b'});assert.match(c.display(),/等待对方行动时/);assert.doesNotMatch(c.display(),/f-blue exposed/);
 c=fixture(own([plausible,{kind:'sell',enabled:false,slotId:'open',cardId:'open',label:'禁用'},{kind:'sell',enabled:true,slotId:'blocked',cardId:'blocked',label:'被盖'}]));
 assert.doesNotMatch(c.display(),/f-blue exposed/);assert.equal(c.can(c.view,cards[0]),false);
 c=fixture(own([{kind:'sell',enabled:true,slotId:'open',cardId:'open',label:'弃牌换钱'},{kind:'build',enabled:false,slotId:'open',cardId:'open',label:'金币不足'},{kind:'build',enabled:true,slotId:'wrong',cardId:'open',label:'不属于真实槽'}]));
 const html=c.display();assert.match(html,/f-blue exposed/);assert.match(html,/亮边表示本席当前有合法取牌行动/);assert.match(html,/f-blue covered/);
 c.inspect('open');assert.match(c.dialog,/弃牌换钱/);assert.match(c.dialog,/金币不足/);assert.doesNotMatch(c.dialog,/不属于真实槽/);
});
