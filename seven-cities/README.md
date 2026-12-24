# 七城纪元 · 七大奇迹双模式牌桌

**当前发行版：[v0.1.0 · 双模式首发](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/tag/seven-cities-v0.1.0)** · [更新记录](CHANGELOG.md) · [返回桌游库](../README.md)

Seven Cities is an unofficial Chinese-language civilization game with a two-player duel and a 3–7-player draft. Download **`seven-cities-v0.1.0.zip`** from the release above for this game alone.

中文桌游练习与好友房。包括双人对决、3–7 人传牌、可操作教学与人机练习；采用原创界面、牌面、文字与图形。本项目是非官方实现，不代表出版方或原作作者。本版具体机制、原创牌库边界请从牌桌的「规则」入口查看，不含扩展。

## 玩起来

需要 **Node.js 24**。解压全部文件，Windows 双击 `start-windows.cmd`，或者在根目录运行：

```sh
node server.mjs
```

在本机浏览器打开 **http://127.0.0.1:8793/**。选择模式再进入新手教学、机器人练习或创建/加入好友房。**127.0.0.1 不是能转发给远方朋友的地址**；没有单独授权时，默认不公开站点或映射端口。关闭游戏不删除 SQLite 房间；不要清除浏览器里的原席凭证。

## 测试与部署

- `npm test`：项目自动测试。规则边界、独立客户端与实际执行结果见 [质量验收](docs/QA.md)。
- `npm run build`：复制 `.openai/hosting.example.json` 为本地 `.openai/hosting.json`，填自己的 Sites 项目标识后生成带 D1 迁移的单 Worker；Node 本机试玩**不需要构建或 npm install**。项目标识文件仅本地保存，不提交仓库。
- `node scripts/verify-hosts.mjs`：构建后验证 Worker/模拟 D1 适配与 SQLite 跨进程续座；不代替真实浏览器或外地网络验证。
- [部署、恢复与临时联机](docs/DEPLOY.md) · [架构和数据边界](docs/ARCHITECTURE.md) · [产品设计](docs/PRD.md)。

## 文件索引 · File guide

| 入口 · Path | 用途 · Purpose |
| --- | --- |
| [`game/`](game/) | 多人传牌、双人对决规则与牌库 / Rules and card data for both modes |
| [`public/`](public/) | 牌桌、规则教学与原创插画 / Tables, tutorials and original artwork |
| [`server.mjs`](server.mjs) · [`server/`](server/) · [`ops/`](ops/) | Node 入口、房间 API 与席位/牌局存储 / Node entry, room API and persistence |
| [`start-windows.cmd`](start-windows.cmd) | Windows 本机启动 / Local Windows launcher |
| [`tests/`](tests/) · [`docs/QA.md`](docs/QA.md) | 规则与完整对局验证 / Rules and journey tests |
| [`worker/`](worker/) · [`drizzle/`](drizzle/) | Worker 入口与数据库迁移 / Worker and migrations |
| [`docs/`](docs/) · [`CHANGELOG.md`](CHANGELOG.md) | 模式规则、部署与历次更新 / Rules, deployment and version history |
