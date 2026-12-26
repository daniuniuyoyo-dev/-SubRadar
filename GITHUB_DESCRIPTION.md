# GitHub 仓库描述

## About（短描述，直接粘贴到 GitHub 右侧 About）

**中文版**

B站/抖音自动同步、快手扫码自动抓 Cookie 同步的实时粉丝数看板：滚动数字、本地优先，支持 Windows / macOS / Linux 桌面端和独立 Android APK。

**English**

Real-time follower counter for Bilibili, Douyin & Kuaishou — exact counts, rolling digits, automatic sync via QR login, local-first. Windows, macOS, Linux desktop apps + standalone Android APK.

## Topics

```text
subradar
follower-counter
bilibili
douyin
kuaishou
windows
macos
linux
android
electron
webview2
cordova
nodejs
local-first
```

## 一句话简介

一个白底极简的实时粉丝数看板：B站/抖音自动同步，快手扫码登录后自动抓 Cookie 同步；数字涨了向上滚，跌了向下滚。

## 长描述（README 开头 / Release 说明均可用）

SubRadar 是一个本地优先的实时粉丝数看板，用一个大数字追踪 B站、抖音、快手的粉丝变化。

- **B站 / 抖音**：粘贴主页链接后自动读取精确到个位的粉丝数。
- **快手**：桌面端和 Android 端弹出内置登录页，扫码登录后自动抓取并填入 Cookie，恢复自动同步，不需要手动复制 Cookie。
- **滚动动画**：粉丝增加向上滚，减少向下滚。
- **多平台**：Windows 单文件 WebView2 应用、Electron Windows / macOS / Linux 桌面版、Android 独立 APK（内嵌 Node.js）。
- **本地优先**：账号、历史、Cookie 只保存在本机，不上传云端。
- **高频刷新**：可选 0.1 秒 / 1 秒（高风险），以及 10 秒 / 15 秒 / 30 秒 / 1 分钟 / 5 分钟。

## Website 栏

建议填写：

```text
https://github.com/<你的用户名>/subradar/releases
```

## Release 说明（v2.6）

```text
SubRadar v2.6

- 快手：恢复 Cookie 自动同步，新增扫码登录自动抓取并填入 Cookie
- 移除手动填数模式；旧手动账号转为 Cookie 模式，历史保留
- 新增 Electron 桌面版：Windows / macOS / Linux
- 新增 Android 独立 APK 工程（Cordova + nodejs-mobile）
- 保留 Windows 单文件 WebView2 版
- 新图标、GitHub Actions 自动构建
- Node 18 兼容（Android 内嵌运行时）
```

## 社交预览图

建议上传 `docs/app.png`，或使用 `docs/kuaishou-bind.png` 展示扫码自动获取 Cookie 的界面。
