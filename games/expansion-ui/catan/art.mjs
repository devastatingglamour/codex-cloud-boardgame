// Original landscape miniatures and tactile resource / wooden game-piece icons.
// Public component reference only: https://www.catan.com/catan
// Physical component vocabulary: https://www.catan.com/sites/default/files/2024-01/Rules%203D-CATAN.pdf
// No imported commercial art. This module never chooses route, vertex, tile, port or secret card positions.
const ink='#344843',cream='#f7e9bf',gold='#d6ad65',wood='#a2794b',sea='#6ea0af',stone='#899b98';
const P=(d,f='none',s='',w=1)=>'<path d="'+d+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const E=(x,y,rx,ry,f,s='',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const R=(x,y,w,h,f,s='',r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"'+(s?' stroke="'+s+'"':'')+'/>';
const G=(a,s)=>'<g '+a+'>'+s+'</g>';
const T=(x,y,s=1,r=0)=>'transform="translate('+x+' '+y+') scale('+s+') rotate('+r+')"';
const O=(o,s)=>G('opacity="'+o+'"',s);
const L=(d,s=ink,w=1)=>P(d,'none',s,w);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt=(x,y,n,size=10,c=ink,w=700)=>'<text x="'+x+'" y="'+y+'" font-family="system-ui,sans-serif" font-size="'+size+'" fill="'+c+'" font-weight="'+w+'" text-anchor="middle">'+esc(n)+'</text>';
const svg=(s,v='0 0 104 120')=>'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" viewBox="'+v+'" preserveAspectRatio="xMidYMid meet">'+G('stroke-linecap="round" stroke-linejoin="round"',s)+'</svg>';
const tones={wood:['#9ab98c','#729577','#4e7862','#c4d397'],brick:['#d2a17f','#b87d64','#935944','#ecd2a0'],wool:['#bdcd99','#9fb784','#7c9e78','#e2e3af'],grain:['#dfc77f','#c6a45d','#a78b50','#f2df9c'],ore:['#aebeb9','#8c9e9f','#677d85','#d1dbcf'],desert:['#e2c798','#caa873','#ae8b5e','#f1dbad']};
function typeOf(t){
 const raw=String(typeof t==='object'&&t?(t.type??t.resource??t.kind??''):t??'').toLowerCase();
 const a={forest:'wood',lumber:'wood',hills:'brick',hill:'brick',pasture:'wool',sheep:'wool',fields:'grain',field:'grain',wheat:'grain',mountains:'ore',mountain:'ore',stone:'ore','森林':'wood','林地':'wood','丘陵':'brick','牧场':'wool','草场':'wool','田地':'grain','农田':'grain','山地':'ore','矿石':'ore','沙漠':'desert'};
 return Object.hasOwn(tones,raw)?raw:Object.hasOwn(a,raw)?a[raw]:null;
}
function landBase(t){
 const [a,b,c,h]=tones[t];
 return P('M52 1L103 30V90L52 119 1 90V30Z',c,ink,1)+P('M52 2L102 30V87L52 113 2 87V30Z',a,ink,.9)+
 P('M2 68Q29 47 52 57Q81 42 102 61V87L52 113 2 87Z',b)+
 O(.52,L('M5 84L52 108 99 84',h,1.4))+O(.62,L('M8 30L52 6 96 30',h,.8))+O(.45,L('M4 90L52 116 99 90M6 33L52 8 98 33',h,.65))+O(.34,L('M10 75q20-8 33-5m22-8q16-6 28-3',h,1.1));
}
function pine(x,y,s=1){
 return G(T(x,y,s),O(.27,E(0,13,14,4,ink))+P('M-2 2h4v12h-4Z','#98784f',ink,.6)+P('M0-24L-12-6-8-6-17 7-8 6-15 13Q0 18 15 13L8 6 17 7 8-6 12-6Z','#4d8667',ink,.9)+
 P('M0-24L-12-6-8-6-17 7-8 6-15 13 0 14Z','#8db381')+O(.75,L('M-6-9q4 3 8 1M-12 6q7 5 12 2m4 1 5-2','#d3e2b2',.7))+L('M-10 0L0 3l10-1m-18 6 8 3 8-2','#bed5a5',.85));
}
function decid(x,y,s=1){
 return G(T(x,y,s),O(.23,E(0,11,17,5,ink))+P('M-3-2H3V13H-3Z','#9a734a',ink,.7)+P('M-15 2Q-23-10-9-15Q-4-28 9-17Q20-20 21-5Q26 10 10 12Q-5 16-15 2Z','#6d9e72',ink,1)+
 P('M-10-15Q-4-27 9-17Q3-6-9-5Q-16-7-10-15Z','#adc495')+L('M-10 5q11 5 22-1','#bbcf94',.85));
}
function rock(x,y,s=1){
 return G(T(x,y,s),O(.3,E(0,7,21,4,ink))+P('M-23 8L-10-5 1-24 12-12 25 9 2 15Z','#a5b6b6',ink,1.1)+P('M1-24L11-1 25 9 2 15Z','#718b92')+
 P('M-10-6L1-24 12-12 6-11 1-15-4-8Z','#e4e8d2',ink,.65)+O(.55,L('M-15 2l8-8 4 6 6-6M8 5l8 6',cream,.8))+L('M-12 3L-1 10 6 7M11 4l8 5','#ced9ce',.9));
}
function log(x,y,s=1,r=0){
 return G(T(x,y,s,r),O(.3,E(0,9,21,4,ink))+P('M-18-7H14V8H-18Z','#9f7750',ink,.9)+P('M-18-7L-13-10H14L22-5H-11Z','#cdab72',ink,.85)+E(15,0,8,9,'#d9bb82',ink,.8)+E(15,0,4.7,6,'none','#9c774b',.9)+E(15,0,1.8,2.4,'#9c774b')+L('M-16-3H8M-16 3H8','#6f563e',.7)+O(.73,L('M-15-5H6M-14 6H6','#e7c98e',.65)));
}
function bricks(x,y,s=1){
 return G(T(x,y,s),O(.28,E(0,11,22,4,ink))+P('M-21-2L-7-9 12-5 23 1 23 10 3 15-21 7Z','#995d49',ink,1)+
 P('M-21-2L-7-9 12-5 23 1 3 7Z','#d19673',ink,.85)+P('M-20 7L3 15V7L-20-2Z','#b8795c')+
 P('M-3-10L10-16 24-12 24-3 10 2-3-1Z','#ac6a52',ink,1)+P('M-3-10L10-16 24-12 10-6Z','#e1aa83',ink,.7)+L('M10-6V2','#844d3b',.8));
}
function sheep(x,y,s=1){
 return G(T(x,y,s),O(.25,E(0,12,18,4,ink))+L('M-13 5v10m9-8v8m11-7v7m6-10v10','#76644b',1.9)+
 P('M-18 1Q-25-9-14-11q3-8 11-6q7-6 13 0q12-3 12 8Q30 1 18 7q-4 8-13 5-8 6-13-1Q-21 13-18 1Z','#eee6c8',ink,1.05)+
 P('M14-8Q24-13 29-4L28 4 22 7 14 2Z','#8e8771',ink,1)+E(25,-2,1.45,1.45,ink)+P('M18-8l-6-4 1 7 6 1Z','#a0a08b')+L('M-11-8q3-4 6 0m5-3q3-4 6 0m-15 12q4-4 7 0', '#cbbc99',.8));
}
function wheat(x,y,s=1){
 return G(T(x,y,s),L('M0 16V-15M-11 16L-13-8M11 16L13-10','#876737',1.45)+
 Array.from({length:4},(_,i)=>E(-3,-13+i*5,3,4.1,'#e6bc6d','#957844',.7)+E(3,-15+i*5,3,4.1,'#f5d995','#957844',.7)).join('')+
 E(-13,-7,3.5,7,'#d8b160','#997b45',.65)+E(13,-8,3.5,7,'#d8b160','#997b45',.65));
}
function dune(x,y,s=1){
 return G(T(x,y,s),P('M-30 9Q-18-4-4-6Q7-21 20-9L31 9 0 14Z','#dfbd85',ink,.7)+
 P('M-4-6Q7-21 20-9L31 9Q12 7-1 3Z','#f2d49d')+L('M-24 8Q0-1 22 6M-13 12q11-5 22-3','#b39767',.85));
}
function kiln(x,y,s=1){
 return G(T(x,y,s),O(.26,E(0,11,20,4,ink))+P('M-17-3Q-15-19 1-20Q16-18 17-3v14H-17Z','#bd7d5d',ink,1)+P('M5-18Q17-15 17-3v14H5Z','#a36750')+
 P('M-6 10V1q6-13 12 0v9Z','#765145',ink,1)+P('M-4 10V3q4-8 8 0v7Z','#dfb05f')+
 L('M-12-8Q1-11 12-8M-15-2Q1-5 15-2M-14 4H-8M8 4h6','#e4b98b',.85));
}
const mini={wood:log,brick:bricks,wool:sheep,grain:wheat,ore:rock};
export function terrainArt(terrain){
 const t=typeOf(terrain)||'desert',b=landBase(t);let a='';
 if(t==='wood')a=pine(25,46,.8)+decid(50,31,.75)+pine(77,48,.86)+decid(26,74,.67)+pine(70,78,.76)+log(49,96,.58,7);
 if(t==='brick')a=P('M8 60L23 43 38 50 52 26 73 40 95 58 86 73 34 74Z','#c38a6b',ink,.65)+P('M52 26L62 54 86 73 95 58 73 40Z','#a96e58')+L('M13 59l18-5 7 3 11-9m18 3 14 10','#e6bd91',1)+kiln(28,79,.66)+bricks(69,90,.74)+bricks(78,67,.4);
 if(t==='wool')a=O(.85,P('M9 56Q34 31 54 46Q79 24 96 51V76Q50 63 9 77Z','#b4cd99'))+L('M10 67q22-17 44-9T93 55m-74 27q26-11 46 0','#d4deaa',1.2)+sheep(33,50,.66)+sheep(70,73,.65)+sheep(45,94,.46);
 if(t==='grain')a=P('M8 45L52 22 96 45 80 83 52 104 22 83Z','#dcb461',ink,.6)+Array.from({length:7},(_,i)=>L('M'+(12+i*11)+' '+(46-i*.5)+'Q'+(35+i*5)+' '+(76+i*.4)+' '+(34+i*5)+' '+(94-i*.6),'#a68a4a',.8)).join('')+wheat(29,43,.67)+wheat(76,56,.78)+wheat(35,83,.62)+wheat(72,92,.46);
 if(t==='ore')a=rock(31,50,.87)+rock(68,51,.96)+rock(69,78,.85)+rock(33,90,.62)+P('M46 94L53 78 57 91 65 93 57 99Z','#c7d4c9',ink,.65);
 if(t==='desert')a=dune(52,41,1.12)+dune(31,69,.91)+dune(70,80,.86)+O(.6,L('M16 45l20-6m31 2 16 2M25 86q16 9 28 7m14-3 13-5','#fff0bd',1.1))+P('M48 97l5-6 6 1 3 6-7 4Z','#ae997b',ink,.6);
 return svg(b+G('transform="translate(0 -2)"',a));
}
export function resourceArt(resource){
 const t=typeOf(resource);if(!t||!mini[t])return svg(R(6,7,76,68,'#e1d3ac',ink,4)+txt(44,46,'?',24,ink),'0 0 88 82');
 const [a,b,c,h]=tones[t];
 return svg(O(.23,E(44,72,34,5,ink))+R(5,5,78,68,'#e9d9b2',ink,3)+R(9,9,70,61,a,c,2)+O(.6,L('M11 19V11H77M11 68h66',cream,1.1))+O(.45,E(44,48,34,19,h))+G(T(44,42,1.28),mini[t](0,0,1))+P('M13 63H75V68H13Z',b)+P('M39 65l5-4 5 4-5 4Z',cream),'0 0 88 82');
}
const playerColors=[['#c97858','#e8b297','#a15548'],['#658eaf','#acc6d4','#466d8c'],['#d2a358','#f1d69a','#9e743d'],['#799d79','#c0d6aa','#527b65']];
const seatIndex=i=>typeof i==='number'&&Number.isInteger(i)?Math.abs(i)%4:[...String(i??'')].reduce((a,x)=>(Math.imul(a,31)+x.codePointAt(0))>>>0,0)%4;
function home(x,y,s,i){
 const [a,h,d]=playerColors[i];
 return G(T(x,y,s),O(.20,E(0,11,21,4,ink))+P('M-19-6L-4-21 15-8 15 11-19 11Z',a,ink,1.1)+P('M15-8L23-13 23 5 15 11Z',d,ink,1)+P('M-23-7L-4-25 20-9 15-5-4-19-19-4Z',h,ink,1.1)+P('M-4-25L4-28 27-12 20-9Z',d,ink,.8)+
 R(-7,-2,8,13,d,ink,1)+R(-16,-2,5,6,h,ink,.6)+R(7,-2,5,6,h,ink,.6)+L('M-18 8H14M-15 6l1 1m23-2h3M-18-4L-4-17 14-5',h,.9));
}
function seatShape(i,x,y,s=1,f=cream){
 return G(T(x,y,s),[E(0,0,3.6,3.6,f),P('M0-4L4 4H-4Z',f),R(-3.4,-3.4,6.8,6.8,f,'',.4),P('M0-5L4 0 0 5-4 0Z',f)][i]);
}
export function settlementArt(seat,city=false){
 const i=seatIndex(seat),b=city===true||city==='city',[a,h,d]=playerColors[i];
 const cityBody=P('M11 22L24 9 35 21 48 4 61 20V54H11Z',a,ink,1.5)+P('M61 20L69 15 69 49 61 54Z',d,ink,1.1)+P('M7 22L24 5 39 21 34 24 24 12 12 25Z',h,ink,1.2)+P('M34 21L48 0 65 18 60 22 48 9 39 24Z',h,ink,1.2)+R(20,31,8,11,h,ink,1)+R(43,23,8,12,h,ink,1)+R(33,39,10,15,d,ink,1)+R(13,47,15,4,d)+R(49,47,10,4,d);
 return svg(O(.32,E(36,59,30,4,ink))+(b?cityBody:home(34,40,1.24,i))+seatShape(i,36,b?33:47,.92,cream),'0 0 72 64');
}
export function roadArt(seat){
 const i=seatIndex(seat),[a,h,d]=playerColors[i];
 return svg(O(.27,R(7,10,88,12,ink,'',3))+P('M5 7H95L98 10V18L95 20H5L2 18V10Z',d,ink,1)+R(4,5,92,12,a,ink,2)+P('M7 6H93V9H7Z',h)+
 Array.from({length:3},(_,j)=>seatShape(i,21+j*29,12,.75,h)).join('')+L('M8 14H92',d,.8)+O(.45,L('M8 10Q23 7 42 9M59 16q14-4 28-2',h,.6)),'0 0 100 25');
}
export function robberArt(){
 // Neutral carved game pawn; symbolic silhouette only.
 return svg(O(.3,E(36,62,25,5,ink))+E(36,58,25,7,'#283d3d',ink,1.25)+P('M12 53Q13 35 29 27Q22 20 24 12Q27 2 36 2Q45 2 48 12Q50 20 43 27Q59 35 60 53Q36 65 12 53Z','#465551',ink,1.4)+
 P('M26 29Q21 42 19 51Q27 55 35 55V28Z','#65716a')+P('M26 14Q36 9 46 14L41 20H31Z','#ccb77e')+L('M18 53Q36 60 54 53','#889487',1.2),'0 0 72 70');
}
export function numberArt(number){
 const n=typeof number==='object'&&number?number.number:number;
 const valid=typeof n==='number'&&Number.isInteger(n)&&n>=2&&n<=12&&n!==7;
 const hot=valid&&(n===6||n===8),dots=valid?6-Math.abs(7-n):0,c=hot?'#a54740':ink;
 return svg(O(.27,E(36,64,29,5,ink))+E(36,36,28,28,'#a88957',ink,1.2)+E(36,32,30,29,'#efe0ac',ink,1.4)+E(36,32,25,24,'none','#b79d6b',1)+O(.66,L('M10 26Q17 9 36 7M49 56q13-7 15-20',cream,1.35))+
 (valid?txt(36,38,n,22,c,850)+Array.from({length:dots},(_,i)=>E(36-(dots-1)*3.4+i*6.8,48,1.75,1.75,c)).join(''):''),
 '0 0 72 72');
}
function boat(x,y,s=1){
 return G(T(x,y,s),O(.26,E(0,13,20,3,ink))+P('M-22 4H22L12 14H-13Z','#a7754e',ink,1)+P('M-3 3V-25L17 2Z','#ede1bb',ink,1)+P('M-6-22L-18 2H-6Z','#b5c8b5',ink,.8)+L('M-4-26V5',ink,1.15));
}
export function portArt(port){
 const t=typeOf(port),rate=port?.rate??port?.ratio,display=rate===2?'2:1':rate===3?'3:1':'';
 return svg(O(.29,E(50,73,43,6,ink))+P('M6 20L50 1 94 20V62L50 84 6 62Z','#91b8bd',ink,1)+
 O(.65,L('M12 32q18-6 27 0m30 7 22-7M13 58l26-7m36 2 13-4',cream,1.3))+
 P('M12 15L29 8 63 39 47 47Z','#ba935e',ink,1.2)+Array.from({length:5},(_,i)=>L('M'+(13+i*7)+' '+(15+i*6)+'l16-7','#795d40',.75)).join('')+boat(72,43,.74)+
 R(16,52,68,23,'#eee0b6',ink,3)+
 (t&&mini[t]?G(T(36,64,.48),mini[t](0,0,1)):P('M25 60l8-5 8 5v8l-8 5-8-5Z','#658e8c',ink,1))+
 txt(64,67,display,13,ink,820),'0 0 100 88');
}
export function diceArt(n){
 if(typeof n!=='number'||!Number.isInteger(n)||n<1||n>6)return svg(R(5,5,54,54,'#e2d8ae',ink,8),'0 0 64 64');
 const sets={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[-1,1],[1,-1],[1,1]],5:[[-1,-1],[-1,1],[1,-1],[1,1],[0,0]],6:[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]};
 return svg(O(.28,R(8,11,51,51,ink,'',9))+R(5,7,53,53,'#bba473',ink,8)+R(5,4,51,51,'#f1e3bc',ink,8)+R(8,7,45,45,'#f7eac8','',6)+O(.72,L('M9 17V13Q9 8 15 8H44M11 51h35',cream,1.3))+sets[n].map(([x,y])=>E(30+x*13,29+y*13,3.8,3.8,ink)).join(''),'0 0 64 64');
}
const devTypes=new Set(['knight','road-building','year-of-plenty','monopoly','victory-point']);
export function backArt(){
 return svg(O(.3,R(10,11,66,89,ink,'',3))+R(5,4,68,89,'#708982',ink,3)+R(9,8,60,81,'none','#e5d3a0',2)+P('M39 20L62 34V61L39 75 16 61V34Z','#45675f',cream,1.2)+
 P('M39 26L57 37V57L39 69 21 57V37Z','#87a396',cream,.8)+P('M39 31l12 16-12 16-12-16Z','#ddc28e',ink,.9)+E(39,47,4,4,cream),'0 0 82 100');
}
export function developmentArt(card){
 const t=typeof card==='string'?card:card?.type;
 if(!devTypes.has(t)||card?.visible===false)return backArt();
 let a='';
 if(t==='knight')a=P('M23 28L45 20 67 28 63 51 45 65 27 51Z','#729a8a',ink,1.25)+P('M45 25L60 31 57 48 45 57Z','#adbfac')+P('M45 31l4 10h10l-8 6 4 10-10-6-10 6 3-10-8-6h10Z',cream,ink,.8);
 if(t==='road-building')a=P('M18 76Q31 53 55 45Q69 39 68 21L78 24Q78 51 59 59Q37 68 32 78Z','#b89063',ink,1.15)+L('M24 76Q38 54 56 51Q75 45 73 24','#e8d6a3',1.15)+home(24,35,.54,0)+home(64,70,.52,1);
 if(t==='year-of-plenty')a=G(T(37,43,.93),wheat(0,0,1))+G(T(57,60,.75),rock(0,0,1))+G(T(24,65,.65),log(0,0,1));
 if(t==='monopoly')a=G(T(33,48,.8),bricks(0,0,1))+G(T(56,58,.7),bricks(0,0,1))+P('M20 26H70L62 39H28Z','#d6b077',ink,1)+L('M25 30H65M29 34H61',cream,.8);
 if(t==='victory-point')a=P('M16 62L45 29 74 62V70H16Z','#b89b6f',ink,1)+P('M18 62H72L45 21Z','#dde0be',ink,1)+R(26,52,38,17,'#95aba1',ink,1)+P('M39 66V51q6-10 12 0v15Z','#4c6c67',ink,1)+E(45,34,4.5,4.5,gold,ink,.7);
 return svg(R(4,4,74,91,'#efe1b6',ink,3)+R(8,8,66,83,'none','#a68f64',2)+P('M13 21L41 11 69 21V73L41 84 13 73Z','#cfdbc2','#9cae91',1)+
 G('transform="translate(-4 -1)"',a)+P('M15 84H67V88H15Z','#a68e65')+P('M37 86L41 82 45 86 41 90Z',cream),'0 0 82 100');
}
