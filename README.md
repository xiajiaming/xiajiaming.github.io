# Plus Guide · 免费开源 AI 使用与订阅教程导航

[![Live Site](https://img.shields.io/badge/Live%20Site-xiajiaming.github.io-1A73E8?style=flat-square)](https://xiajiaming.github.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-1E8E3E?style=flat-square)](./LICENSE)

> **在线访问 / Live Website**：[https://xiajiaming.github.io/](https://xiajiaming.github.io/)
>
> **GitHub 开源仓库 / Repository**：[https://github.com/xiajiaming/xiajiaming.github.io](https://github.com/xiajiaming/xiajiaming.github.io)

## 来源与致谢 / Credits

本站源码与灵感来自 UP 主 **Evan26Ma** 的原始项目，感谢原作者分享。

- 原作者 GitHub：[https://github.com/Evan26Ma](https://github.com/Evan26Ma)
- 原项目地址：[https://github.com/Evan26Ma/chatgpt-plus-guide](https://github.com/Evan26Ma/chatgpt-plus-guide)

原项目地址来自本地保存的来源记录；2026-11-20 核实时返回 404。原作者主页仍可访问。本仓库继续整理和维护该项目，并补充多语言内容。

这是一个**免费、公益、完全开源**的 AI 工具与订阅分步图文教程导航网站。所有教程均拆解成一步一图的清晰向导，帮助普通用户自己动手完成账号注册、订阅开通、AI 工具配置和云端开发，远离高价代充与信息差。

---

## ✨ 特性亮点 / Features

- **Google Material 3 / Gemini 视觉风格**：纯净高可读浅色默认界面，支持右上角一键切换浅色 / 深色模式（Light & Dark Mode）。
- **10 种语言切换**：首页与全部 36 篇教程提供文字语言包，首页精选展示 13 篇。截图、命令、URL、邀请码和用户填写的参数保留原样：
  - 简体中文 (`zh-CN`) · 繁體中文 (`zh-TW`) · English (`en`) · Español (`es`) · Русский (`ru`) · 日本語 (`ja`) · 한국어 (`ko`) · Français (`fr`) · Deutsch (`de`) · Português (`pt`)
- **纯静态零构建依赖**：原生 HTML + CSS + JavaScript 实现，无需编译工具或数据库，克隆即可直接部署到 GitHub Pages 或本地预览。
- **进度本地保存**：阅读进度与表单参数均保存在用户自己的浏览器 `localStorage` 中，不上传任何隐私数据。

译文由机器翻译与繁简转换生成，已做键覆盖、链接、占位符和代码结构检查，并抽样检查页面。译文尚未逐句人工审校；技术细节、资格和价格请对照中文原文与对应平台说明。页面上的价格记录是带日期的快照，不是实时报价。

---

## 💬 交流讨论与联系本人 / Community & Contact

如果在阅读或操作过程中有任何疑问、卡住的步骤或建议，欢迎加入我们的 Telegram 交流群一起讨论，也可以直接扫码添加本人：

- **Telegram 交流讨论群**：[https://t.me/+jgZw-5DzVAw0YzJl](https://t.me/+jgZw-5DzVAw0YzJl)
- **扫码添加本人 Telegram**：

<p align="left">
  <img src="./assets/contact-qr.png" alt="Telegram Contact QR Code" width="200">
</p>

---

## 📦 下载源码与本地运行 / Download & Local Preview

你可以直接在 GitHub 页面点击 **Code → Download ZIP** 下载全部源码，或使用 Git 克隆：

```bash
git clone https://github.com/xiajiaming/xiajiaming.github.io.git
cd xiajiaming.github.io
```

本地启动静态预览服务（任意静态 HTTP 服务器均可）：

```bash
# Python 3
python -m http.server 8080

# 或 Node.js
npx serve .
```

然后浏览器打开 `http://localhost:8080/` 即可访问全部页面。

## 维护翻译与检查

已经生成的语言包随源码提交，访问网站不调用在线翻译服务，也不需要 API Key。

翻译源与译文位于 `tools/i18n/source/` 和 `tools/i18n/translations/`。修改译文后，用 Python 3.10+ 重新生成语言包，再用 Node.js 20+ 检查脚本与运行时行为：

```bash
python tools/i18n/build.py
python tools/verify_site.py
node tools/check-site.mjs
```

构建会先检查全部 9 种译文，再生成 333 个浏览器语言包。缺少内容或改动了链接、代码、图片引用、参数占位符时会失败。维护说明见 [tools/i18n/README.md](./tools/i18n/README.md)。

## GitHub Pages 发布

仓库为 [`xiajiaming/xiajiaming.github.io`](https://github.com/xiajiaming/xiajiaming.github.io)，网站地址为 [https://xiajiaming.github.io/](https://xiajiaming.github.io/)。

在仓库 **Settings → Pages** 中选择 **Deploy from a branch**，分支为 **main**，目录为 **/(root)**。`.nojekyll` 保证静态资源直接发布。每次推送会运行仓库校验工作流；发布状态可以在 **Actions** 和 **Settings → Pages** 中查看。

回退某次修改时，使用 `git revert <commit>` 并推送；Pages 会重新发布回退后的内容。

---

## 📂 目录结构 / Project Structure

```text
.
├── index.html              # 教程导航首页
├── guides/                 # 36 篇交互式分步教程页面
├── assets/
│   ├── google-theme.css    # Google Material 3 / Gemini 浅色与深色样式
│   ├── g-guide.css         # 教程内页基础布局样式
│   ├── g-engine.js         # 分步向导交互与本地进度引擎
│   ├── i18n-core.js        # 10 语言切换与主题切换核心
│   ├── i18n/               # UI 与全部教程的多语言数据包
│   ├── contact-qr.png      # 个人 Telegram 二维码
│   └── guides/             # 教程配套截图资源
├── LICENSE                 # MIT 开源许可证
└── README.md
```

---

## 📄 开源协议 / License

本项目基于 [MIT License](./LICENSE) 开源，欢迎自由访问、学习、下载源码或二次部署。
