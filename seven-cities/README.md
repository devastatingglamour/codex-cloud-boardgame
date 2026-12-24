# 七大奇迹 · 七城纪元 / Seven Cities

非官方中文文明建设桌游练习版，含双人对决与 3–7 人传牌、互动教学、人机练习及好友房；原创牌面与图形，不含扩展。

An unofficial Chinese-language civilization-building game with a two-player duel and multiplayer drafting.

## 下载与版本 / Downloads

| 版本 / Version | 主要变化 / Highlights | 发行包 / Release |
| :--- | :--- | :--- |
| **v0.1.0** | 对决与多人双模式首发 | [下载 ZIP](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/download/seven-cities-v0.1.0/seven-cities-v0.1.0.zip) · [校验 SHA256](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/download/seven-cities-v0.1.0/seven-cities-v0.1.0.zip.sha256) · [版本说明](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/tag/seven-cities-v0.1.0) |

只选上表对应的独立 ZIP，不必下载整个桌游库。完整版本记录见 [CHANGELOG](CHANGELOG.md)。

## 启动 / Quick start

1. 安装 [Node.js 24](https://nodejs.org/)，解压独立 ZIP 到可写目录；若克隆整个桌游库，进入 `seven-cities/`。以下命令均在游戏目录执行。
2. Windows 双击 `start-windows.cmd`；macOS / Linux 进入游戏目录运行 `node server.mjs`。
3. 浏览器打开 [http://127.0.0.1:8793/](http://127.0.0.1:8793/)，无需 `npm install` 或构建。停止服务可在终端按 Ctrl+C。

## 玩法 / Play

- **双人对决**：先选奇迹，再逐步取走牌阵中的可用牌；军事、科学或最终文明分决定胜负。
- **多人版**：3–7 席一起选牌、交易和建造，三时代结束结算。
- 选择模式后进入互动教学、机器人练习或好友房。实际游戏以牌桌「规则」入口列出的原创牌库和机制边界为准；[多人规则范围](docs/CLASSIC-RULES.md)列出差异，并非官方全牌面复刻。

## 联机与测试 / Multiplayer & tests

- 异地好友需真实可访问的同一 HTTPS 地址；127.0.0.1 只指本机。访问、匿名公开仅在明确授权后开启，详见[部署、临时联机与恢复](docs/DEPLOY.md)。使用原浏览器、原站点恢复座位。
- 运行 `npm test` 验证规则、房间与完整对局。见[质量验收](docs/QA.md)。
- `npm run build` 只在部署到自己的 Sites 时需要：复制示例 hosting 文件为本地配置并填入自己的项目标识；DB 绑定及迁移见部署文档。构建后 `node scripts/verify-hosts.mjs` 可核验 Worker/模拟 D1 及 SQLite 恢复，不等于实际外地网络验收。

## 文件索引 / File guide

| 路径 / Path | 用途 / Purpose |
| :--- | :--- |
| [game/](game/) | 两模式规则及牌库 / Rules and card data |
| [public/](public/) | 网页牌桌、教学与插画 / Table UI, lessons, artwork |
| [server.mjs](server.mjs) · [server/](server/) · [ops/](ops/) | Node 入口、房间和存储 / Entry, rooms, persistence |
| [tests/](tests/) | 规则和完整对局测试 / Rules and journey tests |
| [worker/](worker/) · [drizzle/](drizzle/) | Worker 和数据库迁移 / Worker and migrations |
| [docs/](docs/) | 规则、设计、测试、运维 / Rules, design, tests, operations |

[返回桌游库 / All board games](https://github.com/devastatingglamour/codex-cloud-boardgame)
