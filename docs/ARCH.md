# 技术设计：同桌，不同手牌

## 目标与选择

选择响应式网页：受邀朋友不用安装客户端，房间码可在不同设备输入。前端只负责操作和呈现；网页上看不到、也不能下载整桌的底牌。服务器为每个房间维护唯一一局游戏，机器人使用同一规则和合法动作，不给客户端决定分数或赢家的权力。首版不做语音、账号注册、公开房间搜索。

不选只用 localStorage 的单页方案：别人拿到链接时，设备之间并没有同一局棋。也不把同屏轮流操作称作联机。实际实现的每一席是一份独立浏览器身份，相同的域名和房间码连接到同一份权威数据。

## 分层和所有权
- public/：中文页面、邀请、图解引导、输入状态、局内控件、轮询、失联恢复（前端）。
- src/engine.mjs：纯 ESM、可序列化状态；发牌、轮次、暗报、跟牌、结算、机器人，以及公开/私有视图（后端）。
- src/http.mjs：HTTP 命令、凭据、乐观写入、版本检查和错误翻译；server.mjs：无第三方依赖 Node 24 原生 HTTP 与 SQLite；worker/ 与 scripts/build-site.mjs：服务同一前端及 API 的 Worker/D1 部署（架构）。
- drizzle/：有序 SQLite 架构迁移（不在请求中凭空建表）。qa/：与实现相独立的 API 和浏览器验收（质量交付）。

## HTTP 合同 v1
| 请求 | 入参 | 成功体 |
| --- | --- | --- |
| POST /api/rooms | {name} | 201 {code, seatId, token, view} |
| POST /api/rooms/:code/join | {name} | 201 {code, seatId, token, view} |
| GET /api/rooms/:code | Authorization: Bearer token | 200 {view} |
| POST /api/rooms/:code/actions | 同上；{action,version?} | 200 {view} |

版本号在 view.version。失败体为 {error:{code,message}}（信息为可展示的中文）；非法、越时、越权动作不写库。
引擎接口：createRoom({code,ownerId,name})、addPlayer(room,{id,name})、applyAction(room,seatId,action)、project(room,seatId)。前三者返回可序列化的新权威对象；project 只返回请求者视角。action.type 包括 start（bots 指定附加机器人数量）、bid（value）、play（cardId，母老虎另加 mode:pirate/escape）和 next。具体游戏字段与合法动作以公共映射/规则设计为准。

## 一次出牌的写入过程
1. 浏览器保存房间码及自己的随机席位令牌，邀请链接只包含房间码。普通昵称不是密码，不能据此顶替同名座位。
2. 服务端读取权威房间，验证令牌、阶段、回合、出牌合法性。发牌和机器人均在服务端完成。
3. 新状态连同版本号原子提交：UPDATE ... WHERE code=? AND version=?；两个请求同读旧版本时最多有一个成功，另一个得到 409 STALE_VERSION，前端重新获取当前局面。没有后台跨机器进程内锁。入座也使用同样的检查。
4. 返回只属于该席的 view。暗报期公开“已报/未报”而不是别人的数字；所有席位都报完才公开。其他人的手牌和整副牌不在响应中。轮询约 1–1.5s（后台页减频）；不需要从别人的窗口传数据。
5. 刷新、掉线后同一浏览器以该房原席凭据接回。关掉无痕窗口、清掉站点存储或换设备不是同一席，客户端不展示“已找回”的假象。

## 两种交付同一份游戏
- 自托管版：Node.js 24 LTS，解压后 `node server.mjs`；单机打开 localhost，朋友同网使用主机的局域网地址。可部署到能运行 Node 并提供 HTTPS 的主机；数据库文件应挂持久卷。若从公网游玩，不要把 localhost 当作可分享链接。
- 私人托管版：Cloudflare Worker ES 模块提供同域页面和 API；D1 数据库绑定 DB。没有 Durable Object、WebSocket 或单台 Worker 内存长期在线的假设，多个隔离实例的写入经过同一 SQL 版本检查。
- 访问范围：私密站点只给所有者验收；两部设备登录同一被授权账户可以测试两席，普通朋友不能仅凭房间码绕过访问范围。要给朋友使用，需主人明确开放站点访问范围，或在自有主机部署。

## 收敛与验收
独立连接建房入座、私有手牌/暗报隔离、客户端仅可发自己的合法动作、整局结算、重连、服务端进程重启、并发版本冲突、手机窄屏。单机练习不是专门写死的演示分支，是同一权威桌加机器人。v1 不承诺机器人竞技强度、自动迁移其他设备席位、公开匹配、第三方登陆。

正式版范围补充（产品/规则复核后）：按2–8个计分席实现。2席启用独立灰胡子盲手，非第三位计分玩家；8席最后三轮均每人8张；同一局始终10轮。具体发牌数量由视图的 handSize 决定，不以 round 作为输入上限。

## 启动、并发与运维
需要 Node 24，无 npm 安装。Windows 双击 start-windows.cmd，macOS/Linux 运行 ./start.sh；默认监听所有网卡的8787，控制台显示同网地址。仅供本机使用用 HOST=127.0.0.1。可通过 PORT、SKULL_DB 选择端口和数据库路径。房间最后一次**成功写入**七天后过期（读取不续期）；创建新房时清理过期记录。请先退出正在写入的数据库，再移动本地数据文件。已占用的主机端口请改用其他 PORT。
站点打包命令：node scripts/build-site.mjs。输出 dist/server/index.js（含页面资源、HTTP、规则、Worker）、dist/.openai/hosting.json 和 dist/drizzle/0000_rooms.sql。私有状态仅保存在 DB，静态构建产物不包含真实牌桌/开局牌序/用户席位令牌。访问范围由站点主人选择；残余公开服务风险（例如滥建房间）在计划公开长期运营时再用平台限速/配额治理。
