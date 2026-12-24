// Original enamel city-miniatures, time dials and detective pawns.
// Historical shape/material research only (no imported images):
// https://www.parismuseescollections.paris.fr/en/node/97096
// https://www.metmuseum.org/zh/essays/french-art-deco
// No case route, culprit, private answer or inferred character movement is embedded here.
const deep='#172b38',ink='#203943',paper='#f3e5be',metal='#c4ab73',night='#244758',stone='#97a89e',gold='#e7bb69',water='#416c7c',rail='#425b61';
const P=(d,f='none',s='',w=1)=>'<path d="'+d+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const E=(x,y,rx,ry,f,s='',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const R=(x,y,w,h,f,s='',r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"'+(s?' stroke="'+s+'"':'')+'/>';
const L=(d,s=ink,w=1)=>P(d,'none',s,w);
const G=(a,s)=>'<g '+a+'>'+s+'</g>';
const T=(x,y,s=1,r=0)=>'transform="translate('+x+' '+y+') scale('+s+') rotate('+r+')"';
const O=(o,s)=>G('opacity="'+o+'"',s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=(s,v='0 0 120 96')=>'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet" viewBox="'+v+'">'+G('stroke-linecap="round" stroke-linejoin="round"',s)+'</svg>';
const txt=(x,y,s,size=11,c=paper,w=700)=>'<text x="'+x+'" y="'+y+'" font-family="Georgia, system-ui, serif" fill="'+c+'" font-size="'+size+'" font-weight="'+w+'" text-anchor="middle">'+esc(s)+'</text>';
const poly=(p,f,s=ink,w=1)=>P('M'+p.map(x=>x.map(y=>Number(y.toFixed(2))).join(' ')).join('L')+'Z',f,s,w);
// Model faces are projected from local XYZ into a small isometric component, not WebGL.
const xy=(x,y,z=0)=>[60+.76*(x-y),63+.37*(x+y)-z];
function face(p,f,s=ink,w=1){return poly(p.map(q=>xy(...q)),f,s,w)}
function block(x,y,w,d,h,p,z=0){
 const a=[x,y,z],b=[x+w,y,z],c=[x+w,y+d,z],e=[x,y+d,z];
 const A=[x,y,z+h],B=[x+w,y,z+h],C=[x+w,y+d,z+h],D=[x,y+d,z+h];
 return face([A,D,e,a],p[2])+face([D,C,c,e],p[1])+face([B,C,c,b],p[2])+face([A,B,C,D],p[0])+O(.52,L('M'+xy(...A).join(' ')+'L'+xy(...B).join(' ')+'L'+xy(...C).join(' ')+'L'+xy(...D).join(' ')+'Z',paper,.7))+O(.23,L('M'+xy(...D).join(' ')+'L'+xy(...e).join(' ')+'M'+xy(...C).join(' ')+'L'+xy(...c).join(' '),paper,.6));
}
function wallInset(x,y,z,w,h,c,axis='y'){
 const p=axis==='y'?[[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]]:[[x,y,z],[x,y+w,z],[x,y+w,z+h],[x,y,z+h]];
 return face(p,c,'#2b454a',.7)+O(.65,L('M'+xy(...p[2]).join(' ')+'L'+xy(...p[3]).join(' '),paper,.6));
}
const terrain={
 station:['#a5b8ae','#788e89','#506c70'],
 theatre:['#d5c0a0','#b29277','#776d61'],
 bridge:['#a9b1aa','#818e8c','#586e74'],
 dock:['#aeb6a5','#86958a','#526e74'],
 archive:['#b7c4bb','#8a9c94','#576f71'],
 hotel:['#bcb1a6','#a69182','#6f7270'],
 square:['#bdbfa8','#8f9d92','#526c6f'],
 observatory:['#a1b4b4','#708e94','#45626e'],
 garden:['#91ab8d','#628373','#42665f']
};
function plinth(kind,p=terrain[kind]||terrain.square){
 return O(.32,E(60,85,47,7,deep))+
 face([[-42,-31,0],[42,-31,0],[42,31,0],[-42,31,0]],p[1])+
 face([[-42,31,0],[42,31,0],[42,31,6],[-42,31,6]],p[2])+
 face([[42,-31,0],[42,31,0],[42,31,6],[42,-31,6]],p[2])+
 face([[-42,-31,6],[42,-31,6],[42,31,6],[-42,31,6]],p[0])+
 face([[-35,-25,6],[35,-25,6],[35,25,6],[-35,25,6]],kind==='dock'||kind==='bridge'?water:'#9aa998','#8a998d',.5)+O(.40,Array.from({length:5},(_,i)=>L('M'+xy(-35, -20+i*10,6).join(' ')+'L'+xy(35,-20+i*10,6).join(' '),kind==='dock'||kind==='bridge'?'#bdd6cd':'#697d76',.55)).join(''))+O(.60,L('M'+xy(-42,-31,6).join(' ')+'L'+xy(-42,31,6).join(' ')+'L'+xy(42,31,6).join(' '),paper,.9));
}
function stripes(x,y,z,w,count,axis='y',c=gold){
 return Array.from({length:count},(_,i)=>axis==='y'?wallInset(x+i*w/count,y,z,w/count*.49,8,c):wallInset(x,y+i*w/count,z,w/count*.49,8,c,'x')).join('');
}
function station(){
 const p=['#d5c7a7','#918f78','#586c6b'],roof=['#849d9f','#577c83','#325662'];
 return plinth('station')+block(-29,-20,58,28,22,p,6)+stripes(-23,8,13,44,5,'y',gold)+stripes(29,-17,13,23,3,'x',gold)+
 face([[-30,-21,28],[0,-21,43],[30,-21,28],[30,10,28],[0,10,43],[-30,10,28]],roof[1])+
 face([[-30,-21,28],[0,-21,43],[0,10,43],[-30,10,28]],roof[0])+
 face([[0,-21,43],[30,-21,28],[30,10,28],[0,10,43]],roof[2])+
 face([[-30,10,28],[0,10,43],[30,10,28]],p[0])+
 face([[-12,10,28],[0,10,35],[12,10,28]],gold,'#4b716d',.8)+
 block(-11,8,22,13,7,['#d4c6a4','#b7b89d','#6f8781'],6)+
 face([[-1,21,13],[6,21,13],[6,21,22],[-1,21,22]],night)+
 face([[-24,24,6],[31,24,6],[31,28,6],[-24,28,6]],'#5c6864')+
 face([[-27,17,6],[31,17,6],[31,19,6],[-27,19,6]],'#65716a');
}
function theatre(){
 const p=['#e4cca2','#b69a78','#8d7e64'];
 return plinth('theatre')+block(-24,-17,49,28,26,p,6)+
 block(-19,-18,39,25,7,['#c6b68d','#a68764','#786b58'],32)+
 block(-14,-18,28,20,5,['#e1c99a','#a88a68','#796e5d'],39)+
 block(-16,11,32,10,7,['#dba963','#b27c4c','#775e5a'],6)+
 face([[-25,11,20],[25,11,20],[25,17,20],[-25,17,20]],'#c67a55')+
 Array.from({length:4},(_,i)=>face([[-23+i*15,11,11],[-20+i*15,11,11],[-20+i*15,11,30],[-23+i*15,11,30]],'#f1d7a2')).join('')+
 wallInset(-7,11,14,14,11,night)+stripes(25,-15,17,24,3,'x',gold)+
 face([[-17,11,29],[0,11,41],[17,11,29]],'#a44f45')+
 face([[-8,11,30],[0,11,35],[8,11,30]],gold);
}
function archive(){
 const p=['#d3d8cc','#91a49c','#647f7d'];
 return plinth('archive')+block(-29,-17,58,31,20,p,6)+
 block(-21,-14,42,25,12,['#d7dac9','#a7b1a1','#6b8784'],26)+
 block(-8,-9,16,16,9,['#acbeae','#74958b','#496d70'],38)+
 stripes(-24,14,12,48,5,'y',gold)+stripes(29,-15,12,27,4,'x','#dccd88')+
 stripes(-17,11,30,34,4,'y',night)+stripes(21,-11,30,20,3,'x',night)+
 face([[-8,14,6],[8,14,6],[8,14,22],[-8,14,22]],rail)+
 block(-10,14,20,6,3,['#e4dcc0','#acad92','#788b7c'],6)+
 face([[-8,7,46],[8,7,46],[8,7,43],[-8,7,43]],gold);
}
function dock(){
 const crates=['#dbbd7f','#b08651','#806e50'];
 return plinth('dock')+
 face([[-35,-25,6],[35,-25,6],[35,-7,6],[-35,-7,6]],'#95a99d')+
 face([[-35,-8,6],[35,-8,6],[35,-4,6],[-35,-4,6]],'#c6be96')+
 block(-26,-23,28,15,16,['#829d9b','#5f8488','#49656c'],6)+stripes(-23,-8,12,22,3,'y',paper)+
 block(10,-10,8,10,6,crates,6)+block(18,-5,10,9,8,crates,6)+block(7,-19,12,8,10,crates,6)+
 // Crane and mooring forms are scenery, never route evidence.
 P('M25 52L31 19 35 18 56 27 54 30 36 24 32 54Z','#b9a76e',ink,1.3)+L('M54 29v17q0 3-3 3','#e5cf95',1.1)+L('M15 75l-11 1M63 84l22-9M87 66l15-2','#b0ccc2',1.2)+
 P('M45 69L66 61 88 69 70 78 52 78Z','#d6c092',ink,1.1)+P('M45 69L52 78 70 78 88 69 83 76 69 83 52 82Z','#6c6c62',ink,.9)+
 P('M58 68L68 58L76 64L66 71Z','#c5d0b5',ink,.75)+L('M66 71v5',ink,1.1);
}
function bridge(){
 return plinth('bridge')+face([[-35,-25,6],[-24,-25,6],[-24,25,6],[-35,25,6]],stone)+face([[25,-25,6],[35,-25,6],[35,25,6],[25,25,6]],stone)+
 O(.6,L('M19 58q10 2 18-2M34 76q18 3 30-3M72 78q18-2 25-8M88 54l14-3','#b8d0c6',1.8))+
 P('M13 57L13 45 74 15 107 30 107 44 90 53Q82 36 68 42Q59 47 56 69L38 76Q33 61 26 64Q23 65 21 70Z','#91a49e',ink,1.2)+
 P('M13 45L74 15 107 30 45 62Z','#d5c9a6',ink,1.2)+
 L('M16 43L74 13 104 27M43 59l61-30M21 50L79 20','#84958b',1.35)+
 G('stroke="#526e72" stroke-width="1.6"',Array.from({length:7},(_,i)=>P('M'+(15+i*9)+' '+(44-i*4.3)+'v-5')).join(''))+
 G('stroke="#526e72" stroke-width="1.6"',Array.from({length:7},(_,i)=>P('M'+(45+i*9)+' '+(60-i*4.3)+'v-5')).join(''));
}
function hotel(){
 return plinth('hotel')+block(-23,-20,47,32,25,['#d1b99e','#a5907f','#756d65'],6)+
 block(-20,-17,41,28,11,['#c7baa4','#a59784','#6f7974'],31)+
 block(-11,-12,23,16,6,['#bcac97','#928e7f','#647576'],42)+
 stripes(-20,12,13,40,4,'y',gold)+stripes(-20,12,24,40,4,'y',gold)+stripes(24,-18,13,27,3,'x',gold)+stripes(24,-18,24,27,3,'x',gold)+
 stripes(-17,11,34,33,3,'y',night)+
 face([[-12,12,15],[12,12,15],[12,18,15],[-12,18,15]],'#ad6352')+
 wallInset(-7,12,6,14,12,night);
}
function square(){
 return plinth('square')+block(-16,-13,32,26,5,['#d8cda7','#9ea792','#607c75'],6)+
 block(-9,-7,18,14,30,['#c7cbb3','#9cae9a','#5b8180'],11)+
 block(-12,-10,24,20,5,['#d8cda7','#a1ae93','#6f8780'],41)+
 face([[-12,-10,46],[12,-10,46],[0,0,59]],rail)+face([[12,-10,46],[12,10,46],[0,0,59]],night)+face([[12,10,46],[-12,10,46],[0,0,59]],'#8ea69f')+
 E(55,32,6,6,paper,ink,.8)+E(73,32,5.5,5.6,paper,ink,.8)+E(55,32,1,1,rail)+E(73,32,1,1,rail)+
 block(-24,14,15,5,6,['#bc9e67','#8c7959','#666e60'],6)+block(13,-24,14,5,6,['#bc9e67','#8c7959','#666e60'],6);
}
function plaza(){
 return plinth('square')+face([[-31,-22,6],[31,-22,6],[31,22,6],[-31,22,6]],'#c9c5a8')+
 E(60,65,26,13,'#6f8981',ink,1)+P('M34 62v4Q60 85 86 66v-4Z','#9aada4',ink,1)+E(60,62,26,13,'#d7d3b3',ink,1)+E(60,61,20,8,water,ink,.8)+
 P('M55 60l2-12h6l2 12Z','#b7bfaa',ink,.9)+E(60,47,12,4,'#d9d4b1',ink,.8)+L('M60 45q0-16 0 0m-1-4q-7-9-13 8m15-8q8-9 14 8','#e7d79e',1.4)+bench(24,53,.60)+bench(94,55,.60);
}
function garden(){
 return plinth('garden')+face([[-25,-17,6],[25,-17,6],[25,17,6],[-25,17,6]],'#648c7e')+
 face([[-22,-17,7],[22,-17,7],[22,17,7],[-22,17,7]],'#8aaa8e')+
 face([[-4,-17,7],[4,-17,7],[4,17,7],[-4,17,7]],paper)+face([[-22,-3,7],[22,-3,7],[22,3,7],[-22,3,7]],paper)+
 trees();
}
function trees(){return [[25,49],[38,37],[83,56],[86,38]].map(([x,y])=>R(x-1,y,2.5,11,'#6f6954','',.5)+E(x,y-4,8.5,12,'#486b5b',ink,.8)+E(x-3,y-7,5,7,'#769785')).join('')}
function conservatory(){
 return plinth('observatory')+block(-23,-15,46,29,17,['#c0cdad','#91a99d','#537b80'],6)+
 G('',face([[-24,-16,23],[0,-16,40],[24,-16,23],[24,15,23],[0,15,40],[-24,15,23]],'#9dbbb6')+face([[-24,-16,23],[0,-16,40],[0,15,40],[-24,15,23]],'#bdcec0')+face([[0,-16,40],[24,-16,23],[24,15,23],[0,15,40]],'#6d9295')+
 Array.from({length:4},(_,i)=>face([[-23,-12+i*8,24],[0,-12+i*8,40],[24,-12+i*8,24]],'none',rail,.8)).join(''))+
 stripes(-19,14,11,38,4,'y',paper)+stripes(23,-11,11,24,3,'x',paper);
}

function roomShell(accent='#77918b'){
 return plinth('archive')+
 face([[-30,-21,6],[-30,21,6],[-30,21,35],[-30,-21,35]],'#afbbb0',ink,1)+
 face([[-30,-21,6],[29,-21,6],[29,-21,35],[-30,-21,35]],'#c4c5ac',ink,1)+
 face([[-29,-20,6],[28,-20,6],[28,20,6],[-29,20,6]],'#b9b69c',ink,1)+
 L('M18 45L60 63 104 45','#8ea294',.85)+
 face([[-30,-21,31],[29,-21,31],[29,-21,35],[-30,-21,35]],accent)+
 face([[-30,-21,31],[-30,21,31],[-30,21,35],[-30,-21,35]],accent);
}
const cabinet=['#d6c097','#a88f6b','#7e7765'];
const cabinetBlue=['#a8bdb6','#779a9a','#4c747c'];
function bench(x,y,s=1){return G(T(x,y,s),P('M-21-3L15-3 21 3V12L-21 12Z','#ad8f60',ink,1.2)+P('M-21-3L-15-12H17L21-3Z','#ddc89b',ink,1)+L('M-20 9v8m39-8v8M-14-12v-6m29 6v-6M-14-18H15','#4a6a6c',1.8))}
function bookcase(x,y,s=1){return G(T(x,y,s),R(-19,-27,38,48,'#927d59',ink,2)+R(-15,-23,30,40,'#e6d6a7',ink,1)+L('M-15-10H15M-15 3H15M-15 16H15',ink,1.2)+Array.from({length:6},(_,i)=>R(-13+i*4,-21,2.7,10,i%2?'#a5654d':'#567f86','',.3)+R(-13+i*4,-7,2.7,9,i%3?'#8d9e76':'#a5654d','',.3)+R(-13+i*4,6,2.7,9,i%2?'#a4875e':'#65827d','',.3)).join(''))}
function room(k){
 const base=roomShell(),tab=()=>block(-8,-1,23,17,10,cabinet,6);
 switch(k){
 case 'ticket':return base+P('M31 22H88V47H31Z','#527784',ink,1.2)+P('M36 27h46v17H36Z','#e1cd9d',ink,1)+L('M51 27v17M67 27v17','#6f8180',1.4)+block(-24,8,51,9,13,cabinet,6)+P('M42 62h14v7H42Z M60 64h11v7H60Z',paper,ink,.7);
 case 'waiting':return base+bench(58,53,1.3)+bench(44,68,.83)+block(16,-13,6,5,22,cabinetBlue,6);
 case 'kiosk':return plinth('station')+block(-15,-12,30,24,22,cabinetBlue,6)+block(-17,-14,34,28,4,cabinet,28)+
 E(59,26,12,12,paper,ink,1.5)+Array.from({length:8},(_,i)=>G(T(59,26,1,i*45),L('M0-9v2',ink,1))).join('')+E(59,26,1.7,1.7,deep)+block(-4,12,8,8,8,cabinet,6);
 case 'news':return base+block(-18,-2,40,16,19,cabinet,6)+P('M28 26H90L96 34H22Z','#a45b4c',ink,1.2)+P('M26 34H91V39H27Z','#e1c091',ink,1)+
 Array.from({length:4},(_,i)=>P('M'+(32+i*13)+' 43h9v15h-9Z',paper,ink,.8)+L('M'+(34+i*13)+' 47h5m-5 3h5',rail,.6)).join('');
 case 'entry':return base+P('M39 23h42v27H39Z','#718987',ink,1.2)+P('M45 27h12v20H45ZM63 27h12v20H63Z',night,metal,.9)+
 face([[-23,10,6],[23,10,6],[23,21,6],[-23,21,6]],'#d8caa1')+bench(36,70,.62)+bench(86,64,.62);
 case 'exhibit':return base+block(-14,-11,28,17,14,cabinet,6)+P('M46 33L62 26 76 34V53L62 61 46 53Z','#9bb7b7',ink,1)+P('M47 34L62 41 75 34M62 41V61','none',paper,.85)+P('M54 49l8-6 6 6-6 7Z',gold,ink,.7)+block(10,10,12,10,6,cabinet,6);
 case 'corridor':return base+Array.from({length:3},(_,i)=>P('M'+(32+i*20)+' 53v-14q9-17 18 0v14h-5V39q-4-8-8 0v14Z','#637e7e',ink,.8)).join('')+
 face([[-6,-19,6],[6,-19,6],[6,24,6],[-6,24,6]],paper,'#8b988c',.5);
 case 'restore':return base+tab()+P('M42 48l29-8 16 7-32 9Z','#ede0b6',ink,.8)+L('M51 48l18-4m-13 7 16-4',rail,.8)+P('M80 43L84 28h5l5 10-4 4Z',gold,ink,1)+L('M87 30l-3 8m-1 4 9-3',ink,1)+bench(24,64,.68);
 case 'reading':return base+bookcase(34,43,.83)+bookcase(86,41,.77)+tab()+P('M48 51l12-5 10 4 10-5 10 5-19 9Z',paper,ink,1)+L('M70 50l1 9m4-8 8-2',rail,.75);
 case 'tea':return base+E(60,65,25,13,'#8a836c',ink,1)+P('M35 58v5Q60 82 85 63v-5Z','#a98d63',ink,1)+E(60,58,25,13,paper,ink,1)+E(53,55,7,4,night)+P('M46 50H60L57 60H49Z','#d3bd8b',ink,1)+L('M60 51q10 1 0 6',ink,1)+E(69,58,5,3,'#b87a56',ink,.6)+bench(30,53,.54)+bench(88,53,.54);
 case 'gallery':return base+P('M27 22l23-10v21L27 42Z',metal,ink,1)+P('M30 24l17-7v14L30 37Z',night,ink,.8)+P('M32 32l6-8 3 5 4-6v6Z',gold)+P('M60 15L91 28v20L60 34Z',metal,ink,1)+P('M64 20L87 30v13L64 33Z','#75988e',ink,.8)+P('M68 33l7-6 5 6 5-1v6Z',gold)+block(-9,-1,18,15,8,cabinet,6);
 default:return base;
 }
}

function placeKey(place){
 const name=typeof place==='object'&&place?String(place.name??place.label??''):String(place??'');
 const exact={'站厅':'station','售票窗':'ticket','钟亭':'kiosk','候车室':'waiting','栈桥':'bridge','报刊亭':'news','前庭':'entry','展厅':'exhibit','回廊':'corridor','档案室':'archive','修护室':'restore','阅览室':'reading','广场':'square','礼堂':'theatre','茶室':'tea','花房':'observatory','画廊':'gallery','钟楼':'clocktower'};
 if(Object.hasOwn(exact,name))return exact[name];
 const v=typeof place==='object'&&place?String([place.id,place.kind,place.name,place.label,place.type].filter(Boolean).join(' ')):name;
 if(/售票|ticket/i.test(v))return 'ticket';
 if(/钟亭|clockkiosk/i.test(v))return 'kiosk';
 if(/候车|waiting/i.test(v))return 'waiting';
 if(/报刊|新闻|newspaper|newsstand/i.test(v))return 'news';
 if(/前庭|门厅|entrance|vestibule/i.test(v))return 'entry';
 if(/展厅|展柜|exhibit/i.test(v))return 'exhibit';
 if(/回廊|corridor|arcade/i.test(v))return 'corridor';
 if(/档案室|档案馆|archive/i.test(v))return 'archive';
 if(/修护|restore|restoration/i.test(v))return 'restore';
 if(/阅览|library|reading/i.test(v))return 'reading';
 if(/茶室|cafe|teahouse/i.test(v))return 'tea';
 if(/花房|greenhouse|conservatory/i.test(v))return 'observatory';
 if(/画廊|gallery/i.test(v))return 'gallery';
 if(/钟楼|clocktower/i.test(v))return 'clocktower';
 if(/station|rail|train|站厅|车站|车库|站台|铁路/i.test(v))return 'station';
 if(/theat|opera|stage|auditorium|礼堂|剧|歌剧|演出/i.test(v))return 'theatre';
 if(/bridge|pont|桥|栈道/i.test(v))return 'bridge';
 if(/dock|harbo[u]?r|pier|port|quay|船|港|码头|渡口/i.test(v))return 'dock';
 if(/archive|library|hall|bureau|office|档案|图书|档案馆|博物|市政|馆|办公楼/i.test(v))return 'archive';
 if(/hotel|inn|residen|cafe|旅馆|酒店|咖啡|公馆/i.test(v))return 'hotel';
 if(/garden|park|yard|公园|庭院|花园/i.test(v))return 'garden';
 if(/observ|glass|conservatory|greenhouse|钟楼|天文|温室/i.test(v))return 'observatory';
 if(/plaza|square|market|广场|街市|集市|市集/i.test(v))return 'square';
 return 'square';
}
const placeForms={station,theatre,bridge,dock,archive,hotel,square:plaza,garden,observatory:conservatory,clocktower:square,ticket:()=>room('ticket'),kiosk:()=>room('kiosk'),waiting:()=>room('waiting'),news:()=>room('news'),entry:()=>room('entry'),exhibit:()=>room('exhibit'),corridor:()=>room('corridor'),restore:()=>room('restore'),reading:()=>room('reading'),tea:()=>room('tea'),gallery:()=>room('gallery')};
export function placeArt(place){return svg(placeForms[placeKey(place)]());}
const tones=[['#ad684e','#d0ac87'],['#647f83','#b8c5ad'],['#a68d52','#e4cf9c'],['#896c86','#dbc6bc'],['#63846c','#bdcba5'],['#9b7b64','#d7bea0']];
const indexOf=(n)=>typeof n==='number'&&Number.isFinite(n)?Math.abs(Math.trunc(n))%6:[...String(n??'')].reduce((a,x)=>(Math.imul(a,31)+x.codePointAt(0))>>>0,0)%6;
function profile(i){
 const [coat,edge]=tones[i],hats=[
 P('M36 26Q29 9 44 8h18Q73 12 64 26Z',deep,edge,.9),
 P('M34 24Q33 9 50 8q16 1 16 18Z',coat,deep,1),
 P('M35 24L36 7 64 7 65 24Z',deep,edge,1),
 P('M35 31Q20 16 38 10Q60-1 69 20L65 30Z',coat,deep,1),
 P('M31 27Q27 10 50 6q17 4 19 20L51 23Z',coat,deep,1),
 P('M34 30Q25 11 51 7Q75 11 65 30Z',deep,edge,1)
 ];
 return P('M17 72v-14Q18 47 37 40L50 47 63 40Q82 47 83 58V72Z',coat,deep,1.7)+
 P('M22 68L30 52l10-9 10 19 10-19 13 9 5 16Z',edge,deep,1.05)+
 P('M38 43l12 7 12-7-12 19Z',deep)+P('M50 50l4 7-4 10-4-10Z',gold)+
 E(50,32,13,16,'#c6ae88',ink,1.1)+hats[i]+P('M26 25Q50 20 74 25L69 29Q50 26 30 30Z',coat,deep,1.4)+L('M38 24q13-3 25 0',edge,.8)+
 (i===1||i===4?L('M39 31h9v4h-9ZM52 31h9v4h-9ZM48 32h4',deep,1):L('M43 31l4-1m7 0 3 1',deep,1));
}
export function personArt(person,index){
 const i=indexOf(index??(person&&typeof person==='object'?person.index??person.id:person)),[coat,edge]=tones[i];
 return svg(O(.34,E(50,86,34,6,deep))+R(12,7,76,71,ink,metal,4)+R(17,12,66,61,coat,edge,3)+E(50,37,26,25,night)+profile(i)+
 P('M17 13L28 13 26 16H20v7l-3 2ZM83 13H72L74 16h6v7l3 2Z',edge)+
 P('M17 66L50 75 83 66 83 79 50 85 17 79Z',deep,metal,1.1)+
 Array.from({length:i+1},(_,k)=>R(50-(i+1)*3+k*6,76,3,2.8,edge,'',.8)).join(''),'0 0 100 94');
}
function dialPhase(time){
 const raw=typeof time==='object'&&time?time.slot??time.index??time.period??time.time??time.id??time.label:time;
 if(typeof raw==='number'&&Number.isInteger(raw))return {phase:raw>=1&&raw<=6?raw-1:raw===0?0:null,text:raw>=0&&raw<=6?String(raw):''};
 const s=String(raw??'').trim();
 if(/^\d{1,2}:\d{2}$/.test(s)&&Number(s.split(':')[0])<24&&Number(s.split(':')[1])<60){
 const [h,m]=s.split(':').map(Number);return {phase:null,text:s,hour:(h%12+m/60)*30,minute:m*6};
 }
 const m=s.match(/^T?([1-6])(?:时段|期)?$/i);
 return {phase:m?Number(m[1])-1:null,text:m?m[1]:''};
}
export function clockArt(time){
 const t=dialPhase(time),marks=Array.from({length:6},(_,i)=>{
 const a=i*Math.PI/3-Math.PI/2,x=48+Math.cos(a)*24,y=45+Math.sin(a)*24;
 return E(x,y,5.6,5.6,i===t.phase?gold:rail,metal,.8)+(i===t.phase?E(x,y,2.1,2.1,deep):'');
 }).join('');
 const pointer=t.hour!=null?G(T(48,45,1,t.hour),L('M0 3V-17',deep,3))+G(T(48,45,1,t.minute),L('M0 3V-23',deep,1.5)):t.phase!=null?G(T(48,45,1,t.phase*60),P('M-3 2L0-20 3 2Z',gold,deep,.65)):'';
 return svg(O(.32,E(48,86,36,5,deep))+E(48,48,38,39,deep,metal,1.6)+E(48,45,36,36,'#8c7851',metal,2)+E(48,45,31,31,paper,ink,1.1)+E(48,45,28.4,28.4,'none','#aa9461',.55)+O(.66,L('M20 31Q31 12 47 10M65 77q17-10 19-24',paper,1.6))+marks+pointer+E(48,45,3.4,3.4,gold,deep,1.1)+
 (t.text?R(31,77,34,13,deep,metal,2)+txt(48,86,t.text,9,paper):''),'0 0 96 92');
}
export function markerArt(kind,index=0){
 const k=String(kind??'').toLowerCase(),i=indexOf(index),[coat,edge]=tones[i];let mark='?';
 if(/unknown|unconfirmed|maybe|unset|未知|待定|未确认|不确定/.test(k))mark='?';
 else if(/no|false|exclude|排除|否|不在|absent/.test(k))mark='×';
 else if(/confirm|yes|true|located|确定|是|有|match|known|hit/.test(k))mark='✓';
 else if(/private|secret|lock|私有/.test(k))mark='◇';
 else if(/public|share|共享|公开/.test(k))mark='↔';
 return svg(O(.30,E(48,78,29,7,deep))+E(48,53,32,32,deep,metal,1)+E(48,48,33,32,coat,metal,2)+E(48,48,27,27,'none',edge,1.3)+O(.75,L('M21 36Q29 18 48 17M57 79q15-4 22-15',paper,1.25))+txt(48,59,mark,31,paper),'0 0 96 96');
}
export function ticketArt(){return svg(P('M7 18h106v22q-12 7 0 15v23H7V55q12-8 0-15Z','#e9d6a7',ink,1.35)+L('M31 19v58',ink,1.1)+P('M42 29h61v36H42Z','none',metal,.85)+P('M55 51h22l-4-11H59ZM52 55h29v5H52Z',rail,ink,.9)+E(58,61,3,3,ink)+E(75,61,3,3,ink)+L('M14 27h10M14 32h10M14 37h10M14 61h10M14 66h10',rail,1))}
export function streetArt(){
 // Stylized scenic city montage, NOT the case map or a possible movement graph.
 const sky=R(0,0,120,96,night)+O(.76,E(91,16,11,11,gold))+
 P('M0 57V35h13V23h6v13h12V21h16v9h6v-6h15v24h10V24h17v9h15V20h10v37Z','#405d65')+
 P('M0 62Q60 56 120 60V95H0Z',water)+O(.48,L('M4 70h32M57 70h40M0 79h21M91 83h27',metal,1.2));
 return svg(sky+G(T(-6,10,.54),archive())+G(T(43,6,.58),station())+G(T(68,44,.43),bridge())+
 G(T(4,38,.33),theatre())+G(T(36,44,.38),dock()));
}
