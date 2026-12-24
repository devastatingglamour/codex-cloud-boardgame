# 桌游王国更新记录 / Boardgame Kingdom changelog

版本号属于整个可运行的平台，而不是某一张牌桌。每一条正式平台发行包含完整大厅和当时可用的所有游戏模块。/ Platform releases include the lobby and every supported game module.

## v1.1.0 · 十二款可玩桌游 / Twelve playable board games

- 统一大厅增加十款桌游；每桌内置玩法说明、新手教学、机器人练习、真实好友房、合法行动与终局，由独立服务端规则结算。 / Adds ten titles to the unified lobby with rules, tutorials, bots, friend rooms, legal actions and authoritative outcomes.
- 璀璨宝石宝可梦版：原创灵兽卡、指示物、永久折扣与进化，18分公平末轮；促织：五轮差遣里长、辨声、培养、进贡及德望乘积。 / Gem creature collection and evolution with an 18-point final round; Cricket Keepers worker placement, tending, tributes and five-round scoring.
- 透视：四幕原创跨席证物；时空神探：三起原创唯一解案件、六时段与私密调查；炸弹克星：三档纯虚构抽象数字及几何板块合作配对。 / Perspectives: original four-act investigation; Kronologic: three original unique-solution cases with private enquiries; Bomb Busters: fictional abstract number/shape matching in three cooperative challenges.
- 大宋百商图：地契、店铺、菜单与实际招待收入；自然和弦：三枚地形、叠高、动物栖息与单人评级。 / Song Market land, shops, menus and guest revenue; Harmonies terrain stacking, habitats and solo rating.
- 卡坦岛：资源生产、贸易、建造、发展及最长道路/最大军队；卡卡颂：原创72片、旋转、米宝、多数及终局农夫；重塑火星：原创40种项目×4、5家公司、全球三轨、多人竞争及14代单人挑战。 / CATAN production, trade, construction and achievements; Carcassonne 72 original tiles, rotation, meeples and farmers; Terraforming Mars forty original project types ×4, five corporations, global tracks and 14-generation solo.
- 分批精细化原创视觉：主题化牌桌、真实游戏组件、清晰状态与桌面/手机布局；骷髅王进一步明确出牌、吃墩、辅助按钮；七大奇迹双模式显示真实建筑/科技/时代和合法选择提示；宝石、促织使用清楚的桌面术语。 / Batched visual refinement: distinct themed tables, live components, clear states and responsive layouts, retaining the original games.
- 大厅首行两张封面优先加载，其他十张使用原生延迟加载与异步解码并固定图片尺寸，不改变任何牌桌入口。 / Prioritizes the first two lobby covers and uses native lazy loading with asynchronous decoding for the other ten, preserving image dimensions and every table link.
- A/B/C 三批视觉独立回归分别通过253、257、261项；含真实API结局、桌面及360/390px浏览器抽测。未在真实设备核验扬声器听感及实体震动；不将阶段测试视为最终正式版验收。 / Independent A/B/C visual-stage regressions passed 253, 257 and 261 tests with genuine API outcomes and desktop/360/390px browser sampling. Physical sound and vibration were not tested, and stage checks are not final release acceptance.
- v1.1.0 候选实际构建并通过262/262项全量产品回归（含新增大厅加载专项）；独立实机及GitHub正式发布验收另行记录。 / The v1.1.0 candidate built and passed all 262 product regression tests, including the new lobby-loading check; independent browser and GitHub delivery acceptance are recorded separately.
- Node与Cloudflare Worker共用大厅；新增扩展房间表，旧两表不变，游戏和房间组合隔离持久数据与并发版本写入，保留邀请与代码回滚路径。 / Unified Node/Worker lobby, additive expansion room table, legacy schema preserved, game-scoped persistence and conditional updates, original invitation and rollback compatibility.
- 非官方原创玩法适配；不提供官方完整牌库、原图或案件。保留已许可的非音乐反馈音及设备适用的可选触觉，不宣称背景音乐或完整3D模型。 / Independent unofficial adaptations, not full official decks, artwork or cases. Retains licensed non-musical feedback and device-dependent optional haptics; does not claim BGM or full 3D.

## v1.0.0 · 桌游王国首版 / First integrated edition

- 用单个中文大厅、同一个地址和一个服务启动两款真实游戏；不是跳转到两个独立网站。 / One Chinese lobby and one service host both playable games.
- 骷髅王 · 黑帆牌桌（模块 1.1.0）：2–8 人、互动教学、十轮机器人练习、好友同桌和席位恢复。 / Skull King: 2–8 players, an interactive lesson, ten-round practice, multiplayer and resume.
- 七大奇迹主题 · 七城纪元（模块 0.1.0）：双人对决、3–7 人传牌，保留教学、机器人和好友房。 / Seven Cities: duel and drafting modes with real tutorials, bots and friend rooms.
- 两款游戏的路由、房间数据和席位状态分开。平台提供统一返回导航和可扩展的模块注册表。 / Isolated game routes, persistence and seats, plus shared navigation and a single registry.
- 将版本说明、可运行源码和双语索引集中到本仓库；保留来源提交的规则逻辑，未承诺扩展包或完整商业版牌库。 / One platform release, runnable source and bilingual file inventory; no expansions or claims of complete official reproduction.
- 大厅新增帆船与古城原创插画；实战桌面有海图、罗盘与航迹，或石刻马赛克与时代进度。 / Original maritime and city illustrations carry into the playable tables, with a nautical chart and engraved mosaic progress displays.
- 两款牌桌在支持的触屏设备上提供默认关闭的可选短震动反馈；设备不支持时不影响游玩。 / Opt-in haptic feedback on supported touch devices, off by default, with no effect on unsupported devices.
- 首轮视觉复验修正：增强黑帆席位、手牌与船纹；七城双人/多人使用分别设计的七类建筑图版，只显示本来可见的正面卡。 / First visual review refinements: richer Skull King seats and cards, distinct illustrated building-family plates for visible cards in both Seven Cities modes.
- 两款游戏共用默认关闭的可选点击音效开关，仅使用 Kenney 原始 CC0 非音乐 WAV，保留授权和出处；本版无 BGM。 / Optional shared sound toggle, off by default, with original CC0 Kenney click sounds and documented provenance; no music or BGM.
- 第二轮验收修正：七城对决等待先手或进步标记时，普通公开牌明确标记仅查看，先完成当前选择；保留原服务端合法动作。 / During duel prerequisites, visible cards are marked view-only until the pending first-player or progress choice is resolved.
