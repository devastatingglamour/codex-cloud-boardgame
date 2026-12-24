// Original illustrated game pieces: Cuzhi. No extracted museum, game or franchise art.
// Material vocabulary only: https://www.samuseum.org/artwork/exhibition/the-chinese-art-of-cricket-keeping-the-ernest-kh-lee-collection/
// Historic context only: https://www.dpm.org.cn/Uploads/File/2019/12/03/u5de668d91f748.pdf
// Decorative cricket differences do not model actual fighting ability or real animal training.
const ink='#3c3b2c',paper='#ede0be',cream='#faf0cf',wood='#9b7546',moss='#74846a',tile='#475f5e',rust='#a9543f';
const P=(d,f='none',s='',w=1)=>'<path d="'+d+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const E=(x,y,rx,ry,f,s='',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const G=(x,s)=>'<g '+x+'>'+s+'</g>';
const T=(x,y,z=1,r=0)=>'transform="translate('+x+' '+y+') rotate('+r+') scale('+z+')"';
const O=(o,s)=>G('opacity="'+o+'"',s);
const R=(x,y,w,h,f,s='',rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'"'+(s?' stroke="'+s+'"':'')+'/>';
const L=(d,s=ink,w=1)=>P(d,'none',s,w);
const svg=(s,v='0 0 120 95')=>'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet" viewBox="'+v+'">'+G('stroke-linejoin="round" stroke-linecap="round"',s)+'</svg>';
const pigment=[
 ['#494d39','#8b955a','#bbba80','#c6af68'],
 ['#46403a','#966849','#c1a06a','#d9aa6d'],
 ['#333f44','#637c78','#a7b2a1','#bbaf85'],
 ['#533933','#ad7654','#d5ad82','#efcf9c'],
 ['#554b37','#aca275','#d5c99d','#a19263']
];
const fam=Object.freeze({black:0,dark:0,green:2,blue:2,gold:4,yellow:4,red:3,brown:1,sand:4});
function num(x,lo,hi,base){let n=Number(x);return Number.isFinite(n)?Math.min(hi,Math.max(lo,Math.trunc(n))):base}
const hash=x=>[...String(x??'')].reduce((h,c)=>(Math.imul(h,31)+c.codePointAt(0))>>>0,0);
function flavor(c){
 const variant=Number(c?.artVariant);
 const f=String(c?.kind??c?.family??'').toLowerCase();
 return Number.isFinite(variant)&&variant>=1&&variant<=5?variant-1:Object.hasOwn(fam,f)?fam[f]:hash(c?.id??c?.name??'cricket')%5;
}
const gradeOf=c=>num(c?.grade??c?.quality??c?.stars??1,1,3,1);
function reed(x,y,s,r,f=moss){
 return G(T(x,y,s,r),L('M0 0Q-1-16 1-30',f,1.5)+P('M0-2Q-16-7-20-18Q-8-14 0-7M0-9Q10-22 20-28Q14-12 0-3M1-18Q-8-28-9-34Q-1-32 2-22Z',f));
}
function rock(x,y,s){
 return G(T(x,y,s),E(1,5,17,3,'#574c3c')+P('M-18 3l5-8 6-1 4-7 12-1 9 10-2 9-17 2Z','#7d8c7e',ink,.85)+P('M-13-5l6-1 4-7 12-1 9 10-17-4-10 6Z','#b3b8a0')+L('M-9 3l7-3 10 5','#626b5e',.8));
}
function wingPattern(f,high){
 if(f===1)return L('M42 41q18-1 27 8M43 44q15 2 20 8M37 48l14 8',high,.9);
 if(f===2)return O(.84,P('M32 46l9-4 16 4-8 4-8-2ZM32 53l11-1 6 3-9 2-5-1Z',high));
 if(f===3)return L('M44 43l-8 6 18-2-10 7 18-3M33 45l-4 4 8 0',high,1.4);
 if(f===4)return O(.72,E(45,46,2.4,2.2,high)+E(55,48,2.1,1.6,high)+E(37,51,2,1.8,high)+E(47,54,2.4,1.8,high));
 return L('M29 48q20-7 35 1M33 52q15-4 30 2M42 57q12-2 19 0',high,.85);
}
function insect(card,small=false){
 const [sh,mid,high,gold]=pigment[flavor(card)],f=flavor(card),g=gradeOf(card),s=small?.81:(g===1?.89:g===2?.99:1.055);
 const shadow=E(55,75,36,4.3,'#433e30');
 const rear='M44 54Q34 48 22 50L7 66L17 70L31 60M57 57L37 74L23 76M75 55L86 65L100 69';
 const forms=[
 ['M21 52q7-14 27-17l22 5 7 10-8 13-21 6Q30 64 20 60Z','M22 54Q35 39 52 39L68 44 64 57 43 62 24 58Z','M35 44Q52 35 64 44L61 53 46 57 28 52Z','M78 43Q87 33 96 39Q106 44 100 54L94 58 83 55 78 48Z'],
 ['M13 55Q25 32 49 33L69 38 77 50 68 65 45 72Q28 73 13 60Z','M17 55Q31 37 50 37L69 43 64 57 42 65 19 61Z','M29 42Q44 32 64 42L60 54 39 62 22 53Z','M78 43Q88 31 98 38Q106 44 100 56L92 61 81 55 77 48Z'],
 ['M8 52Q25 42 48 40L71 42L77 49 68 60L45 65Q24 63 8 57Z','M10 53Q36 44 51 43L70 46 61 57 41 59 13 57Z','M21 49Q48 39 65 46L60 54 35 57 18 53Z','M78 43Q88 36 97 39L105 44 101 54 91 58 82 55 77 48Z'],
 ['M24 49Q42 32 52 37L68 41 76 51 68 62 47 68 28 63 18 56Z','M25 51L39 40 53 40 67 44 63 57 48 63 29 58Z','M34 46L45 37 64 43 58 54 42 58 27 53Z','M77 42Q89 28 98 37L106 44 103 54 93 59 82 56 77 49Z'],
 ['M17 54Q27 34 46 34L65 39 77 50 69 65Q45 73 21 64L14 58Z','M19 55Q32 38 48 38L68 44 63 58 41 66 20 60Z','M27 44Q39 35 59 40L64 48 56 56 44 56 21 53Z','M75 42Q88 31 97 36Q111 43 103 55L96 61 81 56 75 48Z']
 ][f];
 const silhouette=G('stroke-linejoin="round" stroke-linecap="round"',O(.55,L(rear,sh,2.2))+
  P(forms[0],sh,ink,1.2)+P(forms[1],mid,ink,1)+
  P(forms[2],high,'#444739',.7)+wingPattern(f,cream)+O(.78,L('M27 47Q42 38 59 42M33 50Q48 43 58 46M39 56Q50 53 58 51','#f1deac',.85))+
  L('M24 58l12 1 17 1M35 60l-3 5M44 62l-2 5M53 61l-2 5M22 53L12 51',sh,1.3)+
  P('M56 38Q69 33 78 39L84 47 79 57 66 60 59 52Z',mid,ink,1.2)+
  P('M61 39Q72 36 77 41L78 47 68 48Z',high,sh,.6)+L('M61 49L66 56 78 54',sh,.9)+O(.9,L('M63 41q5-3 12-1m-8 11 8-2','#eddeaf',.85))+
  P(forms[3],sh,ink,1.25)+P('M83 44Q88 37 96 41L99 46 90 48 85 47Z',mid)+
  E(94,45,4,3.5,ink,high,1)+E(95,43.9,1.3,1.05,cream)+E(93.1,46,.65,.55,'#abac83')+O(.85,L('M86 42q4-4 8-3','#f6dfac',.8))+
  L('M98 55l7-1m-8-1 4 4',gold,.8)+
  L('M93 39Q98 19 116 12M87 38Q81 20 102 9',ink,1.15)+L('M93 38Q98 20 111 15M87 37Q82 20 99 11',gold,.5)+
  // Three near articulated legs and three traced rear legs; all fabricated silhouettes.
  P('M43 55Q30 49 27 52L14 66 18 69 31 61 39 59 42 64 52 47 49 54Z',mid,ink,1.1)+
  P('M35 55q9-7 15-3l-7 10-4 1-9 7-6 1Z',high,sh,.8)+
  L('M37 66L48 73 64 77 68 80M42 71L43 76M50 74L52 79M58 77L59 81',ink,1.6)+E(37,66,1.5,1.3,gold,sh,.5)+E(48,73,1.4,1.2,gold,sh,.5)+E(64,77,1.15,1.1,gold,sh,.4)+
  L('M71 57L64 66 77 75 87 77M83 56L91 63 103 61 108 65',sh,2.2)+L('M72 58L66 66 77 73M84 57l8 5 10-1',high,.7)+
  // Paired short palps and engraved caps distinguish stylized grading from real entomology.
  L('M94 53Q100 58 100 62M96 50q7 4 9 1',gold,.8));
 return O(.35,shadow)+G(T((1-s)*60,(1-s)*55,s),silhouette);
}
function frame(g){
 const edge=g===3?'#b58239':g===2?'#769076':'#aa936b';
 return R(1,1,118,93,paper,edge,4)+R(5,5,110,85,'none','#c9b68d',3)+
  P('M5 16V5H18L16 8H8V17ZM102 5h13v11l-3 2V8h-9ZM5 78v12h13l-2-3H8v-9ZM102 90h13V78l-3 2v7h-9Z',edge)+
  O(.60,L('M9 24Q23 20 41 25M9 27Q29 23 46 28M74 20Q99 16 111 23','#c3aa80',.6));
}
function plantScene(c){
 const f=flavor(c),g=gradeOf(c),wash=pigment[f][1],hi=pigment[f][2];
 return frame(g)+O(.19,E(26,26,16,16,hi))+O(.34,P('M5 55Q16 36 28 48L44 25 66 48 86 31 106 43 115 38V88H5Z',hi))+O(.37,P('M5 63Q14 48 27 49Q45 28 63 50Q80 34 97 45Q111 27 115 40V88H5Z',hi))+O(.5,L('M8 56q14-8 22-5m44 2q19-9 34-7','#b6a380',.75))+
 O(.6,L('M8 72q16-9 32-7M81 70q13-9 29-9M11 74l28-5m40 2 14-4','#9f9473',1.1))+
 O(.51,G('',reed(11,67,.9,-18,wash)+reed(110,69,.7,13,wash)+rock(19,74,.53)))+
 insect(c)+O(.92,G('',reed(10,88,.48,-19,wash)+reed(112,89,.54,18,wash)+rock(107,85,.36)))+
 (g>1?Array.from({length:g},(_,i)=>G(T(10+i*7,11,.65),P('M0-4L2 0L0 4L-2 0Z',g===3?'#aa7031':'#607d62'))).join(''):'');
}
export function cricketArt(card,uid='card'){return svg(plantScene(card??{}))}
function jar(x,y,s,grade=1,cover=true){
 const a=grade===3?'#735c43':grade===2?'#697c69':'#997749',b=grade===3?'#bb9a6d':grade===2?'#b4c1a3':'#d6b680';
 return G(T(x,y,s),O(.33,E(1,27,29,6,ink))+P('M-27-10Q-29 7-23 20Q0 29 23 20Q29 7 27-10Z',a,ink,1.2)+P('M-24-9q-2 13 3 23Q-7 22 0 22L0-4Z',b)+
 L('M-24 10Q0 18 24 10M-22 16Q0 24 22 16',cream,.65)+O(.7,L('M-19-5q-3 8 0 16M-15-5q-2 6 0 10',cream,1.15))+E(0,-10,27,8,b,ink,1.2)+E(0,-10,21,5,ink)+
 (cover?G('',E(0,-13,29,6,b,ink,1.1)+P('M-29-13L-24-17Q0-25 24-17L29-13Q0-8-29-13Z',a,ink,1)+E(-7,-17,3,1.4,ink)+E(7,-17,3,1.4,ink)+L('M-18-17Q0-23 18-17','#f2dcaa',.72)+
 P('M-4-22Q-8-30 0-32Q8-30 4-22Z',b,ink,1.1)):''));
}
function bambooCage(x,y,s){
 return G(T(x,y,s),O(.25,E(0,26,28,4,ink))+P('M-28-13h56v33Q0 36-28 20Z','#bfa26c',ink,1.2)+P('M-24-9H24V17Q0 27-24 17Z','#776440',ink,.8)+G('stroke="#e7cc95" stroke-width="2"',Array.from({length:9},(_,i)=>P('M'+(-24+i*6)+' -9v'+(27+Math.min(i,8-i)))).join(''))+L('M-27 0Q0 8 27 0M-26 13Q0 23 26 13','#997842',1.8)+L('M-26-2Q0 6 26-2M-25 11Q0 21 25 11','#f0d7a3',.75)+E(0,-13,28,7,'#d4b777',ink,1.25)+P('M-28-13Q-20-24 0-24Q20-24 28-13Q0-5-28-13Z','#c4a76f',ink,1)+L('M-20-14Q0-29 20-14','#967441',1)+L('M0-23Q-7-27-4-32h8Q7-27 0-23Z',ink,1.4));
}
export function cageArt(card,uid='cage'){
 if(!card)return svg(O(.7,bambooCage(60,49,1.2)));
 // A removable specimen panel above the container; identity and grade remain distinct.
 return svg(G(T(8,-5,.85),plantScene(card))+(gradeOf(card)===1?bambooCage(60,64,1.03):jar(60,64,1.03,gradeOf(card),true)));
}
function basket(x,y,s){
 return G(T(x,y,s),O(.25,E(0,18,22,4,ink))+P('M-25-15l5 33q20 6 40 0l5-33Z','#b89257',ink,1.1)+E(0,-15,25,7,'#ddd0a1',ink,1.1)+
 E(0,-15,19,4,'#826943')+L('M-22-16Q-15-45 1-42q14 1 21 26','#775e39',2.4)+
 G('stroke="#eadab2" stroke-width="1"',Array.from({length:9},(_,i)=>P('M'+(-21+i*5)+' -8l'+Math.round((4-i)*.7)+' 26')).join(''))+
 L('M-22-3Q0 4 22-3M-21 5q21 7 42 0M-20 13q20 7 40 0','#6b5738',.9));
}
function shrine(x,y,s,w=1,c=tile){
 return G(T(x,y,s),O(.28,E(1,32,48,7,ink))+P('M-45 24l48 5 42-7v8L3 38l-48-7Z','#687064',ink,1)+P('M-45 24l11-10 38-4 41 12-42 7Z','#b4b4a0',ink,1)+
 P('M-32-8h64v25h-8v-18H9v18H-9V-1h-15v18h-8Z','#a44f39',ink,1.2)+P('M-22-13q6-8 17-23h13q16 18 18 21l15 5-7 6h-68l-8-5Z',c,ink,1.2)+
 L('M-28-9H27M-23-15l-6 6M-13-20l-5 11M-4-26L-7-10M6-24L7-10M15-19L18-9M23-14L28-10','#c1bc9e',1.1)+
 L('M-42-9q6 4 16 4h50q12-1 16-5',ink,2.1)+
 R(-8,-1,16,6,'#d6b57d',ink,1)+P('M-6 1h12v2H-6Z','#6b5740'));
}
function tray(x,y,s,kind){
 const a=kind==='arena'?'#a36942':'#d2b16f';return G(T(x,y,s),O(.3,E(0,17,29,6,ink))+P('M-35-10Q-32 14 0 19Q32 14 35-10Z','#806b43',ink,1.2)+
 E(0,-10,35,14,a,ink,1.3)+E(0,-10,28,10,'#e4d3a2','#a68e58')+L('M-29 6Q-3 21 29 6',cream,1));
}
const coin=(x,y,s)=>G(T(x,y,s),E(0,3,19,16,'#785b36',ink,.9)+E(0,0,19,16,'#b29352',ink,1.1)+E(0,0,15,12,'#e5c67c','#806937',1)+P('M-5-5H5V5H-5Z','#5d4e37',cream,.6)+
 L('M-9-7h3m12 0h3M-9 7h3m12 0h3M-11-2v4M11-2v4','#856a38',.75)+L('M-15-5Q-7-17 7-14',cream,1.2));
const grain=(x,y,s)=>G(T(x,y,s),O(.35,E(0,15,18,3.5,ink))+P('M-18-3Q-13-6-14-13L0-17 14-13 13-6Q22 4 13 15Q0 21-13 15Z','#bb9a61',ink,1)+P('M-12-10Q0-21 12-10L7-5H-7Z','#dbc794',ink,.8)+L('M-14-5Q0-9 14-5',ink,1.4)+P('M-6-7Q-2-14 1-18Q6-13 4-6Z','#86936d')+L('M-13 10Q0 15 13 10','#ebd7ac',1));
function normalized(x){return String(x??'').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g,'')}
function placeKind(x){
 const s=normalized(x);if(/hunt|search|catch|field|wild|grass|捕|寻|野|捉/.test(s))return 'hunt';
 if(/bazaar|fair|繁华/.test(s))return 'bazaar';
 if(/market|buy|sell|trade|shop|市|买|卖/.test(s))return 'market';
 if(/train|raise|feed|care|cultivate|养|育|培|训/.test(s))return 'train';
 if(/tribute|tax|palace|court|贡|税/.test(s))return 'tribute';
 if(/duel|arena|match|compete|competition|fight|contest|斗|比|赛/.test(s))return 'arena';
 if(/listen|observe|check|identify|appraise|辨|听|察|品/.test(s))return 'listen';
 return 'home';
}
export function siteArt(kind){
 const k=placeKind(kind),base=O(.3,E(60,85,47,6,ink))+P('M8 69l48 13 56-15v5L56 89 8 75Z','#735b3f',ink,1)+P('M8 69l53-20 51 18-56 15Z','#d0bc8e','#5f5239',1);
 let a='';
 if(k==='hunt'){a=rock(41,61,1.15)+reed(22,68,.95,-22)+reed(78,66,1,-12)+basket(65,46,.64)+reed(96,69,.66,20);}
 if(k==='market'){a=shrine(60,38,.87,1,'#667c72')+jar(24,63,.43,2)+basket(86,64,.39)+coin(50,72,.56)+coin(72,72,.43);}
 if(k==='train'){a=jar(43,46,.9,2)+tray(80,69,.55,'food')+grain(84,47,.60)+L('M19 17q32 13 44 43','#8a6e46',2.2);}
 if(k==='tribute'){a=shrine(60,37,1,1,'#a3753d')+tray(60,66,.65,'gift')+jar(60,56,.47,3);}
 if(k==='arena'){a=tray(60,56,1.32,'arena')+O(.88,G(T(20,36,.38),insect({grade:2,artVariant:2},true))+G('transform="translate(97 38) scale(-.38 .38)"',insect({grade:2,artVariant:3},true)))+P('M58 26l2-5 3 5-2 5Z',rust);}
 if(k==='listen'){a=jar(33,57,.65,2)+G(T(74,39,.64),L('M-22 6q-1-20 15-24q15-3 19 13q4 8-7 18q-8 5-5 14q-17 4-17-9',ink,3)+L('M-12 0q8-19 18-5q7 9-7 15',moss,2)+L('M24-12q7 15 0 30M36-19q8 21 0 42',wood,2.5));}
 if(k==='bazaar')a=shrine(56,32,1,1,'#a76b3d')+O(.95,P('M15 38L104 38 111 53H8Z','#c38f53',ink,1.1)+P('M8 53h103l-6 6h-13l-4-6-4 6H70l-4-6-4 6H49l-4-6-4 6H28l-4-6-4 6H10Z','#966049',ink,1))+basket(34,67,.4)+jar(70,68,.39,2)+coin(91,72,.4);
 if(!a)a=shrine(59,38,.92)+reed(16,74,.8,-13)+reed(107,69,.66,17)+tray(64,68,.46,'food')+jar(64,58,.4,1);
 return svg(base+a);
}
const playerPaint=[['#974f42','#c9896d','#663e35'],['#507868','#92ae8a','#365849'],['#4b6380','#91a5b9','#394d66'],['#aa8244','#d9bc77','#6f5334']];
function playerIndex(color){
 const value=String(color??'').toLowerCase();if(/^\d+$/.test(value))return Number(value)%4;
 if(/red|ember|red|朱|红/.test(value))return 0;
 if(/green|leaf|翠|绿/.test(value))return 1;
 if(/gold|sun|yellow|orange|琥|黄/.test(value))return 3;
 if(/blue|tide|青|蓝/.test(value))return 2;
 return hash(color)%4;
}
export function workerArt(color){
 const n=playerIndex(color),[body,hi,sh]=playerPaint[n];
 const cap=n===0?'M34 21Q35 8 50 8q15 0 16 13Z':n===1?'M31 21l10-11h18l10 11Z':n===2?'M36 21v-9h28v9Z':'M30 21L50 5l20 16Z';
 const symbol=n===0?E(50,55,5.5,5.5,cream):n===1?P('M50 48l7 12H43Z',cream):n===2?P('M44 49h12v12H44Z',cream):P('M50 48l7 7-7 7-7-7Z',cream);
 return svg(O(.32,E(50,85,24,5,ink))+P('M25 76l2 7q23 10 46 0l2-7Z',sh,ink,1.4)+E(50,76,25,8,body,ink,1.2)+P('M39 31Q30 42 30 49l8 2-4 22Q50 82 66 73l-4-22 8-2Q69 41 61 31Z',body,ink,1.65)+P('M39 36L31 49l8 1-3 21 11 5V38Z',hi)+L('M57 37l6 10M41 66q9 4 19 0',sh,1.5)+symbol+
 E(50,28,12,10,'#cfaa7a',ink,1.15)+P(cap,sh,ink,1.35)+P('M30 21Q50 17 70 21L66 24Q50 21 34 24Z',body,ink,1)+L('M40 23q9-4 19-1',cream,1.2),'12 0 76 92');
}
export function resourceArt(kind){
 const k=normalized(kind);
 if(/coin|money|cash|silver|钱|铜/.test(k))return svg(coin(50,54,1.15)+coin(73,44,.87)+coin(36,43,.87));
 if(/grain|rice|feed|food|grass|粮|料/.test(k))return svg(grain(46,50,1.2)+grain(79,55,.85));
 if(/cage|jar|pot|笼|罐/.test(k))return svg(jar(60,49,1.4,2));
 if(/listen|sound|辨|声/.test(k))return svg(G(T(60,54,1.35),P('M-27-7q1-13 15-16q17-4 22 13q4 10-8 18q-8 6-4 17q-15 5-18-8L-15 9q-13-2-12-16Z','#d9c08e',ink,1.45)+L('M-17-9q4-12 13-7q9 6-1 15l-4 6',ink,2)+L('M19-14q9 14 0 29M28-21q13 22 0 44',wood,2.4)));
 if(k==='de'||/virtue|德/.test(k))return svg(G(T(60,46,1.2),O(.26,E(0,28,24,5,ink))+P('M-23-25H23V25L18 30H-23Z','#98654e',ink,1.3)+R(-23,-25,42,46,'#d7b987',ink,2)+R(-19,-21,34,38,'none',rust,1)+P('M-12-13L3-13v7h-7v4h13v6H-4v8h-8ZM7-13h5v8H7Z',rust)));
 if(k==='wang'||/renown|prestige|望/.test(k))return svg(G(T(60,45,1.18),O(.25,E(0,29,27,6,ink))+E(0,0,25,24,'#af8443',ink,1.1)+E(0,-2,22,21,'#e1c58d','#76592d',1)+E(0,-2,16,15,'#728476',ink,.7)+P('M0-14l3 9 10-1-7 7 4 10-10-6-9 6 3-10-7-7 10 1Z',cream,'#395c50',.9)+L('M-20-3Q-20-18-1-21',cream,1.6)));
 const stamp= /virtue|德|renown|prestige|望/.test(k)?'#a55742':'#677e6a';
 return svg(G(T(60,47,1),O(.3,E(0,32,28,6,ink))+P('M-27-27h54v52l-8 6h-46Z','#ac8756',ink,1.1)+R(-27,-27,49,49,cream,ink,3)+R(-22,-22,39,39,'none',stamp,3)+P('M-13-13h26v26h-5V5H0v8h-5V-5h-8ZM0-9v9h8v-9Z',stamp)));
}
