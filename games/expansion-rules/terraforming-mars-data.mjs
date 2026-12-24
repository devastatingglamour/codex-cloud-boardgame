// Independently authored simplified teaching project and company deck.
// All numeric effects are explicit data and never trust a client-supplied value.
export const RESOURCES=Object.freeze(['money','steel','titanium','plants','energy','heat']);
export const RESOURCE_NAMES=Object.freeze({money:'百万欧元',steel:'钢铁',titanium:'钛',plants:'植物',energy:'能源',heat:'热量'});
export const TAG_NAMES=Object.freeze({building:'建筑',space:'太空',power:'能源',science:'科学',earth:'地球',plant:'植物',microbe:'微生物',animal:'动物',city:'城市'});
export const blank=()=>Object.fromEntries(RESOURCES.map(r=>[r,0]));
const R=(resource,amount)=>({kind:'resource',resource,amount});
const P=(resource,amount)=>({kind:'production',resource,amount});
const T=(steps=1)=>({kind:'temperature',steps});
const O=(steps=1)=>({kind:'oxygen',steps});
const L=tileType=>({kind:'tile',tileType});
const D=(amount=1)=>({kind:'draw',amount});
const counter=(counter,amount=1)=>({kind:'counter',counter,amount});
const blue=(cost,effects)=>({cost,effects});
const spec=[
 ['太阳阵列','green',9,['building','power'],[P('energy',1),R('heat',1)]],
 ['熔岩热交换','green',10,['building','power'],[P('heat',2)]],
 ['模块冶炼厂','green',11,['building'],[P('energy',-1),P('steel',2)]],
 ['稀矿分离线','green',16,['building','space'],[P('energy',-1),P('titanium',2)]],
 ['轨道运单网络','green',12,['space','earth'],[P('money',3)]],
 ['赤铁矿工坊','green',8,['building'],[P('steel',1),R('steel',1)]],
 ['盐壳植物床','green',11,['plant','building'],[P('plants',2)],{oxygenMax:8}],
 ['极昼温室','green',13,['plant','building'],[P('plants',2)],{temperatureMin:-18},1],
 ['储能矩阵','green',12,['power','building'],[P('energy',2)]],
 ['盐湖热循环','green',15,['power','building'],[P('heat',3),R('heat',2)]],
 ['轨道集热站','green',18,['space','power'],[P('heat',4)]],
 ['穹顶物资市场','green',12,['building','earth'],[P('money',3)],{},1],
 ['地表导热管线','green',12,['building','power'],[P('heat',2),R('steel',1)]],
 ['种苗运输队','green',10,['space','plant'],[R('plants',4),P('plants',1)]],
 ['极地观测平台','green',7,['science','space'],[D()],{},1],
 ['生物数据中心','green',12,['science','building'],[P('money',2)],{scienceMin:2},2],
 ['层叠生态园','green',18,['plant','science'],[P('plants',3)],{temperatureMin:-12},1],
 ['岩层菌床','green',10,['microbe','plant'],[R('plants',2),P('plants',2)],{oxygenMax:10}],
 ['联合水库设施','green',17,['building'],[L('ocean'),P('steel',1)]],
 ['红土林场','green',18,['building','plant'],[L('greenery'),P('plants',1)]],
 ['峡谷城市','green',21,['building','city'],[L('city'),P('money',1)],{},1],
 ['观测环城','green',23,['building','city','science'],[L('city'),P('money',2)],{scienceMin:2}],
 ['固碳植栽','green',15,['plant','science'],[O(),P('plants',1)],{oxygenMax:9}],
 ['氧化矿转化','green',13,['science'],[O(),R('heat',2)]],
 ['密闭反应温室','green',15,['building','plant'],[R('plants',6)],{temperatureMin:-10},2],
 ['冰岩配送','red',14,['space'],[L('ocean'),R('heat',2)]],
 ['轨道反光帆','red',12,['space'],[T(),R('heat',3)]],
 ['赤道太阳试验','red',20,['space','science'],[T(2)],{},-1],
 ['原生藻剂播撒','red',12,['plant','microbe'],[O(),R('plants',3)]],
 ['温室气体试验','red',19,['science'],[T(),O()]],
 ['火星科研拨款','red',7,['earth','science'],[R('money',8),D()]],
 ['冰原泵站','blue',13,['building','science'],[],{},0,blue({money:8},[L('ocean')])],
 ['电热转运舱','blue',12,['space','science'],[],{},0,blue({energy:1},[R('heat',3)])],
 ['岩层压热站','blue',12,['building','power'],[],{},0,blue({steel:2},[T()])],
 ['封闭生态试验台','blue',11,['science','plant'],[],{},0,blue({energy:2},[R('plants',4)])],
 ['光谱样本仓','blue',8,['science','microbe'],[],{},0,blue({},[counter('sample')]),{counterVp:{counter:'sample',divisor:2}}],
 ['赤穹保育站','blue',14,['plant','animal'],[],{oxygenMin:9},0,blue({plants:1},[counter('animal')]),{counterVp:{counter:'animal',divisor:1}}],
 ['轨道研究合同','blue',11,['space','science'],[],{},0,null,{discount:{tag:'science',amount:1}}],
 ['地表资源订购','blue',10,['building','earth'],[],{},0,blue({money:2},[R('steel',1),R('plants',1)])],
 ['实验数据回流','blue',10,['science','earth'],[],{},0,blue({money:3},[D()])],
];
export const PROJECTS=spec.map(([name,color,cost,tags,effects,requirements={},vp=0,blueAction,more={}],i)=>({
 templateId:'p'+String(i+1).padStart(2,'0'),name,color,cost,tags,effects,requirements,vp,...(blueAction?{blueAction}:{}),...more}));
export const CARDS=PROJECTS.flatMap(c=>Array.from({length:4},(_,i)=>({...c,id:c.templateId+'-'+(i+1)})));
export const CARD_IDS=Object.freeze(CARDS.map(c=>c.id));
const cardMap=new Map(CARDS.map(c=>[c.id,c]));
export const cardById=id=>cardMap.get(id);
const companyTemplates=[
 ['horizon','地平线实业',46,['building'],{steel:2},{steel:1}],
 ['deep-space','深空物流',44,['space'],{titanium:2},{titanium:1}],
 ['red-dome','赤穹生物',42,['plant'],{plants:4},{plants:1}],
 ['dawn','晨曦能源',44,['power'],{heat:4},{heat:1,energy:1}],
 ['starport','星港科研',48,['science'],{},{money:1}],
];
export const COMPANIES=companyTemplates.flatMap(([kind,name,cash,tags,resources,production])=>[1,2].map(i=>({id:kind+'-'+i,kind,name,cash,tags,resources,production})));
const companyMap=new Map(COMPANIES.map(c=>[c.id,c]));
export const companyById=id=>companyMap.get(id);
export const STANDARDS=Object.freeze([
 {id:'power-plant',name:'电站',cost:11,effects:[P('energy',1)]},
 {id:'asteroid',name:'撞击',cost:14,effects:[T()]},
 {id:'aquifer',name:'含水层',cost:18,effects:[L('ocean')]},
 {id:'greenery',name:'绿地',cost:23,effects:[L('greenery')]},
 {id:'city',name:'城市',cost:25,effects:[L('city'),P('money',1)]},
]);
export const MILESTONES=Object.freeze([{id:'terraformer',name:'改造者',description:'TR至少35'},{id:'mayor',name:'市长',description:'至少3自有城市'},
 {id:'gardener',name:'园艺家',description:'至少3自有绿地'},{id:'builder',name:'建造者',description:'至少8建筑标签'},{id:'planner',name:'规划者',description:'至少16手牌'}]);
export const AWARDS=Object.freeze([{id:'landlord',name:'地主',description:'自有板块数'},{id:'banker',name:'银行家',description:'现金产量'},
 {id:'scientist',name:'科学家',description:'常驻科学标签数'},{id:'thermalist',name:'热力学家',description:'热量库存'},{id:'miner',name:'矿业家',description:'钢铁和钛库存'}]);

