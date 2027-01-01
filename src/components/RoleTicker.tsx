import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

type RoleTickerProps = {
  roles: readonly string[];
  interval?: number;
  className?: string;
};

/** 身份轮播:用 AnimatePresence mode="wait" 一句淡出上移、下一句淡入就位 */
export function RoleTicker({ roles, interval = 3800, className }: RoleTickerProps) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || roles.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % roles.length), interval);
    return () => window.clearInterval(id);
  }, [interval, reducedMotion, roles.length]);

  const safeIndex = roles.length > 0 ? index % roles.length : 0;
  const role = roles[safeIndex] ?? "";

  return (
    <span className={className} aria-label={role} aria-live="off">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={safeIndex}
          className="block"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          {role}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
