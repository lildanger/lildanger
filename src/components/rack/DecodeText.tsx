import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&@$";

type DecodeTextProps = {
  texts: string[];
  interval?: number;
  className?: string;
};

/** 终端解码式轮播:逐字从乱码“解密”成目标文案,每隔 interval 换下一句 */
export function DecodeText({ texts, interval = 4200, className = "" }: DecodeTextProps) {
  const [index, setIndex] = useState(0);
  const [display, setDisplay] = useState(texts[0] ?? "");

  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % texts.length), interval);
    return () => window.clearInterval(id);
  }, [interval, texts.length]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const target = texts[index] ?? "";
    const chars = Array.from(target);
    const total = chars.length + 14;
    let frame = 0;

    const id = window.setInterval(() => {
      frame += 1;
      const out = chars
        .map((ch, i) => {
          if (ch === " ") return " ";
          if (i < frame) return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join("");
      setDisplay(out);
      if (frame >= total) window.clearInterval(id);
    }, 34);

    return () => window.clearInterval(id);
  }, [index, texts]);

  return <span className={className}>{prefersReducedMotion() ? (texts[index] ?? "") : display}</span>;
}
