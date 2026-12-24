// 2015 base mechanics; all displayed Chinese descriptions and card UI are original.
// Symbolic cost encoding: W=wood C=clay S=stone G=glass P=papyrus; numeric prefix = coins.
const n=(name,family,cost,fx={},pre=null)=>({name,family,cost,...fx,pre});
const y=(name,cost,fx,pre)=>n(name,'yellow',cost,fx,pre);
const r=(name,cost,shields,pre)=>n(name,'red',cost,{shields},pre);
const g=(name,cost,science,vp,pre)=>n(name,'green',cost,{science,vp},pre);
const b=(name,cost,vp,pre)=>n(name,'blue',cost,{vp},pre);
const p=(name,cost,production)=>n(name,'GP'.includes(production[0])?'gray':'brown',cost,{production});
const catalogs=[
[p('杉木场','','W'),p('林间营地','1','W'),p('黏土池','','C'),p('窑土场','1','C'),p('露天石场','','S'),p('山麓石坑','1','S'),p('玻璃间','1','G'),p('造纸间','1','P'),
r('山岗瞭望楼','',1),g('制图工坊','P','三角尺',1),g('药草工坊','G','齿轮',1),y('石料储备','3',{discount:'S'}),y('陶土储备','3',{discount:'C'}),y('木材储备','3',{discount:'W'}),
r('马厩','W',1),r('守备队','C',1),r('木栅墙','2',1),g('抄写室','2','羽笔',0),g('药剂师','2','药钵',0),b('露天剧场','',3),b('祭坛','',3),b('浴室','S',3),y('酒馆','',{income:4})],
[p('锯木工坊','2','WW'),p('制砖窑','2','CC'),p('阶梯石场','2','SS'),p('吹制玻坊','','G'),p('晒纸场','','P'),r('城防墙','SS',2),y('交易广场','3C',{flex:'GP'}),y('商旅驿站','2GP',{flex:'WCS'}),y('海关','4',{discount:'GP'}),b('裁判庭','WWG',5),
r('驯马场','CW',1,'马厩'),r('兵营','3',1,'守备队'),r('射场','SWP',2),r('阅兵坪','CCG',2),g('图书阁','SWG','羽笔',2,'抄写室'),g('诊疗所','CCS','药钵',2,'药剂师'),g('学舍','WPP','齿轮',1),g('实验室','WGG','三角尺',1),b('纪念雕像','CC',4,'露天剧场'),b('神庙','WP',4,'祭坛'),b('引水渠','SSS',5,'浴室'),b('议事台','SW',4),y('酿造坊','',{income:6})],
[r('军械库','CCCWW',3),r('近卫营','8',3),g('学园','SWGG','日晷',3),g('研习厅','WWGP','日晷',3),y('商会','PP',{countIncome:['gray',3],vp:3}),y('港埠','WGP',{countIncome:['brown',2],vp:3}),y('军需所','SSG',{countIncome:['red',1],vp:3}),
b('王宫','CSWGG',7),b('市政大厅','SSSWW',7),b('方尖碑','SSG',5),r('要塞','SSCP',2,'木栅墙'),r('攻城工坊','WWWG',2,'射场'),r('战车场','CCSS',2,'阅兵坪'),g('大学院','CGP','天球',2,'学舍'),g('观星台','SPP','天球',2,'实验室'),
b('庭园','CCWW',6,'纪念雕像'),b('万神殿','CWPP',6,'神庙'),b('元老院','CCSP',5,'议事台'),y('港口灯标','CCG',{countIncome:['yellow',1],vp:3},'酒馆'),y('竞技场','CSW',{countIncome:['wonder',2],vp:3},'酿造坊')],
[n('商人行会','purple','CWGP',{guild:'yellow'}),n('造船行会','purple','CSGP',{guild:'production'}),n('营造行会','purple','SSCWG',{guild:'wonder'}),n('执政行会','purple','WWCP',{guild:'blue'}),n('学者行会','purple','CCWW',{guild:'green'}),n('钱庄行会','purple','SSWW',{guild:'money'}),n('将领行会','purple','SSCP',{guild:'red'})]
];
export const decks=catalogs.map((list,a)=>list.map((c,i)=>({...c,id:'d'+(a+1)+'-'+(i+1)})));
export const types={W:'木材',C:'黏土',S:'石料',G:'玻璃',P:'纸草'};
export const family={brown:'原料建筑',gray:'加工材料建筑',blue:'市政建筑',green:'科技建筑',red:'军事建筑',yellow:'商业建筑',purple:'行会建筑'};
export const cards=Object.fromEntries(decks.flat().map(c=>[c.id,c]));
const w=(id,name,cost,fx)=>({id,name,cost,...fx});
export const wonders=Object.fromEntries([
w('appia','阿庇亚大道','CCSSP',{vp:3,income:3,loss:3,replay:true}),
w('circus','罗马大竞技场','SSWG',{vp:3,shields:1,destroy:'gray'}),
w('colossus','罗德巨像','CCCG',{vp:3,shields:2}),w('library','亚历山大图书馆','WWWGP',{vp:4,extra:'progress'}),
w('pharos','亚历山大灯塔','WSPP',{vp:4,flex:'WCS'}),w('gardens','空中花园','WWGP',{vp:3,income:6,replay:true}),
w('mausoleum','摩索拉斯陵墓','CCGGP',{vp:2,extra:'discard'}),w('piraeus','比雷埃夫斯港','WWSC',{vp:2,flex:'GP',replay:true}),
w('pyramid','吉萨金字塔','SSSP',{vp:9}),w('sphinx','狮身人面像','SCGG',{vp:6,replay:true}),w('zeus','奥林匹亚宙斯像','WCSPP',{vp:3,shields:1,destroy:'brown'}),w('artemis','阿耳忒弥斯神庙','WSPG',{income:12,replay:true})
].map(x=>[x.id,x]));
export const tokens={agriculture:['农业','领取6币，终局4分。'],architecture:['建筑学','每座奇迹自选少付两份资源。'],economy:['经济学','获得对手向银行购买短缺资源所付的金币。'],law:['法典','新增独特科技「律法」。'],masonry:['砌筑术','市政建筑自选少付两份资源。'],math:['数学','自己的每枚发展标记（进步标记，含本枚）得3分。'],philosophy:['哲学','终局7分。'],strategy:['战略','此后每建造一座军事建筑，冲突指示物额外推进一格。'],theology:['神学','没有再行动效果的奇迹，也可在本时代再行动一次。'],urbanism:['城市规划','立即领6币；此后连锁免费建造再领4币。']};
export function costInfo(e){return{fixed:+(e.cost.match(/^\d+/)||[0])[0],items:[...e.cost.replace(/\d/g,'')]};}
export function costText(e){let {fixed,items}=costInfo(e);return [fixed?fixed+'币':null,...Object.keys(types).filter(k=>items.includes(k)).map(k=>types[k]+'×'+items.filter(r=>r===k).length)].filter(Boolean).join('、')||'免费';}
export function describe(e){
 const a=[]; if(e.production)a.push('每回合产'+[...e.production].map(k=>types[k]).join('、'));if(e.flex)a.push('每回合任选一份：'+[...e.flex].map(k=>types[k]).join('/')); if(e.discount)a.push([...e.discount].map(k=>types[k]).join('/')+'的进口价固定为1币/份');
 if(e.income)a.push('立即领'+e.income+'币');if(e.loss)a.push('对方最多损失'+e.loss+'币');if(e.countIncome)a.push('自己的每'+(e.countIncome[0]==='wonder'?'座已建奇迹':'张'+family[e.countIncome[0]]+'牌')+'领'+e.countIncome[1]+'币');
 if(e.shields)a.push('冲突指示物推进'+e.shields+'格');if(e.science)a.push('科技：'+e.science);if(e.vp)a.push('胜利点+'+e.vp);
 if(e.guild){let t=e.guild==='production'?'原料建筑与加工材料建筑总数':e.guild==='wonder'?'已建奇迹数':e.guild==='money'?'每3枚余币':(family[e.guild]+'牌数');a.push('比较两座城的'+t+'，取较高值'+(e.guild==='wonder'?'×2':'')+'计分'+(!['money','wonder'].includes(e.guild)?'；建成时同口径领币':''));}
 if(e.replay)a.push('本时代再行动一次');if(e.destroy)a.push('选择拆除对方一张'+family[e.destroy]+'牌');if(e.extra==='progress')a.push('从盒外三枚发展标记（进步标记）中任选一枚');if(e.extra==='discard')a.push('从已弃牌中任选一张免费建造');if(e.pre)a.push('已有「'+e.pre+'」可连锁免费建造');return a.join('；');
}
export const cardView=id=>{let c=cards[id];return{id:c.id,name:c.name,family:c.family,description:describe(c),costText:costText(c),symbol:c.science,chain:c.pre,resource:c.production||'',vp:c.vp||0,shields:c.shields||0};};
