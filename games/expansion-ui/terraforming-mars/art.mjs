// Original lightweight Martian landscape, civic structures and scientific-resource pieces.
// Mars geological context only: https://science.nasa.gov/mars/facts/
// Public component theme only: https://strongholdgames.com/our-games/terraforming-mars/
// No commercial card art, company logo, hidden deck/order or simulated real map.
const ink='#293d43',cream='#f4dfac',steel='#aabfc1',gold='#d5ad60',rock='#bd8867',race='#a56d57',blue='#629cb0',green='#84b483';
const P=(d,f='none',s='',w=1)=>'<path d="'+d+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const E=(x,y,rx,ry,f,s='',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const R=(x,y,w,h,f,s='',r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"'+(s?' stroke="'+s+'"':'')+'/>';
const G=(a,s)=>'<g '+a+'>'+s+'</g>';
const T=(x,y,s=1,r=0)=>'transform="translate('+x+' '+y+') scale('+s+') rotate('+r+')"';
const O=(o,s)=>G('opacity="'+o+'"',s);
const L=(d,s=ink,w=1)=>P(d,'none',s,w);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt=(x,y,v,size=10,c=cream,w=700)=>'<text x="'+x+'" y="'+y+'" font-family="system-ui,sans-serif" font-size="'+size+'" fill="'+c+'" font-weight="'+w+'" text-anchor="middle">'+esc(v)+'</text>';
const svg=(s,v='0 0 104 120')=>'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" overflow="hidden" viewBox="'+v+'" preserveAspectRatio="xMidYMid meet">'+G('stroke-linecap="round" stroke-linejoin="round"',s)+'</svg>';
const hex='M52 1L103 30V90L52 119 1 90V30Z';
const hexIn='M52 5L99 32V88L52 114 5 88V32Z';
const hash=x=>[...String(x??'')].reduce((a,c)=>(Math.imul(a,31)+c.codePointAt(0))>>>0,17);
const resourcePalette={money:['#e3bf78','#aa8246'],steel:['#a8b7bf','#6b808f'],titanium:['#8eb9c9','#527b95'],plants:['#b0d298','#71996d'],energy:['#e5c789','#b88e4d'],heat:['#dc9b79','#a75e51'],draw:['#bcc2cc','#727f98']};
function coin(x,y,s=1){return G(T(x,y,s),O(.24,E(0,11,23,6,ink))+E(0,4,20,17,'#8f6b38',ink,1)+E(0,0,22,18,'#d9b86b',ink,1.2)+E(0,0,17,13,'#ecd49a','#977642',1)+txt(0,5,'M',17,ink,850));}
function beam(x,y,s=1){return G(T(x,y,s),O(.27,E(0,14,22,5,ink))+P('M-24-8L13-14 24-8V12L13 17-24 9Z','#71858d',ink,1.1)+P('M-24-8L13-14 24-8-13-1Z','#cbd0cb',ink,.9)+P('M-24 9L-13 2V-1L24-8V-4L-4 2V9L24 4V12L13 17-24 9Z','#8fa1a9',ink,.75)+L('M-13 2l9 0m0 7 28-5','#dce3d6',1.1)+O(.62,L('M-18-7L11-12 20-8M-12 0l22-5',cream,.85)));}
function titanium(x,y,s=1){return G(T(x,y,s),O(.24,E(0,15,23,5,ink))+P('M-21 8L-14-11 7-17 20-8 24 10 4 17Z','#a3c8d0',ink,1.2)+P('M7-17L7 2 24 10 4 17 7 2-21 8-14-11Z','#527f96',ink,.8)+P('M-14-11L7-17 7 2-21 8Z','#d3dfd8')+L('M-13-9L0-12','#e0eee1',1.1));}
function leaf(x,y,s=1,r=0){return G(T(x,y,s,r),P('M-3 14Q-22 6-18-10Q-8-12-1-6Q6-23 23-20Q24-3 10 7Z','#719f70',ink,1.15)+P('M-3 14Q0-3 23-20Q14-3 10 7Z','#b2d18d')+L('M-10 1L-2 8M0 5L10-10M5-3l-5-7',cream,1));}
function bolt(x,y,s=1){return G(T(x,y,s),P('M5-24L-21 4H-4L-10 24 22-7H4Z','#edd18a',ink,1.25)+P('M5-24L4-7 22-7-10 24-4 4-21 4Z','#bd9557')+L('M4-18L-13 1H0',cream,1.1));}
function sun(x,y,s=1){return G(T(x,y,s),Array.from({length:8},(_,i)=>G(T(0,0,1,i*45),P('M-4-12L0-23 4-12Z','#d78a68',ink,.7))).join('')+E(0,0,14,14,'#edbe8c',ink,1.1)+E(0,0,9,9,'#b96f56',ink,.9)+E(-2,-3,4,4,'#f5d4a5'))}
function cards(x,y,s=1){return G(T(x,y,s),O(.24,R(-16,-21,34,39,ink,'',3))+G(T(-17,-18,.9,-14),R(0,0,34,40,'#869aab',ink,2))+G(T(-13,-21,1,8),R(0,0,34,40,'#d0d7d0',ink,2)+R(3,3,28,34,'#a4b4b6',ink,1)+P('M7 9H27V24H7Z','#657f8a',ink,.7)+L('M7 28h20M7 31h14',cream,1)));}
const resourceForms={money:coin,steel:beam,titanium,plants:leaf,energy:bolt,heat:sun,draw:cards};
const normalizeResource=k=>{const raw=String(typeof k==='object'&&k?k.resource??k.kind??k.type??'':k??'').toLowerCase(),aliases={mc:'money',megacredits:'money','m€':'money',plant:'plants',power:'energy',card:'draw','钢铁':'steel','钛':'titanium','植物':'plants','能源':'energy','热量':'heat','钱':'money'};return Object.hasOwn(resourceForms,raw)?raw:aliases[raw]||null;};
function res(k,x,y,s=1){return resourceForms[k]?resourceForms[k](x,y,s):''}
export function resourceArt(kind){
 const k=normalizeResource(kind),p=resourcePalette[k]||['#afb3a7','#788477'];
 return svg(O(.25,E(37,67,27,5,ink))+P('M10 15L37 4 64 15V53L37 69 10 53Z',p[1],ink,1.3)+
 P('M13 17L37 7 61 17V51L37 65 13 51Z',p[0],ink,1.1)+P('M18 20L37 13 56 20V48L37 59 18 48Z','#394f55',ink,1)+res(k,37,36,.94),'0 0 74 74');
}
export function productionArt(kind){
 return svg(O(.3,E(38,66,29,5,ink))+P('M10 48H62V64H10Z','#73878c',ink,1)+P('M10 48L37 32 62 48 37 57Z','#b0c4bd',ink,1)+P('M16 46L24 38 30 44 36 29 42 35 55 19 55 35Z','#d9c486',ink,1)+res(normalizeResource(kind),37,27,.75),'0 0 74 74');
}
function mesa(x,y,s=1,c='#b57d60'){
 return G(T(x,y,s),P('M-28 10L-14-6-9-19 7-22 22-6 29 11 0 18Z',c,ink,.75)+P('M-9-19L7-22 22-6 29 11 5 8Z','#935d51')+P('M-14-6L5-9 12-4 22-6M-19 2L0-2 16 2M-23 9L-4 5 18 10','none','#dcc29a',.95));
}
function dryCrater(x,y,s=1){
 return G(T(x,y,s),E(0,0,25,12,'#b1795e','#dfb28a',1.7)+P('M-25 0Q-17 9 0 9Q17 9 25 0Q17 16 0 16Q-17 16-25 0Z','#a06c58')+E(0,-1,20,7,'#a36d59')+L('M-19-2Q-9-9 8-6','#d1ad89',.9));
}
const nCoord=v=>typeof v==='number'&&Number.isInteger(v)&&Math.abs(v)<=12?v:0;
export function terrainArt(cell){
 const water=cell?.sea===true,x=nCoord(cell?.q),y=nCoord(cell?.r),h=hash(x+':'+y),t=h%3;
 let base=P(hex,water?'#2c526b':'#966958',ink,1.15)+P(hexIn,water?'#486d85':['#c89673','#c28c6c','#d0a27c'][t],ink,.9);
 if(water){
  base+=O(.68,P('M52 13L90 35V85L52 107 14 85V35Z','#395f79'))+L('M12 36L52 13 92 36V84L52 107 12 84Z','#a6c3ca',1.25)+
  Array.from({length:7},(_,i)=>O(.38,L('M20 '+(37+i*9)+'l42-24','#b4d1ce',1.3))).join('')+P('M52 41Q41 55 39 63Q42 75 52 75Q62 75 65 63Q63 55 52 41Z','#88b5be',ink,1.2)+E(52,63,6,5,'#c1dbd3');
 }else{
  base+=P('M6 59Q21 38 44 49Q67 21 98 54V86L52 113 6 86Z',['#b97e61','#b27b60','#c28b68'][t])+O(.72,L('M9 49q25-12 40-4m-31 35q17-7 34-1m17-16q16-7 26-5','#ecd0a2',1.3));
  if(t===0)base+=mesa(43,47,.69)+mesa(70,70,.62);
  if(t===1)base+=dryCrater(54,53,1.03)+dryCrater(25,78,.44);
  if(t===2)base+=mesa(32,61,.62)+dryCrater(71,55,.61);
  base+=O(.72,L('M19 89L30 83 37 86M68 90l13-5 9 2','#8b6558',1.15));
 }
 const bonus=cell?.reward,k=bonus?.draw?'draw':normalizeResource(bonus?.resource),n=bonus?.draw??bonus?.amount;
 if(!cell?.tile&&k&&typeof n==='number'&&Number.isInteger(n)&&n>0&&n<=9){
  base+=O(.91,R(30,89,44,17,'#f0dfb5',ink,3))+res(k,41,97,.29)+txt(62,101,n,11,ink,850);
 }
 return svg(base);
}
function dome(x,y,s=1,c='#87b2be'){
 return G(T(x,y,s),O(.27,E(0,12,27,7,ink))+P('M-27 3Q-24-20 0-25Q24-20 27 3V12Q0 22-27 12Z','#667c86',ink,1.2)+
 P('M-27 3Q-24-20 0-25Q24-20 27 3Q0 15-27 3Z',c,ink,1.1)+P('M0-25Q-19-14-21 6Q-5 13 0 8Z','#b9d4cf')+
 L('M0-25V9M-19-12Q0-6 19-12M-25-1Q0 7 25-1M-27 8Q0 17 27 8','#d4e2d6',1.2)+O(.63,L('M-18-10Q-15-20-4-22M-22-4q1-3 3-5',cream,1.5))+
 R(-8,7,16,8,'#455d69',ink,1));
}
function module(x,y,s=1,c='#aebfbc'){
 return G(T(x,y,s),O(.28,E(0,10,21,4,ink))+P('M-18-10L9-17 22-10V12L-5 20-18 12Z','#6a8790',ink,1.1)+
 P('M-18-10L9-17 22-10-5-1Z','#dce4c9',ink,.95)+P('M-18-10L-5-1V20L-18 12Z',c,ink,1)+
 P('M-5-1L22-10V12L-5 20Z','#8ca6aa',ink,.9)+L('M0 5l18-6m-18 13 18-6','#e3dfba',1.1)+R(-14,1,6,7,'#405d69',ink,.6));
}
function solar(x,y,s=1){
 return G(T(x,y,s),O(.28,E(0,17,26,5,ink))+L('M-11 7L-11 15M12 9v8M-19 15h18m4 2h20','#718087',2.2)+
 P('M-24-10L20-16 27 5-17 13Z','#436780',ink,1.2)+P('M-21-8L18-13 23 3-16 10Z','#6898ad',ink,.8)+
 L('M-13-9L-8 8M-3-10L2 6M7-11L12 5M17-13l5 16M-20-2L20-8M-17 4L21-2','#b9ceca',.85)+O(.4,P('M-20-7L17-12 9-6-18 1Z',cream)));
}
function shrub(x,y,s=1){
 return G(T(x,y,s),O(.25,E(0,7,10,4,ink))+P('M-1-2H2V10H-1Z','#8b7650',ink,.65)+P('M-11 1Q-17-8-7-11Q-1-21 8-12Q17-8 13 4Q5 12-6 7Z','#729d72',ink,.8)+P('M-7-11Q-1-21 8-12Q5-5-7-5Z','#b9d295'));
}
function colonyCity(){
 return P(hex,'#9ca7a0',ink,1.05)+P(hexIn,'#748b8e',ink,1)+P('M12 71L52 37 91 69 52 101Z','#bdc5af',ink,1)+
 L('M26 65L52 48 83 71M52 48V96M12 71L52 86 91 69','#526c72',1.65)+module(29,42,.77)+module(76,43,.74)+dome(51,65,1.06)+solar(23,88,.55)+module(78,86,.55);
}
function colonyGreen(){
 return P(hex,'#6b975f',ink,1.1)+P(hexIn,'#aaca92',ink,1)+P('M10 55Q28 31 48 43Q77 28 94 50V89L52 111 10 89Z','#7fa775')+
 P('M13 77Q34 52 51 67Q72 81 91 58L91 76Q70 99 49 83Q32 70 13 92Z','#b5c69a',ink,.7)+
 shrub(24,52,.84)+shrub(52,36,.79)+shrub(77,55,.91)+shrub(39,72,.84)+shrub(71,86,.76)+
 O(.72,L('M12 82q18-6 29-4m24 17q9-2 17-7',cream,1.25));
}
function colonyOcean(){
 return P(hex,'#3e7796',ink,1.1)+P(hexIn,'#78b2c5',ink,1)+P('M52 10L94 35V86L52 110 10 86V35Z','#6bacc2',ink,.75)+
 Array.from({length:5},(_,i)=>O(.73,L('M16 '+(39+i*12)+'q11-6 23 0t23 0t23 0','#d2e3d8',1.9))).join('')+
 P('M12 42L18 38 26 44 19 56Z','#d2d8b9')+P('M73 82L91 73V88L52 108 52 98Z','#b2d1d2')+
 E(53,56,18,10,'none','#92c4ce',1.3);
}
const seats=[['#d08a6f','#f2c5a7','#97594c'],['#7eadd0','#bbd9e7','#4d7493'],['#c4a358','#ecd89a','#8b763e'],['#a0b783','#d9e5b7','#6b875f'],['#a68bb1','#dbc6de','#7a668c']];
function ownerStamp(i,x,y,s=1){
 if(typeof i!=='number'||!Number.isInteger(i)||i<0||i>=seats.length)return '';
 const [c,h,d]=seats[i],shape=[E(0,0,5,5,cream),P('M0-6L6 5H-6Z',cream),R(-5,-5,10,10,cream),P('M0-6L6 0 0 6-6 0Z',cream),P('M-5-3L0-6 5-3V3L0 6-5 3Z',cream)][i];
 return G(T(x,y,s),O(.28,E(0,12,13,4,ink))+P('M-13-9L0-16 13-9V7L0 14-13 7Z',d,ink,1)+P('M-13-9L0-2 13-9 0-16Z',h,ink,.8)+P('M0-2L13-9V7L0 14Z',c,ink,.8)+G(T(-5,1,.76),shape));
}
export function tileArt(tile,seatIndex=-1){
 const t=typeof tile==='string'?tile:tile?.type;
 if(t==='ocean')return svg(colonyOcean());
 if(t==='city'||t==='greenery')return svg((t==='city'?colonyCity():colonyGreen())+ownerStamp(seatIndex,78,90,.87));
 return svg(P(hexIn,'none','#a0b7b5',1.1));
}
export function seatArt(index){return svg(ownerStamp(index,37,38,2.1),'0 0 74 74')}
function thermometer(x,y,s=1){return G(T(x,y,s),P('M-8-22Q-8-30 0-30Q8-30 8-22V10Q19 20 10 28Q0 36-10 28Q-19 20-8 10Z','#b4c2c0',ink,1.25)+P('M-3-22Q-3-25 0-25Q3-25 3-22V17Q11 22 5 26Q0 30-5 26Q-11 22-3 17Z','#cd7b63',ink,.8)+L('M9-19h6M9-9h6M9 1h6',cream,1));}
function oxygen(x,y,s=1){return G(T(x,y,s),L('M-9 4L10-6','#bcd6c5',7)+E(-12,5,13,13,'#80adb0',ink,1.1)+E(12,-7,13,13,'#9dc6bf',ink,1)+E(-16,1,4,4,cream)+E(9,-11,4,4,cream)+txt(0,23,'O₂',12,cream,850));}
function droplets(x,y,s=1){return G(T(x,y,s),P('M0-26Q-19-2-19 7Q-19 24 0 24Q19 24 19 7Q19-2 0-26Z','#71afc7',ink,1.25)+P('M-7-10Q-17 7-10 14Q-2 18 1 13Q-8 7-7-10Z','#c8e0d6')+L('M-15 7Q-7 13 0 7T15 7',cream,1.4));}
export function trackArt(kind,value){
 const k=String(kind??'').toLowerCase(),t=/temp|温/.test(k)?'temperature':/oxy|氧/.test(k)?'oxygen':'oceans';
 const form=t==='temperature'?thermometer:t==='oxygen'?oxygen:droplets,col=t==='temperature'?'#bc8068':t==='oxygen'?'#79a89b':'#70a6bf';
 let v=typeof value==='number'&&Number.isFinite(value)?value:null;
 if(v!==null&&((t==='temperature'&&(v< -30||v>8))||(t==='oxygen'&&(v<0||v>14))||(t==='oceans'&&(v<0||v>9))))v=null;
 return svg(P('M8 13L39 2 70 13V55L39 74 8 55Z',col,ink,1.3)+P('M12 16L39 6 66 16V52L39 68 12 52Z','#384c53',cream,1)+form(39,31,.72)+
 (v!==null?R(12,49,54,17,'#e4d8ae',ink,2)+txt(39,61,t==='temperature'?(v>0?'+':'')+v+'°C':t==='oxygen'?v+'%':v+'/9',12,ink,850):''),'0 0 78 78');
}
function rocket(x,y,s=1){
 return G(T(x,y,s),O(.26,E(0,17,17,4,ink))+P('M-12 13L-10-11Q0-29 10-11L12 13Z','#b8c8c8',ink,1.1)+P('M0-25L10-11 12 13H1Z','#7895a6')+E(0,-7,6,7,'#547f95',ink,1)+E(-2,-9,2,2,cream)+P('M-12 6L-18 16-7 14M12 6L18 16 7 14','#a77761',ink,.9)+P('M-5 15L0 23 5 15Z','#d0ac7a',ink,.75));
}
function microscope(x,y,s=1){return G(T(x,y,s),P('M-19 13L16 13 22 19H-22Z','#a1b4b9',ink,1)+P('M5-16Q26-3 7 13H-2Q16 1-2-10Z','#78929b',ink,1.1)+P('M-13-21L4-16 0-7-17-12Z','#c3d0bc',ink,1)+P('M-9-15l6 2-6 15-5-2Z','#52717e',ink,1)+P('M-15 5H9V9H-15Z','#d1d9c0',ink,1)+E(-8,4,3,2,'#b17e64'))}
function petri(x,y,s=1){return G(T(x,y,s),O(.27,E(0,11,26,5,ink))+E(0,1,26,15,'#8cae9e',ink,1.2)+E(0,-2,24,13,'#b7cfab',ink,.9)+Array.from({length:5},(_,i)=>E(-13+i*7,(-1+(i%2)*5),3.2,2.1,i%2?'#6c9c80':'#c5a66b',ink,.65)).join('')+L('M-18-8q15-9 30-2',cream,1.1))}
function artKind(card){
 const tags=Array.isArray(card?.tags)?card.tags.map(x=>String(x).toLowerCase()).join(' '):'',name=String(card?.name??'').toLowerCase(),s=tags+' '+name;
 if(/city|城市|都市|穹顶/.test(s))return 'city';
 if(/space|jovian|rocket|太空|轨道|卫星|航天|飞船|小行星/.test(s))return 'space';
 if(/scien|research|科学|科研|实验|研究/.test(s))return 'science';
 if(/plant|microbe|animal|biolog|生态|植物|绿化|森林|生物/.test(s))return 'plant';
 if(/power|energy|solar|能源|电站|太阳/.test(s))return 'energy';
 if(/ocean|water|ice|海洋|水|冰/.test(s))return 'water';
 if(/earth|money|trade|贸易|市场|融资|地球/.test(s))return 'trade';
 return 'building';
}
const cardThemes={green:['#789d79','#c6d5a8'],blue:['#668fab','#bdd2d6'],red:['#b87563','#e5b9a0']};
function motif(k,x,y,s=1){
 if(k==='city')return G(T(x,y,s),module(-15,2,.69)+module(16,1,.69)+dome(0,4,.97));
 if(k==='space')return rocket(x,y,s);
 if(k==='science')return microscope(x,y,s);
 if(k==='plant')return G(T(x,y,s),petri(0,11,.9)+leaf(2,-5,.92));
 if(k==='energy')return G(T(x,y,s),solar(-7,1,.87)+bolt(16,-8,.45));
 if(k==='water')return G(T(x,y,s),droplets(-9,-2,.72)+dome(14,5,.49));
 if(k==='trade')return G(T(x,y,s),coin(-7,1,.9)+beam(15,7,.59));
 return G(T(x,y,s),module(0,0,.95)+module(-19,8,.55)+module(20,9,.58));
}
// Public project IDs are recognized only after projectArt receives an already visible card.
// These are fictional conceptual vignettes, not engineering diagrams. No deck order or hidden values.
function battery(x,y,s=1){return G(T(x,y,s),O(.28,E(0,13,27,5,ink))+R(-23,-15,43,28,'#758f9b',ink,3)+R(-18,-11,32,20,'#aac4c5',ink,2)+R(20,-6,5,10,gold,ink,1)+L('M-10-8V6M-2-8V6M6-8V6',cream,1.1)+bolt(-1,-1,.34))}
function consoleArt(x,y,s=1){return G(T(x,y,s),O(.29,E(0,10,24,5,ink))+P('M-20-14L17-17 22 5 19 13H-18Z','#82999f',ink,1)+R(-16,-12,29,16,'#3b6578',ink,1)+L('M-13-2l4-4 5 5 5-7 8 4',cream,1.15)+Array.from({length:4},(_,i)=>E(-12+i*7,9,1.6,1.6,i%2?gold:steel)).join(''))}
function telescope(x,y,s=1){return G(T(x,y,s),O(.27,E(0,18,23,5,ink))+L('M0 3L-14 18M0 3L14 18M0 3V18',cream,2)+P('M-16-8L16-20 22-8-11 4Z','#c4d4ce',ink,1)+E(17,-14,5,7,blue,ink,1)+O(.76,L('M-12-6l22-8',cream,1)))}
function reservoir(x,y,s=1){return G(T(x,y,s),O(.26,E(0,15,30,5,ink))+P('M-27-8L0-18 27-8V11L0 20-27 11Z','#6d8b9b',ink,1)+P('M-23-6L0-15 23-6 0 5Z','#90c3ce',ink,1)+L('M-16-6q7-3 13 0t13 0M-9-2q7-3 13 0t13-2','#dce9df',1)+P('M-27-8L0 5V20L-27 11Z','#69878d',ink,1))}
function crate(x,y,s=1,c='#b8a081'){return G(T(x,y,s),O(.25,E(0,12,18,4,ink))+P('M-17-10L6-15 18-9V10L-5 15-17 7Z',c,ink,1)+P('M-17-10L6-15 18-9-5-4Z',cream,ink,.8)+P('M-5-4L18-9V10L-5 15Z','#81989c',ink,.8)+L('M-15-3L-7 1M0-5l14-3',cream,.85))}
function rover(x,y,s=1){return G(T(x,y,s),O(.24,E(0,13,26,5,ink))+P('M-22-6L-4-13 19-10 27 2 17 10H-19Z','#9caaa4',ink,1)+R(-13,-6,13,9,'#5e8393',ink,1)+L('M3-10l8-12 7 1',steel,1.4)+E(-14,10,7,7,'#435861',ink,1)+E(15,10,7,7,'#435861',ink,1)+E(-14,10,3,3,cream)+E(15,10,3,3,cream))}
function satellite(x,y,s=1){return G(T(x,y,s),G(T(-23,0,.65),solar(0,0,1))+G(T(24,0,.65),solar(0,0,1))+module(0,0,.57)+E(0,-11,7,5,cream,ink,.8)+L('M0-11l1-8',cream,1))}
function arc(x,y,s=1){return G(T(x,y,s),O(.65,L('M-39 9Q-8-22 38-16M-34 17Q-3-7 39-7','#e6d1a1',.9)))}
function gardenRows(x,y,s=1){return G(T(x,y,s),P('M-31 10L-3-14 30-3 3 22Z','#a5bb8f',ink,1)+L('M-23 8L6-10M-12 15L16-5M0 20L27 0','#d9d9ab',1)+shrub(-10,0,.72)+shrub(1,3,.66)+shrub(14,7,.7))}
function wildlife(x,y,s=1){return G(T(x,y,s),O(.25,E(0,15,21,5,ink))+E(-3,2,14,9,'#c9a977',ink,1)+E(12,-5,7,6,'#d6ba8b',ink,1)+P('M8-9L6-17 12-12 17-19 17-9Z','#c7a97a',ink,.8)+E(14,-5,1.2,1.2,ink)+L('M-11 8l-1 9m18-7 1 7M-17-1l-8-6',ink,1.2))}
const projectScenes={
 p01:()=>solar(39,40,1.03)+solar(81,46,.94)+sun(98,21,.38),
 p02:()=>mesa(32,49,.65,'#c48b65')+module(78,46,.72)+sun(63,26,.69)+L('M49 56Q57 64 71 56',cream,2),
 p03:()=>module(43,41,1.16)+beam(83,51,.69)+beam(75,61,.54),
 p04:()=>module(35,40,.85)+titanium(76,44,.9)+titanium(87,57,.5),
 p05:()=>arc(60,39,1)+satellite(62,29,.8)+crate(34,57,.64)+crate(76,57,.65)+coin(97,55,.37),
 p06:()=>mesa(30,42,.8,'#ba765e')+beam(77,50,.9)+mesa(91,60,.47,'#ad6e58'),
 p07:()=>gardenRows(50,43,1.1)+titanium(91,30,.38)+leaf(91,55,.6),
 p08:()=>sun(92,21,.61)+dome(49,43,1.07,'#b9d2bc')+leaf(49,44,.56),
 p09:()=>battery(37,40,.95)+battery(79,50,.86)+bolt(94,28,.55),
 p10:()=>reservoir(47,43,1)+sun(85,29,.65)+droplets(81,55,.47),
 p11:()=>arc(61,42,1)+satellite(58,34,1.03)+sun(91,55,.67),
 p12:()=>dome(40,40,.9)+module(79,48,.7)+coin(87,29,.59)+crate(31,63,.46),
 p13:()=>module(26,37,.72)+mesa(94,40,.49)+O(.85,L('M29 46L53 58 77 42 91 52','#bcd0cc',5))+sun(69,22,.53),
 p14:()=>rover(49,52,.92)+crate(80,44,.67)+leaf(77,35,.58),
 p15:()=>dome(40,52,.73)+telescope(66,37,1.08)+mesa(96,58,.38),
 p16:()=>consoleArt(37,40,.87)+microscope(81,42,.83)+module(62,62,.42),
 p17:()=>gardenRows(40,35,.78)+gardenRows(79,52,.78)+shrub(57,34,.8),
 p18:()=>mesa(35,47,.64)+petri(78,36,.91)+petri(69,59,.5),
 p19:()=>reservoir(43,40,.93)+reservoir(80,55,.66)+module(93,24,.43),
 p20:()=>gardenRows(61,52,1)+shrub(33,32,1)+shrub(60,27,.95)+shrub(87,35,.97),
 p21:()=>mesa(25,42,.65)+dome(65,51,1)+module(90,40,.7),
 p22:()=>dome(61,48,.9)+telescope(46,31,.67)+module(22,51,.63)+module(95,55,.63),
 p23:()=>leaf(35,42,.93)+oxygen(78,38,.73)+gardenRows(61,64,.51),
 p24:()=>titanium(32,42,.7)+oxygen(64,26,.68)+sun(89,53,.72)+petri(61,59,.51),
 p25:()=>dome(43,41,1.05,'#94b7aa')+gardenRows(79,57,.77)+leaf(43,49,.54),
 p26:()=>rover(48,52,.76)+titanium(38,30,.63)+droplets(87,36,.66)+crate(85,60,.49),
 p27:()=>arc(58,49,.98)+satellite(33,52,.57)+P('M43 15L102 28 70 53 43 15Z','#c8d7cc',ink,1)+L('M43 15L70 53M65 20L83 30 70 53',cream,1.05),
 p28:()=>sun(32,31,.9)+telescope(78,44,.97)+solar(51,61,.43),
 p29:()=>petri(40,38,.99)+leaf(85,35,.67)+petri(78,58,.69),
 p30:()=>dome(36,45,.85)+oxygen(82,29,.63)+thermometer(88,54,.58),
 p31:()=>coin(34,42,.9)+cards(83,38,.8)+cards(57,56,.55),
 p32:()=>reservoir(39,46,.87)+module(83,34,.73)+droplets(84,60,.47),
 p33:()=>crate(36,43,.96)+battery(72,33,.69)+sun(87,57,.65),
 p34:()=>mesa(33,48,.66)+module(70,43,.9)+thermometer(91,27,.47),
 p35:()=>dome(42,46,.97)+petri(86,55,.71)+microscope(85,26,.47),
 p36:()=>consoleArt(47,38,.8)+petri(85,35,.57)+petri(35,62,.52)+petri(78,60,.51),
 p37:()=>dome(49,41,.94,'#a2bfa8')+wildlife(73,55,.79)+leaf(38,48,.48),
 p38:()=>satellite(38,32,.61)+cards(77,43,.87)+arc(57,40,.88),
 p39:()=>crate(27,49,.8)+beam(62,35,.7)+crate(92,47,.76)+leaf(64,62,.51),
 p40:()=>consoleArt(32,41,.82)+cards(79,36,.73)+consoleArt(68,61,.55)
};
export function backArt(){
 return svg(R(3,3,114,74,'#566e7a',ink,3)+R(7,7,106,66,'none','#b4c3b9',2)+
 P('M60 11L91 25V53L60 68 29 53V25Z','#314d5a',cream,1)+E(60,39,24,20,'#ad7961',ink,1)+
 O(.56,L('M41 31L78 49M36 42L84 37M60 19V59','#e3c7a0',1.7))+P('M60 27L74 39 60 51 46 39Z','none',cream,1.25),'0 0 120 80');
}
export function projectArt(card){
 if(!card||card.visible===false||!Object.hasOwn(cardThemes,card.color))return backArt();
 const [c,h]=cardThemes[card.color],k=artKind(card),v=Object.hasOwn(projectScenes,card.templateId)?projectScenes[card.templateId]():motif(k,60,38,1.15);
 return svg(R(0,0,120,80,'#334a55',ink,1)+P('M0 51Q33 33 49 43L78 26 120 52V80H0Z','#5c7280')+P('M0 62Q38 48 65 62T120 57V80H0Z','#9a826d')+
 E(90,19,12,12,'#d6ae87')+O(.53,L('M13 69l28-8m29 8 30-6','#d7ccab',1.15))+O(.27,E(60,61,35,5,ink))+v+
 P('M0 0H120V7H0Z',c)+P('M0 73H120V80H0Z',c)+
 (card.color==='green'?P('M107 9L115 16 107 23 99 16Z',h,ink,.7):card.color==='blue'?E(107,16,7,7,h,ink,.75):P('M107 8L115 23H99Z',h,ink,.7)),
 '0 0 120 80');
}
export function companyArt(company){
 if(!company||company.visible===false||!company.kind&&!company.name)return backArt();
 const k=artKind(company),palette=['#8ea9a4','#b89c6d','#97b0bd','#9eaf83','#c2937b'],c=palette[hash(company.kind??company.name)%palette.length];
 return svg(R(2,2,116,76,'#d7d9c0',ink,3)+R(6,6,108,68,'#435b65',ink,2)+
 P('M60 10L92 25V54L60 70 28 54V25Z',c,cream,1.3)+P('M60 15L86 29V50L60 63 34 50V29Z','#385460',ink,1)+motif(k,60,39,.93),'0 0 120 80');
}
