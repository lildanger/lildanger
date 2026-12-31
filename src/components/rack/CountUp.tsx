import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

type CountUpProps = {
  to: number;
  decimals?: number;
  suffix?: string;
  duration?: number;
  className?: string;
};

/** 进入视口后从 0 滚动到目标值的数字读数 */
export function CountUp({ to, decimals = 0, suffix = "", duration = 1600, className = "" }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  const [value, setValue] = useState(() => (prefersReducedMotion() ? to : 0));

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;

    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || started.current) return;
        started.current = true;
        const t0 = performance.now();
        const step = (now: number) => {
          const p = Math.min(1, (now - t0) / duration);
          const eased = 1 - Math.pow(1 - p, 4);
          setValue(to * eased);
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className={`relative inline-block tabular-nums ${className}`}>
      {/* 用最终文字撑开宽度,数字滚动时不会引起布局抖动 */}
      <span aria-hidden="true" className="invisible">
        {to.toFixed(decimals)}
        {suffix}
      </span>
      <span aria-hidden="true" className="absolute inset-0">
        {value.toFixed(decimals)}
        {suffix}
      </span>
      <span className="sr-only">
        {to}
        {suffix}
      </span>
    </span>
  );
}
