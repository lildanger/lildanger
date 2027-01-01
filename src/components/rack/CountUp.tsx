import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef } from "react";

type CountUpProps = {
  to: number;
  decimals?: number;
  suffix?: string;
  duration?: number;
  className?: string;
};

/** 进入视口后由 Motion 的 animate() 驱动数字滚到位 */
export function CountUp({ to, decimals = 0, suffix = "", duration = 1.8, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  // 未进入视口时展示最终读数，避免首屏出现一排误导性的 0。
  const value = useMotionValue(to);
  const text = useTransform(value, (v) => `${v.toFixed(decimals)}${suffix}`);

  useEffect(() => {
    if (!inView) {
      value.set(to);
      return;
    }
    value.set(0);
    const controls = animate(value, to, { duration, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [inView, value, to, duration]);

  return (
    <span ref={ref} className={className}>
      <motion.span aria-hidden="true">{text}</motion.span>
      <span className="sr-only">
        {to}
        {suffix}
      </span>
    </span>
  );
}
