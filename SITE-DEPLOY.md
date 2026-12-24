# 桌游王国部署与恢复 / Boardgame Kingdom deployment and recovery

v1.1.0 使用同一服务承载十二款桌游，保留旧两桌的在线房间和邀请链接。 / One v1.1.0 service hosts twelve titles and preserves the two original tables' room links.

## 本机、容器与测试 / Local, container and tests

Windows 本机部署专用根目录为 `D:\ai\codex\boardgame`，直接在根目录解压，不额外套子目录；本轮并不自动迁移旧本机数据。使用 Node.js 24.x，无额外第三方运行依赖。 / The designated Windows installation root is `D:\ai\codex\boardgame`; unpack directly into it without an extra subdirectory. Existing local data is not automatically moved in this release. Node.js 24.x, no additional runtime dependencies.

```sh
npm start
npm test
npm run build:site
```

默认 HOST=127.0.0.1、PORT=8787，KINGDOM_DATA 默认 data/。三个 SQLite 库分别为 skull-king.sqlite、seven-cities.sqlite 和 expansion.sqlite，扩展桌游以 slug+房号隔离。开发模式未指定 KINGDOM_DATA 时使用独立内存数据库。 / Default HOST=127.0.0.1, PORT=8787, KINGDOM_DATA=data/. Three SQLite databases store the two earlier games and the expansions (isolated by slug + room code). Development uses isolated memory storage when no KINGDOM_DATA is supplied.

```sh
docker build -t boardgame-kingdom:1.1.0 .
docker run --rm --name boardgame-kingdom -p 127.0.0.1:8787:8787 -v boardgame-kingdom-data:/data boardgame-kingdom:1.1.0
```

远程好友需要访问同一个受信 HTTPS 服务，不能发送本机回环地址。不要公开数据库、私有调试服务或凭证。 / Remote friends must reach the same trusted HTTPS endpoint, not loopback. Do not expose databases, debugging services or credentials.

## 原站点更新 / Existing hosted Site

复用 [桌游王国公开站点](https://boardgame-kingdom.considerateshark65.chatgpt.site/)；保留原托管身份和 Cloudflare Worker 的 D1 绑定 DB。托管manifest留在原站部署源，不进入公开Git和发行包；无manifest的构建用于本地预览。 / Retain the existing public Site and D1 binding DB; hosting identity belongs only in the existing private deployment checkout, never the public repo or release assets. Builds without the manifest are local previews only.

- drizzle/0000_skull_rooms.sql：原骷髅王房间表 / original Skull King rooms.
- drizzle/0001_seven_rooms.sql：原七大奇迹房间表 / original Seven Wonders rooms.
- drizzle/0002_expansion_rooms.sql：新增扩展房间表 expansion_rooms，复合主键 slug + code，版本条件写入 / adds expansion_rooms keyed by slug + code with conditional writes.

保持前两迁移原样，第三迁移仅增加新表，不回填、不更换绑定、不导出真实玩家数据。先在独立测试数据库运行迁移和全平台/Worker测试，再通过受支持的原站发布流程构建、保存版本、部署至终态，确认公开访问策略未改变。 / Original migrations remain unchanged; the third is additive with no backfill, replacement binding or export of real players' data. Test migrations and platform/Worker in isolated storage, then build, save and deploy via the existing supported Site workflow. Verify that the intended audience stays public.

核验 /health、/api/games、十二桌入口、独立游戏房间API及旧数据兼容。国内跨运营商可达性需独立实测，不能由云端 HTTP 200 推断。 / Verify health, game registry, all twelve table entries, game room APIs and legacy compatibility. Actual Mainland cross-carrier access needs independent testing.

## 持久恢复 / Backup and rollback

Node 要先正常停止服务，完整复制数据目录及存在的 WAL/SHM，再重新启动。失败则回滚已验证应用代码；D1可能已执行0002，不逆向删除SQL或换绑定，旧代码不读取扩展表，保留新房间供恢复新版后使用。 / Stop Node cleanly and back up the complete data directory including any WAL/SHM before restarting. Roll back verified application code on failure, not D1 schema: retain the added table and binding, so expansion rooms remain recoverable when v1.1 restarts.

## GitHub 发行 / GitHub publication

从准确 v1.1.0 tag 生成整平台ZIP与SHA-256。先可靠归档旧 tag/提交、说明、资产和校验；新发行下载核验通过后才按授权退休旧公开Tag与Release，不改写Git历史。 / Build the full ZIP and SHA-256 from the exact v1.1.0 tag. Archive the previous tag, commit, release notes and verified files privately before retiring old public release references after successful validation. Preserve Git history.
