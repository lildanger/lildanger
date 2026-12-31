export type WaveType = "sine" | "sawtooth" | "square";

/** 旋钮 0–1 映射到 55 Hz – 440 Hz(指数) */
export const pitchToFreq = (v: number) => 55 * Math.pow(2, v * 3);

/** 旋钮 0–1 映射到 80 Hz – ~5.9 kHz(指数) */
export const cutoffToHz = (v: number) => 80 * Math.pow(2, v * 6.2);

const MASTER_VOLUME = 0.16;

function makeDriveCurve(amount: number): Float32Array<ArrayBuffer> {
  const k = 1 + amount * 40;
  const n = 1025;
  const curve = new Float32Array(n);
  const norm = Math.tanh(k);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * k) / norm;
  }
  return curve;
}

/**
 * 一个极简的 Web Audio 减法合成器:
 * 双振荡器(锯齿/方波/正弦)→ 低通滤波 → 波形整形失真 → 主音量 → 分析器 → 输出
 */
export class SynthEngine {
  ctx: AudioContext | null = null;
  analyser: AnalyserNode | null = null;

  private oscA: OscillatorNode | null = null;
  private oscB: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private shaper: WaveShaperNode | null = null;
  private master: GainNode | null = null;

  ensure(): AudioContext | null {
    if (this.ctx) return this.ctx;

    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;

    const ctx = new Ctor();
    const oscA = ctx.createOscillator();
    oscA.type = "sawtooth";
    oscA.frequency.value = pitchToFreq(0.42);

    const oscB = ctx.createOscillator();
    oscB.type = "sawtooth";
    oscB.frequency.value = pitchToFreq(0.42) * 1.005;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cutoffToHz(0.55);
    filter.Q.value = 5;

    const shaper = ctx.createWaveShaper();
    shaper.curve = makeDriveCurve(0.32);
    shaper.oversample = "2x";

    const master = ctx.createGain();
    master.gain.value = 0;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.82;

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(shaper);
    shaper.connect(master);
    master.connect(analyser);
    analyser.connect(ctx.destination);
    oscA.start();
    oscB.start();

    this.ctx = ctx;
    this.oscA = oscA;
    this.oscB = oscB;
    this.filter = filter;
    this.shaper = shaper;
    this.master = master;
    this.analyser = analyser;
    return ctx;
  }

  /** 必须在用户手势里调用,浏览器才允许出声 */
  async resume() {
    const ctx = this.ensure();
    if (ctx && ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        /* 用户手势外调用会被拒绝,忽略即可 */
      }
    }
  }

  setWave(wave: WaveType) {
    if (this.oscA) this.oscA.type = wave;
    if (this.oscB) this.oscB.type = wave;
  }

  setPitch(v: number) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const f = pitchToFreq(v);
    this.oscA?.frequency.setTargetAtTime(f, t, 0.02);
    this.oscB?.frequency.setTargetAtTime(f * 1.005, t, 0.02);
  }

  setCutoff(v: number) {
    if (!this.ctx) return;
    this.filter?.frequency.setTargetAtTime(cutoffToHz(v), this.ctx.currentTime, 0.03);
  }

  setDrive(v: number) {
    if (!this.shaper) return;
    this.shaper.curve = makeDriveCurve(v);
  }

  noteOn() {
    if (!this.ctx || !this.master) return;
    void this.resume();
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(MASTER_VOLUME, t, 0.015);
  }

  noteOff() {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(0, t, 0.09);
  }

  dispose() {
    const ctx = this.ctx;
    this.ctx = null;
    this.analyser = null;
    this.oscA = null;
    this.oscB = null;
    this.filter = null;
    this.shaper = null;
    this.master = null;
    if (ctx) void ctx.close().catch(() => {});
  }
}
