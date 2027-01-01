import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Led } from "./Led";
import { RackTelemetry } from "./RackSceneFallback";

const RACK_MODEL_URL = "/models/rack-unit.glb";

type RackSceneProps = {
  /** 页面滚动进度(0–1),用来驱动机架随滚动翻转、下移 */
  progress?: MotionValue<number>;
};

/**
 * Hero 右侧的「真实光照 3D 机架」:
 * 面板模型由 Blender 5.3 建模导出(scripts/blender/build_rack.py → public/models/rack-unit.glb),
 * 这里用 PBR 金属材质 + 程序化环境反射 + 游走琥珀点光源呈现。桌面端才启用,其余设备回退静态版。
 */
export default function RackScene({ progress }: RackSceneProps) {
  const [dpr, setDpr] = useState(1.5);
  const [envMap, setEnvMap] = useState<THREE.Texture | null>(null);

  return (
    <aside className="rack-plate rack-visual relative w-full p-3.5 sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="silk">
        <span className="text-amber">SHITBRO-RACK</span> · 2026
        </span>
        <span className="silk flex items-center gap-2 text-[9px]">
          <Led color="green" />
          ON AIR
        </span>
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-md border border-white/[0.06] bg-black/40">
        <div className="rack-scene-backdrop" aria-hidden="true">
          <RackTelemetry />
        </div>
        <Canvas
          style={{ position: "absolute", inset: 0, zIndex: 2 }}
          dpr={dpr}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 0, 6.2], fov: 30, near: 0.1, far: 40 }}
        >
          <AdaptiveQuality onDecline={() => setDpr(1)} />
          <SceneContent progress={progress} envMap={envMap} onEnv={setEnvMap} />
        </Canvas>
        <div className="rack-scene-vignette" aria-hidden="true" />
      </div>

      <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-rack-dim">
        <span>谢补柔 · DanJuan</span>
        <span className="text-amber">RACK UNIT SHITBRO</span>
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
      <ambientLight intensity={0.16} />
      <directionalLight position={[4, 5, 6]} intensity={1.5} color="#fff2dd" />
      <directionalLight position={[-5, -2, 4]} intensity={0.45} color="#9db4ff" />
      <SweepLight />

      {/* 程序化环境反射:现场用发光板烘一张环境贴图,不加载外部 HDR 文件(CSP 纯 self) */}
      <StudioEnvironment onReady={onEnv} />

      <Rig progress={progress}>{envMap && <RackModel envMap={envMap} />}</Rig>
    </>
  );
}

/** Blender 导出的 GLB 机架面板:接上环境反射,并让旋钮缓慢摆动 */
function RackModel({ envMap }: { envMap: THREE.Texture }) {
  const gltf = useLoader(GLTFLoader, RACK_MODEL_URL);

  const root = useMemo(() => {
    const scene = gltf.scene.clone(true);
    scene.scale.setScalar(1.25);
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!(mesh as { isMesh?: boolean }).isMesh) return;
      const mat = mesh.material as THREE.Material | THREE.Material[];
      const list = Array.isArray(mat) ? mat : [mat];
      for (const m of list) {
        const std = m as THREE.MeshStandardMaterial;
        if (!(std as { isMeshStandardMaterial?: boolean }).isMeshStandardMaterial) continue;
        // 屏幕:换成不受光照影响的 Basic 材质,避免点光在屏上打出一坨反光
        if (std.name === "screen") {
          const tex = std.emissiveMap ?? std.map;
          mesh.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
          continue;
        }
        std.envMap = envMap;
        std.envMapIntensity = 1.6;
        // 发光件(LED / 旋钮指示条)不走 ACES 色调映射,保持饱和的琥珀色
        if (std.name === "amber_emit" || std.name === "green_emit") {
          std.toneMapped = false;
          std.emissiveIntensity = 1.0;
        }
        std.needsUpdate = true;
      }
    });
    return scene;
  }, [gltf, envMap]);

  const knobRef = useRef<THREE.Object3D | null>(null);
  useEffect(() => {
    knobRef.current = root.getObjectByName("Knob") ?? null;
  }, [root]);

  useFrame(({ clock }) => {
    if (knobRef.current) knobRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.5) * 0.5;
  });

  return <primitive object={root} />;
}

/** PMREM 烘一张演播室环境贴图给 PBR 金属反射(五块发光板) */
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
    slab("#d9dce2", 1.1, [-5, 1, 2], [0, Math.PI / 2, 0], [4, 5, 1]); // 左侧中性冷光
    slab("#ffd2a1", 1.4, [5, -1, 2], [0, -Math.PI / 2, 0], [4, 4, 1]); // 右侧暖光
    slab("#20180f", 0.4, [0, -4, 2], [-Math.PI / 2, 0, 0], [8, 2, 1]); // 底部压暗
    slab("#fff0dc", 2.6, [0, 1.2, 6], [0, Math.PI, 0], [7, 3, 1]); // 正前上方大柔光:正面板扫出渐变高光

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
    light.current.intensity = 3.2 + Math.sin(t * 1.8) * 0.7;
  });
  return <pointLight ref={light} color="#ffb224" intensity={3.2} distance={4.5} decay={2} />;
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
