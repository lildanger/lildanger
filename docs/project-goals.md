# Project Goals

> 最后更新：2026-12-31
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

内容护栏核对：作品 6 个（原 5 个 + 新增《边境开拓者 2》开发中卡片）、技术领域 6 个、报价 4 项、联系渠道 3 个（微信 / 邮件 / GitHub）——全部保留。新增文案「技术声音设计师兼音乐人 / Technical Sound Designer · Music Producer · Audio Programmer」「《边境开拓者》音频负责人 / Game Audio Lead」「《边境开拓者 2》开发者，正在开发中」已写入 Hero 与作品区。

## 修订记录

- 2027-01-01:按老板反馈「保留深色机架风、在原有基础上精修」:去掉发光/流光/渐变字/闪烁等 AI 味装饰,收敛为 1px 细线 + 哑光金属层次 + 克制的琥珀强调;砍掉 Web Audio 合成器模块(不维护);引入 Motion 取代手写动效(轮播、数字滚动、进场、导航 layoutId、滚动进度条);6 个作品卡片换成各自的内容截图封面;头像换成大头照并新增竖版肖像铭牌。移动端 Lighthouse 复测:Performance 99 / Accessibility 100 / Best Practices 100 / SEO 100(TBT 0ms,CLS 0)。
- 2027-01-01:用 better-writing 方法把全站文案过了一遍去 AI 味:去掉「助力、深度融合、极致、硬核、高水准、荣登、沉浸式、无缝融合、前沿领域」等套话和营销腔,改成第一人称、口语化、说人话的介绍;统一中文全角标点;板块标题缩短(核心作品与平台→作品、音频技术与专业研究领域→音频技术、业务合作与报价→合作与报价、欢迎技术交流与业务合作→联系我);微信弹窗与 index.html meta description 同步改写。事实与数据不变;中文字体子集已重建。
- 2027-01-01（材质纹理回退）：材质与质感第一版（拉丝条纹 + 噪点颗粒 + 沉孔拟真螺丝，提交 792edc4）被老板否决——「太丑了这版不要」「纹理用错了」「思路是对的」，已回退到 ea11778；该版的材质特征指标作废。否决项已写入 [docs/design-principles.md](design-principles.md) 的 X1。质感升级方向保留，待老板确认新纹理类型后重做。
- 2027-01-01（细砂铝版回退）：按老板选型试做「阳极氧化细砂铝」（细砂颗粒 PNG + 倒角光照），被判「这个质感很塑料，不行的，拒绝」，已回退到 3ad0c17 的状态；否决项写入 design-principles.md 的 X6。颗粒 / 砂面 / 拉丝类面板纹理全部禁用；当前线上为干净的深色机架风（纯哑光渐变 + 1px 边）。
- 2027-01-01（气质重做）：在老板「这些方向都不对」之后换思路——不再做材质贴图，改从字体与配色下手：中文标题改用宋体（Noto Serif SC 600，实例化子集 131KB，`npm run fonts` 已支持双字体），主色从中性棕黑+芥末黄 → 中性炭黑 #0b0c0e + 信号橙 #ff6a1a（TE 橙），强调色只落在编号/状态点/数字/当前导航。移动端 Lighthouse:99/100/100/100。
- 2027-01-01（气质版回退 · 终版否决）：宋体标题 + 中性炭黑 + 信号橙（提交 b0a6649）被老板否决——「这一版也很差还不如原版」「我也不要这个，杜绝第二次出现这种设计语言」。已整版回退到原版视觉（Noto Sans SC 标题 + 琥珀 #ffb224）；删除 Noto Serif SC 字体与 `scripts/subset-fonts.py` 的宋体支持；该套设计语言写入 [docs/design-principles.md](design-principles.md) 禁止项 X7，并同步修订 P6（字体与主色定死，不得以换字体/换主色提升高级感）。头像大图顺序轮换 + 自动退出功能保留。
