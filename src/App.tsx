import { Component, lazy, Suspense, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, Cpu, Disc, Layers, Mail, Music, Radio, Sliders } from "lucide-react";
import { motion, MotionConfig, useScroll, useSpring } from "motion/react";
import avatarImg from "@/assets/avatar.webp";
import coverBilibili from "@/assets/works/bilibili.webp";
import coverBp1 from "@/assets/works/border-pioneer.webp";
import coverBp2 from "@/assets/works/border-pioneer2.webp";
import coverNetease from "@/assets/works/netease.webp";
import coverQigua from "@/assets/works/qigua.webp";
import coverRapper from "@/assets/works/rapper.webp";
import { RoleTicker } from "@/components/RoleTicker";
import { CountUp } from "@/components/rack/CountUp";
import { Led } from "@/components/rack/Led";
import { PhotoDialog } from "@/components/rack/PhotoDialog";
import { RackHeader } from "@/components/rack/RackHeader";
import { RackPanel } from "@/components/rack/RackPanel";
import { PanelScrews } from "@/components/rack/Screw";
import { WechatDialog } from "@/components/rack/WechatDialog";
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

/* ---------- 数据 ---------- */

const ROLES = [
  "技术声音设计师兼音乐人",
  "Technical Sound Designer · Music Producer",
  "Audio Programmer · 全栈开发者",
  "《边境开拓者》音频负责人 · Game Audio Lead",
  "《边境开拓者 2》游戏开发者 · 开发中",
  "独立音乐人 · 混音 / 母带",
];

const SKILL_TAGS = [
  "音频 DSP 算法",
  "独立音乐人 / 混音",
  "模拟合成器硬件",
  "游戏音乐音效",
  "全栈开发",
];

const STATS = [
  { to: 2, decimals: 0, suffix: "亿+", label: "全网歌曲播放" },
  { to: 1.8, decimals: 1, suffix: "万+", label: "网易云粉丝" },
  { to: 10, decimals: 0, suffix: "+", label: "年音频制作" },
];

type Project = {
  title: string;
  description: string;
  cover: string;
  link?: string;
  tags: string[];
  status?: string;
};

const PROJECTS: Project[] = [
  {
    title: "押韵工具 (rapper.bajibaji.party)",
    description:
      "给写词的人查押韵用的工具。单押、双押、多音节都能查，拼音和声调的检索算法是自己写的。",
    cover: coverRapper,
    link: "https://rapper.bajibaji.party/",
    tags: ["Pinyin DSP", "Rhyme Search", "Web App", "Creative Writing"],
  },
  {
    title: "在线起卦 (qigua.bajibaji.party)",
    description:
      "用 React + TypeScript 做的起卦工具。数字、铜钱、时间三种起卦方式都有，还能排盘。",
    cover: coverQigua,
    link: "https://qigua.bajibaji.party/",
    tags: ["React / TS", "Zhouyi Divination", "Web App", "I Ching"],
  },
  {
    title: "边境开拓者 (Border Pioneer)",
    description:
      "在 Steam 上线的独立经营游戏，进了 2025 年国产生态独立游戏销量前十。游戏里的音乐、音效和声音设计都是我做的，还写了一些音频触发 logic 和彩蛋代码，Linux 和 macOS 的移植适配与 QA 也是我独立完成的。",
    cover: coverBp1,
    link: "https://store.steampowered.com/app/2346410/Border_Pioneer/",
    tags: ["2025 销量前十", "音乐与音效制作", "Game Audio", "Linux & Mac QA"],
  },
  {
    title: "边境开拓者 2 (Border Pioneer 2)",
    description: "《边境开拓者》续作。我目前在开发《边境开拓者 2》，还没做完。",
    cover: coverBp2,
    tags: ["In Development", "Game Dev", "Game Audio"],
    status: "IN DEVELOPMENT",
  },
  {
    title: "网易云音乐人 (谢补柔)",
    description:
      "网易云 18,000+ 粉丝，参与制作的歌曲全网播放超过 2 亿次。给圣代（《Welcome 2 my HOOD》）、JR FOG（《肥宅水》）、木秦等歌手做过编曲和混音。",
    cover: coverNetease,
    link: "https://music.163.com/#/artist?id=1079143",
    tags: ["2亿+播放", "1.8万+粉丝", "编曲 / 混音", "母带", "声学处理", "现场PA", "调音"],
  },
  {
    title: "Bilibili 频道",
    description:
      "平时发一些游戏音频设计、编曲过程、DSP 算法和模拟合成器电路仿真相关的东西。",
    cover: coverBilibili,
    link: "https://space.bilibili.com/2727",
    tags: ["Vlog", "Tutorials", "Audio Tech", "Hardware Synths"],
  },
];

type TechCardData = { title: string; description: string; icon: ReactNode; tags: string[] };

const TECH_CARDS: TechCardData[] = [
  {
    title: "数字信号处理（DSP）与算法",
    description:
      "写音频 DSP 算法和滤波器设计。用 C++ / JavaScript 写过 VST/AU 插件，平时也拿 Pure Data 和 Max for Live 处理实时音频和信号。",
    icon: <Cpu className="h-5 w-5 text-amber" />,
    tags: ["DSP", "C++ / JS", "VST Plugins", "Pure Data / Max"],
  },
  {
    title: "混音 & 母带工程",
    description:
      "做了 10 年独立音乐制作，Pro Tools、Ableton Live、FL Studio 都熟。做出版级的分轨混音，拿过《中国说唱》第一季音乐制作人组季军。",
    icon: <Sliders className="h-5 w-5 text-amber" />,
    tags: ["Pro Tools", "EQ & Compression", "Mixing & Mastering", "China Rap 3rd"],
  },
  {
    title: "合成器与模拟电路",
    description:
      "懂减法合成和 FM 合成，会设计模拟电路板、做信号链仿真。自己设计和动手做过 Eurorack 硬件合成器。",
    icon: <Radio className="h-5 w-5 text-amber" />,
    tags: ["Analog Circuits", "Modular Synths", "EuroRack Hardware", "PCB Design"],
  },
  {
    title: "建筑声学与录音棚设计",
    description:
      "有建筑声学和空间声场反射的底子，做过录音棚的声学装修和建声设计。曾找出并解决一个录音棚在 125Hz 处鼻音过重的驻波问题。",
    icon: <Layers className="h-5 w-5 text-amber" />,
    tags: ["Acoustics", "Room Modes", "Studio Design", "Acoustic Tuning"],
  },
  {
    title: "全栈开发",
    description:
      "计算机科学与技术专业毕业，写了 10 年以上软件，也做架构。常用的技术是 C++、Rust、React，做的项目大多和音频、DSP 有关。",
    icon: <GithubIcon className="h-5 w-5 text-amber" />,
    tags: ["Computer Science", "C++ / Rust", "React / Web", "Custom Audio Tools"],
  },
  {
    title: "编曲与声音设计",
    description:
      "给独立游戏做过声景设计和动态音乐，也给芒果 TV《说唱听我的》、平安保险、爱国者做过广告配乐，作曲和编曲都接。",
    icon: <Disc className="h-5 w-5 text-amber" />,
    tags: ["Commercial OST", "Soundscapes", "Beatmaking", "Dynamic Audio"],
  },
];

type PricingCardData = {
  title: string;
  price: string;
  unit?: string;
  note?: string;
  icon: ReactNode;
  features: string[];
};

const PRICING_CARDS: PricingCardData[] = [
  {
    title: "音乐编曲与制作",
    price: "¥ 6000",
    unit: "起 / 首",
    note: "商业授权",
    icon: <Music className="h-5 w-5 text-amber" />,
    features: [
      "独立游戏主题曲、场景配乐",
      "说唱（Hip-Hop）伴奏，出版级制作",
      "流行、电音等各种风格的 Beat",
      "品牌和商业广告配乐，作曲加编曲",
    ],
  },
  {
    title: "分轨混音",
    price: "¥ 100",
    unit: "起 / 轨",
    note: "按功能轨计费",
    icon: <Sliders className="h-5 w-5 text-amber" />,
    features: [
      "按轨道功能合并计费",
      "同一角色的多轨人声（如 Vox 1/2/3）只算一轨",
      "人声与伴奏对齐、音修（Melodyne）",
      "模拟染色和动态处理，送母带",
    ],
  },
  {
    title: "声音设计与音效",
    price: "¥ 150",
    unit: "起 / 个",
    note: "整套优惠",
    icon: <Radio className="h-5 w-5 text-amber" />,
    features: [
      "独立游戏全套音效和环境音",
      "交互式音频系统（FMOD / Wwise）",
      "自研合成器音色和拟音",
      "音频资源包优化与平台适配",
    ],
  },
  {
    title: "全栈开发",
    price: "按需定制",
    note: "免费评估方案",
    icon: <Cpu className="h-5 w-5 text-amber" />,
    features: [
      "音频 DSP 算法，C++ / JS 实现",
      "定制 VST / VST3 / AU 插件",
      "React / TS 全栈开发",
      "合成器电路仿真与 PCB 咨询",
    ],
  },
];

const TECH_STACK = [
  "React 19",
  "TypeScript 7",
  "Tailwind CSS v4",
  "Vite 8",
  "Motion",
  "Cloudflare Workers",
  "C++",
  "Rust",
  "DSP",
  "Pro Tools",
  "Ableton Live",
  "Bitwig",
  "FMOD",
  "Wwise",
  "Eurorack",
];

const YEAR = new Date().getFullYear();

const VIEWPORT_ONCE = { once: true, margin: "0px 0px -8% 0px" } as const;

/* ---------- 子组件 ---------- */

function WorkCard({ project, index }: { project: Project; index: number }) {
  const isDev = !project.link;

  const inner = (
    <motion.article
      variants={fadeUp}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="rack-plate group flex h-full flex-col overflow-hidden rounded-lg"
    >
      <div className="relative overflow-hidden border-b border-white/[0.05] bg-black/40">
        <img
          src={project.cover}
          alt={`${project.title} 封面`}
          loading="lazy"
          decoding="async"
          width={800}
          height={500}
          className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
        />
        {isDev && (
          <span className="silk absolute left-3 top-3 flex items-center gap-1.5 rounded border border-amber/25 bg-[#0b0c0e]/90 px-2 py-1 text-[9px] text-amber">
            <Led color="amber" />
            {project.status}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="silk text-[9px] text-amber/85">MOD-{String(index + 1).padStart(2, "0")}</span>
          {!isDev && (
            <ArrowUpRight
              className="h-4 w-4 text-rack-dim transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber"
              aria-hidden="true"
            />
          )}
        </div>
        <h3 className="mt-1.5 font-heading text-base font-semibold leading-snug text-rack-ink transition-colors group-hover:text-amber-hi sm:text-[17px]">
          {project.title}
        </h3>
        <p className="mt-2 flex-1 text-[13px] leading-relaxed text-rack-dim">{project.description}</p>
        <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-white/[0.05] pt-3">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-white/[0.06] bg-black/25 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-rack-dim"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );

  if (project.link) {
    return (
      <a href={project.link} target="_blank" rel="noopener noreferrer" className="block h-full">
        {inner}
      </a>
    );
  }
  return <div className="h-full">{inner}</div>;
}

function TechCard({ card, index }: { card: TechCardData; index: number }) {
  return (
    <motion.article variants={fadeUp} className="rack-plate group relative flex flex-col rounded-lg p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-md border border-white/[0.07] bg-black/40">
          {card.icon}
        </span>
        <span className="silk text-[9px]">CH-{String(index + 1).padStart(2, "0")}</span>
      </div>
      <h3 className="mt-3.5 font-heading text-base font-semibold text-rack-ink">{card.title}</h3>
      <p className="mt-2 flex-1 text-[13px] leading-relaxed text-rack-dim">{card.description}</p>
      <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-white/[0.05] pt-3">
        {card.tags.map((tag) => (
          <span
            key={tag}
            className="rounded border border-white/[0.06] bg-black/25 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-rack-dim"
          >
            {tag}
          </span>
        ))}
      </div>
    </motion.article>
  );
}

function PricingCard({ card, index }: { card: PricingCardData; index: number }) {
  return (
    <motion.article variants={fadeUp} className="rack-plate group flex flex-col rounded-lg p-4">
      <div className="flex items-center justify-between">
        <span className="silk flex items-center gap-2 text-[9px]">
          <Led color="amber" />
          SVC-{String(index + 1).padStart(2, "0")}
        </span>
        {card.icon}
      </div>
      <h3 className="mt-3 font-heading text-base font-semibold text-rack-ink">{card.title}</h3>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
        <span className="font-mono text-2xl font-bold tabular-nums tracking-tight text-amber">{card.price}</span>
        {card.unit && <span className="font-mono text-[10px] text-rack-dim">{card.unit}</span>}
      </div>
      {card.note && (
        <span className="mt-2 inline-block w-fit rounded border border-amber/20 bg-amber/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-amber/85">
          {card.note}
        </span>
      )}
      <ul className="mt-3.5 flex-1 space-y-1.5 border-t border-white/[0.05] pt-3 text-xs leading-relaxed text-rack-dim">
        {card.features.map((feature) => (
          <li key={feature} className="flex gap-1.5">
            <span aria-hidden="true" className="text-amber/70">▸</span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </motion.article>
  );
}

/* ---------- 页面 ---------- */

/** 3D 场景加载中 / 出错时的静态占位卡(尺寸与 RackScene 一致,避免布局跳动) */
function RackSceneFallback() {
  return (
    <aside className="rack-plate relative w-full p-3.5 sm:p-4" aria-hidden="true">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="silk">
          <span className="text-amber">LD-RACK</span> · 2026
        </span>
        <span className="silk flex items-center gap-2 text-[9px]">
          <Led color="green" />
          ON AIR
        </span>
      </div>
      <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-md border border-white/[0.06] bg-black/40">
        <div className="text-center">
          <p className="silk text-amber">LOADING 3D</p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-rack-dim">Rack Unit LD-2026</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-rack-dim">
        <span>谢补柔 · DanJuan</span>
        <span className="text-amber">AUDIO / CODE</span>
      </div>
    </aside>
  );
}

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
  const [stage, setStage] = useState(0);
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
    // 预热 3 张写真:点开大图时马赛克动画不用等图片加载
    PHOTOS.forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    // 首屏渲染完成后,借助空闲时间逐个挂载下方板块,把大任务拆成小任务
    type IdleWindow = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const w = window as IdleWindow;
    let cancelled = false;
    let idleId: number | undefined;
    let timeoutId: number | undefined;
    let current = 0;

    const schedule = () => {
      const run = () => {
        if (cancelled) return;
        current += 1;
        setStage(current);
        if (current < 4) schedule();
      };
      if (typeof w.requestIdleCallback === "function") {
        idleId = w.requestIdleCallback(run, { timeout: 400 });
      } else {
        timeoutId = window.setTimeout(run, 100);
      }
    };
    schedule();

    return () => {
      cancelled = true;
      if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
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

        <main id="main" className="relative z-10 mx-auto w-full max-w-6xl space-y-10 px-3 pt-20 sm:space-y-14 sm:px-6 sm:pt-24">
          {/* ============ HERO ============ */}
          <section id="home" aria-label="个人简介" className="scroll-mt-24">
            <div className="rack-panel relative px-4 pb-6 pt-8 sm:px-8 sm:pb-8 sm:pt-9 lg:px-10">
              <PanelScrews />
              <div className={can3d ? "grid items-center gap-8 lg:grid-cols-[1.06fr_0.94fr] lg:gap-10" : "mx-auto max-w-3xl"}>
                <div className={can3d ? "mx-auto w-full max-w-3xl lg:mx-0" : ""}>
                <motion.div variants={stagger} initial="hidden" animate="show" className="min-w-0">
                  <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <span className="silk text-amber">LD-2026 / PERSONAL RACK</span>
                    <span className="silk flex items-center gap-1.5">
                      <Led color="green" />
                      ON AIR
                    </span>
                  </motion.div>

                  <motion.div variants={fadeUp} className="mt-5 flex items-center gap-4 sm:gap-5">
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
                      <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-rack-dim sm:text-[11px]">
                        Technical Sound Designer
                        <br />
                        · Music Producer · Audio Programmer
                      </p>
                      <p className="mt-1.5 font-heading text-base font-semibold tracking-wide text-rack-ink sm:text-lg">
                        技术声音设计师兼音乐人
                      </p>
                    </div>
                  </motion.div>

                  <motion.h1
                    variants={fadeUp}
                    className="mt-5 font-heading text-6xl font-bold leading-[0.95] tracking-tight text-rack-ink sm:text-7xl lg:text-[5.5rem]"
                  >
                    谢补柔
                  </motion.h1>
                  <motion.p variants={fadeUp} className="mt-1.5 font-mono text-sm font-medium tracking-[0.46em] text-amber sm:text-base">
                    DanJuan
                  </motion.p>

                  {/* 身份轮播屏 */}
                  <motion.div variants={fadeUp} className="crt-glass mt-5 flex min-h-[46px] items-center gap-2.5 px-3.5 py-2.5">
                    <span aria-hidden="true" className="font-mono text-sm text-amber">
                      &gt;
                    </span>
                    <RoleTicker
                      roles={ROLES}
                      className="font-mono text-[13px] font-medium leading-snug text-amber-hi sm:text-[15px]"
                    />
                  </motion.div>

                  <motion.p variants={fadeUp} className="mt-5 text-sm leading-relaxed text-rack-dim sm:text-[15px]">
                    我是技术声音设计师兼音乐人。从小写代码，做音乐也十多年了。《边境开拓者》的音频负责人，现在在开发《边境开拓者 2》。
                    <span className="text-rack-ink">
                      {" "}
                      代码这边做 Audio Programmer 和全栈开发；音乐这边，是全网播放 2 亿+ 的独立音乐人、混音师和游戏音频总监。
                    </span>
                  </motion.p>

                  <motion.ul variants={fadeUp} className="mt-4 flex flex-wrap gap-1.5" aria-label="技能标签">
                    {SKILL_TAGS.map((tag) => (
                      <li
                        key={tag}
                        className="flex items-center gap-1.5 rounded-md border border-white/[0.07] bg-black/30 px-2.5 py-1.5 font-mono text-[10px] tracking-[0.08em] text-rack-dim transition-colors hover:border-amber/40 hover:text-amber-hi"
                      >
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber/70" />
                        {tag}
                      </li>
                    ))}
                  </motion.ul>

                  <motion.dl variants={fadeUp} className="mt-6 grid grid-cols-3 gap-2 sm:gap-3" aria-label="关键数据">
                    {STATS.map((stat) => (
                      <div key={stat.label} className="rack-plate flex flex-col-reverse px-2.5 py-2.5 sm:px-3">
                        <dt className="mt-1 font-mono text-[10px] tracking-[0.06em] text-rack-dim">{stat.label}</dt>
                        <dd className="font-mono text-xl font-bold tabular-nums text-amber sm:text-2xl">
                          <CountUp to={stat.to} decimals={stat.decimals} suffix={stat.suffix} />
                        </dd>
                      </div>
                    ))}
                  </motion.dl>
                </motion.div>
                </div>

                {/* 右:真实光照的 3D 机架(仅桌面端;其余设备不渲染此列) */}
                {can3d && (
                  <SceneBoundary fallback={<RackSceneFallback />}>
                    <Suspense fallback={<RackSceneFallback />}>
                      {show3d ? <RackScene progress={progress} /> : <RackSceneFallback />}
                    </Suspense>
                  </SceneBoundary>
                )}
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
          {stage >= 1 && (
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
                  className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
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
          )}

          {/* ============ TECH ============ */}
          {stage >= 2 && (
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
          )}

          {/* ============ RATES ============ */}
          {stage >= 3 && (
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
          )}

          {/* ============ CONTACT ============ */}
          {stage >= 4 && (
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
          )}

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
