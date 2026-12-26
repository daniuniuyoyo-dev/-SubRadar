# 订阅雷达 SubRadar

白底极简的实时粉丝数看板：B站 / 抖音自动同步，快手扫码登录后自动抓取 Cookie 并自动同步；支持 Windows、macOS、Linux 独立窗口桌面版，以及 Android 独立 APK。

![订阅雷达](docs/app.png)

## 特点

- **整页白底 + 巨大数字**：涨了向上滚，跌了向下滚。
- **B站、抖音自动同步**：精确到个位。
- **快手 Cookie 自动同步**：桌面端弹出内置登录页，扫码后自动抓 Cookie 填入，不再手动复制。
- **跨平台**：
  - Windows：单文件 WebView2 应用
  - Windows / macOS / Linux：Electron 桌面应用
  - Android：内嵌 Node.js 的独立 APK（Cordova + nodejs-mobile）
- **0.1 秒 / 1 秒高频刷新**：可在设置里调整。
- **数据本地保存**。
- **零后端依赖**：Node.js 原生 `http`，不需要 `npm install`。

![应用图标](docs/icon.png)

## 快速开始

### Windows 单文件版

下载 Releases 里的 `SubRadar-2.6.exe`，双击运行。

- 独立窗口，不打开浏览器。
- 首次运行解压运行时到 `%LOCALAPPDATA%\SubRadar`。
- 数据：`%APPDATA%\SubRadar\data\db.json`。
- 需要 WebView2 Runtime（Windows 10/11 通常已有）。

### Electron 桌面版（Windows / macOS / Linux）

Electron 版由 GitHub Actions 构建，产物在 Actions artifact 或 Releases：

- Windows：`SubRadar-2.6.0-win-x64.exe`
- macOS：`SubRadar-2.6.0-mac-*.dmg`
- Linux：`SubRadar-2.6.0-linux-x64.AppImage`

本地开发：

```bash
cd electron
npm install
npm start
```

### Android 独立 APK

APK 由 GitHub Actions 构建，产物：`SubRadar-2.6-android.apk`。

- 内嵌 Node.js（nodejs-mobile），后端完全跑在手机上，不依赖电脑或服务器。
- 内置 WebView 看板。
- 快手登录使用 InAppBrowser，登录后通过 Android CookieManager 自动读取 Cookie 并填入。
- 使用 debug 签名，可直接安装测试；正式发布请自行配置 release keystore。

本地构建需要 JDK 17 + Android SDK + NDK 24.0.8215888：

```powershell
powershell -ExecutionPolicy Bypass -File ./scripts/build-android.ps1
```

### Web 版

```bash
node server.mjs
```

打开 <http://127.0.0.1:4317>。网页版无法读取 HttpOnly Cookie，快手需要手动粘贴 Cookie；桌面版和 Android 版可以自动获取。

## 快手自动获取 Cookie

1. 绑定弹窗选择「快手」。
2. 点击 **「扫码登录快手，自动填入 Cookie」**。
3. 在弹出窗口用快手 App 扫码登录。
4. 登录成功后，应用自动读取 Cookie 并填入输入框。
5. 点击「绑定并开始追踪」。

- Windows：WebView2 登录窗口 + CookieManager
- macOS/Linux/Windows Electron：BrowserWindow + Electron session cookies
- Android：InAppBrowser + Android CookieManager
- 自动读取失败时，仍可按弹窗里的「手动获取」步骤粘贴 Cookie。

![快手绑定](docs/kuaishou-bind.png)

> 快手没有公开粉丝接口；未登录请求会被拒绝。本版本恢复 Cookie 自动同步，旧版手动填数账号会转为「需要 Cookie」，重新扫码登录即可。

## 绑定账号

| 平台 | 绑定方式 | 更新方式 |
| --- | --- | --- |
| **B站** | 粘贴 `space.bilibili.com/2`、`UID:2` 或 `2` | 自动 |
| **抖音** | 粘贴主页链接、分享链接或 `MS4wLjAB…` | 自动，精确到个位 |
| **快手** | 粘贴主页 / 作品链接 / `3x…` 快手号 + 扫码获取 Cookie | 自动 |

## 刷新频率

| 间隔 | 说明 |
| --- | --- |
| **0.1 秒** | 每 100ms 调度一次；实际更新取决于平台响应，容易触发风控 |
| **1 秒** | 每秒调度一次 |
| 10 秒 / 15 秒 / 30 秒 / 1 分钟 / 5 分钟 | 更稳妥的长期频率 |

> 0.1 秒 / 1 秒属于高频刷新，平台可能限流或临时封禁。建议只短时间观察，然后调回 10 秒以上。

## 数据与隐私

- Web / Windows：`data/db.json`
- Electron：应用 userData 目录下的 `data/db.json`
- Android：应用私有目录
- 快手 Cookie 保存在本地数据文件中，用于自动同步；请不要把 `db.json` 发给别人。
- `data/`、`dist/`、`electron-dist/` 已加入 `.gitignore`，不会提交到 GitHub。
- 服务默认只监听 `127.0.0.1`。

## 构建

### Windows 单文件 exe

需要 Windows、Node.js 18+ x64、.NET Framework 4.x：

```powershell
powershell -ExecutionPolicy Bypass -File ./scripts/build-desktop.ps1 -Version 2.6
```

输出：`dist/SubRadar-2.6.exe`

### Electron

```powershell
powershell -ExecutionPolicy Bypass -File ./scripts/build-electron.ps1 -Target win
```

`-Target` 可选 `win` / `mac` / `linux`，输出到 `electron-dist/`。

### Android

```powershell
powershell -ExecutionPolicy Bypass -File ./scripts/build-android.ps1 -Version 2.6
```

输出：`dist/SubRadar-2.6-android.apk`

### GitHub Actions

| 工作流 | 产物 |
| --- | --- |
| `.github/workflows/build.yml` | Windows 单文件 exe（`SubRadar-2.6.exe`） |
| `.github/workflows/electron.yml` | Windows / macOS / Linux Electron 桌面版 |
| `.github/workflows/android.yml` | Android APK |

## 目录

```
subradar/
├─ server.mjs                 # HTTP、SSE、刷新调度、API
├─ lib/
│  ├─ platforms.mjs           # B站/抖音/快手适配与输入解析
│  ├─ store.mjs               # JSON 存储
│  └─ net.mjs                 # 请求封装
├─ public/                    # 白底看板前端
├─ desktop-src/
│  ├─ DesktopApp.cs           # Windows WebView2 窗口 + 快手扫码登录
│  ├─ DesktopBootstrap.cs     # Windows 单文件启动器
│  ├─ IconGenerator.cs
│  ├─ app.ico
│  └─ app-icon.png
├─ electron/                  # 跨平台 Electron 桌面版
│  ├─ main.cjs
│  ├─ preload.cjs
│  ├─ kuaishou-preload.cjs
│  ├─ package.json
│  └─ package-lock.json
├─ android/                   # 独立 Android 工程
│  ├─ config.xml
│  ├─ package.json
│  ├─ www/
│  ├─ cordova-plugins/subradar-cookie/
│  └─ ...
├─ scripts/
│  ├─ build-desktop.ps1
│  ├─ build-electron.ps1
│  └─ build-android.ps1
├─ .github/workflows/
├─ docs/
└─ data/                      # 运行时数据，已 gitignore
```

## 常见问题

**页面还是旧版？**  
按 `Ctrl+Shift+R`，或访问 `http://127.0.0.1:4317/?v=260`。新版右上角显示 `v2.6`。

**快手为什么还要 Cookie？**  
快手没有公开粉丝接口。桌面/Android 版已把「获取 Cookie」做成扫码登录自动完成，不用再打开 F12 复制。

**自动读取 Cookie 一直失败？**  
确认扫码后用快手 App 完成了登录；也可以按弹窗内「手动获取快手 Cookie（备用）」粘贴。Android 首次登录可能需要在 InAppBrowser 里完成验证码。

**B站显示「触发风控（-412）」？**  
把刷新间隔调到 10 秒或更长。

**桌面版窗口白屏？**  
Windows 版确认 WebView2 Runtime；Electron 版查看终端输出；Android 查看 logcat。

## License

[MIT](LICENSE)
