import { Led } from "./Led";

const SPECTRUM = [32, 48, 36, 62, 44, 78, 58, 86, 66, 92, 72, 54, 68, 42, 76, 50, 64, 38];

export function HeroConsole() {
  return (
    <section className="hero-console" aria-label="SHITBRO 音频系统状态">
      <div className="hero-console-head">
        <span className="flex items-center gap-2">
          <Led color="amber" />
          SHITBRO AUDIO SYSTEM
        </span>
        <span>PATCH 07 / LIVE</span>
      </div>
      <div className="hero-console-body">
        <div className="hero-scope" aria-hidden="true">
          <span className="hero-scope-line hero-scope-line-a" />
          <span className="hero-scope-line hero-scope-line-b" />
        </div>
        <div className="hero-spectrum" aria-hidden="true">
          {SPECTRUM.map((height, index) => (
            <i key={index} style={{ height: `${height}%`, animationDelay: `${index * 42}ms` }} />
          ))}
        </div>
      </div>
      <div className="hero-console-foot">
        <span>INPUT L/R</span>
        <span className="hero-console-level">-0.2 dBTP</span>
        <span>48 kHz · 24 bit</span>
        <span className="hidden sm:inline">OUTPUT READY</span>
      </div>
    </section>
  );
}
