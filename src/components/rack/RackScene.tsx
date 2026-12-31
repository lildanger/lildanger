import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Led } from "./Led";

type RackSceneProps = {
  /** 页面滚动进度(0–1),用来驱动机架随滚动翻转、下移 */
  progress?: MotionValue<number>;
};

/**
 * Hero 右侧的「真实光照 3D 机架」:
 * 一块用 PBR 金属材质 + 环境光照渲染的机架面板(纯程序化几何,无外部模型/贴图),
 * 一盏游走的琥珀点光源在哑光金属上扫出真实反射。桌面端才启用,其余设备回退静态版。
 */
export default function RackScene({ progress }: RackSceneProps) {
  const [dpr, setDpr] = useState(1.5);
  const [envMap, setEnvMap] = useState<THREE.Texture | null>(null);

  return (
    <aside className="rack-plate relative w-full p-3.5 sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="silk">
          <span className="text-amber">LD-RACK</span> · 2026
        </span>
        <span className="silk flex items-center gap-2 text-[9px]">
          <Led color="green" />
          ON AIR
        </span>
      </div>

      <div className="relative aspect-square w-full overflow-hidden rounded-md border border-white/[0.06] bg-black/40">
        <Canvas
          style={{ position: "absolute", inset: 0 }}
          dpr={dpr}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 0, 7.4], fov: 30, near: 0.1, far: 40 }}
        >
          <AdaptiveQuality onDecline={() => setDpr(1)} />
          <SceneContent progress={progress} envMap={envMap} onEnv={setEnvMap} />
        </Canvas>
      </div>

      <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-rack-dim">
        <span>谢补柔 · DanJuan</span>
        <span className="text-amber">RACK UNIT LD-2026</span>
      </div>
    </aside>
  );
}

function SceneContent({
  progress,
  envMap,
  onEnv,
}: {
  progress?: MotionValue<number>;
  envMap: THREE.Texture | null;
  onEnv: (tex: THREE.Texture | null) => void;
}) {
  return (
    <>
      <ambientLight intensity={0.18} />
      <directionalLight position={[4, 5, 6]} intensity={1.6} color="#fff2dd" />
      <directionalLight position={[-5, -2, 4]} intensity={0.5} color="#9db4ff" />
      <SweepLight />

      {/* 程序化环境反射:现场用四块发光板烘一张环境贴图,不加载外部 HDR 文件(CSP 纯 self) */}
      <StudioEnvironment onReady={onEnv} />

      <Rig progress={progress}>{envMap && <RackUnit envMap={envMap} />}</Rig>
    </>
  );
}

/** 4 盏 Lightformer 的等价物:PMREM 烘一张演播室环境贴图给 PBR 金属反射 */
function StudioEnvironment({ onReady }: { onReady: (tex: THREE.Texture | null) => void }) {
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = new THREE.Scene();
    const geo = new THREE.PlaneGeometry(1, 1);
    const mats: THREE.MeshBasicMaterial[] = [];

    const slab = (
      color: string,
      gain: number,
      pos: [number, number, number],
      rot: [number, number, number],
      scale: [number, number, number],
    ) => {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(gain),
        side: THREE.DoubleSide,
      });
      mats.push(mat);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(...pos);
      m.rotation.set(...rot);
      m.scale.set(...scale);
      envScene.add(m);
    };

    slab("#fff3e0", 5, [0, 4, 3], [Math.PI / 2, 0, 0], [8, 2, 1]); // 顶部柔光箱
    slab("#b8c7ff", 2.4, [-5, 1, 2], [0, Math.PI / 2, 0], [4, 5, 1]); // 左侧冷光
    slab("#ffd2a1", 1.4, [5, -1, 2], [0, -Math.PI / 2, 0], [4, 4, 1]); // 右侧暖光
    slab("#20180f", 0.4, [0, -4, 2], [-Math.PI / 2, 0, 0], [8, 2, 1]); // 底部压暗
    slab("#fff0dc", 1.8, [0, 1.2, 6], [0, Math.PI, 0], [7, 3, 1]); // 正前上方大柔光:正面板扫出渐变高光

    const target = pmrem.fromScene(envScene, 0.04);
    onReady(target.texture);

    return () => {
      onReady(null);
      target.dispose();
      pmrem.dispose();
      geo.dispose();
      mats.forEach((m) => m.dispose());
    };
  }, [gl, onReady]);

  return null;
}

/** 轻量帧率看门狗:开场 2.5 秒平均帧率低于 45fps 就把 DPR 降到 1 */
function AdaptiveQuality({ onDecline }: { onDecline: () => void }) {
  const acc = useRef({ frames: 0, time: 0, done: false });
  useFrame((_, delta) => {
    const a = acc.current;
    if (a.done) return;
    a.frames += 1;
    a.time += delta;
    if (a.time >= 2.5) {
      a.done = true;
      if (a.frames / a.time < 45) onDecline();
    }
  });
  return null;
}

/** 沿面板游走的琥珀点光源:在金属表面扫出真实反射 */
function SweepLight() {
  const light = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (!light.current) return;
    light.current.position.set(Math.sin(t * 0.55) * 1.5, Math.cos(t * 0.4) * 0.5 + 0.2, 0.9);
    light.current.intensity = 5 + Math.sin(t * 1.8) * 1.2;
  });
  return <pointLight ref={light} color="#ffb224" intensity={5} distance={5} decay={2} />;
}

/** 鼠标视差 + 滚动驱动的翻转,统一用 damp 平滑跟手 */
function Rig({ progress, children }: { progress?: MotionValue<number>; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const s = progress?.get() ?? 0;
    const targetY = -0.1 + pointer.current.x * 0.34 + s * 2.6;
    const targetX = -0.14 - pointer.current.y * 0.12 + s * 0.9;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 3.5, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 3.5, delta);
    g.position.y = Math.sin(t * 0.7) * 0.03 - s * 0.8;
  });

  return <group ref={group}>{children}</group>;
}

/* ---------- 用 Canvas 2D 现画的丝印 / 屏幕贴图(无外部资源) ---------- */

function useSilkTexture(text: string) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 160;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = "rgba(233, 228, 214, 0.82)";
      ctx.font = '600 88px "Geist Mono", ui-monospace, monospace';
      ctx.textBaseline = "middle";
      ctx.fillText(text, 8, 86);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [text]);
}

function useScreenTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#050607";
      ctx.fillRect(0, 0, 512, 256);
      ctx.strokeStyle = "rgba(255, 178, 36, 0.1)";
      ctx.lineWidth = 1;
      for (let x = 28; x <= 484; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 120);
        ctx.lineTo(x + 0.5, 216);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffb224";
      ctx.font = '600 42px "Geist Mono", ui-monospace, monospace';
      ctx.fillText("LD-2026", 28, 58);
      ctx.fillStyle = "rgba(255, 178, 36, 0.6)";
      ctx.font = '500 22px "Geist Mono", ui-monospace, monospace';
      ctx.fillText("AUDIO / CODE · ON AIR", 28, 96);
      for (let i = 0; i < 16; i++) {
        const h = 16 + ((i * 37) % 60);
        ctx.fillStyle = i > 12 ? "rgba(255, 120, 60, 0.9)" : "rgba(255, 178, 36, 0.85)";
        ctx.fillRect(28 + i * 28, 214 - h, 16, h);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);
}

/* ---------- 程序化机架面板 ---------- */

const SCREWS: [number, number][] = [
  [-1.62, 0.58],
  [1.62, 0.58],
  [-1.62, -0.58],
  [1.62, -0.58],
];
const JACKS = [-0.2, 0.12, 0.44, 0.76];
const LEDS = [
  { x: -1.5, color: "#ffb224", on: true },
  { x: -1.32, color: "#ffb224", on: true },
  { x: -1.14, color: "#5ee08a", on: true },
  { x: -0.96, color: "#8a8f98", on: false },
];
const VENTS = [0, 1, 2, 3, 4];

// 圆角面板几何:直接用 three 自带 addons,不引 drei
const panelGeometry = new RoundedBoxGeometry(3.6, 1.5, 0.16, 4, 0.04);
const bezelGeometry = new RoundedBoxGeometry(1.16, 0.62, 0.04, 4, 0.03);

function RackUnit({ envMap }: { envMap: THREE.Texture }) {
  const silk = useSilkTexture("DanJuan · LD-2026");
  const screen = useScreenTexture();
  const knob = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (knob.current) knob.current.rotation.z = Math.sin(clock.elapsedTime * 0.5) * 0.5;
  });

  return (
    <group>
      {/* 面板主体:深色阳极氧化铝质感 */}
      <mesh geometry={panelGeometry}>
        <meshStandardMaterial color="#202227" metalness={1} roughness={0.32} envMap={envMap} envMapIntensity={1.6} />
      </mesh>

      {/* 四角螺丝 */}
      {SCREWS.map(([x, y], i) => (
        <group key={i} position={[x, y, 0.085]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.03, 24]} />
            <meshStandardMaterial color="#9ea2a8" metalness={1} roughness={0.25} envMap={envMap} envMapIntensity={1.2} />
          </mesh>
          <mesh rotation={[0, 0, i % 2 ? 0.6 : -0.4]} position={[0, 0, 0.017]}>
            <boxGeometry args={[0.075, 0.012, 0.004]} />
            <meshBasicMaterial color="#0a0a0b" />
          </mesh>
        </group>
      ))}

      {/* 丝印铭牌 */}
      <mesh position={[-0.5, 0.46, 0.082]}>
        <planeGeometry args={[1.5, 0.235]} />
        <meshBasicMaterial map={silk} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      {/* 顶部散热槽 */}
      {VENTS.map((i) => (
        <mesh key={i} position={[0.62 + i * 0.13, 0.59, 0.083]}>
          <boxGeometry args={[0.09, 0.018, 0.008]} />
          <meshBasicMaterial color="#040405" />
        </mesh>
      ))}

      {/* OLED 屏 */}
      <group position={[1.08, 0.18, 0]}>
        <mesh geometry={bezelGeometry} position={[0, 0, 0.085]}>
          <meshStandardMaterial color="#0b0c0e" metalness={0.6} roughness={0.4} envMap={envMap} />
        </mesh>
        <mesh position={[0, 0, 0.107]}>
          <planeGeometry args={[1.04, 0.52]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </group>

      {/* 旋钮(缓慢来回转,静止时也在动) */}
      <group position={[-1.15, -0.08, 0.08]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.21, 0.23, 0.12, 48]} />
          <meshStandardMaterial color="#2b2d33" metalness={1} roughness={0.3} envMap={envMap} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.066]}>
          <cylinderGeometry args={[0.15, 0.15, 0.02, 48]} />
          <meshStandardMaterial color="#3c4048" metalness={1} roughness={0.22} envMap={envMap} />
        </mesh>
        <group ref={knob} position={[0, 0, 0.078]}>
          <mesh position={[0, 0.075, 0]}>
            <boxGeometry args={[0.022, 0.11, 0.01]} />
            <meshBasicMaterial color="#ffb224" toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* 指示灯 */}
      {LEDS.map((led, i) => (
        <mesh key={i} position={[led.x, -0.45, 0.086]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.03, 24]} />
          <meshStandardMaterial
            color={led.on ? led.color : "#2a2c30"}
            emissive={led.on ? led.color : "#000000"}
            emissiveIntensity={led.on ? 1.8 : 0}
            roughness={0.3}
          />
        </mesh>
      ))}

      {/* 插孔 */}
      {JACKS.map((x) => (
        <group key={x} position={[x, -0.45, 0.083]}>
          <mesh>
            <torusGeometry args={[0.062, 0.018, 16, 32]} />
            <meshStandardMaterial color="#a4a8ae" metalness={1} roughness={0.28} envMap={envMap} />
          </mesh>
          <mesh>
            <circleGeometry args={[0.045, 24]} />
            <meshBasicMaterial color="#050506" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
