import { Component, lazy, Suspense, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Mail } from "lucide-react";
import { motion, MotionConfig, useScroll, useSpring } from "motion/react";
import avatarImg from "@/assets/avatar.webp";
import { RoleTicker } from "@/components/RoleTicker";
import { CountUp } from "@/components/rack/CountUp";
import { PricingCard, TechCard, WorkCard } from "@/components/rack/ContentCards";
import { HeroConsole } from "@/components/rack/HeroConsole";
import { Led } from "@/components/rack/Led";
import { PhotoDialog } from "@/components/rack/PhotoDialog";
import { RackHeader } from "@/components/rack/RackHeader";
import { RackPanel } from "@/components/rack/RackPanel";
import { RackSceneFallback } from "@/components/rack/RackSceneFallback";
import { PanelScrews } from "@/components/rack/Screw";
import { WechatDialog } from "@/components/rack/WechatDialog";
import {
  PROJECTS,
  PRICING_CARDS,
  ROLES,
  SKILL_TAGS,
  STATS,
  TECH_CARDS,
  TECH_STACK,
} from "@/data/site";
import { fadeUp, stagger } from "@/lib/motion";
import { PHOTOS } from "@/lib/photos";
import { canRun3D } from "@/lib/webgl";

// Hero 3D 机架场景按需加载:动态 import 成独立 chunk,不阻塞首屏
const RackScene = lazy(() => import("@/components/rack/RackScene"));

/* ---------- 自绘 SVG 图标(GitHub / 微信) ---------- */

const GithubIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" className={className} aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </svg>
);

const WechatIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" className={className} aria-hidden="true">
    <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z" />
  </svg>
);

const YEAR = new Date().getFullYear();

const VIEWPORT_ONCE = { once: true, margin: "0px 0px -8% 0px" } as const;

/* ---------- 页面 ---------- */


/** 3D 场景抛错(如 WebGL 上下文丢失)时回退静态占位,不让整页崩 */
class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function App() {
  const [showWechat, setShowWechat] = useState(false);
  const [showPhoto, setShowPhoto] = useState(false);
  // 每次点小头像按顺序换下一张写真(不随机):-1 起步,第一次点击落到第 0 张
  const [photoIndex, setPhotoIndex] = useState(-1);
  const [photoOrigin, setPhotoOrigin] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  // Hero 3D 机架场景:首屏渲染判定资格,空闲后再加载 chunk
  const [can3d] = useState(() => canRun3D());
  const [show3d, setShow3d] = useState(false);

  useEffect(() => {
    if (!can3d) return;
    type Idle3DWindow = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const w = window as Idle3DWindow;
    let idleId: number | undefined;
    let timeoutId: number | undefined;
    const run = () => setShow3d(true);
    if (typeof w.requestIdleCallback === "function") idleId = w.requestIdleCallback(run, { timeout: 1500 });
    else timeoutId = window.setTimeout(run, 300);
    return () => {
      if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [can3d]);

  // 顶部阅读进度:useScroll → useSpring,2px 琥珀线
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 300, damping: 30, mass: 1, restDelta: 0.001 });

  useEffect(() => {
    // 预热写真资源，打开大图时马赛克动画不会被图片解码阻塞。
    PHOTOS.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 300, damping: 30, mass: 1 }}>
      <div className="relative min-h-screen overflow-x-clip">
        <motion.div
          className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-amber"
          style={{ scaleX: progress }}
          aria-hidden="true"
        />

        {/* 两侧机架导轨(宽屏可见) */}
        <div className="rack-rail rack-rail-left hidden xl:block" aria-hidden="true" />
        <div className="rack-rail rack-rail-right hidden xl:block" aria-hidden="true" />

        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[70] focus:rounded focus:bg-amber focus:px-3 focus:py-1.5 focus:text-sm focus:font-semibold focus:text-black"
        >
          跳到主要内容
        </a>

        <RackHeader />

        <main id="main" className="relative z-10 mx-auto w-full max-w-7xl space-y-8 px-4 pt-20 sm:space-y-12 sm:px-7 sm:pt-24 lg:space-y-16">
          {/* ============ HERO ============ */}
          <section id="home" aria-label="个人简介" className="scroll-mt-24">
            <div className="rack-panel hero-panel relative overflow-hidden px-5 pb-7 pt-9 sm:px-9 sm:pb-9 sm:pt-10 lg:px-11">
              <PanelScrews />
              <div className="hero-ghost" aria-hidden="true">SHITBRO</div>
              <div className="hero-readout silk" aria-hidden="true">SYS 01 / 48K / 24B</div>
              <div className="grid items-center gap-8 lg:grid-cols-[1.06fr_0.94fr] lg:gap-10">
                <div className="mx-auto w-full max-w-3xl lg:mx-0">
                <motion.div variants={stagger} initial="hidden" animate="show" className="min-w-0">
                  <motion.div variants={fadeUp} className="hero-topline flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <span className="silk text-amber">SHITBRO / PERSONAL RACK</span>
                    <span className="silk flex items-center gap-1.5">
                      <Led color="green" />
                      ON AIR
                    </span>
                  </motion.div>

                  <motion.div variants={fadeUp} className="hero-identity mt-6 flex items-center gap-4 sm:mt-8 sm:gap-6">
                    <button
                      type="button"
                      onClick={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        setPhotoOrigin({ x: r.x, y: r.y, w: r.width, h: r.height });
                        setPhotoIndex((i) => (i + 1) % PHOTOS.length);
                        setShowPhoto(true);
                      }}
                      aria-label="查看谢补柔的大图"
                      className="crt-glass relative h-24 w-24 shrink-0 cursor-zoom-in p-[3px] outline-offset-4 transition-transform duration-300 hover:scale-[1.04] sm:h-28 sm:w-28"
                    >
                      <img
                        src={avatarImg}
                        alt="谢补柔 DanJuan 的头像"
                        width={420}
                        height={420}
                        fetchPriority="high"
                        className="h-full w-full rounded-md object-cover"
                      />
                    </button>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-rack-dim max-[380px]:text-[9px] max-[380px]:tracking-[0.08em] sm:text-[11px]">
                        Technical Sound Designer
                        <br />
                        · Music Producer · Audio Programmer
                      </p>
                      <p className="mt-1.5 font-heading text-base font-semibold tracking-wide text-rack-ink max-[380px]:text-[14px] max-[380px]:tracking-normal sm:text-lg">
                        技术声音设计师兼音乐人
                      </p>
                    </div>
                  </motion.div>

                  <motion.h1
                    variants={fadeUp}
                    id="hero-title"
                    className="mt-7 font-heading text-[4.5rem] font-bold leading-[0.9] tracking-[-0.055em] text-rack-ink sm:mt-8 sm:text-8xl lg:text-[7rem]"
                  >
                    谢补柔
                  </motion.h1>
                  <motion.p variants={fadeUp} className="mt-2 font-mono text-sm font-medium tracking-[0.46em] text-amber sm:text-base">
                    DanJuan
                  </motion.p>

                  {/* 身份轮播屏 */}
                  <motion.div variants={fadeUp} className="mt-6 flex min-h-[50px] items-center gap-3 border-y border-white/[0.08] px-1 py-3 sm:mt-7">
                    <span aria-hidden="true" className="font-mono text-sm text-amber">
                      &gt;
                    </span>
                    <RoleTicker
                      roles={ROLES}
                      className="font-mono text-[13px] font-medium leading-snug text-amber-hi sm:text-[15px]"
                    />
                  </motion.div>

                  <motion.p variants={fadeUp} className="mt-6 max-w-2xl text-sm leading-[1.9] text-rack-dim sm:mt-7 sm:text-[15px]">
                    我是技术声音设计师兼音乐人。从小写代码，做音乐也十多年了。《边境开拓者》的音频负责人，现在在开发《边境开拓者 2》。
                    <span className="text-rack-ink">
                      {" "}
                      代码这边做 Audio Programmer 和全栈开发；音乐这边，是全网播放 2 亿+ 的独立音乐人、混音师和游戏音频总监。
                    </span>
                  </motion.p>

                  <motion.ul variants={fadeUp} className="mt-5 flex flex-wrap gap-2" aria-label="技能标签">
                    {SKILL_TAGS.map((tag) => (
                      <li
                        key={tag}
                        className="flex items-center gap-2 rounded-sm border border-white/[0.08] bg-black/25 px-3 py-2 font-mono text-[10px] tracking-[0.08em] text-rack-dim transition-colors hover:border-amber/35 hover:text-amber-hi"
                      >
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber/70" />
                        {tag}
                      </li>
                    ))}
                  </motion.ul>

                  <motion.dl variants={fadeUp} className="mt-8 grid grid-cols-3 gap-0 border-y border-white/[0.08] py-4 sm:mt-9 sm:py-5" aria-label="关键数据">
                    {STATS.map((stat) => (
                      <div key={stat.label} className="flex flex-col-reverse border-r border-white/[0.08] px-2 first:pl-0 last:border-r-0 sm:px-5">
                        <dt className="mt-1 font-mono text-[10px] tracking-[0.06em] text-rack-dim">{stat.label}</dt>
                        <dd className="font-mono text-lg font-bold tabular-nums tracking-tight text-amber sm:text-3xl">
                          <CountUp to={stat.to} decimals={stat.decimals} suffix={stat.suffix} />
                        </dd>
                      </div>
                    ))}
                  </motion.dl>
                  <motion.div variants={fadeUp} className="mt-5 sm:mt-6">
                    <HeroConsole />
                  </motion.div>
                </motion.div>
                </div>

                {/* 右侧机架视觉仅在桌面展开，低端设备使用同构静态监视器。 */}
                <div className="hidden lg:block">
                  {can3d ? (
                    <SceneBoundary fallback={<RackSceneFallback />}>
                      <Suspense fallback={<RackSceneFallback loading />}>
                        {show3d ? <RackScene progress={progress} /> : <RackSceneFallback loading />}
                      </Suspense>
                    </SceneBoundary>
                  ) : (
                    <RackSceneFallback />
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-center">
              <a
                href="#works"
                className="hint-bob flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-rack-dim transition-colors hover:text-amber"
              >
                Scroll · 往下看
                <span aria-hidden="true">▼</span>
              </a>
            </div>
          </section>

          {/* ============ WORKS ============ */}
            <RackPanel
              id="works"
              code="M-01"
              label="WORKS & CREATIONS"
              title="作品"
              description="做过的项目和常驻的平台，点卡片打开。"
              status="MODULES ONLINE"
            >
              <div className="mod-grid">
                <motion.div
                  className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
                  variants={stagger}
                  initial="hidden"
                  whileInView="show"
                  viewport={VIEWPORT_ONCE}
                >
                  {PROJECTS.map((project, index) => (
                    <WorkCard key={project.title} project={project} index={index} />
                  ))}
                </motion.div>
              </div>
            </RackPanel>

          {/* ============ TECH ============ */}
            <RackPanel
              id="tech"
              code="M-02"
              label="AUDIO TECH & DOMAIN KNOWLEDGE"
              title="音频技术"
              description="从小写代码，做音乐 10 年以上。方向有软件、算法、声学和硬件仿真。"
              status="SIGNAL LOCKED"
            >
              <motion.div
                className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3"
                variants={stagger}
                initial="hidden"
                whileInView="show"
                viewport={VIEWPORT_ONCE}
              >
                {TECH_CARDS.map((card, index) => (
                  <TechCard key={card.title} card={card} index={index} />
                ))}
              </motion.div>

              <div className="marquee mt-8 overflow-hidden border-y border-white/[0.06] bg-black/25 py-3 sm:mt-10">
                <p className="sr-only">技术栈:{TECH_STACK.join("、")}</p>
                <div className="marquee-track" aria-hidden="true">
                  {[0, 1].map((copy) => (
                    <div
                      key={copy}
                      className="flex shrink-0 items-center gap-6 pr-6 font-mono text-[11px] uppercase tracking-[0.24em] text-rack-dim"
                    >
                      {TECH_STACK.map((name) => (
                        <span key={name} className="flex items-center gap-6 whitespace-nowrap">
                          {name}
                          <span className="text-amber/70">◆</span>
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </RackPanel>

          {/* ============ RATES ============ */}
            <RackPanel
              id="rates"
              code="M-03"
              label="PATCH BAY · SERVICES & RATES"
              title="合作与报价"
              description="编曲、混音、声音设计、全栈开发，可以单独做，也可以一起做。"
              status="ACCEPTING PATCHES"
            >
              <motion.div
                className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
                variants={stagger}
                initial="hidden"
                whileInView="show"
                viewport={VIEWPORT_ONCE}
              >
                {PRICING_CARDS.map((card, index) => (
                  <PricingCard key={card.title} card={card} index={index} />
                ))}
              </motion.div>
            </RackPanel>

          {/* ============ CONTACT ============ */}
            <RackPanel
              id="contact"
              code="M-04"
              label="OUTPUT · GET IN TOUCH"
              title="联系我"
              status="OPEN CHANNELS"
            >
              <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
                <p className="text-sm leading-relaxed text-rack-dim">
                  混音、母带、编曲、声学、DAW 使用上的问题，音频算法、模拟电路仿真方向的讨论，或者游戏音乐音效的外包合作，都可以直接找我。
                </p>

                <div className="mt-6 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn-metal btn-wechat h-12 px-4 text-sm font-semibold"
                    onClick={() => setShowWechat(true)}
                  >
                    <WechatIcon className="h-[18px] w-[18px]" />
                    WeChat 微信
                  </motion.button>
                  <motion.a
                    className="btn-metal btn-amber h-12 px-4 text-sm font-semibold"
                    href="mailto:danger0498009@gmail.com"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
                    E-Mail
                  </motion.a>
                  <motion.a
                    className="btn-metal h-12 px-4 text-sm font-semibold"
                    href="https://github.com/lildanger"
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <GithubIcon className="h-[18px] w-[18px]" />
                    GitHub
                  </motion.a>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.14em] text-rack-dim">
                  <span className="flex items-center gap-1.5">
                    <Led color="green" />
                    AVAILABLE FOR PROJECTS
                  </span>
                  <span className="hidden text-rack-dim/40 sm:inline">│</span>
                  <span>danger0498009@gmail.com</span>
                </div>
              </div>
            </RackPanel>

          {/* ============ FOOTER ============ */}
          <footer className="relative pb-12">
            <div className="rack-panel px-6 py-6 text-center">
              <PanelScrews />
              <p className="font-heading text-sm font-semibold tracking-[0.3em] text-rack-ink">DanJuan</p>
              <p className="mt-1.5 font-mono text-[10px] tracking-[0.2em] text-rack-dim">
                © {YEAR} DanJuan · 一念即是极乐
              </p>
              <p className="mt-2.5 font-mono text-[9px] uppercase tracking-[0.18em] text-rack-dim/60">
                React 19 · Vite 8 · Tailwind v4 · Motion · Cloudflare Workers
              </p>
            </div>
          </footer>
        </main>

        {showWechat && <WechatDialog onClose={() => setShowWechat(false)} />}
        {showPhoto && (
          <PhotoDialog photoIndex={photoIndex} origin={photoOrigin} onClose={() => setShowPhoto(false)} />
        )}
      </div>
    </MotionConfig>
  );
}
