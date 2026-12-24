/** HTML for the shared entrance. All game data comes from the registry. */
const escapeHTML = (s = '') => String(s).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);
const icon = (name) => {
  const drawing = {
    people: '<circle cx="8" cy="7" r="3"/><path d="M2 18v-2a5.8 5.8 0 0 1 11.6 0v2M14 4.6a2.9 2.9 0 0 1 0 5.7m1.5 2a5 5 0 0 1 3.4 4.8V18"/>',
    arrow: '<path d="M3 10h13M11 4l6 6-6 6"/>',
    north: '<path d="m10 2 2.4 5.6L18 10l-5.6 2.4L10 18l-2.4-5.6L2 10l5.6-2.4Z"/>',
    book: '<path d="M10 5.5c-3-2-5.2-2.2-8-1.4v11c3-.7 5.2-.3 8 1.8 2.8-2.1 5-2.5 8-1.8v-11c-2.8-.8-5-.6-8 1.4Zm0 0v11"/>',
    table: '<path d="m3 8 7-4 7 4-7 4-7-4Zm1 1v6l6 3 6-3V9m-6 3v6"/>',
    invite: '<path d="m12.5 5 2.8-2a3.4 3.4 0 0 1 4.1 5.4l-3.8 2.8a3.4 3.4 0 0 1-4.7-.5M7.5 15l-3 2a3.3 3.3 0 0 1-4-5.2l4-3a3.4 3.4 0 0 1 4.7.6m-3 3.1 7-5.1"/>'
  };
  return '<svg class="k-icon" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+(drawing[name]||drawing.north)+'</svg>';
};
// Registry assets are filenames, never external URLs or arbitrary documents.
const safeArt = (value) => typeof value === 'string' && /^\/[a-z0-9_-]+\.svg$/.test(value) ? value : '/crest.svg';
function card(g, i) {
  // Only same-origin paths under this registered game can be generated.
  const slug = String(g.slug);
  const expected = '/play/'+encodeURIComponent(slug)+'/';
  const mount = g.mount === expected ? g.mount : expected;
  const plate = safeArt(g.art);
  // Keep the first row immediately available; defer the rest without layout shifts.
  const imageLoading = i === 0 ? 'loading="eager" fetchpriority="high"' : i === 1 ? 'loading="eager"' : 'loading="lazy" decoding="async"';
  return `<article class="k-card" aria-labelledby="g-${escapeHTML(slug)}">
    <div class="k-art"><img src="${plate}" alt="" width="720" height="300" ${imageLoading}><span class="k-plate-no" aria-hidden="true">PLATE <i>/</i> ${String(i+1).padStart(2,'0')}</span></div>
    <div class="k-game-content">
      <div class="k-game-meta"><span class="k-game-en" lang="en">${escapeHTML(g.en||slug.replaceAll('-',' '))}</span><span class="k-players">${icon('people')}${escapeHTML(g.seats)}</span></div>
      <h3 id="g-${escapeHTML(slug)}">${escapeHTML(g.name)}</h3>
      <p class="k-game-subtitle">${escapeHTML(g.subtitle)}</p>
      <p class="k-pitch">${escapeHTML(g.pitch)}</p>
      <div class="k-game-foot"><span class="k-genre"><span aria-hidden="true">◆</span> ${escapeHTML(g.tag)}</span><a class="k-enter" href="${escapeHTML(mount)}" aria-label="进入${escapeHTML(g.name)}牌桌">进入牌桌 ${icon('arrow')}</a></div>
    </div>
  </article>`;
}
export function lobby(games, version) {
 const cards = Array.from(games);
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f7f5ed"><meta name="description" content="桌游王国的中文牌桌大厅：选择牌桌、邀请好友入座，或跟随教学与机器人练习。"><title>桌游王国 · 牌桌大厅</title><link rel="icon" href="/crest.svg" type="image/svg+xml"><link rel="stylesheet" href="/kingdom.css"></head>
<body class="kingdom-home"><a class="k-skip" href="#tables">跳到选桌</a><header class="k-bar"><div class="k-wrap k-header-inner">
<a class="k-brand" href="/" aria-label="桌游王国首页"><img src="/crest.svg" width="38" height="38" alt=""><span>桌游王国<small lang="en">BOARDGAME KINGDOM</small></span></a>
<nav aria-label="大厅导航"><a href="#tables">选桌</a><a href="#guide">新手指南</a></nav></div></header>
<main class="k-wrap"><section class="k-hero" aria-labelledby="lobby-title"><div class="k-intro"><p class="k-super" lang="en"><span></span> THE TABLE ROOM</p><h1 id="lobby-title">今晚，开哪一桌？</h1><p class="k-intro-text">和朋友围坐一桌，或先跟机器人学上一局。</p></div>
<div class="k-still" aria-hidden="true"><span class="k-orbit"></span><div class="k-mini k-mini-a"><i>✧</i><b>♜</b></div><div class="k-mini k-mini-b"><i>✦</i><b>♞</b></div><div class="k-die"><span></span></div></div></section>
<section id="tables" class="k-collection" aria-labelledby="tables-title"><div class="k-section-head"><h2 id="tables-title">选择牌桌</h2><span class="k-divider"></span><span class="k-count">${String(cards.length).padStart(2,'0')} 款桌游</span></div>
<div class="k-grid">${cards.map(card).join('')}</div></section>
<section id="guide" class="k-guide" aria-labelledby="guide-title"><div class="k-guide-head"><span class="k-super" lang="en">FIELD NOTES</span><h2 id="guide-title">第一次来？</h2></div><div class="k-note"><span>${icon('book')}</span><div><h3>一个人，先学一局</h3><p>进入牌桌后选新手教学。熟悉出牌后，再和机器人玩完整一局。</p></div></div><div class="k-note"><span>${icon('invite')}</span><div><h3>和朋友，发房间链接</h3><p>开好友房，把房内邀请链接发给朋友。回到同一浏览器，可以继续原来的牌局。</p></div></div></section></main>
<footer class="k-bottom"><p class="k-wrap k-disclaimer" role="note">本平台为非官方桌游改编；游戏内原创卡组、美术与原版差异见各桌规则介绍，未获官方授权。</p><div class="k-wrap"><span>桌游王国 <i>/</i> BOARDGAME KINGDOM</span><span>大厅版本 ${escapeHTML(String(version||'').replace(/^v/,''))}</span></div></footer></body></html>`;
}
