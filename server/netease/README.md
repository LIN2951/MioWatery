# Mio 网易云音乐 API 服务（独立）

此服务与 `server/music/` 的 QQ 音乐后端完全分离。它运行社区项目 NeteaseCloudMusicApi（Node.js 20+），为 `netease/` 页面提供二维码登录、搜索、歌单、歌曲 URL 与歌词接口。

## 部署
在独立 Node.js 20+ 容器平台构建本目录 Dockerfile，服务监听平台提供的 `PORT`（默认 3000），必须使用 HTTPS。不要部署为 Vercel 静态函数，也不要把 Cookie、登录二维码 key 或账号信息提交到 Git。

## 跨域与会话
生产环境 CORS 仅允许 `https://mio-watery-phone.vercel.app` 及明确授权的测试域名，并允许 credentials；禁止将 `Access-Control-Allow-Origin: *` 与 credentials 搭配。前端使用 `credentials: include`。跨站 Cookie 策略可能影响登录持久性，上线前必须在目标 Android 与桌面浏览器实测扫码登录、刷新后状态及退出。

## 限制
接口为非官方实现，可能因上游变化、风控、地区、版权或会员权限而不可用。不得绕过 DRM 或版权限制。部署前应阅读上游项目的调用须知、许可及使用风险，并持续维护安全更新。
