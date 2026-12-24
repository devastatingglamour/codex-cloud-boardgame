// Add one entry and a game's folder with public/ and mount.mjs to extend the kingdom.
// Only inert public metadata lives here: no room payloads, credentials or runtime handles.
export const games = Object.freeze([
  {slug:'skull-king', name:'骷髅王', subtitle:'黑帆牌桌 · 十轮航程', en:'Skull King', version:'1.1.0', seats:'2–8 人',
   theme:'voyage', art:'/voyage.svg', tag:'预测 · 吃墩', pitch:'出航前先报个数：这轮，你能赢下几墩？',
   guide:'从一手示例开始，认清跟牌、王牌和报墩。', mount:'/play/skull-king/'},
  {slug:'seven-cities', name:'七城纪元', subtitle:'七大奇迹主题 · 双人对决与多人轮抽', en:'Seven Cities', version:'0.1.0', seats:'对决 2 人 · 多人 3–7 人',
   theme:'city', art:'/city.svg', tag:'选牌 · 建城', pitch:'一张牌能换金币、筑奇迹，还是让邻城抢先一步？',
   guide:'任选对决或多人教学，亲手完成三步建城。', mount:'/play/seven-cities/'}
].map(Object.freeze));
