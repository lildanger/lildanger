import type { CSSProperties } from "react";

type Corner = "tl" | "tr" | "bl" | "br";

const CORNER_CLASS: Record<Corner, string> = {
  tl: "left-2.5 top-2.5",
  tr: "right-2.5 top-2.5",
  bl: "left-2.5 bottom-2.5",
  br: "right-2.5 bottom-2.5",
};

const CORNER_ROT: Record<Corner, number> = { tl: 24, tr: 62, bl: 108, br: 148 };

export function Screw({ corner = "tl", className = "" }: { corner?: Corner; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`screw ${CORNER_CLASS[corner]} ${className}`}
      style={{ "--screw-rot": `${CORNER_ROT[corner]}deg` } as CSSProperties}
    />
  );
}

/** 面板四角的固定螺丝 */
export function PanelScrews() {
  return (
    <>
      <Screw corner="tl" />
      <Screw corner="tr" />
      <Screw corner="bl" />
      <Screw corner="br" />
    </>
  );
}
