# 琥珀城邦｜两套规则，一张线上牌桌

架构讨论 R1（2026-12-24）。面向电脑及手机，独立私有试玩，不影响其他游戏。不是原版官方数字授权；规则机制、原创牌面/文案、可核验的范围说明分开。本文是接口契约，不是完工证明。

## 角色意见与约束

- 市场：手机误拖、复杂图标、断线影响实际游玩。只预览后确认，非法动作有原因，刷新回原席。
- 产品：双人对决与 3–7 人多人版不是同人数参数的同一游戏。三入口：互动教学、人机练习、好友房。教学要用真实牌局，有目标/提示/反馈，不做幻灯片。
- 架构：一次可验证纵切 = 创建两席以上房间 → 两份隔离客户端加入 → 开局 → 合法动作 → 双端新状态 → 原席重连。再接完整三时代与终局测试。
- 七角色评审意见与冻结点继续追加。成品的真实验收/部署位置见最终交付，不预设已通过。

## 房间与引擎边界（v1）

前端只依赖 HTTP JSON。后端分开两个纯规则模块、共用房务服务，Node 24 与 Worker 共用规则/投影；Node SQLite 本地持久化、Worker D1 私有预览。两平台应执行同一套建房、席位和版本逻辑；使用现成游戏代码不等于共用账号、房间、数据库或端口。
- 服务端根据生产牌堆、邻座、可用硬币、轮次、共享奇迹上限等计算合法动作。前端不造报价、不自判终局。
- 一条房间记录包含模式、修订版本、座位与私有状态；以版本条件更新整个状态，失败 409 重新读取。一次点击一个 requestId，可安全重试，不可以重复扣费。
- 常规动作每人只写自己的身份。多人暗选批处理：选择要绑定到手牌批次而非单条房间版本；他人刚锁牌不能误阻止本人的当前轮选择，或 409 后允许合法重交；同时回合开始时的产能、现金和左右邻座才是交易基准，结算前不能花别人本轮付给你的钱。机器人只读自己可见投影，不看未来或别人手牌。
- 房主开局；席位令牌为服务端随机值，只在创/加入时交还本人，后续放 Authorization: Bearer，不能放 URL 查询/邀请链接/日志。邀请码不是权限；限制输入名字/长度，页面文本安全渲染。主视图只投影参与者公开信息，隐牌无真实识别线索；403/404 不附私有房间。
- 用本地存储保存本设备各房间简码和本人席位凭证，刷新用同凭证续局。好友邀请链接只带无密钥房间码。在局中刷新/中断连接不会让别人冒领原席。

### REST 协议（拟定，接口冻结后以此为准）

所有响应 application/json、no-store。根挂载，后端错误字段使用 `{error:{code,message}}`；返回中文安全提示。
| 请求 | 输入（POST JSON） | 响应 |
|----|----|-----|
| GET /api/health | — | {ok:true} |
| POST /api/rooms | {mode:"duel"或"classic",kind:"practice"或"tutorial"或"friends",name,capacity:2…7} | {view,token} |
| POST /api/rooms/:code/join | {name} 仅 lobby | {view,token} |
| GET /api/rooms/:code | Bearer | {view} |
| POST /api/rooms/:code/start | Bearer 房主，{fillBots:boolean} | {view} |
| POST /api/rooms/:code/action | Bearer，{actionId,version,requestId} | {view} |

practice/tutorial 自动填充机器人并直接开始；friends 在 lobby 显示邀请/接入和房主开始。duel 必须 2 席，classic 3–7 席，人机混合可合法补足，绝不把所有朋友化为 bot。409 或网络错误先拉取再提示。选择或预览一张卡**不发动作**；提交前预览目标、花费和结果。等待好友和回合可 1.2–2 秒节制轮询；隐藏标签页放慢；离开房间/结束即取消，失败退避，不能建立多个定时器。

### 服务端按席位的最小返回形状

```ts
Card = {id:string,name:string,family:string,description:string, costText?:string, symbol?:string, chain?:string}
Action = {id:string, kind:string, label:string, cardId?:string, targetId?:string,
          enabled:boolean, reason?:string, cost?:number, detail?:string, preview?:string}
Seat = {id:string,name:string,bot:boolean,coins:number,ready:boolean,score?:number,
        built:Card[],wonders:object[], military?:number,science?:string[]}
View = {code:string,mode:"classic"|"duel",kind:"practice"|"tutorial"|"friends",
        status:"lobby"|"playing"|"finished",version:number,me:string,host:string,
        capacity:number,age:number,step:number,turn?:string,seats:Seat[],actions:Action[],
        hand:Card[],table:TableSlot[],log:string[], prompt?:string,
        tutorial?:{title:string,text:string,targetActionId?:string,step:number,total:number},
        result?:{winnerIds:string[],reason:string,rows:object[]}, meta?:object}
TableSlot = {id:string,row:number,col:number,covered:boolean,faceUp:boolean,card:Card|null}
```
修订时允许加字段。不能靠标签字符串解析业务含义。Seat.id、me、host、turn 统一同一种类型，运行时若用 number 必须全链路一致；座位关系以 seats 固定环形顺序表示。family 值建议 brown, gray, blue, green, red, yellow, purple，前端统一加中文及形状。多人 hand 仅本人；对决 table 的公开正面牌即便被挡，也可查看说明，但不能操作；不可见背面 card 一律 null 且 id 仅无身份槽号。所有边角动作（进步、选奇迹、从弃牌堆建、邻座交易选择）最好仍由通用 actions + prompt 提供，前端不必拆玩法代码。游戏对手已锁定可显示 ready，暗选内容不可见；结果 winnerIds 允许并列。

### 缓存、持久化、上线与可追溯性

资源走同源，CSS/JS/原创插图可缓存；API 响应不可公开缓存。Node 24 主机默认 127.0.0.1 和与旧牌桌不同的端口；SQLite 文件独立，首次启动建表；磁盘不可用时报告失败而非假装保存。小房间轮询建议回包紧凑，最多 7 座，回合日志裁剪；不要把随机种子、所有手牌/库或凭据下发。本轮默认私有，未授权不向公共 GitHub、第三方、匿名新隧道曝光。长期/临时发布各自验证，无扫码/支付等外围功能。

### 首轮验收门槛

1. 双模式基础版独立完整一局；判断与计分分解可直读，人数上下界和异常请求覆盖。不能以自创简化牌库冒充完全兼容，按发布时规则矩阵明示差异。
2. 独立身份客户端加入，测试手牌/暗选/牌背私密；保证双重点击/陈旧回合/越权会被拒绝；出现进度冲突能自动对齐并重新操作。
3. 同一房间引擎驱动可跳过/重复/退出的分步互动教学，不靠自动替玩家点完。练习、人机、实际多人共享合法动作计算。
4. 两种模式都测中文手机窄屏 + 桌面，操作控件靠近牌、不强制横向滚动/悬停，颜色+文字/图形对照、报告当前花费/买家卖家/私有暗选可见性。
5. 本地进程重启能续局；可远端校验私有域名后才称已部署，游戏验收不以首页 HTTP200 代替。

## 第二轮冻结：职责、适配和恢复

- 前端拥有 public/；后端规则及 API 在 game/、server/api.mjs。运维独占 server.mjs、worker/、scripts/build-site.mjs、.openai/ 与 SQL 迁移/部署。Node 本地默认 127.0.0.1:8793（不要抢占原有 8787）。
- server/api.mjs 导出 `handleApi(request,store):Promise<Response>`。注入的 `store.get(code)` 返回 `null | {version, room}`，`store.create(code,room)` 和 `store.cas(code,expectedVersion,room)` 均返回布尔成功。初始 room.version=1，CAS 对应新版本 = old+1。记录 rooms(code TEXT PRIMARY KEY,version INTEGER NOT NULL,body TEXT NOT NULL)；D1 binding DB。私有 JSON 只能经逐席投影，不能透传。
- 质量评审：所有读/写返回同一视图函数；不要仅删 hand，再把他人动作、科技、教程目标、随机种子、收费对象、手牌顺序或背面名称混进 actionId/log/prompt/meta。只公布已经公开的信息。多人两位真人用同一个初始 version 锁牌必须都能成功（前端冲突对齐后重试亦可），不能因他座选择付两次钱。仅解牌回合中的重试不允许跨回合生效。
- 产品评审：教学状态（活动/已完成/已跳过）属于座位并保存；有效操作后推进、失败请求不能跳过，目标指向当下合法动作。期望 `{step,total,title,text,targetActionId,feedback}`。放弃教学提示时继续原局非重开；将上一步“实付给谁 / 揭开哪张牌”放在可见反馈处。开局脚本确保目标可发生，若选择其他牌，下一目标从当前局面动态选择。
- 结算 `result.rows` 中每行为 `{seatId,name,total,parts:{...}}`；`reason` 必须能说明模式、胜利途径或平局。对决军事到达首都/六种科技触发立即胜而不是继续时代末分数流程；常规同分先比蓝分，再同则双方赢。多人总分相同比余币，再同则共享胜利。分数明细仅在有意义时要求（提前终局可以展示原因、不要伪造总分胜负）。
- 两个教学验收故事：多人教学让本座亲手完成向邻居购买资源后的建造，检查变化后看到传来真实新手牌；对决教学本人亲手取露出的一张牌，可看清覆盖消失或下一手可选项，再继续真实回合。可达性解释不能透露牌背身份。

### 真实客户端最小交流示例

```js
// 假设 apiOrigin 是本次牌桌自己的来源；不要将令牌发往其他域或带进邀请链接。
const room = await fetch('/api/rooms',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({mode:'classic',kind:'friends',name:'城主甲',capacity:3})}).then(r=>r.json());
const code=room.view.code, auth={Authorization:'Bearer '+room.token};
const join = await fetch('/api/rooms/'+code+'/join',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({name:'城主乙'})}).then(r=>r.json()); // 真正验收在另一独立浏览器上下文
const started=await fetch('/api/rooms/'+code+'/start',{method:'POST',headers:{...auth,'Content-Type':'application/json'},
  body:JSON.stringify({fillBots:true})}).then(r=>r.json());
const v=started.view, a=v.actions.find(x=>x.enabled);
await fetch('/api/rooms/'+code+'/action',{method:'POST',headers:{...auth,'Content-Type':'application/json'},
  body:JSON.stringify({actionId:a.id,version:v.version,requestId:crypto.randomUUID()})});
const resumed=await fetch('/api/rooms/'+code,{headers:auth}).then(r=>r.json()); // 同席重连
```
两个教程共用 POST /api/rooms，kind 改为 tutorial，mode 为 classic 或 duel，capacity 分别给 3 或 2。人机练习对应 practice。前端需在任一请求故读中文错误与恢复按钮，而非总假定 200。

## 规则分工与实现复核

实际分工：架构师负责 game/duel.mjs 与 game/duel-data.mjs；后端负责 game/classic*.mjs、server/api.mjs；运维统一 SQLite/D1 和构建入口。共用游戏模块导出 createGame(seats,options)、project(game,seatId,lessonStep)、act(game,seatId,actionId)、botAction(game,seatId)。机器人按对应座位可见信息选合法行动；教学进度保存在房务层，玩家做其他合法选择不算误点、不强制重来。
- 教学切换：POST /action 的 actionId="tutorial:skip"；非教学/无效输入都不能据此改变正常牌局。结果明细使用 parts 字典，交互标签为中文。
- 对决：依据[出版方基础规则](https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/en/7du-rules-us-15990558193s5I6.pdf)校对布局、牌目、连锁与牌效；[开发者公布的机制参数](https://github.com/koenheltzel/bga-sevenwondersduel/blob/develop/modules/php/Material.php)交叉核对奇迹资源数值。没有复用原卡图、原版说明文字或第三方游戏代码；非官方实现。三时代的正式牌池分别为23/23/20张（每代随机去掉3张，第三代再加入3张随机行会）；7种候选行会、12奇迹、10进步。实际实现蛇选、七座上限、拆除、获得盒外进步、从有效弃牌免费建、返还贸易费、建造优惠和连动。一切选择的副效果结束后才翻新牌，军/科达到阈值立即终局。
- 对决自动报价：可任选资源、进步优惠等自动分配以得到最低支出；没有开关强制选择非最低价。教学采用初学者预设奇迹并由陪练先拿一张开放边牌，普通局完整选奇迹。玩家可在三步内亲手完成揭牌 → 卖牌领币 → 看成本建造，而不是三页说明。
- 前端可读：slot.id 只标位置，slot.card.id 识别公开牌；slot.unlocks/blockers 仅含公共位置；行间偏半格。mode=duel 的 meta.conflict 是计入双方的军力净偏移，正值有利于 seats[0]。result.rows[].parts 是分项数字字典。
- 验收记录见 tests/duel-rules.test.mjs 及 docs/QA.md。规则单元、真实接口、浏览器和用户目标地区是不同的验收层级。
