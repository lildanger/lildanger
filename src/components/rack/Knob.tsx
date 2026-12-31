import { useId, useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

type KnobProps = {
  label: string;
  /** 0 – 1 */
  value: number;
  onChange?: (value: number) => void;
  size?: number;
  ariaLabel?: string;
};

const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
const TICKS = 11;

/** 可拖拽的模拟旋钮:上下拖动或方向键调值 */
export function Knob({ label, value, onChange, size = 68, ariaLabel }: KnobProps) {
  const drag = useRef<{ startY: number; startValue: number } | null>(null);
  const clamped = Math.min(1, Math.max(0, value));
  const angle = MIN_ANGLE + clamped * (MAX_ANGLE - MIN_ANGLE);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!onChange) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* 忽略未激活的 pointerId(例如脚本合成的指针事件) */
    }
    drag.current = { startY: e.clientY, startValue: clamped };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !onChange) return;
    const delta = (drag.current.startY - e.clientY) / 140;
    onChange(Math.min(1, Math.max(0, drag.current.startValue + delta)));
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    drag.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* 忽略未捕获的 pointerId */
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!onChange) return;
    const step = e.shiftKey ? 0.1 : 0.05;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      onChange(Math.min(1, clamped + step));
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      onChange(Math.max(0, clamped - step));
    } else if (e.key === "Home") {
      e.preventDefault();
      onChange(0);
    } else if (e.key === "End") {
      e.preventDefault();
      onChange(1);
    }
  };

  return (
    <div className="flex select-none flex-col items-center gap-1.5">
      <div
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel ?? label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped * 100)}
        aria-valuetext={`${Math.round(clamped * 100)}%`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={handleKeyDown}
        className="cursor-ns-resize touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-amber/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#151619]"
        style={{ width: size, height: size }}
      >
        <KnobSvg angle={angle} value={clamped} />
      </div>
      <span className="silk text-[9px] tracking-[0.18em]">{label}</span>
    </div>
  );
}

function KnobSvg({ angle, value }: { angle: number; value: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const bodyId = `knob-body-${uid}`;
  const capId = `knob-cap-${uid}`;

  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" className="block">
      <defs>
        <radialGradient id={bodyId} cx="35%" cy="28%" r="82%">
          <stop offset="0%" stopColor="#7b7f86" />
          <stop offset="36%" stopColor="#3a3d43" />
          <stop offset="72%" stopColor="#1d1f23" />
          <stop offset="100%" stopColor="#0c0d0f" />
        </radialGradient>
        <radialGradient id={capId} cx="42%" cy="34%" r="75%">
          <stop offset="0%" stopColor="#4d5057" />
          <stop offset="55%" stopColor="#26282d" />
          <stop offset="100%" stopColor="#131417" />
        </radialGradient>
      </defs>

      {/* 刻度 */}
      {Array.from({ length: TICKS }, (_, i) => {
        const t = i / (TICKS - 1);
        const a = MIN_ANGLE + t * (MAX_ANGLE - MIN_ANGLE) + 90;
        const active = t <= value + 0.001;
        return (
          <line
            key={i}
            x1="50"
            y1="4"
            x2="50"
            y2="10.5"
            transform={`rotate(${a} 50 50)`}
            stroke={active ? "#ffb224" : "#44474d"}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        );
      })}

      {/* 旋钮本体 */}
      <circle cx="50" cy="50" r="31" fill={`url(#${bodyId})`} stroke="#07080a" strokeWidth="1.6" />
      <circle cx="50" cy="50" r="23.5" fill={`url(#${capId})`} stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" />

      {/* 指针(随数值旋转) */}
      <g transform={`rotate(${angle} 50 50)`} style={{ transition: "transform 90ms linear" }}>
        <line
          x1="50"
          y1="33"
          x2="50"
          y2="20.5"
          stroke="#ffb224"
          strokeWidth="3.4"
          strokeLinecap="round"
          style={{ filter: "drop-shadow(0 0 3px rgba(255,178,36,0.85))" }}
        />
      </g>
    </svg>
  );
}
