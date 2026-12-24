# 固定网址联机部署
面向一台长期在线的 Linux 服务器。一个域名、一个游戏实例、一个持久 SQLite 数据卷。朋友只需要浏览器，不需要 GitHub、Node 或发布者的账号。GitHub Pages 只托管静态文件，不能替代房间服务。这个仓库不会替你租机器、注册域名或更改 DNS。

## 准备
选择目标玩家能稳定直连的机房，先用国内真实手机网络验证，不把机房地理位置当成可用性保证。自备服务器、域名和管理员权限；按当地要求向你的服务商确认对外提供服务的条件。服务器须装 Docker Engine 和 Docker Compose v2，并能拉取官方 Node 和 Caddy 镜像。运行期不需要第三方前端资源或 Docker Hub 连接。安装镜像的网络和玩家访问游戏的网络是两回事。

## 首次部署
1. 在 DNS 添加 A 记录指向服务器固定 IPv4 地址。仅在服务器确实支持入站 IPv6 时添加 AAAA。开放 TCP 80 和 443 给 HTTPS 和首次签发证书；**不要对公网开放 8787**。确保没有其他服务占用这两个端口。
2. 下载骷髅王独立发行 ZIP 到服务器并解压；若克隆整个桌游库，则进入 `skull-king/`。在该游戏目录中（与 compose.yaml 同级），复制 `.env.example` 为 `.env`，把 `GAME_HOST` 改成真实域名（不填协议或路径）。
3. 运行：
   ```sh
   docker compose config --quiet
   docker compose up -d --build
   docker compose ps
   ```
4. 打开 `https://你的域名/`。从外网请求 `https://你的域名/api/health` 应得到 `{"ok":true}`。这个接口只说明应用响应；验收请再用两台不同设备，分别在家庭宽带和手机蜂窝网创建/加入同一房间，完成一轮、核对积分、刷新后确认各自席位不变。原站和新站不共享席位或房间，请在新址建房。

## 日常维护
- `docker compose ps` 查看服务状态，`docker compose logs --tail=100 game web` 查看最近错误。应用退出时自动重启；健康标记本身不会自动修复卡死的进程。监控应在玩家网络一侧探测域名、HTTPS 和健康接口；不必持续创建测试房间。
- 角色与代码只读，牌局保存在 `rooms` 命名卷，证书保存在 `tls`/ `caddyconfig` 命名卷。固定 Compose 项目名为 `black-sail`；**不要运行 `docker compose down -v`**，否则会删除这些卷。数据库含非公开牌局和席位验证数据，不上传 GitHub。
- 升级前备份并记下可回退提交。为获得一致 SQLite 快照，短暂停服备份整个数据目录（含可能存在的 WAL 文件），并将备份存于受控、非公开路径：
   ```sh
   umask 077
   b="black-sail-backup-$(date +%Y%m%d-%H%M%S)"
   mkdir -p "../$b"
   docker compose stop game
   docker compose cp game:/srv/game/data/. "../$b/" 
   docker compose start game
   ```
  备份失败也先启动 game，再检查原因。恢复时先在**新测试实例**停止服务，并将整份备份放入其数据卷，保证目录归容器内 `node` 可写；核对已有房间可恢复后再切正式流量。
- 如从 Git 克隆部署，在干净的仓库副本上执行 `git pull --ff-only`，再进入 `skull-king/` 游戏目录、`docker compose up -d --build` 更新；不要批量覆盖旧库。如果新版更改数据库结构，先按该版本迁移说明操作；必要时回退代码及对应备份。SQLite 使用单实例本地持久盘；不要在不同机器运行各自数据库并轮流接收同一域名请求。
- 请设置监控、磁盘及带宽告警；普通健康请求成功不证明所有地区都可达。长期无人操作的牌桌按游戏规则在七天后过期；这不是数据库丢失。

## 备选：Railway 单服务
从本仓库创建**一个 Dockerfile 服务**，连接 `main`，在服务 Settings 的 [Root Directory](https://docs.railway.com/deployments/monorepo) 设为 `/skull-king`，使平台从该目录检测 `Dockerfile`；不要从整库根目录构建。Watch Paths 可限定为 `/skull-king/**`。不运行 Compose 或 Caddy。HTTP 域名与 TLS 交给平台。应用监听 `0.0.0.0` 和平台注入的 `PORT`；健康路径填 `/api/health`。将一个**新、专用**的持久卷挂到 `/srv/game/data`，数据库默认为 `/srv/game/data/rooms.sqlite`（变量名 `SKULL_DB`，不是 DATA_DIR）。在 Railway 挂卷时按[官方卷权限说明](https://docs.railway.com/volumes)设置服务变量 `RAILWAY_RUN_UID=0`：容器入口仅调整这一个挂载目录的属主，随后丢弃 root 身份，用 node 用户启动游戏。不要另外覆盖启动命令，也不要设置多个副本。详见[官方健康检查](https://docs.railway.com/deployments/healthchecks)。试用受账号、配额、到期与地区线路限制，不保证免费长期在线。上线后请实际重启服务并从原浏览器确认同一牌桌及席位仍在。
