# 项目技术栈与结构指南 (Project Stack & Structure Guide)

本项目是独立音乐制作人及全栈软件开发者 **党俊源 (蛋卷 / LILDANGER)** 的个人品牌作品集网站。
全站采用 **模拟硬件机架风** 视觉语言(深色哑光金属面板、十字螺丝、LED 指示灯、丝印编号),并做过「去 AI 味」精修:去掉发光、流光、渐变字等喧闹效果,只保留 1px 细线、材质层次与单一琥珀强调色。

---

## 核心技术栈

### 1. 框架与语言
- **React 19.3** — React 19 原生支持 `popover` 等新属性
- **TypeScript 7.1** — 严格类型;TS 7 已移除 `baseUrl`,`paths` 用相对路径
- **Vite 8.4** — 构建与开发服务器(`base: "/"`,站点部署在根路径 `bro.bajibaji.party`)

### 2. 动效:Motion(motion/react 15)
全站动效只用一个库,一条 spring(`stiffness 300 / damping 30 / mass 1`)`<MotionConfig reducedMotion="user">` 自动尊重系统「减少动态效果」。

| 位置 | 效果 | API |
|---|---|---|
| Hero 左栏 | 逐项 70ms 错开上浮 | `variants` + `staggerChildren` |
| 板块 / 卡片 | 进视口淡入上浮,只播一次 | `whileInView` + `viewport={{ once: true }}` |
| 数字读数 | 2亿+ / 1.8万+ / 10+ 滚到位 | `useInView` + `useMotionValue` + `animate` + `useTransform` |
| 身份轮播 | 一句淡出上移、下一句淡入 | `AnimatePresence mode="wait"` |
| 顶部导航 | 当前板块下划线滑动切换 | `layoutId="nav-underline"` |
| 阅读进度条 | 顶部 2px 琥珀线 | `useScroll` + `useSpring` |
| 按钮 / 卡片 | 按压回弹、悬停上浮 | `whileHover` / `whileTap` |

### 3. 样式与现代 CSS
- **Tailwind CSS 4.3** — `@theme` 定义字体与机架配色
- **原生 `<dialog>` + `@starting-style`** — 微信二维码弹窗进入过渡
- **原生 `popover` API** — 移动端导航菜单
- **`content-visibility: auto`** — 离屏板块跳帧渲染
- **`color-mix()` / `mask-image`** — 顶部微光与跑马灯渐隐

### 4. 字体(全部自托管,无第三方请求)
| 用途 | 字体 | 文件 |
|---|---|---|
| 标题 / 英文 | Sora (可变 600–800) | `src/assets/fonts/sora-var.woff2` |
| 正文 | Geist (可变 400–600) | `src/assets/fonts/geist-var.woff2` |
| 等宽 / 丝印 | Geist Mono (可变 400–600) | `src/assets/fonts/geist-mono-var.woff2` |
| 中文 | Noto Sans SC (页面用字子集) | `src/assets/fonts/noto-sans-sc-subset.woff2` |

> 新增中文文案后跑 `npm run fonts` 重新子集化(脚本:`scripts/subset-fonts.py`,需要 fonttools + brotli)。

### 5. 质量与部署
- **Oxlint 1.100** — 0 警告
- **Lighthouse 移动端**:Performance 99 · Accessibility 100 · Best Practices 100 · SEO 100
- **Cloudflare Workers(静态资源)+ Wrangler 4** — `wrangler.jsonc` 指向 `dist/`,自定义域名 `bro.bajibaji.party`,`.node-version` 固定 Node 22

### 6. 实时 3D:Hero 机架(three 0.188 + React Three Fiber 9.8 + Blender 5.3 建模)
- **建模**:`scripts/blender/build_rack.py` 用 Blender 5.3 无头建模(倒角机身、二次阳极面板、内六角螺丝、布尔散热槽、丝印文字网格、OLED 屏、旋钮、LED、插孔),导出 `public/models/rack-unit.glb`(约 670KB);屏幕贴图由 `scripts/blender/make_screen_png.py`(PIL)生成。
- **渲染**:`src/components/rack/RackScene.tsx`(React.lazy 动态 import + `GLTFLoader`);PMREM + 5 块发光板现场烘环境反射;一盏游走琥珀点光;鼠标视差 + 滚动翻转(读取 Motion 的滚动进度);屏幕换成 MeshBasic 并关闭色调映射保持琥珀色;`AdaptiveQuality` 开场帧率看门狗(低帧率把 DPR 降到 1)。
- **降级**:`src/lib/webgl.ts` 的 `canRun3D()` 判定(桌面指针设备、≥1024px、硬件并发/内存 > 4、未开 reduced-motion、WebGL 可用);桌面端不满足 / 加载中 / 出错 → SHITBRO 信号监视器静态模块，手机端保持单列内容优先布局。移动端 Lighthouse 不走 3D。

---

## 项目结构

```text
lildanger/
├── docs/project-goals.md          # 可测量的项目目标与基线/现状
├── public/
│   ├── favicon.svg
│   ├── models/rack-unit.glb       # Blender 建模的 Hero 3D 机架面板
│   ├── robots.txt                 # 允许抓取 + sitemap 地址
│   └── sitemap.xml
├── scripts/
│   ├── subset-fonts.py            # 中文字体子集生成脚本 (npm run fonts)
│   ├── check-photo-mosaic.mjs     # 静态回归检查:小头像→大图入场马赛克 + 三张写真切换马赛克都必须保留 (npm run lint)
│   └── blender/
│       ├── build_rack.py          # Blender 5.3 无头建模 → public/models/rack-unit.glb
│       └── make_screen_png.py     # OLED 屏贴图(PIL)
├── src/
│   ├── data/
│   │   └── site.tsx               # 站点内容、作品、技术和报价数据
│   ├── assets/
│   │   ├── avatar.webp            # 方形大头照(首屏头像)
│   │   ├── photos/                # 3 张写真(点小头像弹出大图,点大图看下一张,三张看完点任意位置关闭)
│   │   ├── wechat.png             # 微信二维码(弹窗打开时才加载)
│   │   ├── works/                 # 6 个作品卡片的封面截图(16:10 WebP)
│   │   └── fonts/                 # 自托管字体
│   ├── components/
│   │   ├── Reveal.tsx             # whileInView 淡入上浮包装
│   │   ├── RoleTicker.tsx         # 身份轮播 (AnimatePresence)
│   │   └── rack/                  # 机架风组件库
│   │       ├── CountUp.tsx        # Motion 驱动的数字读数
│   │       ├── ContentCards.tsx   # 作品、技术和报价卡片
│   │       ├── HeroConsole.tsx    # 首屏 SHITBRO 状态控制台与频谱条
│   │       ├── Led.tsx            # 指示灯
│   │       ├── PhotoDialog.tsx    # 点小头像:Canvas 马赛克变形到大图(小→大→小颗粒),点大图以马赛克颗粒切换下一张,三张看完后点任意位置关闭
│   │       ├── RackScene.tsx      # Hero 3D 机架:加载 GLB + 环境反射 + 点光 + 视差/翻转
│   │       ├── RackSceneFallback.tsx # WebGL 降级的 SHITBRO 信号监视器
│   │       ├── RackHeader.tsx     # 顶部机架导航(layoutId 下划线 + popover 移动菜单)
│   │       ├── RackPanel.tsx      # 标准机架面板(螺丝 + 丝印 + 状态灯 + 进视口动效)
│   │       ├── Screw.tsx          # 十字螺丝
│   │       └── WechatDialog.tsx   # 原生 dialog 微信二维码弹窗
│   ├── lib/
│   │   ├── motion.ts              # SPRING / EASE_OUT / fadeUp / stagger 预设
│   │   ├── photos.ts              # 3 张写真列表
│   │   └── webgl.ts               # canRun3D():3D 场景启用条件判定
│   ├── App.tsx                    # 页面组装(状态 + 板块)
│   ├── index.css                  # Tailwind v4 主题 + 机架风样式 + @font-face
│   └── main.tsx
├── index.html                     # CSP / SEO meta(纯 self)
├── wrangler.jsonc                 # Cloudflare Workers 配置
├── .node-version                  # Node 22
├── package.json
├── tsconfig*.json
└── vite.config.ts
```

---

## 性能设计要点

- **语义完整挂载**:四个板块首屏即进入 DOM，保证锚点导航、搜索抓取和键盘访问稳定；离屏模块使用 `content-visibility: auto` 跳过不必要的布局与绘制。
- **懒加载**:作品封面 `loading="lazy"`;二维码仅在打开弹窗时加载。
- **字体自托管**:`font-display: swap`,去掉第三方字体请求;中文只打包页面用到的 ~660 个字。
- **`content-visibility: auto`**:离屏板块跳过渲染与布局。
- **可访问性**:`<main>` 地标、跳转链接、完整 aria 属性、原生 dialog/popover 焦点管理、Motion `reducedMotion="user"` + CSS `prefers-reduced-motion` 降级。

---

## 常用命令

```bash
npm run dev        # 本地热更新开发
npm run build      # tsc -b 类型检查 + Vite 生产构建 (dist/)
npm run lint       # oxlint + 头像大图马赛克静态检查 (scripts/check-photo-mosaic.mjs)
npm run fonts      # 重新生成中文字体子集
npm run preview    # 本地预览生产包
npm run deploy     # 构建并通过 wrangler 发布到 Cloudflare Workers
```

### 部署(Cloudflare Workers)

- `wrangler.jsonc`:`assets.directory = ./dist`,`not_found_handling = single-page-application`,路由 `bro.bajibaji.party`(`custom_domain: true`,域名需托管在同一 Cloudflare 账号)。
- Cloudflare 控制台(Workers 构建):**构建命令** `npm run build`、**部署命令** `npx wrangler deploy`;Node 版本由 `.node-version`(22)指定。
- 本地手动发布:`npx wrangler login` 后 `npm run deploy`。
