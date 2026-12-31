import { useEffect, useRef } from "react";

type OscilloscopeProps = {
  /** 返回已连接的分析器;没有时画模拟波形 */
  getAnalyser?: () => AnalyserNode | null;
  className?: string;
};

/** Canvas 2D 实时示波器:接了合成器就画真实音频,否则画模拟波形 */
export function Oscilloscope({ getAnalyser, className = "" }: OscilloscopeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const getterRef = useRef(getAnalyser);
  useEffect(() => {
    getterRef.current = getAnalyser;
  }, [getAnalyser]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let visible = true;
    let width = 0;
    let height = 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    let timeData: Uint8Array<ArrayBuffer> = new Uint8Array(1024);

    const drawGrid = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(120, 220, 160, 0.07)";
      ctx.beginPath();
      const stepX = width / 10;
      const stepY = height / 8;
      for (let i = 1; i < 10; i++) {
        ctx.moveTo(Math.round(i * stepX) + 0.5, 0);
        ctx.lineTo(Math.round(i * stepX) + 0.5, height);
      }
      for (let j = 1; j < 8; j++) {
        ctx.moveTo(0, Math.round(j * stepY) + 0.5);
        ctx.lineTo(width, Math.round(j * stepY) + 0.5);
      }
      ctx.stroke();

      ctx.strokeStyle = "rgba(120, 220, 160, 0.15)";
      ctx.beginPath();
      ctx.moveTo(0, Math.round(height / 2) + 0.5);
      ctx.lineTo(width, Math.round(height / 2) + 0.5);
      ctx.stroke();
    };

    const strokeSignal = (points: Float32Array) => {
      const n = points.length;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * width;
        const y = height / 2 + points[i] * height * 0.42;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    const drawWave = (points: Float32Array) => {
      ctx.save();
      ctx.lineJoin = "round";
      // 廉价辉光:先描一道宽的半透明线,再描细的亮线(比 shadowBlur 省大量算力)
      ctx.strokeStyle = "rgba(255, 178, 36, 0.22)";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      strokeSignal(points);
      ctx.strokeStyle = "#ffb224";
      ctx.lineWidth = 2;
      strokeSignal(points);
      ctx.restore();
    };

    let lastDraw = -Infinity;

    const render = (t: number) => {
      // 约 30fps 上限,避免 60fps 持续占用主线程
      if (t - lastDraw >= 32) {
        lastDraw = t;
        if (visible) {
          drawGrid();
          const analyser = getterRef.current?.() ?? null;
          let signal: Float32Array;

          if (analyser) {
            if (timeData.length !== analyser.fftSize) timeData = new Uint8Array(analyser.fftSize);
            analyser.getByteTimeDomainData(timeData);
            const n = Math.min(timeData.length, 512);
            signal = new Float32Array(n);
            for (let i = 0; i < n; i++) signal[i] = (timeData[i] - 128) / 128;
          } else {
            const n = 220;
            signal = new Float32Array(n);
            const sec = t / 1000;
            const amp = 0.42 + 0.16 * Math.sin(sec * 1.3);
            for (let i = 0; i < n; i++) {
              const x = i / (n - 1);
              signal[i] =
                Math.sin(x * Math.PI * 6 + sec * 2.2) * amp +
                Math.sin(x * Math.PI * 14 - sec * 3.1) * amp * 0.28 +
                Math.sin(x * Math.PI * 2 + sec * 0.9) * amp * 0.18;
            }
          }
          drawWave(signal);
        }
      }
      if (!reduceMotion) raf = requestAnimationFrame(render);
    };

    if (reduceMotion) render(0);
    else raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={`block h-full w-full ${className}`} />;
}
