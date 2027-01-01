import { Led } from "./Led";

const METER_LEVELS = [38, 58, 44, 76, 64, 88, 52, 72, 46, 80, 62, 92, 56, 70, 48, 84];

export function RackTelemetry() {
  return (
    <div className="telemetry" role="img" aria-label="SHITBRO 音频机架信号监视器，输入输出均在线">
      <div className="telemetry-grid" aria-hidden="true" />
      <div className="telemetry-scan" aria-hidden="true" />
      <div className="telemetry-topline font-mono text-[9px] uppercase tracking-[0.2em]">
        <span className="text-amber">SHITBRO / SCOPE</span>
        <span className="text-rack-dim">48 kHz · 24 bit</span>
      </div>
      <div className="telemetry-wave" aria-hidden="true">
        <span className="telemetry-wave-line telemetry-wave-line-a" />
        <span className="telemetry-wave-line telemetry-wave-line-b" />
        <span className="telemetry-wave-line telemetry-wave-line-c" />
      </div>
      <div className="telemetry-meter" aria-hidden="true">
        {METER_LEVELS.map((height, index) => (
          <i key={index} style={{ height: `${height}%`, animationDelay: `${index * 45}ms` }} />
        ))}
      </div>
      <div className="telemetry-readout font-mono text-[9px] uppercase tracking-[0.18em] text-rack-dim">
        <span>IN L/R</span>
        <span className="text-amber">-0.2 dBTP</span>
        <span>OUT L/R</span>
      </div>
    </div>
  );
}

/** WebGL 不可用或仍在加载时的静态机架模块，保持和 3D 场景一致的空间比例。 */
export function RackSceneFallback({ loading = false }: { loading?: boolean }) {
  return (
    <aside className="rack-plate rack-visual relative w-full p-3.5 sm:p-4" aria-label="SHITBRO 音频机架模块">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="silk">
          <span className="text-amber">SHITBRO-RACK</span> · 2026
        </span>
        <span className="silk flex items-center gap-2 text-[9px]">
          <Led color="green" />
          {loading ? "BOOTING" : "ON AIR"}
        </span>
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-md border border-white/[0.08] bg-black/40 p-2 sm:p-3">
        <RackTelemetry />
        <div className="telemetry-corner telemetry-corner-tl" aria-hidden="true" />
        <div className="telemetry-corner telemetry-corner-br" aria-hidden="true" />
      </div>

      <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-rack-dim">
        <span>谢补柔 · DanJuan</span>
        <span className="text-amber">RACK UNIT SHITBRO</span>
      </div>
    </aside>
  );
}
