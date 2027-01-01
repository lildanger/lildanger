import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Project, PricingCardData, TechCardData } from "@/data/site";
import { fadeUp, SPRING } from "@/lib/motion";
import { Led } from "./Led";

function CoverImage({ src, title }: { src: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="cover-fallback aspect-[16/10]" role="img" aria-label={`${title} 封面暂时不可用`}>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">NO SIGNAL</span>
        <span className="mt-1 font-mono text-[9px] tracking-[0.14em] text-rack-dim">MEDIA OFFLINE</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${title} 封面`}
      loading="lazy"
      decoding="async"
      width={800}
      height={500}
      onError={() => setFailed(true)}
      className="aspect-[16/10] w-full object-cover opacity-[0.88] outline outline-1 -outline-offset-1 outline-white/10 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035] group-hover:opacity-100"
    />
  );
}

export function WorkCard({ project, index }: { project: Project; index: number }) {
  const isDev = !project.link;
  const card = (
      <motion.article
        variants={fadeUp}
        whileHover={{ y: -4 }}
        transition={SPRING}
        className="rack-plate rack-plate-work group flex h-full flex-col overflow-hidden"
        data-module={`MOD-${String(index + 1).padStart(2, "0")}`}
      >
      <div className="relative overflow-hidden border-b border-white/[0.07] bg-black/40">
        <CoverImage src={project.cover} title={project.title} />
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
          {!isDev && <ArrowUpRight className="h-4 w-4 text-rack-dim transition-[color,transform] duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber" aria-hidden="true" />}
        </div>
        <h3 className="mt-1.5 font-heading text-base font-semibold leading-snug text-rack-ink transition-colors group-hover:text-amber-hi sm:text-[17px]">
          {project.title}
        </h3>
        <p className="mt-2 flex-1 text-[13px] leading-relaxed text-rack-dim">{project.description}</p>
        <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-white/[0.05] pt-3">
          {project.tags.map((tag) => (
            <span key={tag} className="rounded border border-white/[0.06] bg-black/25 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-rack-dim">
              {tag}
            </span>
          ))}
        </div>
      </div>
      </motion.article>
  );

  if (project.link) {
    // 焦点环走全局 :focus-visible(琥珀描边),不要在这里 outline-none 盖掉
    return (
      <a href={project.link} target="_blank" rel="noopener noreferrer" className="block h-full rounded-[8px]" aria-label={`打开作品 ${project.title}`}>
        {card}
      </a>
    );
  }

  return <div className="h-full">{card}</div>;
}

export function TechCard({ card, index }: { card: TechCardData; index: number }) {
  return (
    <motion.article variants={fadeUp} className="rack-plate rack-card-tech group relative flex flex-col rounded-lg p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-md border border-white/[0.07] bg-black/40">{card.icon}</span>
        <span className="silk text-[9px]">CH-{String(index + 1).padStart(2, "0")}</span>
      </div>
      <h3 className="mt-3.5 font-heading text-base font-semibold text-rack-ink">{card.title}</h3>
      <p className="mt-2 flex-1 text-[13px] leading-relaxed text-rack-dim">{card.description}</p>
      <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-white/[0.05] pt-3">
        {card.tags.map((tag) => (
          <span key={tag} className="rounded border border-white/[0.06] bg-black/25 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-rack-dim">
            {tag}
          </span>
        ))}
      </div>
    </motion.article>
  );
}

export function PricingCard({ card, index }: { card: PricingCardData; index: number }) {
  return (
    <motion.article variants={fadeUp} className="rack-plate rack-card-pricing group flex flex-col rounded-lg p-4">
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
      {card.note && <span className="mt-2 inline-block w-fit rounded border border-amber/20 bg-amber/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-amber/85">{card.note}</span>}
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
