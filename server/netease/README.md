# Mio 网易云音乐 API 服务（独立）

此服务与 `server/music/` 的 QQ 音乐后端完全分离。它运行社区维护分支 NeteaseCloudMusicApiEnhanced（Node.js 22+，兼容原版常用接口），为 `netease/` 页面提供二维码登录、搜索、歌单、歌曲 URL 与歌词接口。

## 部署

在 Vercel Services 容器运行时或其他支持 Docker 的平台构建本目录 Dockerfile，服务监听平台提供的 `PORT`（默认 3000），必须使用 HTTPS。不要把 Cookie、登录二维码 key 或账号信息提交到 Git。部署后将服务 HTTPS 地址填入网易云应用设置。

## 登录会话与跨域

- 前端使用网易云二维码登录接口。轮询 `/login/qr/check` 时每次附带时间戳，避免上游两分钟缓存导致状态长时间停留在“等待扫码”。
- 登录成功后，前端只把网易云返回的登录 Cookie 放在当前标签页的 `sessionStorage`，不写入 `localStorage`；关闭标签页后该会话凭证自动清除。
- 后续已登录 API 请求通过 HTTPS POST 请求体传递 `cookie`，URL 中不带登录凭证，避免凭证进入访问日志；请求另带时间戳隔离上游两分钟缓存。前端 Fetch 使用 `credentials: omit`，不依赖第三方 Cookie 或跨站 Cookie 持久化。
- API 服务仍需为 `https://mio-watery-phone.vercel.app` 配置精确的 CORS 允许来源。由于请求不携带浏览器 Cookie 凭证，CORS 不需要开启 credentials；建议只允许主站和明确授权的预览域名。
- Cookie 属于账号登录凭证。不要分享 API 服务地址与浏览器网络日志，不要把 Cookie 截图或粘贴给他人。登出会清除当前标签页保存的会话。

## 限制

接口为非官方实现，可能因上游变化、风控、地区、版权或会员权限而不可用。二维码登录成功并不代表每首歌曲都能播放。不得绕过 DRM 或版权限制。部署前应阅读上游项目的调用须知、许可及使用风险，并持续维护安全更新。
## Vercel 部署方式

仓库根目录的 `vercel.json` 已将前端静态站点和网易云 API 拆成两个独立服务：前端仍由原静态站点提供，`/api/netease/*` 只转发到网易云容器。容器从公开 GitHub 维护镜像构建，不再依赖 GitLab 拉取。服务与前端随同一 Preview/Production deployment 原子发布；合并前必须先在 Preview 验证静态首页、网易云 API 健康检查、扫码、歌单和播放。
