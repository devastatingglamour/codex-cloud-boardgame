# 桌游王国 · Boardgame Kingdom

[![平台 Tag / Tag](https://img.shields.io/github/v/tag/devastatingglamour/codex-cloud-boardgame?filter=v*&label=Tag)](https://github.com/devastatingglamour/codex-cloud-boardgame/tags) [![正式发行 / Release](https://img.shields.io/github/v/release/devastatingglamour/codex-cloud-boardgame?label=Release)](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/latest) [![CI](https://github.com/devastatingglamour/codex-cloud-boardgame/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/devastatingglamour/codex-cloud-boardgame/actions/workflows/ci.yml)

**今晚开哪一桌？** 一个人跟机器人学习，朋友到了就开房。一个大厅、一个链接，里面是两款实际运行的牌桌；无需玩家账号。 / A single game hall for learning alone or playing with friends. Both games run on the same service.

| 游戏 / Game | 玩家 / Seats | 可以怎么玩 / What to play |
| --- | --- | --- |
| [骷髅王 · 黑帆牌桌](games/skull-king/README.md) | 2–8 人 | 报墩、吃墩，十轮比赛。可先试打一墩，再打机器人或好友局。 / Trick prediction, ten-round practice and friend tables. |
| [七大奇迹主题 · 七城纪元](games/seven-cities/README.md) | 双人对决 2 人；多人传牌 3–7 人 | 牌阵拼抢或同步传牌建城，两种模式都有真实教学、机器人和好友房。 / Duel over a shared tableau or draft simultaneously over three ages. |

模块版本分别是 **1.1.0** 和 **0.1.0**；大厅与两个模块合为平台 **v1.0.0**。[查看整个平台的变更 / Changelog](CHANGELOG.md)。两作均为非官方同好作品，七城纪元含教学适配，不是官方逐牌复刻。

## 文件与目录索引 / File & folder guide

GitHub 上方文件列表的右侧是最近的提交说明；下表才是各文件及目录的用途。展开详情可核对全部条目。 / The file list shows the latest commit message; the guide below describes each path. Expand for the full inventory.

| 文件或文件夹 / Path | 中文用途 | English purpose |
| --- | --- | --- |
| [`.dockerignore`](.dockerignore) | 排除开发缓存和私有数据，避免进入容器镜像。 | Keeps development caches and private data out of container images. |
| [`.github/`](.github/) | GitHub 的自动检查配置。 | GitHub automation configuration. |
| [`.gitignore`](.gitignore) | 忽略房间数据库、本机配置和依赖产物。 | Excludes room databases, local configuration and dependency artifacts. |
| [`CHANGELOG.md`](CHANGELOG.md) | 记录桌游王国平台正式版本及两款引入模块的版本。 | Tracks platform releases and the game-module versions included. |
| [`Dockerfile`](Dockerfile) | 基于 Node 24 构建包含两款牌桌的可运行镜像。 | Builds the Node 24 image containing both game tables. |
| [`README.md`](README.md) | 平台入口、启动说明、组件目录及完整文件索引。 | Platform overview, quick start, component guide and complete file inventory. |
| [`games/`](games/) | 可玩的桌游模块与统一注册入口。 | Playable game modules and their shared registration point. |
| [`package.json`](package.json) | 平台版本、Node 要求、启动与测试命令。 | Declares platform version, required Node runtime and start/test commands. |
| [`public/`](public/) | 统一大厅的可访问界面、样式和原创插画。 | Accessible lobby interface, styling and original artwork. |
| [`server.mjs`](server.mjs) | 同源的大厅、静态资源和游戏房间接口入口。 | Serves the lobby, static assets and mounted game APIs from one origin. |
| [`start-windows.cmd`](start-windows.cmd) | 在 Windows 从当前文件夹启动平台。 | Launches the platform from its own folder on Windows. |
| [`tests/`](tests/) | 跨游戏集成与平台验收测试。 | Cross-game integration and platform acceptance tests. |

<details>
<summary>展开下级条目 / Show all nested files and folders</summary>

| 文件或文件夹 / Path | 中文用途 | English purpose |
| --- | --- | --- |
| [`.github/workflows/`](.github/workflows/) | 以仓库事件触发的质量检查。 | Continuous integration workflow definitions. |
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | 在 Node 24 环境对 main、平台标签及 PR 运行 npm test。 | Runs npm test under Node 24 for main, platform tags and pull requests. |
| [`games/registry.mjs`](games/registry.mjs) | 两款游戏的标识、展示信息、模块版本及挂载逻辑。 | Game identifiers, display metadata, module versions and mount adapters. |
| [`games/seven-cities/`](games/seven-cities/) | 七城纪元双人/多人规则、牌桌和测试。 | Seven Cities duel and multiplayer rules, tables and tests. |
| [`games/seven-cities/README.md`](games/seven-cities/README.md) | 七城纪元两种模式、教学与本作规则差异。 | Seven Cities modes, learning paths and adaptation details. |
| [`games/seven-cities/docs/`](games/seven-cities/docs/) | 七城纪元的规则范围说明。 | Seven Cities rules and scope notes. |
| [`games/seven-cities/docs/CLASSIC-RULES.md`](games/seven-cities/docs/CLASSIC-RULES.md) | 多人传牌轮次、交易、计分与教学适配的明确边界。 | Documents drafting, trade, scoring and teaching adaptations in multiplayer mode. |
| [`games/seven-cities/drizzle/`](games/seven-cities/drizzle/) | 七城纪元房间数据库结构。 | Database schema for Seven Cities rooms. |
| [`games/seven-cities/drizzle/0000_rooms.sql`](games/seven-cities/drizzle/0000_rooms.sql) | 创建七城纪元的房间版本及状态存储。 | Initial schema for Seven Cities room versions and state. |
| [`games/seven-cities/game/`](games/seven-cities/game/) | 双人对决与多人模式的规则引擎及牌库。 | Duel and multiplayer game engines and card data. |
| [`games/seven-cities/game/classic-data.mjs`](games/seven-cities/game/classic-data.mjs) | 多人模式的建筑、资源、城邦与牌组数据。 | Card, resource, city-board and deck data for multiplayer play. |
| [`games/seven-cities/game/classic.mjs`](games/seven-cities/game/classic.mjs) | 执行多人传牌、邻国交易、文明建设与三时代计分。 | Resolves simultaneous drafting, neighbor trade, construction and three-age scoring. |
| [`games/seven-cities/game/duel-data.mjs`](games/seven-cities/game/duel-data.mjs) | 双人模式建筑、奇迹、牌组与进步标记数据。 | Building, wonder, deck and progress-token data for duels. |
| [`games/seven-cities/game/duel.mjs`](games/seven-cities/game/duel.mjs) | 处理双人牌阵、奇迹、军事科研胜利和终局计分。 | Resolves duel tableaux, wonders, military/scientific victories and final scoring. |
| [`games/seven-cities/mount.mjs`](games/seven-cities/mount.mjs) | 把七城纪元原房间接口和独立 SQLite 数据库接入大厅服务。 | Connects the Seven Cities room API and isolated SQLite database to the host. |
| [`games/seven-cities/ops/`](games/seven-cities/ops/) | 七城纪元的持久化与请求保护适配。 | Seven Cities persistence and request-handling adapters. |
| [`games/seven-cities/ops/node-store.mjs`](games/seven-cities/ops/node-store.mjs) | 打开、初始化和关闭 Node SQLite 房间存储。 | Opens, initializes and closes the Node SQLite room store. |
| [`games/seven-cities/ops/store.mjs`](games/seven-cities/ops/store.mjs) | 封装房间快照序列化与版本化写入。 | Encodes room snapshots and defines version-checked SQL operations. |
| [`games/seven-cities/ops/web.mjs`](games/seven-cities/ops/web.mjs) | 静态响应约束、请求来源与 JSON 输入检查。 | Web response helpers, origin checks and JSON input guards. |
| [`games/seven-cities/public/`](games/seven-cities/public/) | 七城纪元的互动界面和静态资源。 | Seven Cities interactive interface and static assets. |
| [`games/seven-cities/public/app.js`](games/seven-cities/public/app.js) | 双人/多人开局、交易、选牌、教学、邀请与继续游戏。 | Manages duel/classic setup, trading, card selection, lessons, invitations and resume. |
| [`games/seven-cities/public/art/`](games/seven-cities/public/art/) | 七城纪元手绘风格的城市建筑矢量插图。 | Original city and building vector illustrations used by Seven Cities. |
| [`games/seven-cities/public/art/agora.svg`](games/seven-cities/public/art/agora.svg) | 牌局内使用的原创古城集市、石刻和马赛克牌阵。 | Original engraved agora and mosaic playfield for active city tables. |
| [`games/seven-cities/public/art/beacon.svg`](games/seven-cities/public/art/beacon.svg) | 灯塔原创矢量插图。 | Original vector illustration of the lighthouse. |
| [`games/seven-cities/public/art/classic.svg`](games/seven-cities/public/art/classic.svg) | 多人模式原创矢量插图。 | Original vector illustration of the multiplayer drafting mode. |
| [`games/seven-cities/public/art/duel.svg`](games/seven-cities/public/art/duel.svg) | 双人对决原创矢量插图。 | Original vector illustration of the duel mode. |
| [`games/seven-cities/public/art/emblem.svg`](games/seven-cities/public/art/emblem.svg) | 城邦徽记原创矢量插图。 | Original vector illustration of the city emblem. |
| [`games/seven-cities/public/art/families.svg`](games/seven-cities/public/art/families.svg) | 七种建筑类别的原创建筑图版，供两种玩法的正面卡牌区分使用。 | Original pictorial plates for seven building families, used on visible cards in both modes. |
| [`games/seven-cities/public/art/harbor.svg`](games/seven-cities/public/art/harbor.svg) | 港湾原创矢量插图。 | Original vector illustration of the harbor. |
| [`games/seven-cities/public/art/pyramid.svg`](games/seven-cities/public/art/pyramid.svg) | 金字塔原创矢量插图。 | Original vector illustration of the pyramid. |
| [`games/seven-cities/public/art/temple.svg`](games/seven-cities/public/art/temple.svg) | 神庙原创矢量插图。 | Original vector illustration of the temple. |
| [`games/seven-cities/public/art/terrace.svg`](games/seven-cities/public/art/terrace.svg) | 阶地原创矢量插图。 | Original vector illustration of the terrace. |
| [`games/seven-cities/public/icons.js`](games/seven-cities/public/icons.js) | 建筑、行动、状态及资源的矢量图标。 | Vector icons for buildings, actions, states and resources. |
| [`games/seven-cities/public/index.html`](games/seven-cities/public/index.html) | 七城纪元牌桌入口与平台返回导航。 | Seven Cities table shell and portal navigation. |
| [`games/seven-cities/public/rules.js`](games/seven-cities/public/rules.js) | 提供可在牌桌内阅读的规则章节、依据与版本说明。 | In-game rules sections, references and version notes. |
| [`games/seven-cities/public/style.css`](games/seven-cities/public/style.css) | 七城纪元的卡牌、牌阵、教学和手机布局样式。 | Styles for cards, tableaux, lessons and responsive layouts. |
| [`games/seven-cities/server/`](games/seven-cities/server/) | 七城纪元的房间与席位接口。 | Room and seat endpoints for Seven Cities. |
| [`games/seven-cities/server/api.mjs`](games/seven-cities/server/api.mjs) | 建房、加入、机器人教学、动作校验与私有视图。 | Creates and joins rooms, orchestrates guided bots, validates actions and returns private views. |
| [`games/seven-cities/tests/`](games/seven-cities/tests/) | 七城规则、完整游戏流程与恢复回归。 | Regressions for both modes, full-game journeys and recovery. |
| [`games/seven-cities/tests/duel-rules.test.mjs`](games/seven-cities/tests/duel-rules.test.mjs) | 双人模式牌阵和特殊胜利条件回归。 | Duel tableau and special-victory regressions. |
| [`games/seven-cities/tests/game-journeys.test.mjs`](games/seven-cities/tests/game-journeys.test.mjs) | 覆盖真实 API、教学、机器人与终局的流程测试。 | Runs API journeys covering lessons, bot games and terminal states. |
| [`games/seven-cities/tests/persistence.test.mjs`](games/seven-cities/tests/persistence.test.mjs) | 使用真实文件数据库验证进程重启后恢复原席位。 | Tests restoration of a seat across process restarts using a real database file. |
| [`games/seven-cities/tests/rules-boundaries.test.mjs`](games/seven-cities/tests/rules-boundaries.test.mjs) | 验证三时代传牌和双人规则边界。 | Checks three-age drafting and duel rule boundaries. |
| [`games/skull-king/`](games/skull-king/) | 骷髅王规则、实战牌桌和测试。 | Skull King rules, playable table and tests. |
| [`games/skull-king/README.md`](games/skull-king/README.md) | 骷髅王入门、教程入口和基础版范围。 | Skull King quick guide, tutorial path and base-game scope. |
| [`games/skull-king/drizzle/`](games/skull-king/drizzle/) | 骷髅王房间数据库结构。 | Database schema for Skull King rooms. |
| [`games/skull-king/drizzle/0000_rooms.sql`](games/skull-king/drizzle/0000_rooms.sql) | 创建骷髅王房间状态、版本和席位表结构。 | Initial schema for Skull King room state, versions and seat authorization. |
| [`games/skull-king/mount.mjs`](games/skull-king/mount.mjs) | 把骷髅王原房间接口和独立 SQLite 数据库接入大厅服务。 | Connects the Skull King room API and isolated SQLite database to the host. |
| [`games/skull-king/public/`](games/skull-king/public/) | 骷髅王牌桌、教学与记分界面。 | Skull King playable interface, learning and scoring views. |
| [`games/skull-king/public/app.js`](games/skull-king/public/app.js) | 开房、报墩/出牌、教程、机器人练习与回座交互。 | Controls rooms, bids, plays, lessons, bot practice and seat recovery. |
| [`games/skull-king/public/art.js`](games/skull-king/public/art.js) | 原创纸牌标识、航海纹样和特殊牌图标。 | Original card emblems, nautical motifs and special-card artwork. |
| [`games/skull-king/public/index.html`](games/skull-king/public/index.html) | 骷髅王牌桌页面、无障碍导航和平台返回入口。 | Skull King document shell, accessible navigation and lobby return link. |
| [`games/skull-king/public/sea-chart.svg`](games/skull-king/public/sea-chart.svg) | 牌局内使用的原创海图牌呢、罗盘与航线。 | Original nautical playing cloth, compass and route for the active table. |
| [`games/skull-king/public/style.css`](games/skull-king/public/style.css) | 骷髅王牌桌的手机和桌面布局。 | Responsive phone and desktop layout of the Skull King table. |
| [`games/skull-king/qa/`](games/skull-king/qa/) | 骷髅王的规则、房间与完整试玩回归。 | Skull King rules, room and full-play regression coverage. |
| [`games/skull-king/qa/engine-invariants.test.mjs`](games/skull-king/qa/engine-invariants.test.mjs) | 检查席位数、合法动作、机器人及终局状态约束。 | Checks seat limits, legal moves, bots and terminal-state invariants. |
| [`games/skull-king/qa/guided-practice.test.mjs`](games/skull-king/qa/guided-practice.test.mjs) | 验证互动教学进入机器人十轮、记分与重新开局。 | Verifies the guided flow into a full ten-round bot match, scoring and replay. |
| [`games/skull-king/qa/rooms.test.mjs`](games/skull-king/qa/rooms.test.mjs) | 通过实际 HTTP 服务测试席位、多人同步、持久化与记分。 | Tests seats, multiplayer synchronization, persistence and scoring via the HTTP host. |
| [`games/skull-king/qa/rules.test.mjs`](games/skull-king/qa/rules.test.mjs) | 校验基础牌组、领色、特殊牌和奖分规则。 | Verifies deck construction, following suit, special-card outcomes and bonuses. |
| [`games/skull-king/src/`](games/skull-king/src/) | 骷髅王服务端游戏规则和持久化逻辑。 | Skull King server-side rules and persistence logic. |
| [`games/skull-king/src/engine.mjs`](games/skull-king/src/engine.mjs) | 发牌、报墩、灰胡子、赢墩确定、机器人与十轮记分。 | Deals cards and resolves bids, Graybeard, tricks, bot play and ten-round scoring. |
| [`games/skull-king/src/http.mjs`](games/skull-king/src/http.mjs) | 建房、入座、读取私有视图及提交动作的 HTTP API。 | HTTP API for creating rooms, joining seats, reading private views and taking actions. |
| [`games/skull-king/src/sql.mjs`](games/skull-king/src/sql.mjs) | 房间读写、版本校验和过期清理用 SQL。 | Queries for room reads, versioned writes and expiry cleanup. |
| [`public/city.svg`](public/city.svg) | 大厅中七城纪元牌桌的城邦插画。 | City-state illustration for the Seven Cities lobby card. |
| [`public/crest.svg`](public/crest.svg) | 桌游王国的原创站标。 | Original crest for the platform. |
| [`public/kingdom.css`](public/kingdom.css) | 桌游大厅响应式视觉与两款游戏的统一返回导航。 | Responsive lobby styling and shared return navigation. |
| [`public/lobby.mjs`](public/lobby.mjs) | 由游戏注册表渲染可选牌桌、人数与教程提示。 | Renders available tables, player counts and learning routes from the registry. |
| [`public/sfx/`](public/sfx/) | 已获 CC0 授权的两段短点击音效与来源许可。 | Two licensed CC0 non-musical clicks plus their provenance and license. |
| [`public/sfx/LICENSE.txt`](public/sfx/LICENSE.txt) | Kenney Interface Sounds 原始 CC0 许可文件。 | Original CC0 license for Kenney Interface Sounds. |
| [`public/sfx/SOURCES.md`](public/sfx/SOURCES.md) | 音效出处、作者、链接、文件散列和播放场景。 | Author, source links, checksums and playback contexts for the included effects. |
| [`public/sfx/click_001.wav`](public/sfx/click_001.wav) | 玩家确认动作进入新阶段或结算时的短反馈音。 | Short feedback sound for an accepted action that advances or settles a stage. |
| [`public/sfx/click_003.wav`](public/sfx/click_003.wav) | 玩家动作经服务确认时的短点击音。 | Brief click for accepted player actions. |
| [`public/voyage.svg`](public/voyage.svg) | 大厅中骷髅王牌桌的航海插画。 | Maritime illustration for the Skull King lobby card. |
| [`tests/platform.test.mjs`](tests/platform.test.mjs) | 通过真实平台入口核查目录、游戏接口、数据隔离、恢复和静态资源。 | Checks the mounted APIs, game isolation, persistence and assets through the live platform. |

</details>

## 从下载到开桌 / Quick start

下载[完整发行包](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/latest)，解压；安装 **Node.js 24.x**。不需要额外运行 `npm install`。

```sh
npm start
```

打开 **<http://127.0.0.1:8787/>**，选牌桌、看教学或开始练习。约朋友时，在游戏内开房后点击“复制邀请链接”；要让异地朋友加入，双方必须能访问同一个 HTTPS 服务地址。**本机的 127.0.0.1 地址不能发给异地朋友用。** 回王国大厅不会退出席位；用原浏览器在对应游戏恢复。只分享房间邀请，不复制浏览器存储或数据库。

Run the server on Node 24, then open the address above. No third-party runtime packages are required. For remote play, deploy one stateful service and share its public HTTPS **room invitation**, not its loopback address. Availability depends on the chosen host and connecting networks.

### 可选触感 / Optional haptics

支持震动的触屏设备可在牌桌顶部打开「震动反馈」，默认关闭，两款游戏共用本浏览器的选择。确认自己的有效游戏动作有一次短促反馈；当该动作引发结算或新轮次时给双短反馈。恢复席位、页面隐藏、等待或拒绝动作不会震动；不支持震动的设备照常游玩。两款牌桌另有默认关闭的短点击音效：有效动作确认及该动作进入新阶段或结算时使用，不会自动播放音乐。采用原作者 Kenney 的 CC0 非音乐素材，见[来源与许可](public/sfx/SOURCES.md)；本版不含 BGM。/ On supported touch devices the top-bar vibration option is off by default and shared across both tables; short feedback accompanies the player’s accepted actions, doubled for a round or settlement transition from that action. Reloads, polling, rejected moves, and hidden pages are silent. Devices without vibration play normally. A separate opt-in sound toggle uses two short CC0 non-musical clicks by Kenney for accepted actions and stage transitions. [Source and license](public/sfx/SOURCES.md). No BGM or music is included.

## 部署、数据和回滚 / Operate and recover

| 设置 / Setting | 用途 / Purpose |
| --- | --- |
| `HOST`、`PORT` | 默认回环地址 `127.0.0.1:8787`。部署时仅让可信 HTTPS 反向代理连接服务。 / Bind address and port; put a trusted HTTPS reverse proxy in front for remote play. |
| `KINGDOM_DATA` | 默认 `data/`；每款游戏使用不同的 SQLite 数据库。选用单一服务实例和持久卷，保留 `skull-king.sqlite` 和 `seven-cities.sqlite`，不将这些文件放进公开仓库。 / Persistent storage: separate game databases, one active instance, never publish room data. |
| `GET /health` | 检查平台存活；同时检查 `/play/skull-king/api/health` 和 `/play/seven-cities/api/health` 可确认两个游戏的接口。 / Platform and per-game health endpoints. |

在项目根运行 `npm test` 执行平台和两个游戏的自动检查。Windows 也可双击 [start-windows.cmd](start-windows.cmd) 启动。容器方式：

```sh
docker build -t boardgame-kingdom:1.0.0 .
docker run --rm --name boardgame-kingdom -p 127.0.0.1:8787:8787 -v boardgame-kingdom-data:/data boardgame-kingdom:1.0.0
```

备份时优雅停止进程，在同一时点复制整个数据目录（包括存在的 SQLite WAL/SHM），再启动；恢复时停止服务、保留当前备份，使用对应平台版本还原整份目录。不要把真人数据放进测试环境或发布包。旧单游戏站点的浏览器座位属于原来源，新域名不会自动继承；这次部署不改旧服务或迁移活跃房间。 / Stop the server before snapshotting the complete data directory. Restore using a matching platform version. Existing seats on other origins are not automatically transferred.

平台只提供一个对外的游戏端口；没有托管/隧道时，这是本地版，而非已上线的公共站点。/ The release is a runnable app, not a hosted public link.

### 临时开发预览 / Isolated development preview

`npm run dev -- --host 127.0.0.1 --port 3000 --strictPort` 接受明确的监听地址和端口，默认给每款游戏独立的 SQLite 内存数据库，不写文件。浏览器刷新、回大厅再入座可恢复；**关闭预览进程后本次试牌即丢弃**，不适合保存正式牌局。若明确设置 `KINGDOM_DATA`，则使用你指定的数据目录（用于回归重启恢复）。日常游玩用 `npm start` 持久保存牌局。/ The development command honors explicit host and port arguments and uses separate in-memory SQLite databases by default, with no filesystem writes. Refreshing the browser preserves seats while the same process runs; stopping the preview discards its rooms. Production startup continues to use durable storage.

## 新桌游加入总台 / Add a table

1. 在 `games/<slug>/` 放这款桌游的规则、牌桌、测试和模块说明；用自己的房间数据库及浏览器存储前缀，不改他人模块或建新仓库。
2. 在[模块注册表](games/registry.mjs)添加一个模块与标题、人数、玩法和版本。验证大厅卡片、真实教学、机器人、好友房、邀请、回座、回大厅与小屏布局。测试使用临时数据库，不带走真人房间。
3. 更新平台版本、本文索引及变更记录，回归全部游戏，再发布整个平台的附注 Tag、Release 和可运行包。两款原独立仓只是迁移出处，不是新桌游的交付目标。

Create an isolated module, register it, verify the whole player journey, update the documentation and publish one complete platform release.
