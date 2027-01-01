import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Led } from "./Led";

const NAV_ITEMS = [
  { id: "home", n: "01", label: "首页" },
  { id: "works", n: "02", label: "作品" },
  { id: "tech", n: "03", label: "技术" },
  { id: "rates", n: "04", label: "报价" },
  { id: "contact", n: "05", label: "联系" },
] as const;

/** 顶部机架条导航:桌面端带滚动点亮的 LED,移动端用原生 popover API 菜单 */
export function RackHeader() {
  const [active, setActive] = useState<string>(() => {
    if (typeof window === "undefined") return "home";
    const hash = window.location.hash.slice(1);
    return NAV_ITEMS.some((item) => item.id === hash) ? hash : "home";
  });
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (element): element is HTMLElement => Boolean(element),
    );
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-38% 0px -55% 0px", threshold: 0 },
    );
    sections.forEach((section) => io.observe(section));
    return () => {
      io.disconnect();
    };
  }, []);

  const closeMenu = () => {
    const el = popRef.current;
    if (el?.matches(":popover-open")) el.hidePopover();
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="relative border-b border-white/[0.07] bg-[#0b0c0e]/95 shadow-[0_1px_0_rgba(255,255,255,0.04),0_10px_30px_rgba(0,0,0,0.45)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* 左:铭牌 */}
          <a href="#home" className="flex min-w-0 items-center gap-2.5" aria-label="DanJuan 首页">
            <Led color="green" />
            <span className="font-heading text-base font-bold tracking-[0.14em] text-rack-ink sm:text-lg">
              DanJuan
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-rack-dim lg:inline">
              AUDIO · CODE
            </span>
          </a>

          {/* 中:桌面导航 */}
          <nav aria-label="页面导航" className="hidden items-center gap-0.5 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                    isActive ? "text-amber" : "text-rack-dim hover:text-rack-ink"
                  }`}
                >
                  <span className={`text-[9px] ${isActive ? "text-amber" : "text-rack-dim/50"}`}>{item.n}</span>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      aria-hidden="true"
                      className="absolute inset-x-2 -bottom-[1px] h-[2px] rounded-full bg-amber"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* 右:移动端菜单按钮 / 桌面端修订号 */}
          <button
            type="button"
            className="btn-metal menu-toggle h-9 px-3 font-mono text-[11px] uppercase tracking-[0.2em]"
            aria-haspopup="true"
            aria-controls="rack-menu"
            onClick={() => {
              const el = popRef.current;
              if (!el) return;
              if (el.matches(":popover-open")) el.hidePopover();
              else el.showPopover();
            }}
          >
            <Led color="amber" />
            MENU
          </button>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.22em] text-rack-dim md:inline">
            REV 2026.12
          </span>
        </div>
      </div>

      {/* 移动端菜单(原生 popover) */}
      <div ref={popRef} id="rack-menu" popover="auto" className="menu-popover md:hidden">
        <nav aria-label="移动端导航" className="grid gap-1">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={closeMenu}
              className="flex items-center gap-3 rounded-md px-3 py-3 font-mono text-sm uppercase tracking-[0.18em] text-rack-ink transition-colors hover:bg-white/[0.05] hover:text-amber"
            >
              <span className="text-[10px] text-amber">{item.n}</span>
              <span>{item.label}</span>
              <Led color="amber" className="ml-auto" />
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
