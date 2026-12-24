# 新桌游共用房间合同 / Expansion table contract

仅新十桌使用；原两桌原入口、状态、规则、数据不动。

## 每桌引擎（后端独立开发）
`games/expansion-rules/<slug>.mjs` 静态 ESM，导出：
- `meta = {slug,name,en,version,minSeats,maxSeats,defaultSeats}`，全部为公开准确元数据。
- `setup({seats,options,rng}) -> state`；seats = [{id,name,bot}], options = {kind:'friends'|'practice'|'tutorial',capacity}, rng() in [0,1)。JSON-safe、无时间/网络依赖。教程也必须正常走到终局；可通过 kind 选较易局面，不能绕过规则。
- `view(state,seatId) -> object`：只含该席可以看见的牌局、公共事件、本人选择的私牌等，不得包含密钥、完整答案、未见牌库、其他席私卡。
- `choices(state,seatId) -> array`：合法动作全体（不允许行动/结束时 []），元素 `{id:string,label:string,command?:object,...展示字段}`。实际命令为 choice.command ?? {id:choice.id}。唯一 id，内容全 JSON；大空间操作拆成有限步骤，不把秘密嵌入 ID/label/command。
- `apply(state,seatId,command,rng) -> nextState`：返回完整新 JSON state（可原地修改后返回）；引擎验证合法，不信任客户端分数/资源/终局或 seat。
- `outcome(state) -> null | {summary:string,winners:string[],scores?:array,...公开结算}`，结束后只公开规则允许公布的内容。
- 可选 `bot({view,choices,rng}) -> command`；只传入该机器人本人 view、choices；缺省随机合法动作。返回值服务再次按合法列表验证。
- 可选 `lesson(view,choices) -> {title,text,targetId?}`：只依可见状态教学，严禁谜底作弊。缺省提示当前合法操作。每款独立主题和流水线均由引擎/前端协商。

slug 固定：splendor-pokemon, cuzhi, perspectives, kronologic, bomb-busters, song-market, harmonies, catan, carcassonne, terraforming-mars；版本与原创适配由游戏元数据显示。

## HTTP（前端）
同源 `/play/<slug>/api/`：
- GET health -> {ok:true,slug,version}; GET info -> {game:meta}
- POST rooms {name,kind,capacity} -> {token,view} (201)。friends 先入大厅；practice/tutorial 自动加机器人到 capacity 并开始（允1人游戏）。
- POST rooms/:code/join {name} -> {token,view} (200)。邀请码为6位大写字母数字；好友房开局前可入座。
- GET rooms/:code, 或 /state -> {view}。认证头 Authorization: Bearer <seat token>（不可进 URL；仅本人响应在 create/join 时发 token）。localStorage 按 slug+roomCode 存；出错不清除旧凭证。
- POST rooms/:code/start {rev,commandId,fillBots:true|false} -> {view}；房主；人数够才开始。
- POST rooms/:code/action {rev,commandId,command:choice.command??{id:choice.id}} -> {view}。
- POST rooms/:code/tick {rev,commandId} -> {view}；仅需要继续分批推进机器人时，防止长链卡住；不允许跳过真人。
- `view={slug,engineVersion,code,rev,me,host,kind,capacity,status:'lobby'|'playing'|'finished',seats:[{id,name,bot}],game:object|null,choices:array,outcome:null|object,tutorial:null|{title,text,targetId?},botsPending:boolean}`。
- 错误 {error:{code,message}}：403 SEAT_REQUIRED / HOST / ORIGIN；404 NOT_FOUND；409 STALE / ILLEGAL / REQUEST_REUSED / FULL 等。失败刷新 GET；网络中断用同 commandId 和原 payload 重试，不能再生成新编号。成功重复请求返当前 view，不重复记分。
- 1–2秒可见前台 GET 轮询，隐藏标签暂停，恢复立即刷新；防止旧响应覆盖新 rev。操作发送后禁用重复按钮。botsPending:true 且没有真人选择时发送 tick。所有请求 JSON / no-store。前端不接触完整 room。

## 文件归属
后端：games/expansion-rules/；前端：games/expansion-ui/（公共界面静态目录，逐桌目录 <slug>/index.html+资产，另 shared/ 公共 JS/CSS），public/ 大厅与封面。
本架构负责 games/expansion-core/、registry、Node/Worker 路由及构建、迁移和协议测试。
每款注册由显式清单同时核对引擎和前端可运行；未完成不入大厅。shared 通过 /expansion-ui/<asset> 安全静态白名单，逐桌 URL /play/<slug>/。
D1 存储扩展表以 (slug,code) 隔离，Node 同形 SQLite；两者 CAS version，命令回执中仅持久化操作编号与负载摘要（每席最近128条），与规则版本、随机状态、完整私有快照同条写入。座位密钥只以哈希储存。原始版本号不匹配必须刷新；回执即使被轮换，旧版本请求也不会二次执行。单房快照最大1 MB，动作JSON最大64 KiB。旧规则版本的房间须保留并明确不兼容，不无声迁移或重开。老房不迁移。

### 合作调查、私有图文卡与谜底
调查类桌游沿用相同房间协议。完整案件、隐藏事实、题底、未来幕以及未公开投票必须只在服务端引擎或其静态服务端导入中保存；不能放在 public/、expansion-ui/、客户端模块、静态JSON/图片资源或未授权的日志/动作标签中。真实客户端只用本席投影渲染私有图文卡，可用公开的通用绘制组件；与事实有关的图形参数、位置、文字通过已鉴权的本席视图传递。公开事实必须由玩家的合法发布动作解锁，不能以网络同步、机器人、提示、错误或预加载绕过。公共题目、答案揭晓和原卡复盘由引擎阶段严格授权；答题操作只能提交选项标识，不由客户端提供正确性与分数。同一局所有调查者各自认证；机器人同样仅读自己投影与公开选择，不因读取其他席完整手牌/谜底提高准确率。通过 API 逐席审查公开数据、未公开事实、未来幕及公开静态资产后才允许验收。
