import type { CSSProperties } from "react";

export type LedColor = "amber" | "green" | "red" | "off";

type LedProps = {
  color?: LedColor;
  blink?: boolean;
  className?: string;
  size?: number;
};

/** 机架面板上的指示灯 */
export function Led({ color = "amber", blink = false, className = "", size }: LedProps) {
  return (
    <span
      aria-hidden="true"
      className={`led led-${color}${blink ? " led-breathe" : ""}${className ? ` ${className}` : ""}`}
      style={size ? ({ width: size, height: size } as CSSProperties) : undefined}
    />
  );
}
