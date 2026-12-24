# Microsoft Dev Tunnels：临时公网试玩

用于线上桌游、网页等安全的短期演示和跨网络联机测试，优先使用微软官方 `devtunnel` CLI。不是每个项目都需要公开；不把临时试玩、适配国内线路和正式部署混为一谈。本方案不购买 VPS、不绑定信用卡，但服务为预览且有配额、无生产 SLA，每次查看官方最新条款；若不能满足测试，再比较其他免费节点，不默认付费。

## 1. 准备和授权

- 在用户选定、能持续运行的主机上启动应用，绑定 `127.0.0.1`（仅回环）；例如该项目的游戏 HTTP 端口 8787。端口必须与实际应用匹配，先通过本机 HTTP/健康检查确认正在监听的是本轮游戏，不碰现有运行服务。测试前核查对外可见路由、状态隔离、CORS/鉴权、静态文件范围和测试数据；不要映射含个人数据、管理后台、文件或其他敏感服务的端口。
- 明确访问者、用途和公开范围。已有授权覆盖本轮游戏的单一匿名试玩服务即可执行，否则先确认；默认隧道需要认证，匿名开关使持有或猜到链接的人都能连接。发布一个游戏入口不等于允许公开本机、SSH、RDP、数据库、其他端口、系统防火墙或家庭网络。房间码不等于网站级访问控制。
- 已安装时先检查 `devtunnel --version` 和 `devtunnel host --help`、`devtunnel user show`（只报告登录是否有效，遮蔽账号信息）；不存在时按 Microsoft Learn 的对应平台安装说明执行。Windows 可用 `winget install Microsoft.devtunnel`；不要下载不明改版，不为更新 Skill 而升级或重启当前隧道。
- 登录未有效时使用 `devtunnel user login -g`，由用户在官方 GitHub OAuth 页完成账号选择、确认；非交互浏览器环境可用 `devtunnel user login -g -d` 由用户手工完成设备码流程。也支持用户选择微软账号。不得索取、保存、转发或入库访问令牌/设备码；不自动接受额外 OAuth 权限。

## 2. 只为当前批准的服务开临时隧道

本地 HTTP 应用已启动且单一匿名试玩服务获得授权后，在同一主机使用（端口示例 8787，按实际替换）：

```shell
devtunnel host -p 8787 --allow-anonymous --expiration 2h
```

没有提供隧道 ID 时是临时隧道，关闭宿主进程即断开并清理。2h 是**无活动期限**，不是固定两小时后停止；有活动会刷新期限。若约定特定停止时刻，要明确到时停止此进程，不能靠这个参数承诺自动断开。默认只给一个已批准的应用端口；若需要认证，删去匿名选项，确认目标用户能登录。不要开启持久隧道或额外公开端口，除非另有明确方案。主机、应用与隧道进程均应在线；PC 关机、睡眠、断网或进程停止都会中断访问。

## 3. 验收、分享、收尾

运维读取当前 CLI 实际返回的 HTTPS 浏览器访问地址（不是流量 Inspect URL），不用示例域名当成真正入口。交给用户本人及其已授权的使用对象；首次浏览可能出现微软防钓鱼提示，核对域名后手工点 Continue，不关闭或绕过该保护。CLI/HTTP 测试排除反代提示页误判后，QA 使用独立浏览器，从不同设备、目标国内网络实际走建房、加入、出牌/同步、结算、断线重连；记录所在地区/运营商、时间、是否无需代理、真实结果。不把能开首页或同机测试写成目标网络验收。
 
交付时写明 HTTPS 试玩入口、当次匿名范围、空闲过期和本机需在线、实际验证及未验证层级。试玩结束经用户要求或约定停止时，关闭**本轮** `devtunnel host` 进程（前台 Ctrl+C），确认入口关闭；如果某个同名旧实例在运行，先核实进程归属，不批量杀进程或误断现有试玩，不删除用户数据。正式长期公网仍由运维选独立可运维节点，国内地区/运营商实测、合规、固定域名、持久存储、监控和备份恢复逐项达标。

官方资料：
- [Microsoft Dev Tunnels 概览](https://learn.microsoft.com/azure/developer/dev-tunnels/overview)
- [安装与使用](https://learn.microsoft.com/azure/developer/dev-tunnels/get-started)
- [CLI 命令参考](https://learn.microsoft.com/azure/developer/dev-tunnels/cli-commands)
- [FAQ：过期与配额](https://learn.microsoft.com/azure/developer/dev-tunnels/faq)
- [安全与首次访问提示](https://learn.microsoft.com/azure/developer/dev-tunnels/security)
