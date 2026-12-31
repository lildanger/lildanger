# 项目技术栈与结构指南 (Project Stack & Structure Guide)

本项目是独立音乐制作人及全栈软件开发者 **党俊源 (蛋卷 / LILDANGER)** 的个人品牌作品集网站。
全站采用 **模拟硬件机架风 (Eurorack / 模拟合成器面板)** 视觉语言:金属面板、十字螺丝、LED 指示灯、可拖拽旋钮、Canvas 示波器、VU 电平表与一台真实发声的 Web Audio 合成器。

---

## 核心技术栈 (Tech Stack)

### 1. 前端框架与语言
- **React 19.3** — 并发特性 + React 19 原生支持 `popover` 等新属性
- **TypeScript 7.1** — 严格类型;TS 7 已移除 `baseUrl`,`paths` 直接用相对路径
- **Vite 8.4** — 构建与开发服务器(`base: "/"`,站点部署在根路径 `bro.bajibaji.party`)

### 2. 样式与现代 CSS
- **Tailwind CSS 4.3** (`@tailwindcss/postcss`) — 通过 `@theme` 定义字体与品牌色
- **CSS `@property`** — 可动画旋边角度 `--sheen-angle`(示波器外框流光)
- **CSS scroll-driven animations** — `animation-timeline: scroll()`(顶部进度条)与 `view()`(板块进场)
- **CSS `@starting-style`** — 原生 `<dialog>` 弹窗打开过渡
- **CSS `color-mix()` / container queries / `content-visibility`** — 配色派生、容器查询、离屏跳帧渲染
- **原生 `<dialog>` + `popover` API** — 微信二维码弹窗与移动端菜单(自带焦点管理与 Esc 关闭)

### 3. 音频与可视化
- **Web Audio API** — `src/lib/synth.ts` 手写减法合成器:双振荡器 → 低通滤波 → 波形整形失真 → 主音量 → 分析器 → 输出
- **Canvas 2D** — `Oscilloscope.tsx` 实时示波器:接入 `AnalyserNode` 画真实波形,未发声时画模拟波形
- **可拖拽旋钮 / LED 电平表** — `Knob.tsx`(支持鼠标 / 触摸 / 键盘)、`VuMeter.tsx`(读取真实 RMS)

### 4. 字体(全部自托管,无第三方请求)
| 用途 | 字体 | 文件 |
|---|---|---|
| 标题 / 英文 | Sora (可变 600–800) | `src/assets/fonts/sora-var.woff2` |
| 正文 | Geist (可变 400–600) | `src/assets/fonts/geist-var.woff2` |
| 等宽 / 丝印 | Geist Mono (可变 400–600) | `src/assets/fonts/geist-mono-var.woff2` |
| 中文 | Noto Sans SC (页面用字子集, 可变 100–900) | `src/assets/fonts/noto-sans-sc-subset.woff2` |

> 中文子集只包含页面实际用到的 ~600 个汉字;新增中文文案后需重新子集化(见文末命令)。

### 5. 质量保证与部署
- **Oxlint 1.100** — 0 警告
- **Lighthouse 移动端**:Performance / Accessibility / Best Practices / SEO **四项 100**
- **Cloudflare Workers(静态资源)+ Wrangler 4.177** — `wrangler.jsonc` 指向 `dist/`,自定义域名 `bro.bajibaji.party`;`npm run deploy` 一条命令构建并发布

---

## 项目结构

```text
lildanger/
├── docs/
│   └── project-goals.md          # 可测量的项目目标与基线/现状
├── public/
│   ├── favicon.svg
│   ├── robots.txt                 # 允许抓取 + sitemap 地址
│   └── sitemap.xml                # 站点地图
├── src/
│   ├── assets/
│   │   ├── avatar.webp           # 方形大头照(首屏头像)
│   │   ├── wechat.png            # 微信二维码(弹窗打开时才加载)
│   │   └── fonts/                # 自托管字体(见上表)
│   ├── components/rack/          # 机架风组件库
│   │   ├── CountUp.tsx           # 进视口滚动的数字读数
│   │   ├── DecodeText.tsx        # 终端解码式身份轮播
│   │   ├── Knob.tsx              # 可拖拽旋钮(role=slider, 键盘可调)
│   │   ├── Led.tsx               # 琥珀 / 绿 / 红指示灯
│   │   ├── Oscilloscope.tsx      # Canvas 2D 示波器
│   │   ├── RackHeader.tsx        # 顶部机架导航(滚动 LED 点亮 + popover 移动菜单)
│   │   ├── RackPanel.tsx         # 标准机架面板(螺丝 + 型号丝印 + 状态灯)
│   │   ├── Screw.tsx             # 十字螺丝
│   │   ├── SynthModule.tsx       # 合成器模块(旋钮 + 示波器 + VU + 试听键)
│   │   ├── VuMeter.tsx           # 双通道 LED 电平表
│   │   └── WechatDialog.tsx      # 原生 dialog 微信二维码弹窗
│   ├── lib/
│   │   ├── motion.ts             # prefers-reduced-motion 判断
│   │   └── synth.ts              # Web Audio 减法合成器引擎
│   ├── App.tsx                   # 页面组装(数据 + 板块)
│   ├── index.css                 # Tailwind v4 主题 + 机架风样式 + @font-face
│   └── main.tsx
├── index.html                    # CSP / SEO meta(已收紧为纯 self)
├── wrangler.jsonc                # Cloudflare Workers 配置(静态资源 + 自定义域名)
├── .node-version                 # 固定 Node 22(Cloudflare 构建环境)
├── package.json
├── tsconfig*.json
├── scripts/subset-fonts.py       # 中文字体子集生成脚本
└── vite.config.ts
```

---

## 性能设计要点

- **分阶段挂载**:Hero 先渲染,下方 4 个板块用 `requestIdleCallback` 逐个挂载,消除长任务(TBT 从 1410ms → 0ms)。
- **首屏后无阻塞动画**:示波器 30fps 上限、廉价双层描边辉光代替 `shadowBlur`;`@property` 流光只在合成器通电后运行。
- **`content-visibility: auto`**:离屏板块跳过渲染与布局。
- **字体自托管**:去掉 Google Fonts 约 900ms 的阻塞链路;`font-display: swap`。
- **图片**:头像 1.1MB PNG → 8.7KB WebP;二维码仅在打开弹窗时加载。
- **可访问性**:`<main>` 地标、跳转链接、完整 aria 属性、原生 dialog/popover 焦点管理、`prefers-reduced-motion` 全局降级。

---

## 常用命令

```bash
npm run dev        # 本地热更新开发
npm run build      # tsc -b 类型检查 + Vite 生产构建 (dist/)
npm run lint       # oxlint
npm run preview    # 本地预览生产包
npm run deploy     # 构建并通过 wrangler 发布到 Cloudflare Workers(bro.bajibaji.party)
```

### 部署(Cloudflare Workers)

- 配置文件 `wrangler.jsonc`:`assets.directory = ./dist`,`not_found_handling = single-page-application`,路由 `bro.bajibaji.party`(`custom_domain: true`,域名需托管在同一 Cloudflare 账号)。
- Cloudflare 控制台(Workers 构建)填写:**构建命令** `npm run build`、**部署命令** `npx wrangler deploy`(或仓库脚本 `npm run deploy`);Node 版本由 `.node-version`(22)指定。
- 本地手动发布:`npx wrangler login` 后 `npm run deploy`。
- GitHub Pages 已停用(原 `gh-pages` 分支与 workflow 不再使用)。

### 中文字体子集重生成(新增中文文案后)

```bash
npm run fonts   # = python scripts/subset-fonts.py,需 fonttools + brotli
```

脚本会自动收集 `src/` 与 `index.html` 中出现的全部字符,重新生成 `src/assets/fonts/noto-sans-sc-subset.woff2`;完整字体缓存于 `.font-cache/`(已 gitignore)。
