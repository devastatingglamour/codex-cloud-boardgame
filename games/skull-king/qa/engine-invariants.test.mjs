// Public-state conservation checks across all sizes. Drives legal UI actions
// using more than one independent human seat; does not set internal winners.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoom,addPlayer,applyAction,project} from '../src/engine.mjs';

for(let count=2;count<=8;count++){
  test('状态守恒：'+count+' 席，真人与补位完成十轮',()=>{
    let r=createRoom({code:'HARBOR',ownerId:'one',name:'甲'});
    r=addPlayer(r,{id:'two',name:'乙'});
    const apply=(id,a)=>{
      const v=r.version; r=applyAction(r,id,a);assert.equal(r.version,v+1);
    };
    apply('one',{type:'start',bots:count-2});
    let checkedRound=0;
    for(let actions=0;r.phase!=='finished';actions++){
      assert.ok(actions<500,'state machine did not advance');
      const own=r.players.find(p=>p.id==='one');
      const expectedPlayers=count===2?3:count, n=Math.min(r.round,Math.floor(70/expectedPlayers));
      assert.equal(r.players.length,expectedPlayers);
      assert.equal(r.handSize,n);
      if(checkedRound!==r.round){
        assert.equal(r.phase,'bidding');
        const dealt=r.players.flatMap(p=>p.hand.map(c=>c.id));
        assert.equal(dealt.length,expectedPlayers*n);
        assert.equal(new Set(dealt).size,dealt.length);
        assert.equal(r.players.filter(p=>p.ghost).length,count===2?1:0);
        assert.equal(own.hand.length,n);checkedRound=r.round;
      }
      const taken=r.players.reduce((s,p)=>s+p.won,0);
      const inHand=r.players.reduce((s,p)=>s+p.hand.length,0);
      assert.equal(taken*expectedPlayers+r.trick.length+inHand,n*expectedPlayers);
      if(r.phase==='bidding'){
        const id=r.players.find(p=>!p.bot && p.bid===null).id, v=project(r,id);
        assert.equal(v.players.filter(p=>p.id!==id && p.bid!==null).length,0);
        assert.ok(v.players.every(p=>p.hand===undefined && p.token===undefined));
        apply(id,{type:'bid',value:id==='one'?0:Math.min(n,1)});
      } else if(r.phase==='playing'){
        const id=r.turnId,v=project(r,id), other=project(r,id==='one'?'two':'one');
        assert.equal(other.legalCardIds.length,0);assert.ok(v.legalCardIds.length);
        const c=v.hand.find(c=>c.id===v.legalCardIds[v.legalCardIds.length-1]);
        apply(id,{type:'play',cardId:c.id,...(c.type==='tigress'?{mode:'pirate'}:{})});
      } else if(r.phase==='roundEnd'){
        assert.equal(r.history.length,r.round);
        assert.equal(r.players.reduce((s,p)=>s+p.won,0),r.handSize);
        apply('two',{type:'next'});
      } else assert.fail('unexpected '+r.phase);
    }
    const v=project(r,'two');assert.equal(v.history.length,10);
    for(const player of v.players.filter(p=>!p.ghost)){
      const rows=v.history.map(h=>h.results.find(x=>x.id===player.id));
      assert.equal(rows.reduce((s,x)=>s+x.delta,0),player.score);
      for(let i=0;i<rows.length;i++){
        const row=rows[i], handSize=v.history[i].handSize;
        if(row.bid===0)assert.equal(row.base,handSize*(row.won===0?10:-10));
        assert.equal(row.bonus,row.bid===row.won?row.potentialBonus:0);
        assert.equal(row.total,(i?rows[i-1].total:0)+row.delta);
      }
    }
    const eligible=v.players.filter(p=>!p.ghost);
    const max=Math.max(...eligible.map(p=>p.score));
    assert.deepEqual(v.winners,eligible.filter(p=>p.score===max).map(p=>p.id));
    assert.equal(v.history.every(h=>h.results.length===count),true);
  });
}
test('视图复制及无效动作不会改变权威状态',()=>{
  let r=createRoom({code:'ABCDEF',name:'船长',ownerId:'a'});
  const old=JSON.stringify(r), v=project(r,'a');v.players[0].score=1000;
  assert.throws(()=>applyAction(r,'a',{type:'start',bots:8}));
  assert.throws(()=>applyAction(r,'a',{type:'bid',value:0}));
  assert.throws(()=>project(r,'not-a-seat'));
  assert.equal(JSON.stringify(r),old);
  // Resuming an older room renders the old explanation in current terms without touching it.
  r.lastTrick={round:1,number:1,plays:[
    {playerId:'a',card:{id:'mermaid-1',type:'mermaid',suit:null,rank:null},mode:null},
    {playerId:'b',card:{id:'king-1',type:'king',suit:null,rank:null},mode:null}],
    winnerId:'a',reason:'人鱼俘获骷髅王，即使同墩有海盗也由人鱼获胜。',bonus:40};
  const saved=JSON.stringify(r);
  const projected=project(r,'a').lastTrick;
  assert.equal(projected.reason,'美人鱼俘获骷髅王，即使同墩有海盗也由美人鱼吃墩。');
  assert.equal(projected.winnerId,'a');assert.equal(projected.bonus,40);
  assert.equal(JSON.stringify(r),saved);
});
