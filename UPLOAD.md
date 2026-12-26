# 上传到 GitHub

这个目录就是可直接上传的源码仓库内容，**不包含用户数据、Cookie 或编译产物**。

## 方式一：网页上传（适合第一次）

1. 打开 GitHub，点 **New repository**，仓库名例如 `subradar`。
2. 创建后点 **Add file → Upload files**。
3. 把本目录里的所有文件和文件夹拖进去（`.github`、`.gitignore`、`docs`、`desktop-src`、`electron`、`android`、`lib`、`public`、`scripts`、源码文件、`README.md`、`LICENSE`、`GITHUB_DESCRIPTION.md`）。
4. 填写提交信息，点 **Commit changes**。
5. GitHub 仓库右侧 **About** 可以粘贴 `GITHUB_DESCRIPTION.md` 里的中文或英文简介和 Topics。
6. 提交后，Actions 会自动运行：
   - `Build Windows x64` → Windows 单文件 exe
   - `Build cross-platform desktop` → Windows / macOS / Linux Electron
   - `Build Android APK` → Android APK
7. 到 **Actions** 下载 artifact，或到 **Releases** 发布。

仓库简介、Topics 和 Release 说明见 `GITHUB_DESCRIPTION.md`。

## 方式二：Git 命令行

```bash
cd subradar
git init
git add .
git commit -m "SubRadar v2.6"
git branch -M main
git remote add origin https://github.com/<你的用户名>/subradar.git
git push -u origin main
```

## 发布 Release

建议把构建产物放到 **Releases**，而不是直接提交进源码仓库：

- `SubRadar-2.6.exe`：Windows 单文件 WebView2 版
- `SubRadar-2.6.0-win-x64.exe`：Windows Electron 便携版
- `SubRadar-2.6.0-mac-*.dmg`：macOS Electron 版
- `SubRadar-2.6.0-linux-x64.AppImage`：Linux Electron 版
- `SubRadar-2.6-android.apk`：Android 独立 APK（debug 签名，可直接安装测试）

Android 正式发布前请配置自己的 release keystore；macOS 正式分发建议配置签名/公证。

## 不要上传

- `data/`：账号、历史、快手 Cookie
- `dist/`、`electron-dist/`：构建产物
- `electron/node_modules/`、`android/node_modules/`、`android/platforms/`、`android/plugins/`
- `desktop-src/.webview2-sdk/`
- 任何 `db.json`、Cookie、日志文件

这些已经写进 `.gitignore`。
