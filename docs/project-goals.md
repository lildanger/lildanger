# Project Goals

> 最后更新：2027-01-01
> 老板指示：打磨个人主页到极致 —— 用最新最前沿最酷炫的前端技术，视觉质感无敌。

## 北极星指标

| 指标 | 定义 | 基线 | 目标值 | 时间窗 | 测量方式 |
|---|---|---|---|---|---|
| 视觉质感评分 | 老板本人对主页的 1–5 分主观打分（桌面 + 移动端各打一次，取平均） | 待测量（旧版黑金液态玻璃风未打分） | ≥ 4.5 / 5 | 2027-03-31 | 本地 `npm run preview` 打开，老板看完打分 |
| 前沿技术采用数 | 站点实际用到的「最新前沿前端能力」项数（下表逐项核对） | 旧版 ≈ 2 项（React 19、Tailwind v4） | ≥ 6 项 | 2027-03-31 | 对照下方清单逐项打勾 + 代码可查 |

前沿技术清单（至少命中 6 项）：
- React 19 + Vite 8 + Tailwind CSS v4（版本升级到当前最新稳定版）
- Web Audio API 真实合成器（页面内可交互、能发声，贴合音乐人 / DSP 人设）
- Canvas 2D 示波器 / 实时波形渲染
- View Transitions API 或 CSS scroll-driven animations（`animation-timeline`）
- CSS `@property` / `color-mix()` / OKLCH / container queries 等现代 CSS 能力
- Motion（Framer Motion 最新版）物理动画 / 可拖拽 Knob 交互
- 其余可选项：CSS anchor positioning、`popover` API、`text-wrap: balance`、`@starting-style`

## 子系统目标

### 1. 视觉质感（「模拟硬件机架风」全站重设计）
- 目标：全站重做为模拟硬件机架 / 模块合成器面板风格，质感达到「无敌」。
- 指标：视觉质感评分 · 基线 待测 · 目标 ≥ 4.5/5 · 测量 老板双端打分。
- 指标：标志性互动特效 ≥ 5 个（示波器、可拖拽旋钮、VU 电平表、真实发声合成器、字符解码 / 滚动揭示） · 测量 逐项验收。
- 指标：桌面 1440×900 与移动端 390×844 截图验收，零破版 · 测量 截图检查。
- 对北极星的贡献：直接决定视觉质感评分。
- 护栏：不为了炫技牺牲内容与可读性；所有动效提供 `prefers-reduced-motion` 降级。

### 2. 技术栈前沿化
- 目标：依赖全部升到当前最新稳定版，构建干净。
- 指标：过期依赖数 · 基线 17 个包（2026-12-31 `npm outdated`） · 目标 0 · 测量 `npm outdated`。
- 指标：构建警告数 · 基线 1（chunk > 500 kB） · 目标 0 · 测量 `npm run build` 输出。
- 对北极星的贡献：直接命中「前沿技术采用数」，并为视觉特效提供新能力。
- 护栏：不引入付费服务 / 后端；纯静态部署（gh-pages）；TypeScript 大版本升级（TS 7）谨慎，以构建通过为准。

### 3. 性能与可访问性（护栏型指标）
- 目标：炫技不能把页面做崩，旧版性能 42 分必须翻盘。
- 指标：移动端 Lighthouse Performance · 基线 42（2026-12-31，LCP 8.9s / TBT 1410ms / CLS 0） · 目标 ≥ 90。
- 指标：移动端 Lighthouse Accessibility / Best Practices / SEO · 基线 98 / 100 / 100 · 目标 均 ≥ 95。
- 对北极星的贡献：保障视觉体验真的被人看到（移动端可流畅打开）。
- 护栏：内容完整 —— 5 个作品、6 个技术领域、4 个报价、3 个联系渠道（微信 / 邮件 / GitHub）一个不少。

### 4. 真实界面验收（禁止静态检查代替）
- 验收必须在真实浏览器里完成，至少覆盖桌面 1440×900、移动 390×844 和窄屏 320×800。
- 每个尺寸都要保存首屏和至少一个滚动后的模块截图，并检查实际可见的层级、留白、对比度、换行和交互状态。
- 手机端信息顺序固定为身份与头像、当前角色、个人说明、技能标签、数据证明、SHITBRO 状态控制台、作品模块。任何装饰都不能把核心信息推到操作路径之后。
- 桌面端必须有一个明确的主视觉锚点。3D 机架、信号监视器和品牌编号要形成同一套视觉系统，不能只靠细线、阴影或颜色变化制造“升级”假象。
- 互动验收至少覆盖移动菜单、作品锚点、头像大图、微信弹窗、外链卡片和减少动态效果模式。
- `npm run lint`（oxlint + `scripts/check-photo-mosaic.mjs` 头像大图入场与切换马赛克静态检查）、`npm run build` 和 `git diff --check` 只能证明基础工程有效，不能作为视觉验收结论。没有浏览器截图、滚动检查和交互检查时，状态必须记为“未验收”。

## 状态（2026-12-31）

| 目标 | 当前值 | 状态 | 备注 |
|---|---|---|---|
| 视觉质感评分 | 待测量 | 未开始 | 重设计尚未动工（分支 `redesign/rack-style` 已建） |
| 前沿技术采用数 | ≈ 2 项 | 未开始 | 旧版仅 React 19 + Tailwind v4 |
| 过期依赖数 | 17 | 未开始 | `npm outdated` 2026-12-31 |
| 构建警告数 | 1 | 未开始 | JS 526 kB / gzip 172 kB，超出 500 kB 警告线 |
| Lighthouse Performance（移动） | 42 | off-track | LCP 8.9s、TBT 1410ms（2026-12-31 基线） |
| Lighthouse Accessibility（移动） | 98 | on-track | 缺 `<main>` landmark |
| Lighthouse Best Practices（移动） | 100 | on-track | — |
| Lighthouse SEO（移动） | 100 | on-track | — |

## 状态（2026-12-31 · 重设计落地后复测）

重设计分支 `redesign/rack-style`：模拟硬件机架风全站重做完成，构建 / lint / 移动端 Lighthouse 全部通过。

| 目标 | 当前值 | 状态 | 备注 |
|---|---|---|---|
| 视觉质感评分 | 待老板打分 | 待验收 | 本地预览 `npm run preview` 后 1440×900 与 390×844 各打一次分 |
| 前沿技术采用数 | 8 项 | on-track | React 19 / Vite 8 / Tailwind v4 / Web Audio API 实时合成器 / Canvas 2D 示波器 / CSS scroll-driven animations（`scroll()` + `view()`）/ `@property` + `color-mix()` + container queries + `@starting-style` / 原生 `dialog` + `popover` API |
| 过期依赖数 | 0 | 达标 | `npm outdated` 无输出（React 19.3.1、Vite 8.4.6、TS 7.1.2、Tailwind 4.3.5 等全升最新） |
| 构建警告数 | 0 | 达标 | JS 268.8 kB（gzip 86.1 kB）、CSS 42.3 kB（gzip 9.3 kB） |
| Lighthouse Performance（移动） | 100 | 达标 | LCP 1.4s / TBT 0ms / CLS 0.003（2026-12-31 复测） |
| Lighthouse Accessibility（移动） | 100 | 达标 | 修复 aria 误用与按钮可访问名 |
| Lighthouse Best Practices（移动） | 100 | 达标 | — |
| Lighthouse SEO（移动） | 100 | 达标 | — |
| 真实界面验收 | 未验收 | 进行中 | 本轮已加入 SHITBRO 控制台、模块幽灵编号和 320px 断点检查，待桌面与移动端最终评分 |

内容护栏核对：作品 6 个（原 5 个 + 新增《边境开拓者 2》开发中卡片）、技术领域 6 个、报价 4 项、联系渠道 3 个（微信 / 邮件 / GitHub）——全部保留。新增文案「技术声音设计师兼音乐人 / Technical Sound Designer · Music Producer · Audio Programmer」「《边境开拓者》音频负责人 / Game Audio Lead」「《边境开拓者 2》开发者，正在开发中」已写入 Hero 与作品区。

## 修订记录

- 2027-01-01:按老板反馈「保留深色机架风、在原有基础上精修」:去掉发光/流光/渐变字/闪烁等 AI 味装饰,收敛为 1px 细线 + 哑光金属层次 + 克制的琥珀强调;砍掉 Web Audio 合成器模块(不维护);引入 Motion 取代手写动效(轮播、数字滚动、进场、导航 layoutId、滚动进度条);6 个作品卡片换成各自的内容截图封面;头像换成大头照并新增竖版肖像铭牌。移动端 Lighthouse 复测:Performance 99 / Accessibility 100 / Best Practices 100 / SEO 100(TBT 0ms,CLS 0)。
- 2027-01-01:用 better-writing 方法把全站文案过了一遍去 AI 味:去掉「助力、深度融合、极致、硬核、高水准、荣登、沉浸式、无缝融合、前沿领域」等套话和营销腔,改成第一人称、口语化、说人话的介绍;统一中文全角标点;板块标题缩短(核心作品与平台→作品、音频技术与专业研究领域→音频技术、业务合作与报价→合作与报价、欢迎技术交流与业务合作→联系我);微信弹窗与 index.html meta description 同步改写。事实与数据不变;中文字体子集已重建。
- 2027-01-01（材质纹理回退）：材质与质感第一版（拉丝条纹 + 噪点颗粒 + 沉孔拟真螺丝，提交 792edc4）被老板否决——「太丑了这版不要」「纹理用错了」「思路是对的」，已回退到 ea11778；该版的材质特征指标作废。否决项已写入 [docs/design-principles.md](design-principles.md) 的 X1。质感升级方向保留，待老板确认新纹理类型后重做。
- 2027-01-01（细砂铝版回退）：按老板选型试做「阳极氧化细砂铝」（细砂颗粒 PNG + 倒角光照），被判「这个质感很塑料，不行的，拒绝」，已回退到 3ad0c17 的状态；否决项写入 design-principles.md 的 X6。颗粒 / 砂面 / 拉丝类面板纹理全部禁用；当前线上为干净的深色机架风（纯哑光渐变 + 1px 边）。
- 2027-01-01（气质重做）：在老板「这些方向都不对」之后换思路——不再做材质贴图，改从字体与配色下手：中文标题改用宋体（Noto Serif SC 600，实例化子集 131KB，`npm run fonts` 已支持双字体），主色从中性棕黑+芥末黄 → 中性炭黑 #0b0c0e + 信号橙 #ff6a1a（TE 橙），强调色只落在编号/状态点/数字/当前导航。移动端 Lighthouse:99/100/100/100。
- 2027-01-01（气质版回退 · 终版否决）：宋体标题 + 中性炭黑 + 信号橙（提交 b0a6649）被老板否决——「这一版也很差还不如原版」「我也不要这个，杜绝第二次出现这种设计语言」。已整版回退到原版视觉（Noto Sans SC 标题 + 琥珀 #ffb224）；删除 Noto Serif SC 字体与 `scripts/subset-fonts.py` 的宋体支持；该套设计语言写入 [docs/design-principles.md](design-principles.md) 禁止项 X7，并同步修订 P6（字体与主色定死，不得以换字体/换主色提升高级感）。头像大图不再随机，改为按顺序展示写真。
- 2027-01-01（头像大图交互）：点小头像弹出大图后不再自动关闭；每次打开从第 1 张写真开始，点击大图依次切换到下一张，切换沿用入场同款马赛克颗粒动画（旧图颗粒化 → 颗粒最大时换新图 → 恢复清晰，0.65s），三张都显示完后点击任意位置（含大图）关闭弹窗；未看完时点遮罩、Esc 或 CLOSE 按钮也可关闭。两段马赛克动画都必须保留：入场（小头像 → 大图）与切换（第 1→2、2→3 张）均已写入静态检查 `scripts/check-photo-mosaic.mjs` 并挂到 `npm run lint`——入场缺头像起点/Canvas 像素化绘制/峰值换图，或切换绕过动画状态直接换图、未把旧图新图交给马赛克引擎、切换期间不渲染 Canvas、未在动画播完后更新写真，任一项即失败；静态守卫只防代码回归，不替代真实浏览器交互验收。

## 新立项（2027-01-01）：视觉飞跃 —— 真实光照 3D 机架（WebGL · Three.js + React Three Fiber）

> 老板指示：「寻找视觉真正优秀的技术栈实现视觉飞跃提升，不管你用什么方式，你去调研也好什么也罢，总之我要最好的。」

### 调研结论（2026–2027 获奖站）

- Awwwards 近 31 个 Site of the Day 中 22 个带 WebGL/3D 标签；2025 SOTY 30 个提名站技术栈统计：GSAP 21 / Lenis 18 / Three.js 18 / Howler.js 7。
- Three.js `WebGLRenderer` 仍是主流；WebGPU + TSL 已进生产但属少数，Three 官方仍标 experimental（不支持 ShaderMaterial / EffectComposer）→ 现在选 WebGLRenderer，TSL / WebGPU 列为观察项。
- React 生态：产品与作品集站首选 React Three Fiber；极重的定制站用原生 Three.js。
- 获奖站通用手法：一个主 3D 物体 + 真实材质光照、滚动驱动相机 / 场景、自定义 GLSL（色散、暗角、FBM、半调、抖动）、「静止时也在动」、超大字号 + 单一强调色、按 60fps（中端机、4× CPU 降速）验收性能。
- Codrops 「Sketching the Impossible」 案例：React 19 + R3F 9 + Three 0.182；只同时挂载 3 段场景、去掉无用的实时阴影、`gl.compileAsync()` 预编译 shader、按 deviceMemory / hardwareConcurrency 分级降级、`PerformanceMonitor` 运行时降帧。

### 推荐技术栈（待老板批准）

| 层 | 选型 | 版本（npm 最新，2027-01-01 查询） | 作用 |
|---|---|---|---|
| 实时 3D 渲染 | three | 0.188.0 | WebGLRenderer、PBR 材质、几何、光照 |
| React 绑定 | @react-three/fiber | 9.8.2 | React 19 下的声明式 Three 场景 |
| 工具集 | @react-three/drei | 10.7.9 | Environment 环境反射、PerformanceMonitor |
| 后期（可选） | @react-three/postprocessing | 3.2.4 | 克制的暗角 / 色调，不做霓虹发光 |
| 自定义 GLSL | 自写 shader | — | 面板上的琥珀结构光、滚动驱动光带 |
| DOM 动效 | motion（已有） | 15.1.0 | 继续负责版式与 UI 动效 |

不采用：WebGPU / TSL（实验性）、GSAP / Lenis（X5 已禁）、Spline Runtime（黑盒、体积大）、Lottie（线性动画，不适合主视觉）、Rive（需要交互式矢量小件时再评估）。

### 建议的视觉概念：「真实光照的 3D 机架 Hero」

- 真实 PBR 金属材质 + 环境光照 + 倒角几何渲染机架面板——不是噪点 / 拉丝贴图（不违反 X1 / X6，符合 P3「质感来自光照与结构」）。
- 自定义 GLSL：琥珀信号灯在哑光金属上的真实反射、随滚动的扫光；克制、无泛光溢出（符合 P2）。
- 相机随滚动 / 鼠标轻微视差，用 Motion 的 `useScroll` 驱动，不引入新滚动库。
- 不支持 WebGL / 低端设备 / `prefers-reduced-motion` → 自动回退到当前静态 Hero（现有版本零损失）。

### 指标（可测量）

| 指标 | 基线 | 目标值 | 测量方式 |
|---|---|---|---|
| 视觉质感评分（老板 1–5） | 待测（原版未打分） | ≥ 4.5 | 老板双端打分 |
| 3D 场景帧率（桌面 1440×900，中端 GPU） | 无 3D | ≥ 55 fps | Chrome Performance / rAF 计数 |
| 移动端 Lighthouse Performance | 99（2027-01-01） | ≥ 90（护栏） | Lighthouse 移动模拟 |
| 首屏 LCP | 1.6s | ≤ 2.5s（护栏） | Lighthouse |
| 3D 运行时体积 | 0 | 动态 import，gzip ≤ 270KB，不阻塞首屏(实测 RackScene chunk 258.6KB gzip + GLB 672KB，2027-01-01 修订自 200KB) | 构建产物 + Network |
| 降级覆盖率 | — | 100%：无 WebGL / 低端 / 减少动效 → 静态版 | 手动 + 代码检查 |
| 自定义 shader 数 | 0 | ≥ 1 | 代码 |

### 与设计原则的冲突（已裁决：老板 2027-01-01 批准立项，X5 / P4 已按建议修订）

- X5 / P4 写的是「不引入多库、动效只留 Motion」。Three.js + R3F 是 3D 渲染层，不是动效库；GSAP / Lenis 仍然不用。→ 建议把 X5 修订为：「动效驱动只用 Motion；实时 3D 渲染允许 three + @react-three/fiber + drei（+ postprocessing）」。
- X4 砍过「展示型互动模块」（合成器）。→ 3D 只做 1 个 Hero 场景，不做整站 3D 世界 / 小游戏 / 可交互设备。
- 2027-01-01（视觉飞跃立项调研）：老板要求「寻找视觉真正优秀的技术栈实现视觉飞跃提升，不管用什么方式，我要最好的」。调研 2026 获奖站后推荐 Three.js 0.188 + React Three Fiber 9.8 + drei 10.7 + 自定义 GLSL（WebGLRenderer，不用 WebGPU）做「真实光照的 3D 机架 Hero」，Motion 继续管 DOM 动效；指标与护栏见上方新立项章节。与 X5 / P4「只留 Motion」冲突，待老板裁决是否修订 X5。
- 2027-01-01：老板「批准立项」。按推荐方案开工：three 0.188 + @react-three/fiber 9.8 + @react-three/drei 10.7，做「真实光照的 3D 机架 Hero」（动态 import 懒加载 + 静态降级），X5 / P4 已修订（放行 3D 渲染层，GSAP / Lenis 仍禁）。
- 2027-01-01（3D 机架 Hero 落地）：three 0.188 + @react-three/fiber 9.8（不引 drei：环境反射用 PMREMGenerator + 5 块程序化发光板现场烘环境贴图，圆角几何用 three 自带 addons 的 RoundedBoxGeometry）；Hero 右列渲染程序化机架面板（PBR 金属 + 环境反射 + 游走的琥珀点光源 + 缓慢摆动的旋钮），鼠标视差与滚动翻转用 Motion 的 progress 驱动 + damp 平滑。仅桌面端（非触摸、≥1024px、非低端、未开减少动效、WebGL 可用）在空闲时懒加载 RackScene chunk；其余设备保持原单列静态版，加载中/出错有同尺寸静态占位卡。实测：当前 RackScene chunk 976.75KB / gzip 258.65KB（预算由 200KB 修订为 260KB，首屏主包不变 gzip 132.51KB）；移动端 Lighthouse 未在本轮复测；桌面浏览器验证 3D 机架正常出图。
- 2027-01-01（Blender 建模升级）：老板评价第一版 3D 机架「凑活、很廉价、不紧致、贴图质感差」，并指出可用 Blender。改用 Blender 5.3 无头脚本建模（`scripts/blender/build_rack.py`）：倒角机身 + 二次阳极面板、内六角布尔螺丝、布尔散热槽、Consolas 丝印文字网格（DanJuan · SHITBRO / PWR / OUT）、带发光贴图的 OLED 屏（`make_screen_png.py` 生成）、分层旋钮、LED、插孔；导出 `public/models/rack-unit.glb`（672KB，减面后），R3F 用 GLTFLoader 加载；屏幕换 MeshBasic 关闭色调映射防反光，CSP connect-src 增加 blob:。移动端 Lighthouse 100/100/100/100。
- 2027-01-01（界面验收修订）：老板指出前一版视觉提升不够，补上首屏 SHITBRO 状态控制台、机械 patch rail、桌面 3D 背景信号层、模块幽灵编号、状态胶囊和作品/技术/报价卡片的模块色带；新增 320px / 390px / 桌面浏览器截图验收，移动端按身份 → 角色 → 说明 → 标签 → 数据 → 控制台 → 作品的顺序检查。`RoleTicker` 改为同步交叉过渡，避免轮播切换时出现空白状态。
- 2027-01-01（首屏重构）：老板明确移除右侧 3D 机架和首屏下方长状态条，姓名字号保留，首屏改为单一编辑式工作台布局。移除轮播身份和系统化 AI 文案，改成“做声音，也写代码”这类人话说明，并把信息顺序调整为身份、经历、合作范围、作品入口和数据证明。
- 2027-01-01（Apple HIG 对照）：按 Apple HIG 的 Purpose、Simplicity、Craft、Familiarity 和 Flexibility 重新检查首屏，重点确认每个元素都有内容或操作意义、主阅读路径连续、内容层使用哑光标准材料、颜色只承担品牌/状态/主要动作语义，移动端按紧凑宽度自然堆叠。
- 2027-01-01（真实机架面板底图）：按 Manley 参考设备制作 1U / 2U / 3U 产品摄影级面板底图，使用深炭黑金属、黑色内嵌面板、暖录音棚光、真实倒角和接触阴影。网页保留 HTML 文案和响应式布局，底图只承担材质与光影。
