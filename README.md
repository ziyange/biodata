# 张子扬 · 个人主页

一个用极简单页呈现的个人主页——可作为简历、GitHub 仓库首页的"个人门面"。纯静态 HTML/CSS/JS，零构建步骤。

## 本地预览

直接双击 `index.html` 即可在浏览器打开；或起一个本地服务器：

```bash
python -m http.server 8765
# 访问 http://localhost:8765/
```

## 自定义内容

所有内容集中在 **[`assets/js/data.js`](assets/js/data.js)**，改这一个文件就能完成"换皮"：

- **个人信息**：`profile`（姓名、角色、所在地、状态、自我介绍）
- **工作经历**：`experiences`（数组，按时间倒序）
- **项目**：`projects`（数组；点击卡片展开详情）
- **技能**：`skills`（分组对象）
- **联系方式**：`links`（图标可选 `mail` / `github` / `wechat` / `document` / `linkedin` / `twitter` / `external`）

替换 `assets/images/favicon.svg`、`og.svg`、`avatar.svg` 即可换整套视觉资产。

## 文件结构

```
index.html
assets/
├── css/
│   ├── tokens.css       设计变量（颜色 / 字体 / 间距 / 动效曲线）
│   ├── base.css         reset + 排版基础（含中文排版优化）
│   ├── animations.css   关键帧 + 滚动揭示
│   └── components.css   所有 UI 组件
├── js/
│   ├── data.js          站点内容（**最常改的一个文件**）
│   └── main.js          渲染 / 滚动揭示 / 主题切换 / 展开交互 / 微信气泡
└── images/
    ├── favicon.svg
    ├── og.svg           Open Graph 分享图
    └── avatar.svg
```

## 设计要点

- **字体**：Fraunces / DM Sans（英文）+ Noto Serif SC / Noto Sans SC（中文）
- **配色**：暖白底 `#fafaf7` + 炭黑 `#0d0d0c` + 暖橙强调色 `#ff5a1f`，支持完整暗色主题
- **排版**：1200px 容器上限，120px+ 章节间距，不对称编辑感
- **动效**：滚动揭示、错峰首屏、项目平滑展开（grid-rows 0fr→1fr 技巧）、View Transitions 主题切换
- **可访问性**：尊重 `prefers-reduced-motion`，键盘可达，对比度 AA

## 部署

扔到任何静态托管即可：

- **GitHub Pages**：`main` 分支 → Settings → Pages
- **Vercel / Netlify / Cloudflare Pages**：导入仓库，无须 build 命令

## 浏览器

最新两版 Chrome / Edge / Firefox / Safari。View Transitions API 在旧浏览器自动降级到 CSS 过渡。
