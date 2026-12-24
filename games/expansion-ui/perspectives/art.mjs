// Original illustrative archive pieces. No case records, answer keys, or commercial illustrations.
// Material reference: https://www.archives.gov/preservation/storage/negatives-transparencies.html
// Design process reference: https://disneyanimation.com/process/lighting/
// Generic symbols are labeled as diagrams. All case-bearing graphics are supplied ONLY by the current authorized clue.
const navy='#263641',deep='#15262e',teal='#42616a',rust='#a65f47',ink='#354248',sand='#cbb58e',paper='#f0e3c5',cream='#fff6de',metal='#a8b0a8',gold='#bca065';
const P=(d,f='none',s='',w=1)=>'<path d="'+d+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const E=(x,y,rx,ry,f,s='',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const R=(x,y,w,h,f,s='',r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"'+(s?' stroke="'+s+'"':'')+'/>';
const L=(d,s=ink,w=1)=>P(d,'none',s,w);
const G=(x,s)=>'<g '+x+'>'+s+'</g>';
const T=(x,y,s=1,r=0)=>'transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')"';
const O=(o,s)=>G('opacity="'+o+'"',s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=v=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]/g,' ').trim():typeof v==='number'&&Number.isFinite(v)?String(v):'';
const take=(x,n=24)=>{const s=[...clean(x)];return s.length>n?s.slice(0,n-1).join('')+'…':s.join('')};
const label=(x,y,text,size=10,color=ink,weight=500,anchor='start')=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-family="system-ui, sans-serif" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+esc(text)+'</text>';
const svg=(x,v='0 0 240 152')=>'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" viewBox="'+v+'" preserveAspectRatio="xMidYMid meet">'+G('stroke-linecap="round" stroke-linejoin="round"',x)+'</svg>';
function wraps(text,max=30,limit=2){
 const chars=[...clean(text)],out=[];let line='',u=0;for(const c of chars){const w=/[\x20-\x7e]/.test(c)?.58:1;if(u+w>max&&line){out.push(line);line='';u=0;if(out.length>=limit){out[out.length-1]=out[out.length-1].replace(/.$/u,'…');return out;}}line+=c;u+=w;}if(line)out.push(line);return out;
}
const iconKinds=Object.freeze({photo:'照片',map:'平面图',document:'笔录 / 文件',ticket:'票据',object:'证物',audio:'录音记录',film:'底片 / 影片'});
const colors=Object.freeze({red:'#bd674c',amber:'#c4a35d',blue:'#678c9b',green:'#7a937c',white:'#e9e0bd',black:'#40515b',gold:'#c4a35d',orange:'#bd8056',yellow:'#d1bb6f',gray:'#9baaa7'});
function colorKey(x,def=gold){const k=clean(x).toLowerCase();return Object.hasOwn(colors,k)?colors[k]:def;}
function corners(x,y,w,h,col=gold){
 return L('M'+(x+15)+' '+y+'H'+x+'v15M'+(x+w-15)+' '+y+'h15v15M'+x+' '+(y+h-15)+'v15h15M'+(x+w-15)+' '+(y+h)+'h15v-15',col,1.6);
}
function envelope(x,y,s,closed=true){
 return G(T(x,y,s),O(.3,R(3,5,92,62,deep,'',4))+R(0,0,92,62,sand,ink,3)+
 P('M0 62L31 29 46 38 62 29 92 62Z','#d8c7a4',ink,.8)+P('M0 0h92L46 38Z',paper,ink,1.15)+O(.55,L('M3 2H89M4 60H88M4 58L30 34M61 34l27 24','#a89171',.55))+O(.44,L('M6 4l28 25m24-2L86 5',cream,.8))+
 (closed?G('',E(46,38,10,10,rust,ink,.8)+E(46,38,7,7,'#b77354',cream,.8)+P('M42 38l4-4 4 4-4 4Z',cream)):''));
}
function lens(x,y,s){
 return G(T(x,y,s),P('M19 15L39 34Q43 38 38 42Q35 46 31 42L12 23Z','#59605b',deep,1.8)+P('M21 22l14 14-4 4-15-16Z',metal)+
 E(0,0,27,27,'#ab8d55',deep,2)+E(0,0,22,22,'#25434d',cream,1.8)+E(-2,-3,17,17,'#42626a',deep,.9)+O(.27,P('M-15-12Q-1-24 13-8L-10 12Q-22 4-15-12Z','#a5c4bb'))+O(.62,L('M-16-5Q-11-19 2-17M-14 1Q-12-5-10-7','#c0d1c7',2.5))+O(.72,L('M-24-7Q-20-24-3-25M13 22q13-7 13-17',cream,1.15)));
}
function fold(x,y,w,h,accent=teal){
 return O(.34,R(x+3,y+4,w,h,deep,'',3))+R(x,y,w,h-2,paper,ink,2)+
 P('M'+(x+w-19)+' '+y+'h19v19L'+(x+w-19)+' '+(y+19)+'Z','#c8b48e',ink,.7)+
 R(x+8,y+6,w-32,4,accent,'',1)+L('M'+(x+8)+' '+(y+h-8)+'h'+(w-16),'#bcae90',.75)+O(.46,L('M'+(x+2)+' '+(y+h-3)+'V'+(y+4)+'H'+(x+w-22),cream,1.25))+O(.26,Array.from({length:4},(_,i)=>L('M'+(x+3)+' '+(y+22+i*9)+'l3 -1','#a18e69',.7)).join(''));
}
function photoFrame(x,y,w,h){
 return O(.36,R(x+4,y+4,w,h,deep,'',2))+R(x,y,w,h,cream,ink,1)+R(x+7,y+7,w-14,h-27,'#536e74',deep,1)+
 corners(x+10,y+10,w-20,h-33,'#bbc6af')+R(x+9,y+h-15,Math.min(w-18,41),2,sand,'',1)+O(.5,L('M'+(x+2)+' '+(y+h-3)+'V'+(y+3)+'H'+(x+w-3),cream,1.5))+O(.18,L('M'+(x+8)+' '+(y+8)+'H'+(x+w-8),cream,2));
}
function pin(x,y,c=rust){
 return E(x+1,y+2,4,3,deep)+E(x,y,4,4,c,ink,.7)+E(x-1,y-1,1.4,1.4,cream);
}
const styleIcon={
 photo:()=>G(T(-1,-1),photoFrame(-22,-15,46,31)+P('M-16 3l10-10 6 7 7-11 12 13Z','#778f88')+O(.56,E(12,-7,4,4,cream))),
 map:()=>G(T(-24,-15),P('M0 1l16-2 16 5 16-4v27l-16 5-16-5-16 2Z',paper,ink,1)+P('M16-1v28l16 5V4Z','#b7c4b2',teal,.7)+L('M5 7l9 6 7-4 7 11 16-8',rust,1.5)),
 document:()=>G(T(-17,-19),fold(0,0,35,35,teal)+L('M7 16h17M7 21h20M7 26h13',teal,.9)),
 ticket:()=>G(T(-23,-13),P('M0 0h46v8q-8 5 0 10v8H0v-8q8-5 0-10Z',paper,ink,1.3)+L('M15 1v24',teal,.8)+L('M20 6h20M20 12h16M20 18h17',rust,1)),
 object:()=>G(T(-1,0),P('M-21-14H18L23-8v22H-21Z','#b8c6c0',ink,1)+P('M-21-14L-16-6H23L18-14Z','#e1dfc9',ink,.8)+P('M-6 1l8-6 8 6-8 6Z',gold,ink,.9)),
 audio:()=>G(T(-20,-12),R(0,0,40,26,metal,deep,2)+R(4,4,32,6,deep,'',1)+L('M9 7h22',cream,1)+E(10,17,4,4,teal,deep)+E(30,17,4,4,teal,deep)+P('M15 14h10v5H15Z',cream)),
 film:()=>G(T(-23,-15),R(0,0,46,30,deep,'',1)+R(9,5,28,20,'#76918d',metal,1)+Array.from({length:4},(_,i)=>R(2,4+i*7,4,4,paper,'',.5)+R(40,4+i*7,4,4,paper,'',.5)).join('')+corners(11,7,24,16,cream))
};
function artifact(kind){
 const q=styleIcon[kind]||styleIcon.object;
 return q();
}
function glyph(name,c){
 const stroke=deep;
 switch(clean(name).toLowerCase()){
 case 'door':return R(-13,-19,26,38,c,stroke,2)+R(-9,-14,18,30,'none',paper,1)+E(6,1,2,2,paper,stroke,.6);
 case 'window':return R(-17,-15,34,30,c,stroke,1)+L('M0-15V15M-17 0H17',paper,2.5);
 case 'clock':return E(0,0,15,15,c,stroke,1.3)+E(0,0,12,12,'#efe2bc',stroke,.7)+L('M0-10v2M10 0H8M0 10V8M-10 0h2',stroke,1.4);
 case 'box':case 'case':case 'crate':return P('M-18-9L0-17 18-9v22L0 21-18 13Z',c,stroke,1.5)+P('M-18-9L0-1 18-9M0 -1V21','none',paper,1.5);
 case 'phone':return R(-10,-19,20,38,c,stroke,1)+R(-7,-15,14,24,deep,'',1)+E(0,14,2,2,paper);
 case 'ticket':return G(T(0,0,.5),artifact('ticket'));
 case 'envelope':return G(T(-24,-16,.52),envelope(0,0,1,false));
 case 'book':case 'document':return R(-14,-17,29,35,c,stroke,1.2)+L('M-9-12v26M-4-10H11M-4-4H11M-4 2H8',paper,1.3);
 case 'tag':return P('M-16-11L8-11 17 0 8 11H-16Z',c,stroke,1.3)+E(7,0,2.4,2.4,deep);
 case 'person':case 'silhouette':return E(0,-10,8,9,c,stroke,1)+P('M-15 16v-7q15-20 30 0v7Z',c,stroke,1.05);
 case 'key':return E(-8,-6,7,7,c,stroke,1)+E(-8,-6,2.5,2.5,deep)+P('M-3-3L14 14 18 10 13 5 10 8 8 6 10 3 1-6Z',c,stroke,1.1);
 case 'camera':return R(-18,-12,36,27,c,stroke,2)+R(-13,-16,9,5,c,stroke,1)+E(0,1,9,9,teal,stroke,1.2)+E(0,1,5,5,deep)+R(10,-9,5,4,cream);
 case 'bag':return P('M-13-8h26l4 24h-34Z',c,stroke,1.2)+L('M-7-9Q-10-24 7-18L8-9',paper,2);
 case 'triangle':return P('M0-15L15 12H-15Z',c,stroke,1.3);
 case 'square':return R(-13,-13,26,26,c,stroke,1);
 case 'stair':case 'stairs':return P('M-17 13H17v-27h-9v9H0V4h-9v9Z',c,stroke,1.4);
 case 'bell':return P('M-15 9Q-10 3-10-7Q0-22 10-7Q10 3 15 9Z',c,stroke,1.3)+E(0,12,4,3,deep);
 case 'lamp':return P('M-14 1L-8-15H8L14 1Z',c,stroke,1.2)+L('M0 1v14M-9 15H9',stroke,2);
 case 'flower':return G('',Array.from({length:5},(_,i)=>G(T(0,0,1,i*72),E(0,-9,5,9,c,stroke,1))).join('')+E(0,0,5,5,cream,stroke));
 case 'cup':return P('M-15-12H8L5 12H-11Z',c,stroke,1.2)+L('M8-9Q25-9 13 5L7 6',stroke,2);
 case 'bottle':return P('M-5-17H5L5-5Q12 0 12 15H-12Q-12 0-5-5Z',c,stroke,1.2)+R(-7,-20,14,4,paper,stroke,1);
 case 'table':return R(-17,-11,34,22,c,stroke,1.8)+L('M-13 11v9M13 11v9',stroke,2);
 case 'film':return G(T(0,0,.65),artifact('film'));
 default:return E(0,0,11,11,c,stroke,1.3)+E(0,0,6,6,'none',paper,.9);
 }
}
function validList(x,n=8){return Array.isArray(x)?x.slice(0,n):[];}
function coord(n,lo,hi,base){return typeof n==='number'&&Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):base}
function contentData(a){
 let marks=validList(a?.marks??a?.glyphs,8).filter(m=>m&&typeof m==='object'&&(clean(m.label)||clean(m.shape)||clean(m.icon)||clean(m.type)));
 const rows=validList(a?.rows,3).map(x=>Array.isArray(x)?x.map(clean).filter(Boolean).join(' · '):clean(x)).filter(Boolean);
 return {marks,rows,caption:clean(a?.caption),time:clean(a?.time),label:clean(a?.label),badge:clean(a?.badge??a?.stamp)};
}
function visualBlock(kind,clue,a){
 const hasDetails=a.marks.length||a.rows.length;
 const frame=kind==='photo'?photoFrame(8,5,224,111):kind==='map'?fold(8,5,224,111,teal):kind==='film'?G('',R(8,5,224,108,deep,'',3)+R(21,13,198,92,teal,metal,2)+Array.from({length:8},(_,i)=>R(11,12+i*12,7,6,sand,'',.6)+R(222,12+i*12,7,6,sand,'',.6)).join('')):fold(8,5,224,111,kind==='ticket'?rust:teal);
 const dark=kind==='photo'||kind==='film',foreground=dark?cream:ink;
 if(hasDetails){
   let items=a.marks.map((m,i)=>{
     const x=36+coord(m.x,0,100,((i%3)+.5)*100/3)*1.68,y=25+coord(m.y,0,100,Math.floor(i/3)*40+16)*(a.rows.length?.24:.5);
     const n=clean(m.shape??m.icon??m.type),c=colorKey(m.color,dark?gold:teal);
     const graphic=G(T(x,y,.64),glyph(n,c));
     return graphic+(clean(m.label)?label(x,y+19,take(m.label,10),9.5,foreground,650,'middle'):'');
   }).join('');
   const rows=a.rows.map((v,i)=>label(24,a.marks.length?83+i*10:36+i*20,take(v,25),a.marks.length?9:12,foreground,600)).join('');
   return frame+items+rows;
 }
 // Abstract diagram and genuine authorized scene excerpt. No invented visual clues.
 const obs=validList(clue?.observations,1)[0],note=clean(obs?.text),excerpt=wraps(a.caption||clean(clue?.scene),13,note?2:4),observed=wraps(note,13,2);
 return frame+G(T(47,54,.91),artifact(kind))+
 (excerpt.length?excerpt.map((s,i)=>label(83,27+i*14,s,10.5,foreground,550)).join(''):label(83,42,iconKinds[kind],13,foreground,650))+
 (observed.length?R(79,49,143,33,dark?'#283f47':'#e0ca9f',dark?metal:sand,2)+observed.map((s,i)=>label(83,62+i*13,s,10.5,foreground,700)).join(''):'')+
 label(21,kind==='photo'?91:99,'图式 · 以所见文字为准',8.8,foreground,650);
}
export function evidenceArt(clue,uid='evidence'){
 const k=clean(clue?.kind??clue?.type).toLowerCase(),kind=Object.hasOwn(iconKinds,k)?k:'object',a=contentData(clue?.art);
 const title=take(clue?.title,18),obs=validList(clue?.observations,1)[0],meta=[iconKinds[kind],take(a.time||a.label||a.badge||clean(obs?.value)||clean(obs?.tag),16)].filter(Boolean).join(' · ');
 return svg(R(0,0,240,152,'#31474c','',3)+visualBlock(kind,clue??{},a)+
 R(8,117,224,27,'#e8dbba',ink,2)+R(8,117,5,27,kind==='ticket'?rust:teal,'',1)+L('M15 119H229M15 142H229','#ccb389',.7)+O(.8,L('M220 122h7v9m0 4v5h-7',gold,.8))+
 label(20,128,title||iconKinds[kind],11,deep,750)+label(20,140,take(meta,23),8.8,teal,550));
}
const playerTones=['#94604f','#4d7880','#9a824f','#688671','#80758a','#967a60'];
function seatIndex(k){if(typeof k==='number'&&Number.isFinite(k))return Math.max(0,Math.trunc(k))%6;return [...clean(k)].reduce((h,c)=>((h*31+c.codePointAt(0))>>>0),0)%6;}
export function avatarArt(role=0){
 const n=seatIndex(role),col=playerTones[n],hat=n%3===0?P('M25 33q-4-8 6-20h18l8 20H25Z',deep,cream,.8):n%3===1?P('M25 28Q26 10 40 10Q54 10 57 30L40 25Z',col,deep,1.4):P('M29 30Q21 10 43 9L55 19 51 29Z',deep,col,1.3);
 return svg(O(.35,E(40,67,34,5,deep))+R(4,3,72,63,paper,deep,5)+R(8,7,64,55,col,'',4)+O(.4,E(40,32,26,26,deep))+P('M18 61V51Q39 34 62 51V61Z',deep,cream,.7)+E(40,34,12,15,'#c6af91',deep,1.15)+hat+P('M18 32Q40 29 61 31L57 34 24 36Z',deep,cream,.65)+P('M22 54L33 45l7 9 7-9 11 9v7H22Z',col,deep,1)+P('M40 53l3 6-3 3-3-3Z',gold)+corners(11,10,58,48,cream)+R(25,65,30,7,deep,'',2)+Array.from({length:n+1},(_,i)=>R(28+i*4,67,2.3,3,cream,'',.4)).join(''),'0 0 80 76');
}
export function folderArt(isPrivate=false){
 const secret=isPrivate===true||isPrivate==='private'||isPrivate==='closed';
 const front=secret?envelope(55,37,1.5,true):G(T(68,26,1.15,-8),fold(0,0,88,87,teal)+L('M9 20h58M9 32h66M9 44h47M9 55h62',sand,2));
 return svg(O(.36,E(121,130,100,8,deep))+P('M23 34h76l11 12h104v81H23Z','#b79d72',ink,1.3)+front+P('M24 97h191V130H24Z',sand,ink,1.3)+L('M26 99H213M27 127H213','#e9dab7',1.1)+O(.7,L('M30 101V124M208 101V124','#987f58',.65))+R(92,106,59,15,cream,ink,2)+label(121,117,secret?'私有封套':'公用案桌',10,ink,750,'middle'));
}
export function sceneArt(chapter){
 // Mood only; no actual case location or sequence details.
 const n=coord(typeof chapter==='number'?chapter:0,0,4,0),shade=['#6a7f7f','#596f74','#546b70','#465e69','#374e59'][Math.trunc(n)]||teal;
 const folders=G(T(55,39,1,-8),envelope(0,0,1,true))+G(T(145,30,.8,13),fold(0,0,53,84,rust));
 const sheets=G(T(115,43,.7,-13),photoFrame(0,0,98,76)+corners(13,13,72,41,cream));
 return svg(R(0,0,240,152,deep)+P('M0 0h240v102L0 130Z',shade)+O(.48,P('M0 108L240 69V152H0Z',sand))+
 L('M23 104l217-31M0 125l240-31M0 148l240-32',metal,1.2)+
 O(.23,E(138,107,98,21,deep))+folders+sheets+
 G(T(115,90,.57,-16),lens(0,0,1))+G(T(29,94,.47,13),artifact('film'))+
 G(T(198,91,.65),pin(0,0))+corners(6,6,228,140,gold));
}
