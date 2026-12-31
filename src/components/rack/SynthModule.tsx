import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { Knob } from "./Knob";
import { Led } from "./Led";
import { Oscilloscope } from "./Oscilloscope";
import { PanelScrews } from "./Screw";
import { VuMeter } from "./VuMeter";
import { SynthEngine, cutoffToHz, pitchToFreq, type WaveType } from "@/lib/synth";

const WAVES: { id: WaveType; label: string }[] = [
  { id: "sine", label: "SINE" },
  { id: "sawtooth", label: "SAW" },
  { id: "square", label: "SQR" },
];

/** 首页右侧的 Web Audio 合成器模块:拖动旋钮改参数,按住 PLAY 真实发声,示波器和电平表实时响应 */
export function SynthModule() {
  const engineRef = useRef<SynthEngine | null>(null);
  const [powered, setPowered] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [wave, setWave] = useState<WaveType>("sawtooth");
  const [pitch, setPitch] = useState(0.42);
  const [cutoff, setCutoff] = useState(0.55);
  const [drive, setDrive] = useState(0.32);

  const getAnalyser = useCallback(() => engineRef.current?.analyser ?? null, []);

  const ensureEngine = useCallback(() => {
    if (!engineRef.current) engineRef.current = new SynthEngine();
    const engine = engineRef.current;
    engine.ensure();
    engine.setWave(wave);
    engine.setPitch(pitch);
    engine.setCutoff(cutoff);
    engine.setDrive(drive);
    return engine;
  }, [wave, pitch, cutoff, drive]);

  useEffect(
    () => () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    },
    [],
  );

  const togglePower = () => {
    if (powered) {
      engineRef.current?.dispose();
      engineRef.current = null;
      setPowered(false);
      setPlaying(false);
    } else {
      const engine = ensureEngine();
      void engine.resume();
      setPowered(true);
    }
  };

  const press = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* 忽略 */
    }
    const engine = ensureEngine();
    engine.resume().catch(() => {});
    engine.noteOn();
    setPowered(true);
    setPlaying(true);
  };

  const release = () => {
    engineRef.current?.noteOff();
    setPlaying(false);
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (e.repeat || playing) return;
    const engine = ensureEngine();
    void engine.resume();
    engine.noteOn();
    setPowered(true);
    setPlaying(true);
  };

  const handleKeyUp = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    release();
  };

  const changePitch = (v: number) => {
    setPitch(v);
    engineRef.current?.setPitch(v);
  };
  const changeCutoff = (v: number) => {
    setCutoff(v);
    engineRef.current?.setCutoff(v);
  };
  const changeDrive = (v: number) => {
    setDrive(v);
    engineRef.current?.setDrive(v);
  };
  const changeWave = (w: WaveType) => {
    setWave(w);
    engineRef.current?.setWave(w);
  };

  const freq = Math.round(pitchToFreq(pitch));
  const cutHz = cutoffToHz(cutoff);
  const cutText = cutHz >= 1000 ? `${(cutHz / 1000).toFixed(2)}kHz` : `${Math.round(cutHz)}Hz`;

  return (
    <div className="rack-plate relative w-full p-5 sm:p-6">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="silk">
          <span className="text-amber">LD-SYNTH / 01</span> · WAVE MONITOR
        </span>
        <span className="flex items-center gap-2">
          <Led color={powered ? "green" : "off"} blink={powered} />
          <span className="silk text-[9px]">{powered ? "PWR ON" : "PWR OFF"}</span>
        </span>
      </div>

      {/* 示波器屏幕 */}
      <div className={`crt-frame${powered ? " is-live" : ""}`}>
        <div className="crt-screen h-44">
          <Oscilloscope getAnalyser={getAnalyser} className="absolute inset-0" />
          <div className="pointer-events-none absolute inset-x-2.5 top-2 flex justify-between font-mono text-[9px] uppercase tracking-wider text-amber/85">
            <span>CH1 {freq}Hz</span>
            <span>{wave} · CUT {cutText}</span>
          </div>
        </div>
      </div>

      {/* 旋钮 + 电平表 */}
      <div className="mt-4 flex items-center justify-between gap-2">
        <div className="flex flex-1 justify-around">
          <Knob label="PITCH" value={pitch} onChange={changePitch} ariaLabel="音高" />
          <Knob label="CUTOFF" value={cutoff} onChange={changeCutoff} ariaLabel="滤波截止频率" />
          <Knob label="DRIVE" value={drive} onChange={changeDrive} ariaLabel="失真驱动" />
        </div>
        <div className="flex flex-col items-center gap-1.5 border-l border-white/[0.05] pl-2.5">
          <VuMeter getAnalyser={getAnalyser} />
          <span className="silk text-[8px] tracking-[0.2em]">VU L/R</span>
        </div>
      </div>

      {/* 波形选择 + 试听键 */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.05] pt-3.5">
        <div role="group" aria-label="波形选择" className="flex gap-1.5">
          {WAVES.map((w) => {
            const selected = wave === w.id;
            return (
              <button
                key={w.id}
                type="button"
                aria-pressed={selected}
                onClick={() => changeWave(w.id)}
                className={`rounded-md border px-2.5 py-2 font-mono text-[10px] tracking-[0.14em] transition-all ${
                  selected
                    ? "border-amber/60 bg-amber/15 text-amber shadow-[0_0_12px_rgba(255,178,36,0.25)]"
                    : "border-white/[0.07] bg-black/30 text-rack-dim hover:border-white/15 hover:text-rack-ink"
                }`}
              >
                {w.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label={playing ? "SOUNDING… · 松开停止" : "HOLD TO PLAY · 按住试听合成器"}
          aria-pressed={playing}
          onPointerDown={press}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
          onBlur={release}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onContextMenu={(e) => e.preventDefault()}
          className="btn-metal h-10 min-w-[7.5rem] flex-1 touch-none px-3 font-mono text-[11px] uppercase tracking-[0.16em]"
          style={playing ? { borderColor: "#ffb224", color: "#ffd37a" } : undefined}
        >
          <Led color={playing ? "amber" : "off"} />
          {playing ? "SOUNDING…" : "HOLD TO PLAY"}
        </button>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          className="btn-metal h-7 px-2.5 font-mono text-[10px] uppercase tracking-[0.18em]"
          onClick={togglePower}
          aria-pressed={powered}
        >
          <Led color={powered ? "green" : "off"} />
          POWER
        </button>
        <p className="text-right font-mono text-[9px] uppercase tracking-[0.12em] text-rack-dim">
          拖旋钮调音 · 按住 PLAY 发声
        </p>
      </div>

      <PanelScrews />
    </div>
  );
}
