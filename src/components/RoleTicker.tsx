import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

type RoleTickerProps = {
  roles: string[];
  interval?: number;
  className?: string;
};

/** 身份轮播:用 AnimatePresence mode="wait" 一句淡出上移、下一句淡入就位 */
export function RoleTicker({ roles, interval = 3800, className }: RoleTickerProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % roles.length), interval);
    return () => window.clearInterval(id);
  }, [interval, roles.length]);

  const role = roles[index] ?? "";

  return (
    <span className={className} aria-label={role}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={index}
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
