# 黑帆牌桌｜骷髅王在线

**当前发行版：[v1.1.0 · 实战教学](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/tag/skull-king-v1.1.0)** · [v1.0.0 · 基础版](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/tag/skull-king-v1.0.0) · [更新记录](CHANGELOG.md) · [返回桌游库](../README.md)

Black Sail Table is an unofficial Chinese-language trick-taking game for 2–8 seats. Play ten rounds against bots or invite friends. Download **`skull-king-v1.1.0.zip`** from the release above for this game alone.
中文、免注册的非官方《Skull King》基础牌局。可以一个人练习，也可以在不同的手机和电脑上与朋友同桌。牌桌会隐藏各自的手牌与尚未揭晓的预测，裁决每一墩并计算奖金。没有付费、奖池或真钱玩法。

**给异地朋友开长期牌桌：**[Linux 服务器、固定域名、HTTPS 和持久牌局部署指南](docs/DEPLOY.md)。仓库是源码，不是在线房间。

## 第一次玩
1. 首页点「新手引导：先试一墩」，学完可选「跟机器人打一局（10 轮）」进入一人加两名机器人的真实牌桌；也可跳过教学，从首页直接开局。若在已有房间里学习，引导会带你回到原座位，不会另开房。
2. 每轮看过手牌后，预测自己这一轮会赢多少墩。大家的预测全部锁定才揭晓。你的目标是**刚好猜中**，不是一味赢得越多越好。
3. 轮到你时，选择一张合法的牌；数字牌通常必须跟首家花色，角色牌不受此限制。母老虎需要在打出时选择海盗或逃脱。桌内规则手册、上墩回顾与回合账单可帮助核对输赢。
4. 实战提示会根据你的预测、赢墩和本轮账单说明下一步。在牌桌上可随时收起或重新打开；刷新后保持原座位和引导偏好。
5. 共打十轮；打完查看逐轮得分和最终排名。独练可点「再跟机器人打一局」从第一轮重新开始。版本规则来源与取舍见 [市场与版本核对](docs/MARKET.md) 和 [产品需求](docs/PRD.md)。

## 在自己的电脑启动
需要 **Node.js 24 LTS**（[官方网站](https://nodejs.org/)）。请先把整个压缩包解压到可写文件夹；不要直接双击 public/index.html，也不必安装 npm 依赖。
- **Windows：**双击 `start-windows.cmd`。保留终端窗口，浏览器打开终端显示的本机地址。
- **macOS / Linux：**在项目文件夹运行 `node server.mjs`（也可用 `sh start.sh`），打开 **http://localhost:8787**。
- 看到大厅后就可以练习。关闭服务会让牌桌暂不可访问；正常关闭并用同目录重启，可以回到原牌局。要停止，在终端按 Ctrl+C。

## 让朋友真正连到同一桌
- **同个 Wi-Fi/局域网：**一台电脑运行上面的服务器。房主与其他玩家都用终端的“同网朋友”地址打开网页（如 `http://192.168.1.25:8787`）；房主建房，把房号给朋友，其他人从“加入房间”入座。每个人用自己的设备/浏览器。朋友手机上的 localhost 指的是手机自己，不是房主电脑。
- 如果邀请页指向 localhost，改为用主机的局域网地址打开应用再复制邀约链接。若仍连不上，检查是否同一网络、是否使用隔离访客 Wi-Fi，以及系统是否允许该服务在受信任的私人网络接收入站连接。
- **异地：**这份项目可以部署到一台支持 Node 24 的服务器，并给朋友同一个 HTTPS 地址。使用 HTTPS 反向代理和持久卷；无需为每位玩家部署一份。只在管理页面发布给所有者的私密托管预览，**不等于**无需授权的公网好友链接。
- 刷新或暂时掉线后，以**原浏览器、原站点地址**返回。席位凭据只保存在本机；清除浏览器站点数据、关闭无痕会话或更换设备后，不能只凭昵称取回旧席。分享只含房间号的链接，不要分享自己浏览器的站点数据。

## 本版实现与范围
- **70张基础牌，2–8个计分席，固定十轮。**双人启用不计分的灰胡子盲手；7人可发到每人10张，8人最后三轮均8张。普通机器人与双人灰胡子的行为不同。
- 暗报、跟花与例外、角色环克、虎的双身份、14奖励与角色俘虏奖、押错奖金清零、上墩回顾及总排名。
- 不使用官方图像或说明书原文；不含海怪、白鲸、战利品、海盗专属能力、变体计分、账号匹配、语音或跨设备席位找回。机器人用于上手，不宣称专业强度。

## 数据、运行与验收
`server.mjs` 默认监听所有网卡的 8787；本地数据库为 `data/rooms.sqlite`，第一次运行自动创建。可用环境变量 `HOST`、`PORT`、`SKULL_DB` 更改。只想在本机使用可将 HOST 设为 127.0.0.1。房间最后一次成功入座或游戏操作七天后过期。备份时先正常停止服务器，再复制 data/ 目录。不要把运行时数据库发给别人或传入代码仓库。
- 运行自动化：`node --test qa/*.test.mjs`。使用临时 SQLite 库，不读取现有牌局。
- [市场调研和版本证据](docs/MARKET.md) · [需求与版本范围](docs/PRD.md) · [架构、API 和托管说明](docs/ARCH.md) · [独立质量验收](docs/QA.md)
- Worker 适配位于 `worker/handler.mjs`，建表迁移位于 `drizzle/0000_rooms.sql`。若部署到自己的 Sites 项目，先复制源码包内的 `.openai/hosting.example.json` 为 `.openai/hosting.json`，填入自己已创建的 Site ID，并保留 D1 绑定 `DB`，再执行 `node scripts/build-site.mjs`。源码包不携带项目所有者的托管身份、任何真实牌桌数据或席位凭据。

## 文件索引 · File guide

| 入口 · Path | 用途 · Purpose |
| --- | --- |
| [`src/`](src/) · [`server.mjs`](server.mjs) | 规则、房间与 Node 服务入口 / Rules, rooms and the Node server |
| [`public/`](public/) | 网页牌桌、互动教学与插画 / Table UI, lessons and artwork |
| [`qa/`](qa/) · [`docs/QA.md`](docs/QA.md) | 测试与实测范围 / Tests and verified coverage |
| [`start-windows.cmd`](start-windows.cmd) · [`start.sh`](start.sh) | 本机启动 / Local launchers |
| [`deploy/`](deploy/) · [`worker/`](worker/) · [`drizzle/`](drizzle/) | 自托管、Worker 与数据库迁移 / Hosting, worker and migrations |
| [`docs/`](docs/) · [`CHANGELOG.md`](CHANGELOG.md) | 设计、部署与历次更新 / Design, deployment and version history |
