// Original abstract cooperative number-matching board pieces.
// Publisher component-list reference (tile stands only): https://www.cocktailgames.com/wp-content/uploads/2023/10/BombBusters_rules_EN.pdf#page=1
// Color and redundant shape labeling: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color
// No literal devices or technical imagery. Hidden backs are constant and never derived from tile ID, index, order or number.
const ink='#213b41',cream='#fff3d4',wood='#b98552',shade='#745038',brass='#c9ac75',felt='#486d67',dark='#204c54';
const P=(d,f='none',s='',w=1)=>'<path d="'+d+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const E=(x,y,rx,ry,f,s='',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const R=(x,y,w,h,f,s='',r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"'+(s?' stroke="'+s+'"':'')+'/>';
const G=(a,s)=>'<g '+a+'>'+s+'</g>';
const T=(x,y,s=1,r=0)=>'transform="translate('+x+' '+y+') scale('+s+') rotate('+r+')"';
const O=(o,s)=>G('opacity="'+o+'"',s);
const L=(d,s=ink,w=1)=>P(d,'none',s,w);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt=(x,y,s,size=10,c=cream,w=700)=>'<text x="'+x+'" y="'+y+'" font-family="system-ui, sans-serif" font-size="'+size+'" fill="'+c+'" font-weight="'+w+'" text-anchor="middle">'+esc(s)+'</text>';
const svg=(s,v='0 0 72 94')=>'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet" viewBox="'+v+'">'+G('stroke-linecap="round" stroke-linejoin="round"',s)+'</svg>';
const paints={blue:['#a8ced8','#41849e','#2b627b','#173f56','circle'],yellow:['#f4d88c','#c5a054','#8f6732','#594723','diamond'],violet:['#d5c2dc','#8e78a5','#6b547c','#49405f','circle'],red:['#eeb19e','#b76b54','#904c40','#5b322d','square'],green:['#b9d3ad','#649575','#437565','#265044','diamond'],neutral:['#dbd1b3','#a2aa92','#727e70','#3f5047','hex']};
function gem(form,x,y,scale,f,c=ink){
 const shapes={circle:E(0,0,10,10,f,c,1.1),triangle:P('M0-11L11 8H-11Z',f,c,1.1),square:R(-9,-9,18,18,f,c,1),diamond:P('M0-12L10 0 0 12-10 0Z',f,c,1.1),hex:P('M-10-5L0-11 10-5V5L0 11-10 5Z',f,c,1.05)};
 return G(T(x,y,scale),Object.hasOwn(shapes,form)?shapes[form]:shapes.circle);
}
function palette(card){
 const v=String(card?.color??card?.kind??card?.type??'blue').toLowerCase();
 if(/violet|purple|紫/.test(v))return paints.violet;
 if(/yellow|amber|gold|琥|黄|金/.test(v))return paints.yellow;
 if(/red|coral|红/.test(v))return paints.red;
 if(/green|teal|绿/.test(v))return paints.green;
 if(/neutral|wild|gray|通用|灰/.test(v))return paints.neutral;
 return paints.blue;
}
function tileBase(p){
 const [high,mid,low,deep]=p;
 return O(.35,R(10,11,54,79,ink,'',8))+R(7,7,55,81,low,ink,8)+R(7,5,54,77,deep,ink,8)+
 R(8,3,51,77,mid,ink,7)+R(11,6,45,70,high,'',5)+R(13,8,41,66,mid,'',4)+
 P('M14 10H52V22L14 52Z',high)+O(.60,P('M14 53L52 24V65L20 73H14Z',low))+
 L('M14 19V13Q14 10 19 10H48',cream,.85)+L('M11 72q3 5 7 5h31q6 0 6-6',low,1.1)+O(.78,L('M15 15Q15 10 21 10H35M57 20V54M15 71q3 2 6 2h21',cream,.7))+O(.48,L('M8 80q2 4 7 4H52q5 0 8-4',high,1.25))+O(.16,P('M15 11H43L15 35Z',cream));
}
function badgeMark(m,x,y,c=cream){
 if(m==='check')return L('M'+(x-5)+' '+y+'l3 4 8-9',c,2.4);
 if(m==='cross')return L('M'+(x-4)+' '+(y-4)+'l8 8m0-8l-8 8',c,2.35);
 if(m==='hint')return P('M'+x+' '+(y-8)+'l2.3 5.5 5.7 2-5.7 2.3-2.3 6.2-2.1-6.2-5.9-2.3 5.9-2Z',c);
 if(m==='team')return E(x-5,y,5.5,5.5,c)+E(x+5,y,5.5,5.5,'none',c,1.8);
 return E(x,y,4,4,c);
}
export function backArt(){
 // No hidden number, state, or input-derived pattern. Identical for every unrevealed tile.
 const p=paints.neutral;
 return svg(tileBase(p)+P('M15 28L33.5 16 52 28V53L33.5 65 15 53Z','#6f857c',ink,1.1)+
 P('M19 30L33.5 21 48 30V51L33.5 60 19 51Z','none',cream,1.15)+
 P('M33.5 22L47 31 33.5 40 20 31Z','#91aa99')+P('M20 32L33.5 41V59L20 50Z','#8ba195')+P('M33.5 41L47 32V50L33.5 59Z','#486c66')+
 txt(33.5,47,'?',29,cream,780)+P('M24 70H43V72H24Z',cream));
}
function valueOf(card){
 // Values originate solely from an authorized view. Never infer digits/symbols from IDs, rack positions or hints.
 if(!card||card.visible!==true||card.hidden===true)return null;
 const n=card.number??card.value??card.symbol??(['amber','violet'].includes(card.categoryId)?card.categoryId:null);
 if(typeof n==='number'&&Number.isInteger(n)&&n>=1&&n<=12)return {text:String(n),p:palette(card)};
 if(typeof n!=='string')return null;
 if(/^[1-9]$|^1[0-2]$/.test(n))return {text:n,p:palette(card)};
 if(/^(amber|yellow|琥珀|琥珀◇|◇|◆)$/i.test(n))return {text:'◇',p:paints.yellow};
 if(/^(violet|purple|紫|紫○|○|●)$/i.test(n))return {text:'○',p:paints.violet};
 return null;
}
export function tileArt(card,uid){
 const data=valueOf(card);if(!data)return backArt();
 const {text:n,p}=data,[hi,mid,lo,deep,form]=p,matched=card?.matched===true;
 // Each special color also has its own raised stamp and central shape. Unrevealed cards remain identical.
 return svg(tileBase(p)+gem(form,33.5,15,.53,cream,deep)+
 R(14,23,39,35,deep,'#e8ddbf',4)+O(.28,R(16,25,35,31,mid,'',3))+O(.7,L('M17 29v-2h31M16 55h32',hi,.85))+txt(33.5,49,n,n.length>1?27:31,cream,800)+
 gem(form,33.5,65,.47,hi,deep)+
 (matched?E(51,73,9,9,'#53876b',ink,1.1)+badgeMark('check',50.8,73):''));
}
export function rackArt(){
 // Blank sorting stand, no encoded positions or hidden card count.
 return svg(O(.38,E(150,56,140,10,ink))+
 P('M9 25L31 8H269L291 25V51H9Z',shade,ink,1.7)+P('M9 25L31 8H269L291 25H9Z','#dfb885',ink,1.2)+
 P('M30 14H270L280 23H20Z','#92704f',ink,1.2)+P('M27 17h246l4 5H23Z','#42665c')+
 P('M9 25H291V51H9Z','#b38353',ink,1.5)+P('M14 27H286V43H14Z','#c69b69')+L('M14 28H286','#e5c99d',1.25)+
 G('opacity=".35"',Array.from({length:7},(_,i)=>L('M'+(17+i*12)+' '+(35+i%3*3)+'Q156 '+(27+i*3)+' '+(277-i*9)+' '+(35+i%3*3),shade,.7)).join(''))+O(.65,L('M18 29H282M21 45H279M32 10H266',cream,1.2))+O(.3,E(152,36,13,2,'none',shade,.7)+E(154,36,7,1.3,'none',shade,.6))+
 R(11,27,10,22,brass,shade,2)+R(279,27,10,22,brass,shade,2)+E(16,33,2,2,shade)+E(284,33,2,2,shade),'0 0 300 67');
}
const seatColors=[['#5c8b98','#b2d0d4','circle'],['#a88553','#f1d49d','triangle'],['#a86b67','#e8b3af','square'],['#688d6e','#c1d6b5','diamond'],['#8e7a99','#d5c2d9','hex']];
function seatIndex(n){return Number.isInteger(n)?Math.abs(n)%5:[...String(n??'')].reduce((a,x)=>(Math.imul(a,31)+x.codePointAt(0))>>>0,0)%5}
export function seatArt(index){
 const i=seatIndex(index),[c,h,form]=seatColors[i];
 return svg(O(.3,E(41,72,30,6,ink))+P('M12 19L41 8 70 19V53L41 69 12 53Z',ink,brass,1.5)+
 P('M15 16L41 5 67 16V50L41 65 15 50Z',wood,ink,1.4)+P('M18 18L41 8 64 18V48L41 60 18 48Z',c,h,1.4)+
 gem(form,41,31,1.15,h,ink)+P('M26 48H56L41 55Z',ink)+
 Array.from({length:i+1},(_,j)=>E(41-i*3+j*6,46,1.7,1.7,cream)).join(''),'0 0 82 80');
}
const markerColor={
 check:['#8ebc92','#54866d','#36594f'],
 cross:['#e8aa96','#ad6959','#7f493f'],
 hint:['#e9cf88','#c39c50','#87673a'],
 team:['#a0cdd1','#4c929e','#2a6678'],
 idle:['#d8c5a0','#a28a65','#6f6052']
};
function markKey(kind){
 const k=String(kind??'').toLowerCase();
 if(/unknown|idle|unused|empty|待|空/.test(k))return 'idle';
 if(/error|wrong|miss|fail|mistake|cross|错误|失败|机会/.test(k))return 'cross';
 if(/match|success|check|done|clear|成功|正确|完成/.test(k))return 'check';
 if(/hint|clue|tip|help|提示/.test(k))return 'hint';
 return 'team';
}
export function markerArt(kind,index){
 const key=markKey(kind),[hi,mid,lo]=markerColor[key];
 return svg(O(.34,E(35,64,29,5,ink))+E(35,37,27,27,lo,ink,1.3)+E(35,33,28,27,mid,ink,1.5)+E(35,33,24,23,hi,lo,1)+
 E(35,33,19,18,mid,lo,1.15)+L('M15 22q5-12 18-12',cream,1.4)+O(.56,L('M21 48q8 9 19 8M46 17q9 6 10 13',cream,1.05))+
 G(T(35,33,1.6),badgeMark(key,0,0,cream))+
 (typeof index==='number'&&Number.isInteger(index)&&index>=0&&index<=999?txt(35,55,index,7.5,ink,800):''),
 '0 0 70 72');
}
export const trackArt=markerArt;
