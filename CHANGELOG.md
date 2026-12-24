# 桌游王国更新记录 / Boardgame Kingdom changelog

版本号属于整个可运行的平台，而不是某一张牌桌。每一条正式平台发行包含完整大厅和当时可用的所有游戏模块。/ Platform releases include the lobby and every supported game module.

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
