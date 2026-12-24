// Private server-only cases. These original schedules and solutions must not be served as assets.
const colors=['#be6f53','#537e91','#b59051','#706482','#618372','#b47482'];
const positions=[[50,12],[84,30],[84,70],[50,88],[16,70],[16,30]];
function make({persons,places,descriptions,paths,...c}){
  const people=persons.map((name,i)=>({id:'p'+(i+1),name,color:colors[i],startLocationId:'l'+(i+1)}));
  const locations=places.map((name,i)=>({id:'l'+(i+1),name,description:descriptions[i],adjacent:['l'+((i+5)%6+1),'l'+((i+1)%6+1)],x:positions[i][0],y:positions[i][1]}));
  const schedule=paths.map((route,i)=>({personId:people[i].id,locations:route.map(x=>'l'+x)}));
  return {...c,people,locations,schedule};
}
export const cases=[
 make({
   id:'last-train',title:'错过的末班车',
   persons:['站务员','旅客','摄影师','送报员','检票员','邮递员'],
   places:['站厅','售票窗','钟亭','候车室','栈桥','报刊亭'],
   descriptions:['穹顶与检票门相邻','办理车票的窄窗口','带有铜钟的时间台','木椅与行李架之间','灯影照着两侧通廊','报纸与便签整齐列放'],
   premise:'只有一次，站务员与摄影师在同一地点相遇并交接补票记录。找出这次相遇。',
   question:'两人在何地、哪个时段相遇？',goal:{kind:'meeting',personIds:['p1','p3']},
   paths:[[1,6,1,2,1,2],[2,1,2,1,6,1],[3,4,5,4,3,2],[4,5,6,1,6,5],[5,6,1,2,3,2],[6,1,2,1,6,1]],
   answer:{locationId:'l2',timeId:'6'},ending:'补票记录最后于第6时段在售票窗交接。'
 }),
 make({
   id:'seal',title:'印鉴的去向',
   persons:['馆长','修护员','学徒','记录员','讲解员','访客'],
   places:['前庭','展厅','回廊','档案室','修护室','阅览室'],
   descriptions:['石阶入口与寄存架','灯光下的陈列柜','连接展馆与档案室的长廊','成排的标号档案夹','静置的工作台与样本箱','阅读桌和借阅柜'],
   premise:'印鉴由一位从回廊直接进入档案室的人送达。这六时段中仅发生一次这样的定向移动。',
   question:'谁从回廊走进档案室，抵达是哪个时段？',goal:{kind:'transition',fromLocationId:'l3',toLocationId:'l4'},
   paths:[[1,6,5,4,3,2],[2,1,6,5,4,5],[3,2,1,6,5,4],[4,5,6,1,6,1],[5,6,5,4,3,4],[6,1,2,3,2,3]],
   answer:{personId:'p5',timeId:'6'},ending:'讲解员第6时段自回廊抵达档案室，印鉴已送入。'
 }),
 make({
   id:'invitation',title:'遗失的邀请函',
   persons:['礼宾','花匠','乐师','画师','信使','舞台员'],
   places:['广场','礼堂','茶室','花房','画廊','钟楼'],
   descriptions:['铺石与印着纹样的喷泉','高门与成排席位','圆桌、茶具和茶点','排列花盆的温室','挂画与雕饰的展墙','钟表与螺旋楼梯'],
   premise:'所有人中只有一位在六个时段里从未踏进礼堂。他负责把备用邀请函送到最终停留处。',
   question:'谁从未去过礼堂？第6时段他在哪？',goal:{kind:'absence',locationId:'l2'},
   paths:[[1,6,5,4,5,6],[2,1,6,1,6,1],[3,2,1,6,1,6],[4,3,2,1,2,1],[5,6,1,6,1,2],[6,1,6,1,2,3]],
   answer:{personId:'p1',locationId:'l6'},ending:'礼宾从未进入礼堂，第6时段在钟楼，备用邀请函交接在此。'
 })
];
