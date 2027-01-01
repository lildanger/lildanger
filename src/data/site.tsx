import type { ReactNode } from "react";
import { Cpu, Disc, Layers, Music, Radio, Sliders } from "lucide-react";
import coverBilibili from "@/assets/works/bilibili.webp";
import coverBp1 from "@/assets/works/border-pioneer.webp";
import coverBp2 from "@/assets/works/border-pioneer2.webp";
import coverNetease from "@/assets/works/netease.webp";
import coverQigua from "@/assets/works/qigua.webp";
import coverRapper from "@/assets/works/rapper.webp";

export const ROLES = [
  "技术声音设计师兼音乐人",
  "Technical Sound Designer · Music Producer",
  "Audio Programmer · 全栈开发者",
  "《边境开拓者》音频负责人 · Game Audio Lead",
  "《边境开拓者 2》游戏开发者 · 开发中",
  "独立音乐人 · 混音 / 母带",
] as const;

export const SKILL_TAGS = ["音频 DSP 算法", "独立音乐人 / 混音", "模拟合成器硬件", "游戏音乐音效", "全栈开发"] as const;

export const STATS = [
  { to: 2, decimals: 0, suffix: "亿+", label: "全网歌曲播放" },
  { to: 1.8, decimals: 1, suffix: "万+", label: "网易云粉丝" },
  { to: 10, decimals: 0, suffix: "+", label: "年音频制作" },
] as const;

export type Project = {
  title: string;
  description: string;
  cover: string;
  link?: string;
  tags: readonly string[];
  status?: string;
};

export const PROJECTS = [
  {
    title: "押韵工具 (rapper.bajibaji.party)",
    description: "给写词的人查押韵用的工具。单押、双押、多音节都能查，拼音和声调的检索算法是自己写的。",
    cover: coverRapper,
    link: "https://rapper.bajibaji.party/",
    tags: ["Pinyin DSP", "Rhyme Search", "Web App", "Creative Writing"],
  },
  {
    title: "在线起卦 (qigua.bajibaji.party)",
    description: "用 React + TypeScript 做的起卦工具。数字、铜钱、时间三种起卦方式都有，还能排盘。",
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
    description: "平时发一些游戏音频设计、编曲过程、DSP 算法和模拟合成器电路仿真相关的东西。",
    cover: coverBilibili,
    link: "https://space.bilibili.com/2727",
    tags: ["Vlog", "Tutorials", "Audio Tech", "Hardware Synths"],
  },
] satisfies readonly Project[];

export type TechCardData = { title: string; description: string; icon: ReactNode; tags: readonly string[] };

const githubMark = (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" className="h-5 w-5 text-amber" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </svg>
);

export const TECH_CARDS: readonly TechCardData[] = [
  {
    title: "数字信号处理（DSP）与算法",
    description: "写音频 DSP 算法和滤波器设计。用 C++ / JavaScript 写过 VST/AU 插件，平时也拿 Pure Data 和 Max for Live 处理实时音频和信号。",
    icon: <Cpu className="h-5 w-5 text-amber" />,
    tags: ["DSP", "C++ / JS", "VST Plugins", "Pure Data / Max"],
  },
  {
    title: "混音 & 母带工程",
    description: "做了 10 年独立音乐制作，Pro Tools、Ableton Live、FL Studio 都熟。做出版级的分轨混音，拿过《中国说唱》第一季音乐制作人组季军。",
    icon: <Sliders className="h-5 w-5 text-amber" />,
    tags: ["Pro Tools", "EQ & Compression", "Mixing & Mastering", "China Rap 3rd"],
  },
  {
    title: "合成器与模拟电路",
    description: "懂减法合成和 FM 合成，会设计模拟电路板、做信号链仿真。自己设计和动手做过 Eurorack 硬件合成器。",
    icon: <Radio className="h-5 w-5 text-amber" />,
    tags: ["Analog Circuits", "Modular Synths", "EuroRack Hardware", "PCB Design"],
  },
  {
    title: "建筑声学与录音棚设计",
    description: "有建筑声学和空间声场反射的底子，做过录音棚的声学装修和建声设计。曾找出并解决一个录音棚在 125Hz 处鼻音过重的驻波问题。",
    icon: <Layers className="h-5 w-5 text-amber" />,
    tags: ["Acoustics", "Room Modes", "Studio Design", "Acoustic Tuning"],
  },
  {
    title: "全栈开发",
    description: "计算机科学与技术专业毕业，写了 10 年以上软件，也做架构。常用的技术是 C++、Rust、React，做的项目大多和音频、DSP 有关。",
    icon: githubMark,
    tags: ["Computer Science", "C++ / Rust", "React / Web", "Custom Audio Tools"],
  },
  {
    title: "编曲与声音设计",
    description: "给独立游戏做过声景设计和动态音乐，也给芒果 TV《说唱听我的》、平安保险、爱国者做过广告配乐，作曲和编曲都接。",
    icon: <Disc className="h-5 w-5 text-amber" />,
    tags: ["Commercial OST", "Soundscapes", "Beatmaking", "Dynamic Audio"],
  },
];

export type PricingCardData = {
  title: string;
  price: string;
  unit?: string;
  note?: string;
  icon: ReactNode;
  features: readonly string[];
};

export const PRICING_CARDS: readonly PricingCardData[] = [
  {
    title: "音乐编曲与制作",
    price: "¥ 6000",
    unit: "起 / 首",
    note: "商业授权",
    icon: <Music className="h-5 w-5 text-amber" />,
    features: ["独立游戏主题曲、场景配乐", "说唱（Hip-Hop）伴奏，出版级制作", "流行、电音等各种风格的 Beat", "品牌和商业广告配乐，作曲加编曲"],
  },
  {
    title: "分轨混音",
    price: "¥ 100",
    unit: "起 / 轨",
    note: "按功能轨计费",
    icon: <Sliders className="h-5 w-5 text-amber" />,
    features: ["按轨道功能合并计费", "同一角色的多轨人声（如 Vox 1/2/3）只算一轨", "人声与伴奏对齐、音修（Melodyne）", "模拟染色和动态处理，送母带"],
  },
  {
    title: "声音设计与音效",
    price: "¥ 150",
    unit: "起 / 个",
    note: "整套优惠",
    icon: <Radio className="h-5 w-5 text-amber" />,
    features: ["独立游戏全套音效和环境音", "交互式音频系统（FMOD / Wwise）", "自研合成器音色和拟音", "音频资源包优化与平台适配"],
  },
  {
    title: "全栈开发",
    price: "按需定制",
    note: "免费评估方案",
    icon: <Cpu className="h-5 w-5 text-amber" />,
    features: ["音频 DSP 算法，C++ / JS 实现", "定制 VST / VST3 / AU 插件", "React / TS 全栈开发", "合成器电路仿真与 PCB 咨询"],
  },
];

export const TECH_STACK = [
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
] as const;
