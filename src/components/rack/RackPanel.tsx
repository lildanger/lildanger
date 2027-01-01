import { motion } from "motion/react";
import type { ReactNode } from "react";
import { EASE_OUT } from "@/lib/motion";
import { Led } from "./Led";
import { PanelScrews } from "./Screw";

type RackPanelProps = {
  id?: string;
  /** 模块编号,如 M-01 */
  code: string;
  /** 英文丝印副标题 */
  label: string;
  title: string;
  description?: string;
  status?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
};

/** 一个标准的机架模块面板:四角螺丝 + 型号丝印 + 标题 + 状态灯 */
export function RackPanel({
  id,
  code,
  label,
  title,
  description,
  status = "ONLINE",
  icon,
  children,
  className = "",
  innerClassName = "",
}: RackPanelProps) {
  const headingId = id ? `${id}-title` : `${code.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-title`;
  const descriptionId = description ? `${headingId}-description` : undefined;

  return (
    <motion.section
      id={id}
      aria-labelledby={headingId}
      aria-describedby={descriptionId}
      className={`cv-auto relative scroll-mt-24 ${className}`}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.7, ease: EASE_OUT }}
    >
      <div className={`rack-panel px-5 pb-7 pt-8 sm:px-9 sm:pb-10 sm:pt-10 ${innerClassName}`}>
        <PanelScrews />
        <header className="relative mb-7 flex flex-col gap-3.5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <span className="module-ghost" aria-hidden="true">
            {code.replace("M-", "")}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.25em] sm:text-[11px]">
              <span className="text-amber">{code}</span>
              <span className="text-rack-dim/50">//</span>
              <span className="text-rack-dim">{label}</span>
            </div>
            <h2 id={headingId} className="mt-2.5 flex items-center gap-3 font-heading text-3xl font-bold tracking-tight text-rack-ink sm:text-4xl">
              {icon}
              <span className="text-balance">{title}</span>
            </h2>
            {description && <p id={descriptionId} className="mt-2.5 max-w-2xl text-sm leading-relaxed text-rack-dim">{description}</p>}
          </div>
          <div className="module-status shrink-0">
            <Led color="green" />
            <span>{status}</span>
          </div>
        </header>
        {children}
      </div>
    </motion.section>
  );
}
