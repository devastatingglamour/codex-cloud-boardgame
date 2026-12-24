// Original Chinese edition of numeric building families. No third-party art or text.
// Population marks, chain graph and effect families: Repos Production's Second Edition player aid.
export const RES={w:'木材',s:'石料',o:'矿石',c:'黏土',g:'玻璃',p:'纸草',t:'织物'};
export const SCI={a:'圆规',b:'石板',d:'齿轮'};
export const TYPES={brown:'原料建筑',gray:'加工材料建筑',blue:'市政建筑',green:'科技建筑',red:'军事建筑',yellow:'商业建筑',purple:'行会建筑'};
export const CARDS={}; const ages=[[],[],[]];
let era=1;
function add(key,name,family,marks,cost,effect,chain=[]){const c={key,name,family,marks,cost,chain,...effect}; CARDS[key]=c; ages[era-1].push(c);}
const prod=(...units)=>({prod:units}), vp=n=>({vp:n}), shield=n=>({shield:n}), sci=s=>({sci:s}), group=(family,scope,coin,score)=>({group:{family,scope,coin,score}}),wild={wildScience:1};
for(const [k,n,r,m] of [['wood','松林伐场','w','34'],['stone','山麓采石场','s','35'],['clay','赤陶泥塘','c','35'],['ore','铁砂矿脉','o','34']])add(k,n,'brown',m,'',prod(r));
for(const [k,n,r,m] of [['wo','林间矿洞','wo','5'],['wc','河岸林场','wc','6'],['oc','红土矿坑','oc','3'],['ws','松石谷地','ws','3'],['sc','峡谷采掘场','sc','4'],['so','灰岩矿井','so','6']]) add(k,n,'brown',m,'1',prod(r));
const manuf=[['glass','琉璃作坊','g'],['paper','河畔纸坊','p'],['cloth','染织工坊','t']];
for(const [k,n,r] of manuf)add(k+'1',n,'gray','36','',prod(r));
for(const [k,n,m,c,v] of [['well','泉亭','47','','3'],['bath','温泉浴场','37','s',3],['altar','晨曦祭坛','35','',3],['stage','圆形剧台','36','',3]])add(k,n,'blue',m,c,vp(Number(v)));
add('inn','驿路酒馆','yellow','457','',{coins:5});
add('market','织锦集市','yellow','36','',{discount:'goods'});
add('west','西门商站','yellow','37','',{discount:'left'});
add('east','东门商站','yellow','37','',{discount:'right'});
for(const [k,n,m,c] of [['pale','木栅防线','37','w'],['barr','青铜营垒','35','o'],['tower','瞭望石塔','34','c']])add(k,n,'red',m,c,shield(1));
for(const [k,n,m,c,s] of [['herb','药草学舍','35','t','a'],['scribe','刻写室','34','p','b'],['shop','机械工坊','37','g','d']])add(k,n,'green',m,c,sci(s));
era=2;
for(const [k,n,r] of [['saw','大锯木坊','w'],['quarry','深层石场','s'],['bricks','双窑砖厂','c'],['foundry','铸铁场','o']])add(k,n,'brown','34','1',prod(r,r));
for(const [k,n,r] of manuf)add(k+'2',n,'gray','35','',prod(r));
for(const [k,n,m,c,v,fr] of [['statue','城门雕像','37','woo',4,['well']],['aqua','山顶引水渠','37','sss',5,['bath']],['temple','圣火神殿','36','wcg',4,[]],['court','石柱法庭','35','cct',4,['scribe']]])add(k,n,'blue',m,c,vp(v),fr);
add('caravan','骆驼商队','yellow','356','ww',prod('wsoc'),['market']);add('forum','商旅会场','yellow','367','cc',prod('gpt'),['west','east']);
add('vine','山坡葡园','yellow','36','',group('brown','three',1,0));add('baz','三城商集','yellow','47','',group('gray','three',2,0));
for(const [k,n,m,c,fr] of [['stables','河谷马厩','35','woc',['herb']],['archer','长弓靶场','36','wwo',['shop']],['walls','厚石城墙','37','sss',[]],['train','军阵操场','467','woo',[]]])add(k,n,'red',m,c,shield(2),fr);
for(const [k,n,m,c,s,fr] of [['clinic','草药诊所','34','oog','a',['herb']],['lab','铜器实验室','35','ccp','d',['shop']],['library','石刻书库','36','sst','b',['scribe']],['school','哲人讲堂','37','wp','b',[]]])add(k,n,'green',m,c,sci(s),fr);
era=3;
for(const [k,n,m,c,v,fr] of [['pantheon','众星圣堂','36','ccogpt',7,['altar']],['garden','悬廊花园','34','wcc',5,['stage']],['hall','议事大厅','36','ssog',6,[]],['palace','七材宫殿','37','wsocgpt',8,[]],['senate','元老议场','35','wwso',6,['court']]])add(k,n,'blue',m,c,vp(v),fr);
for(const [k,n,m,c,f,co,sc,fr] of [['light','海岬灯塔','36','sg','yellow',1,1,['caravan']],['haven','石湾深港','34','wot','brown',1,1,['forum']],['chamber','织商会所','46','ccp','gray',2,2,[]],['ludus','卫士会场','57','so','red',3,1,[]],['arena','环形竞技场','35','sso','stages',3,1,['clinic']]])add(k,n,'yellow',m,c,group(f,'self',co,sc),fr);
for(const [k,n,m,c,fr] of [['castrum','边陲要塞','47','ccwo',[]],['fort','重装壁垒','37','sooo',['walls']],['circus','战车赛场','46','ssso',['train']],['arsenal','海军兵工厂','35','wwot',[]],['siege','攻城工坊','35','wccc',['lab']]])add(k,n,'red',m,c,shield(3),fr);
for(const [k,n,m,c,s,fr] of [['lodge','测绘馆','36','cctp','a',['clinic']],['academy','七丘学院','37','sssg','a',['school']],['observ','天象观测台','37','oogt','d',['lab']],['study','典籍研究所','35','wpt','d',['school']],['univ','星海大学','34','wwpg','b',['library']]])add(k,n,'green',m,c,sci(s),fr);
export const GUILDS=[];
for(const [k,n,c,f,s] of [['craft','机巧同业会','oosst','gray',2],['mason','劳作者行会','oocs w'.replace(/ /g,''),'brown',1],['mag','执事同盟','wwwst','blue',1],['trader','行商同盟','gpt','yellow',1],['spy','斥候公会','cccg','red',1],['phil','哲学议团','cccp','green',1],['builder','建筑师行会','ssccg','stages',1],['ship','造船师会','wwwgp','ship',1],['decor','饰匠公会','soct','complete',7],['science','学者行会','wwopg','wild',0]]){
  add(k,n,'purple','',''+c, f==='wild'?wild:group(f, f==='stages'?'three':['ship','complete'].includes(f)?'self':'neighbors',0,s)); GUILDS.push(CARDS[k]);}
export const AGES=ages;
export const BOARDS=[
 {key:'giza',name:'吉萨金字塔',start:'s',stages:[['ss',vp(3)],['www',vp(5)],['oooo',vp(7)]]},
 {key:'alex',name:'亚历山大灯塔',start:'g',stages:[['ss',vp(3)],['oo',prod('wsoc')],['gg',vp(7)]]},
 {key:'ephes',name:'阿耳忒弥斯神庙',start:'p',stages:[['ss',vp(3)],['ww',{coins:9}],['pp',vp(7)]]},
 {key:'babylon',name:'巴比伦空中花园',start:'c',stages:[['cc',vp(3)],['www',wild],['cccc',vp(7)]]},
 {key:'rhodes',name:'罗德巨像',start:'o',stages:[['ww',vp(3)],['ccc',shield(2)],['oooo',vp(7)]]},
 {key:'olymp',name:'奥林匹亚宙斯像',start:'w',stages:[['ww',vp(3)],['ss',{firstColor:true}],['oo',vp(7)]]},
 {key:'hali',name:'摩索拉斯陵墓',start:'t',stages:[['cc',vp(3)],['ooo',{reclaim:true}],['tt',vp(7)]]}
];
