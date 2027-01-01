# UI library selection for the SHITBRO rack interface

日期：2027-01-01

## 可证伪主张

选择性移植这些库中与机架结构相容的交互源码，会提升桌面卡片的空间感和移动端的层级反馈，同时保持现有的深色机架方向、低装饰密度、可访问性和首屏性能护栏。

目标对应 `docs/project-goals.md` 的北极星指标“视觉质感评分”和“真实界面验收”。护栏是 `docs/design-principles.md` 的 P1、P2、P3、P4、P6，以及 X4、X5、X6、X7。

## 来源检查

- React Bits 提供可复制源码的动画组件、背景、文字动画和微交互，适合取用单个低成本文本或卡片效果。大面积 Aurora、Sparkles 和全屏背景会破坏 P2。
- Aceternity UI 提供 Motion + Tailwind 的 3D Card Effect、Card Spotlight、Background Beams 等组件。3D Card 的空间反馈适合作品卡片，强光束和 Liquid Glass 会违反 P2/P3。
- Motion Primitives 以 Motion 为基础，提供 copy-paste 的 Text Effect、Tilt、Magnetic 等组件。保留现有 Motion 依赖，适合选择微交互源码，不增加第二套动效运行时。
- Cult UI 通过 shadcn registry 复制源码并拥有本地代码。Halo、shader hero 和玻璃类组件与 P1/P2 冲突，本轮不引入整套 registry 或新的基础组件层。
- Animate UI 是 Radix、Base UI 和 React Aria 的动画原语层，适合后续弹窗和反馈状态。现有原生 dialog 和 Motion 已覆盖本轮范围。
- Libraries.dev 的 Border beam、Liquid metal、Gooey 等组件是独立 React 包。Border beam 可用于极少量状态边缘，但 Liquid metal/Gooey 会把面板推向塑料感，本轮不安装运行时包。

## 实施选择

采用 Aceternity 3D Card 的轻量源码思路，新增本地 `TiltCard`，只在鼠标设备上以小角度透视作品卡片，移动端和减少动态效果模式保持静止。首屏控制台保留机械 patch rail，移除会接近 X4 所禁止的示波器和 VU 表表达。所有新增效果继续使用现有 Motion 和 CSS，避免引入 GSAP、Lenis 或新的运行时依赖。

## Apple HIG 对照

参考 Apple HIG 的 Purpose、Simplicity、Craft、Familiarity 和 Flexibility。首屏移除了右侧 3D 机架、长状态条和身份轮播，把姓名、真实工作说明、两个主要动作、工作信息和数据证明放回同一条阅读路径。内容层使用不透明的标准哑光面板，保留层级和分隔线，没有把 Liquid Glass 式半透明效果铺到内容卡片上。颜色只承担品牌、状态和主要动作三种语义，移动端让工作信息和数据在主内容之后自然堆叠。

Apple HIG 来源：

- https://developer.apple.com/design/human-interface-guidelines/design-principles
- https://developer.apple.com/design/human-interface-guidelines/layout
- https://developer.apple.com/design/human-interface-guidelines/materials
- https://developer.apple.com/design/human-interface-guidelines/typography
- https://developer.apple.com/design/human-interface-guidelines/color

## 后续材质实现修订

静态面板底图直接拉伸会破坏产品摄影的比例和阴影关系。Hero 的桌面版本改为直接挂载 Blender 导出的 `rack-panel-3u.glb`，由 React Three Fiber 负责真实几何和灯光，手机端保留等比静态底图作为降级。这个实现保留了响应式 HTML 文案，同时避免把渲染图片强行拉长。

## 验收方法

- `npm run lint`
- `npm run build`
- 真实浏览器截图覆盖桌面、390px 和 320px
- 滚动检查 Hero、作品卡片和技术模块
- 交互检查移动菜单、锚点、微信弹窗和卡片悬停

**Verdict:** Adapt.
