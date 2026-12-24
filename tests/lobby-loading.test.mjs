// The shared lobby's first row loads promptly while later cards remain real,
// same-origin image elements with stable dimensions and accessible table links.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {games} from '../games/registry.mjs';
import {lobby} from '../public/lobby.mjs';

function cards(html) {
  return [...html.matchAll(/<article class="k-card"[^>]*>[\s\S]*?<\/article>/g)].map(x=>x[0]);
}
function image(card) {
  const tag=card.match(/<div class="k-art"><img\b[^>]*>/);
  assert.ok(tag);
  return Object.fromEntries([...tag[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]));
}

test('大厅12款原封面、首行优先加载及其余封面原生延迟解码保持真实入口与尺寸',()=>{
  const html=lobby(games,'1.1.0');
  const all=cards(html);
  assert.equal(all.length,12);
  const imgs=all.map(image);
  assert.equal(imgs.filter(a=>a.loading==='eager').length,2);
  assert.equal(imgs.filter(a=>a.fetchpriority==='high').length,1);
  assert.equal(imgs.filter(a=>a.loading==='lazy'&&a.decoding==='async').length,10);
  for(const [i,g] of games.entries()){
    const a=imgs[i];
    assert.equal(a.src,g.art);
    assert.equal(a.width,'720');
    assert.equal(a.height,'300');
    assert.equal(a.alt,'');
    assert.equal(a.loading,i<2?'eager':'lazy');
    assert.equal(a.fetchpriority,i===0?'high':undefined);
    assert.equal(a.decoding,i<2?undefined:'async');
    assert.ok(all[i].includes('aria-labelledby="g-'+g.slug+'"'));
    assert.ok(all[i].includes('href="'+g.mount+'"'));
    assert.ok(all[i].includes('aria-label="进入'+g.name+'牌桌"'));
  }
  assert.match(html,/大厅版本 1\.1\.0/);
  assert.match(html,/本平台为非官方桌游改编/);
  // An invalid external artwork URL still resolves to the original safe crest.
  const unsafe={...games[2],art:'https://invalid.example/payload.svg'};
  const fallback=cards(lobby([games[0],games[1],unsafe],'1.1.0'));
  assert.equal(image(fallback[2]).src,'/crest.svg');
  assert.equal(image(fallback[2]).loading,'lazy');
  assert.doesNotMatch(fallback[2],/invalid\.example/);
});
