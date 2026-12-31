import type { Variants } from "motion/react";

/** 全站唯一一条 spring:接近临界阻尼,不弹跳 */
export const SPRING = { type: "spring", stiffness: 300, damping: 30, mass: 1 } as const;

export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: SPRING },
};

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};
