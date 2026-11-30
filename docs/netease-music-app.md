# Mio 网易云音乐独立应用

此模块位于 `netease/`，不复用 QQ 音乐的前端、后端、登录态、播放队列或数据结构。入口页面为 `/netease/`。

## 当前边界

- 前端提供发现、搜索、歌单、账号登录、播放队列、歌词、最近播放、音质选择、睡眠定时器等界面。
- 不包含听歌识曲和评论区。
- 网易云音乐接口属于非官方接口，可能因接口变更、地区、账号风控、VIP/版权限制而不可用。
- 不在前端代码中写入账号 Cookie、密码或服务端密钥。
- 用户的 API 服务地址仅保存在当前浏览器的 `mio_netease_api` 键中，与 QQ 音乐存储隔离。

## API 服务要求

需要独立部署兼容 NeteaseCloudMusicApi 路由的 HTTPS 服务。前端调用的典型路由包括：

- `/login/qr/key`, `/login/qr/create`, `/login/qr/check`
- `/login/status`, `/logout`
- `/cloudsearch`, `/song/detail`, `/song/url/v1`, `/lyric`
- `/recommend/songs`, `/personalized`, `/toplist`
- `/user/playlist`, `/likelist`, `/user/cloud`, `/like`
- `/playlist/detail`

建议将服务部署在用户自己控制的服务器上，启用 HTTPS、访问鉴权、限流和安全更新；禁止把个人 Cookie 写进公开仓库。服务端需要按网易云接口规范处理登录 Cookie，并确保 CORS 只允许 Mio 主站域名。

## 部署说明

1. 独立部署一个兼容 NeteaseCloudMusicApi 的服务（Node.js 运行环境）。
2. 配置 CORS 允许 `https://mio-watery-phone.vercel.app` 和实际测试域名。
3. 在网易云音乐独立应用首次打开时，填入该服务的 HTTPS 地址。
4. 使用网易云 App 扫码，登录后同步歌单。
5. 若歌曲无版权或会员权限不足，播放接口可能返回空 URL；前端应提示不可播放，不绕过 DRM 或版权限制。

## 桌面入口

`sw.js` 仅对主站根页面的 HTML 导航响应注入 `netease/desktop-bridge.js`，该桥接脚本在 Mio 第二屏应用网格中添加「网易云」独立图标，并以全屏 iframe 打开 `netease/`。它不改写 QQ 音乐页面、播放器或数据。服务工作线程不缓存任何内容；其他路径和静态资源保持原样。该注入方案需要在真实生产域名上确认 Service Worker 更新和控制状态后才可视为上线完成。
