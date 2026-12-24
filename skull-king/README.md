# 骷髅王 · 黑帆牌桌 / Black Sail Table

非官方中文在线基础牌局，70 张牌、2–8 个计分席、十轮比赛。可跟机器人练习，也可邀请朋友；无账号、付费或真钱玩法。

An unofficial Chinese-language trick-taking game for 2–8 seats, with bots and multiplayer.

## 下载与版本 / Downloads

| 版本 / Version | 主要变化 / Highlights | 发行包 / Release |
| :--- | :--- | :--- |
| **v1.1.0** | 实战教学、提示开关、终局再开 | [下载 ZIP](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/download/skull-king-v1.1.0/skull-king-v1.1.0.zip) · [校验 SHA256](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/download/skull-king-v1.1.0/skull-king-v1.1.0.zip.sha256) · [版本说明](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/tag/skull-king-v1.1.0) |
| v1.0.0 | 十轮基础牌局与好友房 | [下载 ZIP](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/download/skull-king-v1.0.0/skull-king-v1.0.0.zip) · [校验 SHA256](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/download/skull-king-v1.0.0/skull-king-v1.0.0.zip.sha256) · [版本说明](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/tag/skull-king-v1.0.0) |

只选上表对应的独立 ZIP，不必下载整个桌游库。完整版本记录见 [CHANGELOG](CHANGELOG.md)。

## 启动 / Quick start

1. 安装 [Node.js 24 LTS](https://nodejs.org/)，解压独立 ZIP 到可写目录；若克隆整个桌游库，进入 `skull-king/`。以下命令均在游戏目录执行。
2. Windows 双击 `start-windows.cmd`；macOS / Linux 进入游戏目录运行 `node server.mjs` 或 `sh start.sh`。
3. 浏览器打开终端给出的地址（默认 [http://localhost:8787/](http://localhost:8787/)），无需 `npm install`。停止服务可在终端按 Ctrl+C。

## 玩法 / Play

- 预测当前轮赢几墩，全部锁定后揭晓；目标是刚好猜中。数字牌通常跟首家花色，角色牌例外；母老虎打出时选海盗或逃脱。
- 点「新手引导：先试一墩」。v1.1.0 的实战教练可带你继续真实机器人十轮、解释合法出牌与回合账单、终局再开。已有好友房的用户学完可回原席。
- 双人启用不计分的灰胡子；7 席可发到十张，8 席第 8–10 轮各八张。含基础奖金和角色俘虏奖，不含海怪、白鲸等扩展。机器人为练习用途。详见[规则依据](docs/MARKET.md)与[需求](docs/PRD.md)。

## 联机与测试 / Multiplayer & tests

- 同 Wi-Fi：用主机终端给出的同网地址入桌、分享房号；其他设备的 localhost 指向自己。访客 Wi-Fi 隔离或主机防火墙可能阻断访问。
- 异地：需真实 HTTPS 服务，[部署指南](docs/DEPLOY.md)说明自托管与数据恢复；私有预览不等于匿名好友地址。不要分享席位凭据。
- 断线后使用原浏览器、原站点地址；清除站点数据或换设备无法仅凭昵称找回席位。默认 `data/rooms.sqlite`，房间七天空闲过期，HOST、PORT、SKULL_DB 可配置。仅本机使用应设 HOST=127.0.0.1。停服后再备份数据目录，运行时数据不得上传。
- 运行 `npm test`（临时测试库），参见[独立验收](docs/QA.md)。部署到自己的 Sites 项目需使用自己的 hosting 配置和 DB 绑定、执行 `node scripts/build-site.mjs`，见[架构](docs/ARCH.md)。

## 文件索引 / File guide

| 路径 / Path | 用途 / Purpose |
| :--- | :--- |
| [src/](src/) · [server.mjs](server.mjs) | 规则、房间、存储和 Node 入口 / Engine, rooms, persistence, entry |
| [public/](public/) | 网页牌桌、教学与插画 / Table UI, lessons, artwork |
| [qa/](qa/) | 自动化及浏览器验收 / Automated and browser tests |
| [deploy/](deploy/) · [worker/](worker/) · [drizzle/](drizzle/) | 托管和数据库迁移 / Hosting and DB migrations |
| [docs/](docs/) | 规则依据、设计、测试、运维 / Rules, design, tests, operations |

[返回桌游库 / All board games](https://github.com/devastatingglamour/codex-cloud-boardgame)
