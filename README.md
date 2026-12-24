# 桌游王国 · Boardgame Kingdom

[![平台 Tag / Tag](https://img.shields.io/github/v/tag/devastatingglamour/codex-cloud-boardgame?filter=v*&label=Tag)](https://github.com/devastatingglamour/codex-cloud-boardgame/tags) [![正式发行 / Release](https://img.shields.io/github/v/release/devastatingglamour/codex-cloud-boardgame?label=Release)](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/latest) [![CI](https://github.com/devastatingglamour/codex-cloud-boardgame/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/devastatingglamour/codex-cloud-boardgame/actions/workflows/ci.yml)

**今晚开哪一桌？** 十二款桌游（七大奇迹含对决和多人，共十三种主要玩法）共用大厅、同一个链接、机器人练习、互动教学和好友房。无需独立玩家账号。 / Twelve board games with thirteen core play modes (including both Seven Wonders modes) in one lobby, with bot practice, teaching and shared friend rooms.

平台版本 / Platform: **v1.1.0** · [更新记录 / Changelog](CHANGELOG.md) · [部署及恢复 / Deploy and recover](SITE-DEPLOY.md)

[打开托管的本项目牌桌 / Open the hosted project](https://boardgame-kingdom.considerateshark65.chatgpt.site/)（固定入口；新版部署成功前可能仍为旧版，使用 /health 核对 v1.1.0。中国大陆跨运营商可访问性未完成实测。 / Fixed URL; it may still serve the previous release before deployment. Check /health for v1.1.0. Mainland cross-carrier access has not been certified.）

## 选桌 / Choose a table

| 游戏 / Game | 人数 / Seats | 如何玩 / How to play | 版本范围 / Scope |
| --- | --- | --- | --- |
| [骷髅王 / Skull King](games/skull-king/README.md) · 模块 / module 1.1.0 | 2–8 | 预测吃墩，十轮计分。 / Predict tricks and score ten rounds. | 2022 基础机制适配，原创美术。 / 2022 base-mechanism adaptation, original art. |
| [七大奇迹 / Seven Wonders](games/seven-cities/README.md) · module 0.1.0 | 对决 2；多人 3–7 / duel 2; draft 3–7 | 三时代发展科技、军事、建筑与奇迹。 / Develop science, military, buildings and wonders across three ages. | 双模式教学适配；包含原创或调整牌库参数，不宣称完整纸版牌库。 / Dual-mode teaching adaptation; card-pool parameters are adapted, not full paper editions. |
| [璀璨宝石宝可梦版 / Splendor: Pokémon](https://boardgame-kingdom.considerateshark65.chatgpt.site/play/splendor-pokemon/) · module 1.0.0 | 2–4 | 收集指示物、预留和捕捉卡，回合末进化；18分触发公平末轮。 / Collect, reserve and capture cards; evolve at turn end and finish the round after 18 points. | 原创生物、插画、牌值、进化条件与牌组，不是官方卡牌复刻。 / Original creatures, artwork, values, evolution conditions and deck; not the official cards. |
| [促织 / Cricket Keepers](https://boardgame-kingdom.considerateshark65.chatgpt.site/play/cuzhi/) · module 1.0.0 | 2–4 | 差遣里长捕捉促织，培养、买卖和进贡；五轮德×望结算。 / Send workers to catch and tend crickets, trade and offer tributes; score virtue × reputation after five rounds. | 公开规则骨架的训练变体；未证实数值用原创设定。 / Training adaptation of the verified rules framework; unverified values are original. |
| [透视 / Perspectives](https://boardgame-kingdom.considerateshark65.chatgpt.site/play/perspectives/) · module 1.0.0 | 2–6 | 各人看到不同证物，通过描述线索协作回答四幕案件。 / Discuss private clues and answer questions together across four acts. | 四幕原创案件及八道题，不包含官方案件或答案。 / Four acts and eight original questions; no published cases or solutions. |
| [时空神探 / Kronologic](https://boardgame-kingdom.considerateshark65.chatgpt.site/play/kronologic/) · module 1.0.0 | 1–4 | 三件原创案件，查询地点人数或到访次数，提出完整推断。 / Investigate three original cases, query counts or visits and submit a deduction. | 三起原创唯一解案件；线索和解答并非官方题库。 / Three original unique-solution cases, not the official mystery collection. |
| [炸弹克星 / Bomb Busters](https://boardgame-kingdom.considerateshark65.chatgpt.site/play/bomb-busters/) · module 1.0.0 | 2–5 | 利用公开信息找出同类板块配对，三档原创合作挑战；全队共胜共败。 / Deduce matching abstract tiles in three original cooperative challenges; win or lose as a team. | 纯虚构抽象桌游；不含任何现实装置及操作、官方牌图或任务册。 / Purely fictional abstract game; no real device or operation, official card art or mission book. |
| [大宋百商图 / Song Market](https://boardgame-kingdom.considerateshark65.chatgpt.site/play/song-market/) · module 1.0.0 | 2–4 | 清地领契、购置菜单、建商铺、备菜迎客；八铺且至少50银获胜。 / Clear and acquire land, buy menus, build shops and serve guests; win with eight shops and 50 silver. | 原创价格、联动、菜单、客人与告示参数；不含完整官方牌组及扩展竞拍。 / Original prices, links, menus, guests and notices; no full official decks or expansion auctions. |
| [自然和弦 / Harmonies](https://boardgame-kingdom.considerateshark65.chatgpt.site/play/harmonies/) · module 1.0.0 | 1–4 | 每回合拿一组三枚地形、建造栖息地，分别结算地貌与动物。 / Take three terrain tokens, build habitats and score terrain and animals separately. | 原创版图、动物图样与具体计分参数；含真正单人教学挑战。 / Original board, habitat patterns and scoring parameters; includes genuine solo practice. |
| [卡坦岛 / CATAN](https://boardgame-kingdom.considerateshark65.chatgpt.site/play/catan/) · module 1.0.0 | 3–4 | 蛇形初建、掷骰生产、贸易、建造和发展；自己的回合10分触发胜利。 / Settle in snake order, produce, trade, build and develop; reach 10 points on your turn. | 原创岛形与配套图形、基础机制适配，不含官方美术及扩展。 / Original island and graphics, base-mechanism adaptation; no official artwork or expansions. |
| [卡卡颂 / Carcassonne](https://boardgame-kingdom.considerateshark65.chatgpt.site/play/carcassonne/) · module 1.0.0 | 2–5 | 旋转拼片、放置米宝或跳过；完成地物实时计分，牌耗尽计农夫及未完地物。 / Rotate and place tiles, deploy or skip meeples; score completed features and final farmers. | 原创24种拓扑、72块牌组；不含官方原图、河流、院长及扩展。 / 24 original topologies and 72 tiles; no official art, River, Abbot or expansions. |
| [重塑火星 / Terraforming Mars](https://boardgame-kingdom.considerateshark65.chatgpt.site/play/terraforming-mars/) · module 1.0.0 | 1–5 | 研究、支付建造项目并推进温度、氧气、海洋，单人14代挑战。 / Research and pay for projects, advance temperature, oxygen and oceans; 14-generation solo challenge. | 原创61格图、40种项目×4、5种公司，保留基础循环；非全部商业版牌库。 / Original 61-hex map, 40 project types ×4 and five corporations; retains core loop, not full commercial deck. |

**非官方声明 / Unofficial adaptations.** 这些在线桌游是独立学习和娱乐项目，不代表实体桌游厂商或品牌授权。游戏名用于介绍借鉴的玩法；原创插画、卡图、牌组与案件，具体规则和简化范围以游戏内规则为准。未复刻官方美术、完整牌库或案件。 / This independent learning and recreational project is not affiliated with or endorsed by official publishers or brands. Game names identify the referenced designs; original artworks, decks and cases are used, and each in-game rulebook defines the actual adaptation.

## 如何游玩 / Quick start

托管站选择桌游 → 阅读规则或开始教学 → 机器人练习 / 好友建房。已有好友房可继续使用原邀请与浏览器坐席凭据，不要清理浏览器站点数据。支持邀请链接的双方需能访问同一个服务。 / Open a table → read or learn the rules → practise with bots or host a friend room. Keep original invitation URLs and saved browser seat credentials. Both friends must reach the same service.

[下载当前正式整个平台发行包 / Download the current complete project release](https://github.com/devastatingglamour/codex-cloud-boardgame/releases/latest)，Windows 本机部署到 `D:\ai\codex\boardgame` 根目录本身（不要再套子目录，也不要装到 C:）；其他环境任选项目目录。解压后使用 Node.js 24，运行：

```sh
npm start
```

打开 <http://127.0.0.1:8787/>；Windows 也可双击 [启动文件](start-windows.cmd)。安装后不需要额外第三方运行时依赖。异地好友不能访问 127.0.0.1；需公网HTTPS入口。默认开发预览独立于持久房间。 / Open <http://127.0.0.1:8787/> or use the Windows launcher. The designated local Windows root is D:\ai\codex\boardgame (no extra nesting). No extra runtime dependency installation required. Remote friends need a public HTTPS route, not loopback; isolated development previews do not access persistent rooms.

```sh
npm test
npm run build:site
```

开发完整验证和 GitHub 正式交付验收分开。三批视觉独立检查及全量累计回归分别实际通过253、257、261项；包含桌面和360/390像素视口抽测、真实Node/D1/Worker、HTTP完整局与旧游戏回归。这是视觉阶段实际记录，不等同最终版本总体验收。v1.1.0 候选的最终构建和全量产品回归实际通过 262/262 项（含大厅加载策略新增回归）；这不替代独立实机与 GitHub 发布验收，最终交付证据以正式发行说明为准。 / Product testing and GitHub delivery acceptance are separate; independent visual-stage checks passed 253, 257 and 261 tests respectively, including desktop/360/390px browser sampling, Node/D1/Worker, full HTTP games and older game regression. These counts are stage evidence, not the final release acceptance. The v1.1.0 candidate build passed all 262 product regression tests, including the new lobby-loading check. This does not replace independent browser and GitHub delivery acceptance; the published release notes report the final verified scope.

## 操作、音效及兼容 / Controls, sounds and compatibility

各桌根据真实牌具设计不同布局、颜色、文字与图形，提供实际选择和回合反馈。原有短点击提示音为 [Kenney CC0 非音乐音效](public/sfx/SOURCES.md)；设备支持时可使用对应可选轻触反馈。未在真实设备验证扬声器实际听感或实体振动。本版无BGM，不宣称完整3D模型或所有设备均可振动。 / Distinct table components, colours, text and shapes provide real turn feedback. Existing short clicks are licensed non-musical CC0 Kenney effects; optional haptics depend on device support. Physical speaker quality and vibration were not tested on actual devices. No BGM is included; full 3D models and universal vibration are not claimed.

## 文件索引 / What is in this repository?

这里逐一介绍公开源代码树的每个文件与含文件的目录，点名称可直接查看。展开可看每个嵌套项目；数据、凭证、缓存及生成的发行包不属于源代码树。 / Each public source file and nonempty directory has an individual bilingual purpose and relative link. Expand for the complete nested tree; runtime data, secrets, caches and generated archives are not source paths.

| 路径 / Path | 中文用途 | English purpose |
| --- | --- | --- |
| [`.dockerignore`](.dockerignore) | 容器构建时剔除Git、运行数据、缓存和开发测试等内容。 | Excludes Git metadata, runtime data, caches and test artifacts from image builds. |
| [`.github/`](.github/) | GitHub 的仓库自动化配置。 | Repository-specific GitHub automation configuration. |
| [`.gitignore`](.gitignore) | 阻止房间数据库、托管身份、发行产物和本地环境秘密进入公开Git。 | Keeps room databases, managed hosting identity, release artifacts and secrets out of Git. |
| [`CHANGELOG.md`](CHANGELOG.md) | 完整平台SemVer发布记录，保留旧版本的实际变化。 | Whole-platform semantic release history, retaining prior changes. |
| [`Dockerfile`](Dockerfile) | Node 24 牌桌服务容器，持久卷使用 /data。 | Node 24 game service image with /data persistence. |
| [`README.md`](README.md) | 十二款桌游与十三种主要玩法入口、玩法范围、运行方式与递归双语文件索引。 | Twelve games and thirteen main play modes, adaptation scope, operation and recursive bilingual index. |
| [`SITE-DEPLOY.md`](SITE-DEPLOY.md) | Node与同站Cloudflare Worker部署、三表D1兼容更新及回滚说明。 | Node and same-site Worker deployment, three-table D1 compatibility and rollback guidance. |
| [`drizzle/`](drizzle/) | 三个平台D1房间表的有序、仅结构迁移。 | Ordered schema-only migrations for the three platform D1 room tables. |
| [`games/`](games/) | 旧两桌和十款新桌的引擎、界面、坐席持久化以及注册表。 | Engines, interfaces, seat persistence and registry for two existing and ten new games. |
| [`package.json`](package.json) | 平台v1.1.0版本、Node 24约束及真实测试/站点构建入口。 | Platform v1.1.0 version, Node 24 requirement and test/build scripts. |
| [`public/`](public/) | 大厅页面、十二桌原创封面、样式与授权非音乐短反馈音。 | Lobby page, twelve original cover illustrations, styling and licensed non-musical feedback. |
| [`scripts/`](scripts/) | 统一站点构建工具。 | Unified hosted deployment build tools. |
| [`server.mjs`](server.mjs) | 本机和容器的统一大厅、按游戏分流的HTTP服务及持久SQLite挂载。 | Node lobby, per-game HTTP routing and persistent SQLite mounts. |
| [`start-windows.cmd`](start-windows.cmd) | Windows双击启动本机统一牌桌服务。 | Double-click launcher for the local Windows game service. |
| [`tests/`](tests/) | 全平台回归、扩展真人HTTP旅程、主题视觉与精确Worker测试。 | Platform regression, expansion HTTP journeys, themed visual checks and exact Worker tests. |
| [`worker/`](worker/) | 统一Cloudflare Worker、独立开发预览及SQLite模拟D1适配器。 | Unified Cloudflare Worker, isolated dev preview and SQLite-backed local D1 adapter. |

<details>
<summary>展开全部子目录与文件 / Expand all nested paths</summary>

| 路径 / Path | 中文用途 | English purpose |
| --- | --- | --- |
| [`.github/workflows/`](.github/workflows/) | Node 24 平台与模块自动检查工作流目录。 | Node 24 platform and module validation workflows. |
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | 在 main、PR 及平台 v 标签上运行 Node 24 测试，并确认依赖锁定。 | Checks main, PRs and platform version tags with Node 24 and dependency validation. |
| [`drizzle/0000_skull_rooms.sql`](drizzle/0000_skull_rooms.sql) | 骷髅王旧房间表，原样保留以兼容已有房间。 | Original Skull King room table preserved for compatibility. |
| [`drizzle/0001_seven_rooms.sql`](drizzle/0001_seven_rooms.sql) | 七大奇迹旧房间表，原样保留以兼容已有房间。 | Original Seven Wonders room table preserved for compatibility. |
| [`drizzle/0002_expansion_rooms.sql`](drizzle/0002_expansion_rooms.sql) | 新增十桌共用、以游戏标识及房号为复合主键的独立房间表。 | Adds the isolated expansion table keyed by game slug and room code. |
| [`games/expansion-core/`](games/expansion-core/) | 新十桌共用服务器持久化、动作分发和引擎契约。 | Shared server persistence, action dispatch and engine contract for ten expansions. |
| [`games/expansion-core/CONTRACT.md`](games/expansion-core/CONTRACT.md) | 扩展引擎接口、座位视图、状态边界与合法动作约定。 | Expansion engine interfaces, seat projections, state boundaries and legal action contract. |
| [`games/expansion-core/engines.mjs`](games/expansion-core/engines.mjs) | 服务端私有引擎注册及按桌游标识分发。 | Server-only engine registration and game-slug dispatch. |
| [`games/expansion-core/http.mjs`](games/expansion-core/http.mjs) | 扩展牌桌建房、加入、行动、视图、机器人以及版本并发校验接口。 | Expansion room creation, joining, actions, views, bots and version-concurrency APIs. |
| [`games/expansion-core/node-store.mjs`](games/expansion-core/node-store.mjs) | 真实Node SQLite适配器、扩展表迁移与按桌游读写。 | Node SQLite adapter, expansion schema and game-scoped persistence. |
| [`games/expansion-core/store.mjs`](games/expansion-core/store.mjs) | 共享参数化SQL、房间序列化、条件版本写入和D1持久化。 | Shared parameterized SQL, room serialization, compare-and-swap writes and D1 persistence. |
| [`games/expansion-rules/`](games/expansion-rules/) | 十款新桌游独立的规则、数据、推理和机器人测试。 | Independent rules, data, solvers and bot tests for the ten expansions. |
| [`games/expansion-rules/bomb-busters-inference.mjs`](games/expansion-rules/bomb-busters-inference.mjs) | 按公开槽位和剩余类别计数推导抽象板块合法候选。 | Derives possible abstract tile categories from public slots and remaining counts. |
| [`games/expansion-rules/bomb-busters.mjs`](games/expansion-rules/bomb-busters.mjs) | 炸弹克星服务端合法动作、状态转移、机器人、(抽象固定槽、数字/几何板块、公开信息标记和合作配对)与真实胜负结算。 | Bomb Busters authoritative legal actions, state transitions, bots, abstract fixed slots, number/shape tiles, public information markers and cooperative matching, and final outcomes. |
| [`games/expansion-rules/bomb-busters.test.mjs`](games/expansion-rules/bomb-busters.test.mjs) | 炸弹克星规则层测试：抽象固定槽、数字/几何板块、公开信息标记和合作配对、计分和边界用例。 | Bomb Busters rule tests covering abstract fixed slots, number/shape tiles, public information markers and cooperative matching, scoring and edge cases. |
| [`games/expansion-rules/carcassonne-bot.mjs`](games/expansion-rules/carcassonne-bot.mjs) | 机器人选取合法地形位置与米宝部署，并评价实时/终局分值。 | Bot choices for legal tile placement and meeple deployment using both immediate and final scoring. |
| [`games/expansion-rules/carcassonne-tiles.mjs`](games/expansion-rules/carcassonne-tiles.mjs) | 原创24种板块的独立道路/城市/田野及盾形拓扑。 | Original 24 tile types with separate road/city/field topology and shields. |
| [`games/expansion-rules/carcassonne-topology.mjs`](games/expansion-rules/carcassonne-topology.mjs) | 求解旋转、连通组、多数占领、闭合特征及结算。 | Computes rotation, connectivity, majorities, completed features and scoring. |
| [`games/expansion-rules/carcassonne.mjs`](games/expansion-rules/carcassonne.mjs) | 卡卡颂服务端合法动作、状态转移、机器人、(四向旋转拼片、米宝连通多数、地物与农夫终局计分)与真实胜负结算。 | Carcassonne authoritative legal actions, state transitions, bots, four-way tile rotation, meeple connectivity/majorities, features and farmer scoring, and final outcomes. |
| [`games/expansion-rules/carcassonne.test.mjs`](games/expansion-rules/carcassonne.test.mjs) | 卡卡颂规则层测试：四向旋转拼片、米宝连通多数、地物与农夫终局计分、计分和边界用例。 | Carcassonne rule tests covering four-way tile rotation, meeple connectivity/majorities, features and farmer scoring, scoring and edge cases. |
| [`games/expansion-rules/catan-board.mjs`](games/expansion-rules/catan-board.mjs) | 卡坦岛六角地块、边、交点、海港与邻接关系。 | CATAN island hexes, edges, intersections, ports and adjacency. |
| [`games/expansion-rules/catan-bot.mjs`](games/expansion-rules/catan-bot.mjs) | 机器人合法初建、资源选择、贸易与建造策略。 | Bot strategy for legal setup, resource choices, trade and construction. |
| [`games/expansion-rules/catan.mjs`](games/expansion-rules/catan.mjs) | 卡坦岛服务端合法动作、状态转移、机器人、(初建、掷骰生产、资源贸易、道路城市与发展牌)与真实胜负结算。 | CATAN authoritative legal actions, state transitions, bots, initial settlement, dice production, trade, roads/cities and development cards, and final outcomes. |
| [`games/expansion-rules/catan.test.mjs`](games/expansion-rules/catan.test.mjs) | 卡坦岛规则层测试：初建、掷骰生产、资源贸易、道路城市与发展牌、计分和边界用例。 | CATAN rule tests covering initial settlement, dice production, trade, roads/cities and development cards, scoring and edge cases. |
| [`games/expansion-rules/cuzhi.mjs`](games/expansion-rules/cuzhi.mjs) | 促织服务端合法动作、状态转移、机器人、(差遣里长、捕育、市场、进贡与五轮德望相乘)与真实胜负结算。 | Cricket Keepers authoritative legal actions, state transitions, bots, worker placement, cricket tending, market, tributes and five-round virtue × reputation scoring, and final outcomes. |
| [`games/expansion-rules/cuzhi.test.mjs`](games/expansion-rules/cuzhi.test.mjs) | 促织规则层测试：差遣里长、捕育、市场、进贡与五轮德望相乘、计分和边界用例。 | Cricket Keepers rule tests covering worker placement, cricket tending, market, tributes and five-round virtue × reputation scoring, scoring and edge cases. |
| [`games/expansion-rules/harmonies.mjs`](games/expansion-rules/harmonies.mjs) | 自然和弦服务端合法动作、状态转移、机器人、(三枚地形圆片、六角叠放、动物栖息图样和单人评级)与真实胜负结算。 | Harmonies authoritative legal actions, state transitions, bots, three terrain tokens, hex stacking, animal habitat patterns and solo rating, and final outcomes. |
| [`games/expansion-rules/harmonies.test.mjs`](games/expansion-rules/harmonies.test.mjs) | 自然和弦规则层测试：三枚地形圆片、六角叠放、动物栖息图样和单人评级、计分和边界用例。 | Harmonies rule tests covering three terrain tokens, hex stacking, animal habitat patterns and solo rating, scoring and edge cases. |
| [`games/expansion-rules/kronologic-cases.mjs`](games/expansion-rules/kronologic-cases.mjs) | 三起原创案件的服务端案情与私有解。 | Server-only original case records and solutions. |
| [`games/expansion-rules/kronologic-solver.mjs`](games/expansion-rules/kronologic-solver.mjs) | 约束传播与唯一解验证的调查逻辑。 | Investigation constraints and unique-solution validation. |
| [`games/expansion-rules/kronologic.mjs`](games/expansion-rules/kronologic.mjs) | 时空神探服务端合法动作、状态转移、机器人、(六时段、六人物、地点统计、私有询问和唯一解逻辑)与真实胜负结算。 | Kronologic authoritative legal actions, state transitions, bots, six times, six people, location counts, private enquiries and unique-solution logic, and final outcomes. |
| [`games/expansion-rules/kronologic.test.mjs`](games/expansion-rules/kronologic.test.mjs) | 时空神探规则层测试：六时段、六人物、地点统计、私有询问和唯一解逻辑、计分和边界用例。 | Kronologic rule tests covering six times, six people, location counts, private enquiries and unique-solution logic, scoring and edge cases. |
| [`games/expansion-rules/perspectives-cases.mjs`](games/expansion-rules/perspectives-cases.mjs) | 原创四幕证物、答案与逐席证物分配，仅服务端可见。 | Server-only original four-act evidence, solutions and seat allocations. |
| [`games/expansion-rules/perspectives.mjs`](games/expansion-rules/perspectives.mjs) | 透视服务端合法动作、状态转移、机器人、(四幕不同席位的私有证物、合作答题和结案复盘)与真实胜负结算。 | Perspectives authoritative legal actions, state transitions, bots, four-act private evidence, cooperative questions and case review, and final outcomes. |
| [`games/expansion-rules/perspectives.test.mjs`](games/expansion-rules/perspectives.test.mjs) | 透视规则层测试：四幕不同席位的私有证物、合作答题和结案复盘、计分和边界用例。 | Perspectives rule tests covering four-act private evidence, cooperative questions and case review, scoring and edge cases. |
| [`games/expansion-rules/song-market.mjs`](games/expansion-rules/song-market.mjs) | 大宋百商图服务端合法动作、状态转移、机器人、(清地、购菜单、建铺、备菜、招待客人并核对银两)与真实胜负结算。 | Song Market authoritative legal actions, state transitions, bots, land clearance, menus, shop construction, cooking, hosting guests and silver accounting, and final outcomes. |
| [`games/expansion-rules/song-market.test.mjs`](games/expansion-rules/song-market.test.mjs) | 大宋百商图规则层测试：清地、购菜单、建铺、备菜、招待客人并核对银两、计分和边界用例。 | Song Market rule tests covering land clearance, menus, shop construction, cooking, hosting guests and silver accounting, scoring and edge cases. |
| [`games/expansion-rules/splendor-pokemon.mjs`](games/expansion-rules/splendor-pokemon.mjs) | 璀璨宝石宝可梦版服务端合法动作、状态转移、机器人、(原创灵兽、精灵球指示物、永久折扣和进化)与真实胜负结算。 | Splendor: Pokémon authoritative legal actions, state transitions, bots, original creatures, Poké Ball counters, permanent discounts and evolution, and final outcomes. |
| [`games/expansion-rules/splendor-pokemon.test.mjs`](games/expansion-rules/splendor-pokemon.test.mjs) | 璀璨宝石宝可梦版规则层测试：原创灵兽、精灵球指示物、永久折扣和进化、计分和边界用例。 | Splendor: Pokémon rule tests covering original creatures, Poké Ball counters, permanent discounts and evolution, scoring and edge cases. |
| [`games/expansion-rules/terraforming-mars-board.mjs`](games/expansion-rules/terraforming-mars-board.mjs) | 原创火星地图61格、海域保留格、城市及绿地邻接。 | Original 61-hex Mars map with reserved oceans, cities and greenery adjacency. |
| [`games/expansion-rules/terraforming-mars-bot.mjs`](games/expansion-rules/terraforming-mars-bot.mjs) | 按合法行动为公司研发生机、资源和全球改造作选择。 | Bot choices for legal corporation research, resources and global terraforming. |
| [`games/expansion-rules/terraforming-mars-data.mjs`](games/expansion-rules/terraforming-mars-data.mjs) | 原创40种项目、5家公司、项目资源价格与效果数据。 | Original forty project types, five corporations, costs and effects. |
| [`games/expansion-rules/terraforming-mars.mjs`](games/expansion-rules/terraforming-mars.mjs) | 重塑火星服务端合法动作、状态转移、机器人、(公司、研究、项目支付、三个全球参数、生产及终局分项)与真实胜负结算。 | Terraforming Mars authoritative legal actions, state transitions, bots, corporations, research, project payments, global tracks, production and scoring breakdown, and final outcomes. |
| [`games/expansion-rules/terraforming-mars.test.mjs`](games/expansion-rules/terraforming-mars.test.mjs) | 重塑火星规则层测试：公司、研究、项目支付、三个全球参数、生产及终局分项、计分和边界用例。 | Terraforming Mars rule tests covering corporations, research, project payments, global tracks, production and scoring breakdown, scoring and edge cases. |
| [`games/expansion-ui/`](games/expansion-ui/) | 十款各具主题的实战牌桌，以及共用浏览器坐席客户端。 | Ten distinct playable table interfaces and their shared browser seat client. |
| [`games/expansion-ui/bomb-busters/`](games/expansion-ui/bomb-busters/) | 炸弹克星专属桌面、规则教学、操作入口和纯虚构的有序数字几何板块、牌架和信息标记。 | Bomb Busters dedicated table, rules tutorial, controls and fictional ordered number/shape tiles, racks and markers. |
| [`games/expansion-ui/bomb-busters/art.mjs`](games/expansion-ui/bomb-busters/art.mjs) | 炸弹克星运行桌面原创视觉组件及纯虚构的有序数字几何板块、牌架和信息标记素材。 | Bomb Busters original live-table artwork and fictional ordered number/shape tiles, racks and markers components. |
| [`games/expansion-ui/bomb-busters/index.html`](games/expansion-ui/bomb-busters/index.html) | 炸弹克星网页牌桌入口，载入其主题样式和实际交互脚本。 | Bomb Busters table page that loads its theme and gameplay client. |
| [`games/expansion-ui/bomb-busters/table.css`](games/expansion-ui/bomb-busters/table.css) | 炸弹克星宽屏与手机牌桌布局、纯虚构的有序数字几何板块、牌架和信息标记样式、焦点及动画。 | Bomb Busters desktop/mobile table layout, fictional ordered number/shape tiles, racks and markers styles, focus and motion. |
| [`games/expansion-ui/bomb-busters/table.mjs`](games/expansion-ui/bomb-busters/table.mjs) | 炸弹克星渲染纯虚构的有序数字几何板块、牌架和信息标记、规则引导、合法动作选择、好友房及真实结算。 | Bomb Busters renders fictional ordered number/shape tiles, racks and markers, rules guidance, legal choices, friend rooms and outcomes. |
| [`games/expansion-ui/carcassonne/`](games/expansion-ui/carcassonne/) | 卡卡颂专属桌面、规则教学、操作入口和道路、城墙、修道院拼砖与米宝。 | Carcassonne dedicated table, rules tutorial, controls and road, city and monastery tiles with meeples. |
| [`games/expansion-ui/carcassonne/art.mjs`](games/expansion-ui/carcassonne/art.mjs) | 卡卡颂运行桌面原创视觉组件及道路、城墙、修道院拼砖与米宝素材。 | Carcassonne original live-table artwork and road, city and monastery tiles with meeples components. |
| [`games/expansion-ui/carcassonne/index.html`](games/expansion-ui/carcassonne/index.html) | 卡卡颂网页牌桌入口，载入其主题样式和实际交互脚本。 | Carcassonne table page that loads its theme and gameplay client. |
| [`games/expansion-ui/carcassonne/table.css`](games/expansion-ui/carcassonne/table.css) | 卡卡颂宽屏与手机牌桌布局、道路、城墙、修道院拼砖与米宝样式、焦点及动画。 | Carcassonne desktop/mobile table layout, road, city and monastery tiles with meeples styles, focus and motion. |
| [`games/expansion-ui/carcassonne/table.mjs`](games/expansion-ui/carcassonne/table.mjs) | 卡卡颂渲染道路、城墙、修道院拼砖与米宝、规则引导、合法动作选择、好友房及真实结算。 | Carcassonne renders road, city and monastery tiles with meeples, rules guidance, legal choices, friend rooms and outcomes. |
| [`games/expansion-ui/catan/`](games/expansion-ui/catan/) | 卡坦岛专属桌面、规则教学、操作入口和立体六角岛、资源牌、定居点与道路。 | CATAN dedicated table, rules tutorial, controls and dimensional hex island, resource cards, settlements and roads. |
| [`games/expansion-ui/catan/art.mjs`](games/expansion-ui/catan/art.mjs) | 卡坦岛运行桌面原创视觉组件及立体六角岛、资源牌、定居点与道路素材。 | CATAN original live-table artwork and dimensional hex island, resource cards, settlements and roads components. |
| [`games/expansion-ui/catan/index.html`](games/expansion-ui/catan/index.html) | 卡坦岛网页牌桌入口，载入其主题样式和实际交互脚本。 | CATAN table page that loads its theme and gameplay client. |
| [`games/expansion-ui/catan/table.css`](games/expansion-ui/catan/table.css) | 卡坦岛宽屏与手机牌桌布局、立体六角岛、资源牌、定居点与道路样式、焦点及动画。 | CATAN desktop/mobile table layout, dimensional hex island, resource cards, settlements and roads styles, focus and motion. |
| [`games/expansion-ui/catan/table.mjs`](games/expansion-ui/catan/table.mjs) | 卡坦岛渲染立体六角岛、资源牌、定居点与道路、规则引导、合法动作选择、好友房及真实结算。 | CATAN renders dimensional hex island, resource cards, settlements and roads, rules guidance, legal choices, friend rooms and outcomes. |
| [`games/expansion-ui/cuzhi/`](games/expansion-ui/cuzhi/) | 促织专属桌面、规则教学、操作入口和竹笼、秋日庭院、草料和差遣木签。 | Cricket Keepers dedicated table, rules tutorial, controls and bamboo cages, autumn courtyard, feed and worker markers. |
| [`games/expansion-ui/cuzhi/art.mjs`](games/expansion-ui/cuzhi/art.mjs) | 促织运行桌面原创视觉组件及竹笼、秋日庭院、草料和差遣木签素材。 | Cricket Keepers original live-table artwork and bamboo cages, autumn courtyard, feed and worker markers components. |
| [`games/expansion-ui/cuzhi/index.html`](games/expansion-ui/cuzhi/index.html) | 促织网页牌桌入口，载入其主题样式和实际交互脚本。 | Cricket Keepers table page that loads its theme and gameplay client. |
| [`games/expansion-ui/cuzhi/table.css`](games/expansion-ui/cuzhi/table.css) | 促织宽屏与手机牌桌布局、竹笼、秋日庭院、草料和差遣木签样式、焦点及动画。 | Cricket Keepers desktop/mobile table layout, bamboo cages, autumn courtyard, feed and worker markers styles, focus and motion. |
| [`games/expansion-ui/cuzhi/table.mjs`](games/expansion-ui/cuzhi/table.mjs) | 促织渲染竹笼、秋日庭院、草料和差遣木签、规则引导、合法动作选择、好友房及真实结算。 | Cricket Keepers renders bamboo cages, autumn courtyard, feed and worker markers, rules guidance, legal choices, friend rooms and outcomes. |
| [`games/expansion-ui/harmonies/`](games/expansion-ui/harmonies/) | 自然和弦专属桌面、规则教学、操作入口和微缩地貌、叠层地形与栖息动物。 | Harmonies dedicated table, rules tutorial, controls and miniature terrain, stacked landscapes and habitat animals. |
| [`games/expansion-ui/harmonies/art.mjs`](games/expansion-ui/harmonies/art.mjs) | 自然和弦运行桌面原创视觉组件及微缩地貌、叠层地形与栖息动物素材。 | Harmonies original live-table artwork and miniature terrain, stacked landscapes and habitat animals components. |
| [`games/expansion-ui/harmonies/index.html`](games/expansion-ui/harmonies/index.html) | 自然和弦网页牌桌入口，载入其主题样式和实际交互脚本。 | Harmonies table page that loads its theme and gameplay client. |
| [`games/expansion-ui/harmonies/table.css`](games/expansion-ui/harmonies/table.css) | 自然和弦宽屏与手机牌桌布局、微缩地貌、叠层地形与栖息动物样式、焦点及动画。 | Harmonies desktop/mobile table layout, miniature terrain, stacked landscapes and habitat animals styles, focus and motion. |
| [`games/expansion-ui/harmonies/table.mjs`](games/expansion-ui/harmonies/table.mjs) | 自然和弦渲染微缩地貌、叠层地形与栖息动物、规则引导、合法动作选择、好友房及真实结算。 | Harmonies renders miniature terrain, stacked landscapes and habitat animals, rules guidance, legal choices, friend rooms and outcomes. |
| [`games/expansion-ui/kronologic/`](games/expansion-ui/kronologic/) | 时空神探专属桌面、规则教学、操作入口和黄铜时钟、城市地图、秘密调查纸。 | Kronologic dedicated table, rules tutorial, controls and brass clock, city map and private enquiry slips. |
| [`games/expansion-ui/kronologic/art.mjs`](games/expansion-ui/kronologic/art.mjs) | 时空神探运行桌面原创视觉组件及黄铜时钟、城市地图、秘密调查纸素材。 | Kronologic original live-table artwork and brass clock, city map and private enquiry slips components. |
| [`games/expansion-ui/kronologic/index.html`](games/expansion-ui/kronologic/index.html) | 时空神探网页牌桌入口，载入其主题样式和实际交互脚本。 | Kronologic table page that loads its theme and gameplay client. |
| [`games/expansion-ui/kronologic/table.css`](games/expansion-ui/kronologic/table.css) | 时空神探宽屏与手机牌桌布局、黄铜时钟、城市地图、秘密调查纸样式、焦点及动画。 | Kronologic desktop/mobile table layout, brass clock, city map and private enquiry slips styles, focus and motion. |
| [`games/expansion-ui/kronologic/table.mjs`](games/expansion-ui/kronologic/table.mjs) | 时空神探渲染黄铜时钟、城市地图、秘密调查纸、规则引导、合法动作选择、好友房及真实结算。 | Kronologic renders brass clock, city map and private enquiry slips, rules guidance, legal choices, friend rooms and outcomes. |
| [`games/expansion-ui/perspectives/`](games/expansion-ui/perspectives/) | 透视专属桌面、规则教学、操作入口和蓝色调查桌、证物卡及卷宗。 | Perspectives dedicated table, rules tutorial, controls and blue investigation desk, evidence cards and dossiers. |
| [`games/expansion-ui/perspectives/art.mjs`](games/expansion-ui/perspectives/art.mjs) | 透视运行桌面原创视觉组件及蓝色调查桌、证物卡及卷宗素材。 | Perspectives original live-table artwork and blue investigation desk, evidence cards and dossiers components. |
| [`games/expansion-ui/perspectives/index.html`](games/expansion-ui/perspectives/index.html) | 透视网页牌桌入口，载入其主题样式和实际交互脚本。 | Perspectives table page that loads its theme and gameplay client. |
| [`games/expansion-ui/perspectives/table.css`](games/expansion-ui/perspectives/table.css) | 透视宽屏与手机牌桌布局、蓝色调查桌、证物卡及卷宗样式、焦点及动画。 | Perspectives desktop/mobile table layout, blue investigation desk, evidence cards and dossiers styles, focus and motion. |
| [`games/expansion-ui/perspectives/table.mjs`](games/expansion-ui/perspectives/table.mjs) | 透视渲染蓝色调查桌、证物卡及卷宗、规则引导、合法动作选择、好友房及真实结算。 | Perspectives renders blue investigation desk, evidence cards and dossiers, rules guidance, legal choices, friend rooms and outcomes. |
| [`games/expansion-ui/shared/`](games/expansion-ui/shared/) | 新桌共享的房间及坐席客户端代码。 | Shared browser room and seat client for expansion games. |
| [`games/expansion-ui/shared/seat-client.mjs`](games/expansion-ui/shared/seat-client.mjs) | 统一建房、邀请、重连回座、刷新、动作提交和失效提示。 | Shared creation, invitation, seat recovery, refresh, action submission and expiry handling. |
| [`games/expansion-ui/song-market/`](games/expansion-ui/song-market/) | 大宋百商图专属桌面、规则教学、操作入口和汴京街铺、招幌、菜单与食客。 | Song Market dedicated table, rules tutorial, controls and Song-era streets, shop banners, menus and guests. |
| [`games/expansion-ui/song-market/art.mjs`](games/expansion-ui/song-market/art.mjs) | 大宋百商图运行桌面原创视觉组件及汴京街铺、招幌、菜单与食客素材。 | Song Market original live-table artwork and Song-era streets, shop banners, menus and guests components. |
| [`games/expansion-ui/song-market/index.html`](games/expansion-ui/song-market/index.html) | 大宋百商图网页牌桌入口，载入其主题样式和实际交互脚本。 | Song Market table page that loads its theme and gameplay client. |
| [`games/expansion-ui/song-market/table.css`](games/expansion-ui/song-market/table.css) | 大宋百商图宽屏与手机牌桌布局、汴京街铺、招幌、菜单与食客样式、焦点及动画。 | Song Market desktop/mobile table layout, Song-era streets, shop banners, menus and guests styles, focus and motion. |
| [`games/expansion-ui/song-market/table.mjs`](games/expansion-ui/song-market/table.mjs) | 大宋百商图渲染汴京街铺、招幌、菜单与食客、规则引导、合法动作选择、好友房及真实结算。 | Song Market renders Song-era streets, shop banners, menus and guests, rules guidance, legal choices, friend rooms and outcomes. |
| [`games/expansion-ui/splendor-pokemon/`](games/expansion-ui/splendor-pokemon/) | 璀璨宝石宝可梦版专属桌面、规则教学、操作入口和灵兽卡、凹槽筹码与进化叠牌。 | Splendor: Pokémon dedicated table, rules tutorial, controls and creature cards, recessed counters and layered evolution cards. |
| [`games/expansion-ui/splendor-pokemon/gallery.mjs`](games/expansion-ui/splendor-pokemon/gallery.mjs) | 原创灵兽立绘及图像资源索引，服务于实战手牌和市场。 | Original creature illustrations and image lookup for live hands and market. |
| [`games/expansion-ui/splendor-pokemon/index.html`](games/expansion-ui/splendor-pokemon/index.html) | 璀璨宝石宝可梦版网页牌桌入口，载入其主题样式和实际交互脚本。 | Splendor: Pokémon table page that loads its theme and gameplay client. |
| [`games/expansion-ui/splendor-pokemon/plates.mjs`](games/expansion-ui/splendor-pokemon/plates.mjs) | 精灵球指示物、原创卡牌版面与进化叠图的视觉表示。 | Visual representations of Poké Ball counters, original cards and evolution layers. |
| [`games/expansion-ui/splendor-pokemon/table.css`](games/expansion-ui/splendor-pokemon/table.css) | 璀璨宝石宝可梦版宽屏与手机牌桌布局、灵兽卡、凹槽筹码与进化叠牌样式、焦点及动画。 | Splendor: Pokémon desktop/mobile table layout, creature cards, recessed counters and layered evolution cards styles, focus and motion. |
| [`games/expansion-ui/splendor-pokemon/table.mjs`](games/expansion-ui/splendor-pokemon/table.mjs) | 璀璨宝石宝可梦版渲染灵兽卡、凹槽筹码与进化叠牌、规则引导、合法动作选择、好友房及真实结算。 | Splendor: Pokémon renders creature cards, recessed counters and layered evolution cards, rules guidance, legal choices, friend rooms and outcomes. |
| [`games/expansion-ui/terraforming-mars/`](games/expansion-ui/terraforming-mars/) | 重塑火星专属桌面、规则教学、操作入口和火星六角地图、企业板、资源板与项目卡。 | Terraforming Mars dedicated table, rules tutorial, controls and hex Mars map, corporation boards, resources and project cards. |
| [`games/expansion-ui/terraforming-mars/art.mjs`](games/expansion-ui/terraforming-mars/art.mjs) | 重塑火星运行桌面原创视觉组件及火星六角地图、企业板、资源板与项目卡素材。 | Terraforming Mars original live-table artwork and hex Mars map, corporation boards, resources and project cards components. |
| [`games/expansion-ui/terraforming-mars/index.html`](games/expansion-ui/terraforming-mars/index.html) | 重塑火星网页牌桌入口，载入其主题样式和实际交互脚本。 | Terraforming Mars table page that loads its theme and gameplay client. |
| [`games/expansion-ui/terraforming-mars/table.css`](games/expansion-ui/terraforming-mars/table.css) | 重塑火星宽屏与手机牌桌布局、火星六角地图、企业板、资源板与项目卡样式、焦点及动画。 | Terraforming Mars desktop/mobile table layout, hex Mars map, corporation boards, resources and project cards styles, focus and motion. |
| [`games/expansion-ui/terraforming-mars/table.mjs`](games/expansion-ui/terraforming-mars/table.mjs) | 重塑火星渲染火星六角地图、企业板、资源板与项目卡、规则引导、合法动作选择、好友房及真实结算。 | Terraforming Mars renders hex Mars map, corporation boards, resources and project cards, rules guidance, legal choices, friend rooms and outcomes. |
| [`games/registry.mjs`](games/registry.mjs) | 十二桌实际入口、人数、模块版本、规则导览及大厅介绍的公开元数据。 | Public routes, seat counts, versions, learning prompts and lobby metadata for twelve games. |
| [`games/seven-cities/`](games/seven-cities/) | 七大奇迹双人/多人规则、牌桌和测试。 | Seven Wonders duel and multiplayer rules, tables and tests. |
| [`games/seven-cities/README.md`](games/seven-cities/README.md) | 七大奇迹两种模式、教学与本作规则差异。 | Seven Wonders modes, learning paths and adaptation details. |
| [`games/seven-cities/docs/`](games/seven-cities/docs/) | 七大奇迹的规则范围说明。 | Seven Wonders rules and scope notes. |
| [`games/seven-cities/docs/CLASSIC-RULES.md`](games/seven-cities/docs/CLASSIC-RULES.md) | 多人传牌轮次、交易、计分与教学适配的明确边界。 | Documents drafting, trade, scoring and teaching adaptations in multiplayer mode. |
| [`games/seven-cities/drizzle/`](games/seven-cities/drizzle/) | 七大奇迹房间数据库结构。 | Database schema for Seven Wonders rooms. |
| [`games/seven-cities/drizzle/0000_rooms.sql`](games/seven-cities/drizzle/0000_rooms.sql) | 创建七大奇迹的房间版本及状态存储。 | Initial schema for Seven Wonders room versions and state. |
| [`games/seven-cities/game/`](games/seven-cities/game/) | 双人对决与多人模式的规则引擎及牌库。 | Duel and multiplayer game engines and card data. |
| [`games/seven-cities/game/classic-data.mjs`](games/seven-cities/game/classic-data.mjs) | 多人模式的建筑、资源、城邦与牌组数据。 | Card, resource, city-board and deck data for multiplayer play. |
| [`games/seven-cities/game/classic.mjs`](games/seven-cities/game/classic.mjs) | 执行多人传牌、邻国交易、文明建设与三时代计分。 | Resolves simultaneous drafting, neighbor trade, construction and three-age scoring. |
| [`games/seven-cities/game/duel-data.mjs`](games/seven-cities/game/duel-data.mjs) | 双人模式建筑、奇迹、牌组与进步标记数据。 | Building, wonder, deck and progress-token data for duels. |
| [`games/seven-cities/game/duel.mjs`](games/seven-cities/game/duel.mjs) | 处理双人牌阵、奇迹、军事科研胜利和终局计分。 | Resolves duel tableaux, wonders, military/scientific victories and final scoring. |
| [`games/seven-cities/mount.mjs`](games/seven-cities/mount.mjs) | 把七大奇迹原房间接口和独立 SQLite 数据库接入大厅服务。 | Connects the Seven Wonders room API and isolated SQLite database to the host. |
| [`games/seven-cities/ops/`](games/seven-cities/ops/) | 七大奇迹的持久化与请求保护适配。 | Seven Wonders persistence and request-handling adapters. |
| [`games/seven-cities/ops/node-store.mjs`](games/seven-cities/ops/node-store.mjs) | 打开、初始化和关闭 Node SQLite 房间存储。 | Opens, initializes and closes the Node SQLite room store. |
| [`games/seven-cities/ops/store.mjs`](games/seven-cities/ops/store.mjs) | 封装房间快照序列化与版本化写入。 | Encodes room snapshots and defines version-checked SQL operations. |
| [`games/seven-cities/ops/web.mjs`](games/seven-cities/ops/web.mjs) | 静态响应约束、请求来源与 JSON 输入检查。 | Web response helpers, origin checks and JSON input guards. |
| [`games/seven-cities/public/`](games/seven-cities/public/) | 七大奇迹的互动界面和静态资源。 | Seven Wonders interactive interface and static assets. |
| [`games/seven-cities/public/app.js`](games/seven-cities/public/app.js) | 双人/多人开局、交易、选牌、教学、邀请与继续游戏。 | Manages duel/classic setup, trading, card selection, lessons, invitations and resume. |
| [`games/seven-cities/public/art/`](games/seven-cities/public/art/) | 七大奇迹手绘风格的城市建筑矢量插图。 | Original city and building vector illustrations used by Seven Wonders. |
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
| [`games/seven-cities/public/index.html`](games/seven-cities/public/index.html) | 七大奇迹牌桌入口与平台返回导航。 | Seven Wonders table shell and portal navigation. |
| [`games/seven-cities/public/rules.js`](games/seven-cities/public/rules.js) | 提供可在牌桌内阅读的规则章节、依据与版本说明。 | In-game rules sections, references and version notes. |
| [`games/seven-cities/public/style.css`](games/seven-cities/public/style.css) | 七大奇迹的卡牌、牌阵、教学和手机布局样式。 | Styles for cards, tableaux, lessons and responsive layouts. |
| [`games/seven-cities/server/`](games/seven-cities/server/) | 七大奇迹的房间与席位接口。 | Room and seat endpoints for Seven Wonders. |
| [`games/seven-cities/server/api.mjs`](games/seven-cities/server/api.mjs) | 建房、加入、机器人教学、动作校验与私有视图。 | Creates and joins rooms, orchestrates guided bots, validates actions and returns private views. |
| [`games/seven-cities/tests/`](games/seven-cities/tests/) | 七大奇迹规则、完整游戏流程与恢复回归。 | Regressions for both modes, full-game journeys and recovery. |
| [`games/seven-cities/tests/duel-rules.test.mjs`](games/seven-cities/tests/duel-rules.test.mjs) | 双人模式牌阵和特殊胜利条件回归。 | Duel tableau and special-victory regressions. |
| [`games/seven-cities/tests/duel-ui-prerequisite.test.mjs`](games/seven-cities/tests/duel-ui-prerequisite.test.mjs) | 七大奇迹对决在先手或标记选择时的普通牌仅查看状态回归。 | Seven Wonders Duel prerequisite and view-only card-state regression. |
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
| [`public/bomb-busters.svg`](public/bomb-busters.svg) | 大厅中炸弹克星（纯虚构的有序数字几何板块、牌架和信息标记）的原创入口插画。 | Original lobby cover for Bomb Busters: fictional ordered number/shape tiles, racks and markers. |
| [`public/carcassonne.svg`](public/carcassonne.svg) | 大厅中卡卡颂（道路、城墙、修道院拼砖与米宝）的原创入口插画。 | Original lobby cover for Carcassonne: road, city and monastery tiles with meeples. |
| [`public/catan.svg`](public/catan.svg) | 大厅中卡坦岛（立体六角岛、资源牌、定居点与道路）的原创入口插画。 | Original lobby cover for CATAN: dimensional hex island, resource cards, settlements and roads. |
| [`public/city.svg`](public/city.svg) | 大厅中七大奇迹牌桌的城邦插画。 | City-state illustration for the Seven Wonders lobby card. |
| [`public/crest.svg`](public/crest.svg) | 桌游王国的原创站标。 | Original crest for the platform. |
| [`public/cuzhi.svg`](public/cuzhi.svg) | 大厅中促织（竹笼、秋日庭院、草料和差遣木签）的原创入口插画。 | Original lobby cover for Cricket Keepers: bamboo cages, autumn courtyard, feed and worker markers. |
| [`public/harmonies.svg`](public/harmonies.svg) | 大厅中自然和弦（微缩地貌、叠层地形与栖息动物）的原创入口插画。 | Original lobby cover for Harmonies: miniature terrain, stacked landscapes and habitat animals. |
| [`public/kingdom.css`](public/kingdom.css) | 大厅的牌桌筛选、卡片、响应式排版及统一视觉。 | Lobby table filters, cards, responsive layout and shared visual styling. |
| [`public/kronologic.svg`](public/kronologic.svg) | 大厅中时空神探（黄铜时钟、城市地图、秘密调查纸）的原创入口插画。 | Original lobby cover for Kronologic: brass clock, city map and private enquiry slips. |
| [`public/lobby.mjs`](public/lobby.mjs) | 从真实注册表绘制十二款牌桌、人数筛选；首屏封面优先加载及其余按需加载。 | Renders twelve real tables and player filters; prioritizes above-the-fold covers and lazy-loads the remaining images. |
| [`public/perspectives.svg`](public/perspectives.svg) | 大厅中透视（蓝色调查桌、证物卡及卷宗）的原创入口插画。 | Original lobby cover for Perspectives: blue investigation desk, evidence cards and dossiers. |
| [`public/sfx/`](public/sfx/) | 已获 CC0 授权的两段短点击音效与来源许可。 | Two licensed CC0 non-musical clicks plus their provenance and license. |
| [`public/sfx/LICENSE.txt`](public/sfx/LICENSE.txt) | Kenney Interface Sounds 原始 CC0 许可文件。 | Original CC0 license for Kenney Interface Sounds. |
| [`public/sfx/SOURCES.md`](public/sfx/SOURCES.md) | 音效出处、作者、链接、文件散列和播放场景。 | Author, source links, checksums and playback contexts for the included effects. |
| [`public/sfx/click_001.wav`](public/sfx/click_001.wav) | 玩家确认动作进入新阶段或结算时的短反馈音。 | Short feedback sound for an accepted action that advances or settles a stage. |
| [`public/sfx/click_003.wav`](public/sfx/click_003.wav) | 玩家动作经服务确认时的短点击音。 | Brief click for accepted player actions. |
| [`public/song-market.svg`](public/song-market.svg) | 大厅中大宋百商图（汴京街铺、招幌、菜单与食客）的原创入口插画。 | Original lobby cover for Song Market: Song-era streets, shop banners, menus and guests. |
| [`public/splendor-pokemon.svg`](public/splendor-pokemon.svg) | 大厅中璀璨宝石宝可梦版（灵兽卡、凹槽筹码与进化叠牌）的原创入口插画。 | Original lobby cover for Splendor: Pokémon: creature cards, recessed counters and layered evolution cards. |
| [`public/terraforming-mars.svg`](public/terraforming-mars.svg) | 大厅中重塑火星（火星六角地图、企业板、资源板与项目卡）的原创入口插画。 | Original lobby cover for Terraforming Mars: hex Mars map, corporation boards, resources and project cards. |
| [`public/voyage.svg`](public/voyage.svg) | 大厅中骷髅王牌桌的航海插画。 | Maritime illustration for the Skull King lobby card. |
| [`scripts/build-site.mjs`](scripts/build-site.mjs) | 确定性打包服务端ES模块、公开资源和D1迁移，已授权时附原站点manifest。 | Deterministically bundles ES modules, public assets and D1 migrations; includes existing Site manifest when authorized. |
| [`tests/bomb-busters-ui-presentation.test.mjs`](tests/bomb-busters-ui-presentation.test.mjs) | 炸弹克星桌面呈现回归：纯虚构的有序数字几何板块、牌架和信息标记及动作反馈、适配与信息边界。 | Bomb Busters presentation regression: fictional ordered number/shape tiles, racks and markers, action feedback, responsive and information boundaries. |
| [`tests/carcassonne-ui-presentation.test.mjs`](tests/carcassonne-ui-presentation.test.mjs) | 卡卡颂桌面呈现回归：道路、城墙、修道院拼砖与米宝及动作反馈、适配与信息边界。 | Carcassonne presentation regression: road, city and monastery tiles with meeples, action feedback, responsive and information boundaries. |
| [`tests/catan-ui-presentation.test.mjs`](tests/catan-ui-presentation.test.mjs) | 卡坦岛桌面呈现回归：立体六角岛、资源牌、定居点与道路及动作反馈、适配与信息边界。 | CATAN presentation regression: dimensional hex island, resource cards, settlements and roads, action feedback, responsive and information boundaries. |
| [`tests/expansion-bomb-busters.test.mjs`](tests/expansion-bomb-busters.test.mjs) | 炸弹克星接入真实扩展HTTP API后的完整抽象固定槽、数字/几何板块、公开信息标记和合作配对旅程与独立房间回归。 | Bomb Busters full integration journeys and room-isolation regression for abstract fixed slots, number/shape tiles, public information markers and cooperative matching. |
| [`tests/expansion-carcassonne.test.mjs`](tests/expansion-carcassonne.test.mjs) | 卡卡颂接入真实扩展HTTP API后的完整四向旋转拼片、米宝连通多数、地物与农夫终局计分旅程与独立房间回归。 | Carcassonne full integration journeys and room-isolation regression for four-way tile rotation, meeple connectivity/majorities, features and farmer scoring. |
| [`tests/expansion-catan.test.mjs`](tests/expansion-catan.test.mjs) | 卡坦岛接入真实扩展HTTP API后的完整初建、掷骰生产、资源贸易、道路城市与发展牌旅程与独立房间回归。 | CATAN full integration journeys and room-isolation regression for initial settlement, dice production, trade, roads/cities and development cards. |
| [`tests/expansion-core.test.mjs`](tests/expansion-core.test.mjs) | 扩展房间接口、坐席身份、秘密视图、引擎并发及版本冲突。 | Checks expansion room APIs, seat identity, private views, concurrency and revision conflicts. |
| [`tests/expansion-cuzhi.test.mjs`](tests/expansion-cuzhi.test.mjs) | 促织接入真实扩展HTTP API后的完整差遣里长、捕育、市场、进贡与五轮德望相乘旅程与独立房间回归。 | Cricket Keepers full integration journeys and room-isolation regression for worker placement, cricket tending, market, tributes and five-round virtue × reputation scoring. |
| [`tests/expansion-gemkin.test.mjs`](tests/expansion-gemkin.test.mjs) | 璀璨宝石宝可梦版接入真实扩展HTTP API后的完整原创灵兽、精灵球指示物、永久折扣和进化旅程与独立房间回归。 | Splendor: Pokémon full integration journeys and room-isolation regression for original creatures, Poké Ball counters, permanent discounts and evolution. |
| [`tests/expansion-harmonies.test.mjs`](tests/expansion-harmonies.test.mjs) | 自然和弦接入真实扩展HTTP API后的完整三枚地形圆片、六角叠放、动物栖息图样和单人评级旅程与独立房间回归。 | Harmonies full integration journeys and room-isolation regression for three terrain tokens, hex stacking, animal habitat patterns and solo rating. |
| [`tests/expansion-journey.mjs`](tests/expansion-journey.mjs) | 为十桌完整真人HTTP旅程提供可复用的房间、请求与结算辅助。 | Reusable room, request and scoring helpers for full expansion HTTP journeys. |
| [`tests/expansion-kronologic.test.mjs`](tests/expansion-kronologic.test.mjs) | 时空神探接入真实扩展HTTP API后的完整六时段、六人物、地点统计、私有询问和唯一解逻辑旅程与独立房间回归。 | Kronologic full integration journeys and room-isolation regression for six times, six people, location counts, private enquiries and unique-solution logic. |
| [`tests/expansion-perspectives.test.mjs`](tests/expansion-perspectives.test.mjs) | 透视接入真实扩展HTTP API后的完整四幕不同席位的私有证物、合作答题和结案复盘旅程与独立房间回归。 | Perspectives full integration journeys and room-isolation regression for four-act private evidence, cooperative questions and case review. |
| [`tests/expansion-song-market.test.mjs`](tests/expansion-song-market.test.mjs) | 大宋百商图接入真实扩展HTTP API后的完整清地、购菜单、建铺、备菜、招待客人并核对银两旅程与独立房间回归。 | Song Market full integration journeys and room-isolation regression for land clearance, menus, shop construction, cooking, hosting guests and silver accounting. |
| [`tests/expansion-terraforming-mars.test.mjs`](tests/expansion-terraforming-mars.test.mjs) | 重塑火星接入真实扩展HTTP API后的完整公司、研究、项目支付、三个全球参数、生产及终局分项旅程与独立房间回归。 | Terraforming Mars full integration journeys and room-isolation regression for corporations, research, project payments, global tracks, production and scoring breakdown. |
| [`tests/harmonies-ui-presentation.test.mjs`](tests/harmonies-ui-presentation.test.mjs) | 自然和弦桌面呈现回归：微缩地貌、叠层地形与栖息动物及动作反馈、适配与信息边界。 | Harmonies presentation regression: miniature terrain, stacked landscapes and habitat animals, action feedback, responsive and information boundaries. |
| [`tests/kronologic-ui-presentation.test.mjs`](tests/kronologic-ui-presentation.test.mjs) | 时空神探桌面呈现回归：黄铜时钟、城市地图、秘密调查纸及动作反馈、适配与信息边界。 | Kronologic presentation regression: brass clock, city map and private enquiry slips, action feedback, responsive and information boundaries. |
| [`tests/lobby-loading.test.mjs`](tests/lobby-loading.test.mjs) | 核对十二封面真实入口、尺寸、首屏前两优先/其余按需加载、可访问标签和原安全封面回退。 | Checks twelve real lobby cover links, dimensions, prioritization of the first two images, lazy/async remaining images, accessible labels and safe fallback. |
| [`tests/platform.test.mjs`](tests/platform.test.mjs) | 验证统一入口、老两桌兼容、十二桌隔离及持久恢复。 | Checks platform mounting, original table compatibility, twelve-table isolation and recovery. |
| [`tests/song-market-ui-presentation.test.mjs`](tests/song-market-ui-presentation.test.mjs) | 大宋百商图桌面呈现回归：汴京街铺、招幌、菜单与食客及动作反馈、适配与信息边界。 | Song Market presentation regression: Song-era streets, shop banners, menus and guests, action feedback, responsive and information boundaries. |
| [`tests/terraforming-mars-ui-presentation.test.mjs`](tests/terraforming-mars-ui-presentation.test.mjs) | 重塑火星桌面呈现回归：火星六角地图、企业板、资源板与项目卡及动作反馈、适配与信息边界。 | Terraforming Mars presentation regression: hex Mars map, corporation boards, resources and project cards, action feedback, responsive and information boundaries. |
| [`tests/visual-batch-a-presentation.test.mjs`](tests/visual-batch-a-presentation.test.mjs) | A批骷髅王吃墩标记、七大奇迹时代轨、宝石进化提示、促织分区及触屏入口回归。 | First-batch regressions for Skull King trick markers/touch targets, Seven Wonders tracks, gem evolution and cricket zones. |
| [`tests/visual-batch-b-presentation.test.mjs`](tests/visual-batch-b-presentation.test.mjs) | B批透视私人卷宗、时空信息历史、抽象板块公开配对与大宋真实收入账单回归。 | Second-batch regressions for private Perspectives dossiers, Kronologic history, abstract tile matching and actual Song Market income. |
| [`tests/visual-batch-c-presentation.test.mjs`](tests/visual-batch-c-presentation.test.mjs) | C批自然和弦实际旋转与图样位、卡坦摆件/生产贸易、卡卡颂拼片与占领、重塑火星全球轨/生产回执回归。 | Third-batch checks for Harmonies tile patterns, CATAN placement/trade, Carcassonne rotation/features and Terraforming Mars tracks and production receipts. |
| [`tests/worker-site.test.mjs`](tests/worker-site.test.mjs) | 针对精确构建的Worker验证D1迁移、真实API、静态资源和旧牌桌兼容。 | Validates D1 migrations, real APIs, assets and legacy compatibility against the exact built Worker. |
| [`worker/dev.mjs`](worker/dev.mjs) | 本机启动预览Worker，不使用生产D1或生产房间。 | Starts a local preview Worker without production D1 or live rooms. |
| [`worker/index.mjs`](worker/index.mjs) | Cloudflare同站路由、静态资源缓存、十二桌API分发及游戏隔离。 | Same-site Cloudflare routing, asset caching, twelve game API mounts and game isolation. |
| [`worker/preview-db.mjs`](worker/preview-db.mjs) | 在独立SQLite数据库应用三个迁移，提供本地真实D1式读写。 | Applies three migrations in an isolated SQLite database and provides local D1-style reads/writes. |

</details>
