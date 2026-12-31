import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

type VuMeterProps = {
  getAnalyser?: () => AnalyserNode | null;
};

const SEGMENTS = 14;

/** 双通道 LED 电平表:接了合成器就读真实 RMS,否则缓慢模拟跳动 */
export function VuMeter({ getAnalyser }: VuMeterProps) {
  const getterRef = useRef(getAnalyser);
  useEffect(() => {
    getterRef.current = getAnalyser;
  }, [getAnalyser]);
  const [levels, setLevels] = useState<[number, number]>(() =>
    prefersReducedMotion() ? [0.42, 0.36] : [0.04, 0.04],
  );

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let data: Uint8Array<ArrayBuffer> = new Uint8Array(1024);
    let cur: [number, number] = [0.03, 0.03];
    let phase = 0;

    const tick = () => {
      phase += 0.35;
      const analyser = getterRef.current?.() ?? null;
      let target: number;

      if (analyser) {
        if (data.length !== analyser.fftSize) data = new Uint8Array(analyser.fftSize);
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        target = Math.min(1, Math.sqrt(sum / data.length) * 3.6);
      } else {
        const raw = 0.24 + 0.16 * Math.sin(phase * 0.7) + 0.1 * Math.sin(phase * 1.9) + Math.random() * 0.05;
        target = Math.max(0.04, Math.min(0.8, raw));
      }

      const next: [number, number] = [
        cur[0] + (target - cur[0]) * (target > cur[0] ? 0.55 : 0.16),
        cur[1] + (Math.max(0.04, target * 0.88 + 0.03 * Math.sin(phase * 2.3)) - cur[1]) * (target > cur[1] ? 0.5 : 0.14),
      ];
      cur = next;
      setLevels(next);
    };

    tick();
    const id = window.setInterval(tick, 140);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex items-end gap-1.5" role="img" aria-label="音频电平表">
      {levels.map((level, ch) => (
        <div key={ch} className="flex flex-col-reverse gap-[3px]">
          {Array.from({ length: SEGMENTS }, (_, i) => {
            const lit = level > (i + 0.4) / SEGMENTS;
            const color = i >= SEGMENTS - 2 ? "bg-danger" : i >= SEGMENTS - 4 ? "bg-amber" : "bg-signal";
            return (
              <span
                key={i}
                className={`h-[5px] w-2 rounded-[1px] ${lit ? color : "bg-white/10"}`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
