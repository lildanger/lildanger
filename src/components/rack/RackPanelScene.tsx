import { Canvas, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const MODEL_URL = "/models/rack-panel-3u.glb";
const FACEPLATE_URL = "/panels/rack-3u.webp";
const SCALE = 0.92;

/**
 * Hero 顶部 3U 机架面板:
 * Blender 导出的 12 × 3.3 单位机身,相机按「整机完整入画」取景(约 85% 高度),
 * 用 RoomEnvironment 烘焙一张环境贴图给金属材质做反射,暖主光 + 冷轮廓光。
 */
export default function RackPanelScene() {
  return (
    <div className="hero-rack-scene" aria-hidden="true">
      {/* 场景完全静态(无 useFrame):按需渲染,只在挂载/资源加载/resize 时画一帧,避免常驻 60fps 空转烧 GPU */}
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 8.7], fov: 24, near: 0.1, far: 60 }}
      >
        <RackEnvironment />
        <ambientLight intensity={0.28} />
        <directionalLight position={[-5, 6, 9]} intensity={1.7} color="#ffd8b0" />
        <directionalLight position={[6, 3, 6]} intensity={0.75} color="#a9bcff" />
        <pointLight position={[-3.5, -1.2, 4.5]} intensity={7} color="#ffb224" distance={9} decay={2} />
        <RackModel />
      </Canvas>
    </div>
  );
}

/** 用 three 自带 RoomEnvironment 现烘环境贴图,让阳极氧化铝 / 钢螺丝有真实反射 */
function RackEnvironment() {
  const gl = useThree((state) => state.gl);
  const envTexture = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = new RoomEnvironment();
    const texture = pmrem.fromScene(envScene, 0.04).texture;
    envScene.dispose();
    pmrem.dispose();
    return texture;
  }, [gl]);

  useEffect(() => () => envTexture.dispose(), [envTexture]);

  // 声明式挂到 scene.environment,换贴图时 R3F 会自动触发重绘(兼容 frameloop="demand")
  return <primitive object={envTexture} attach="environment" />;
}

function RackModel() {
  const gltf = useLoader(GLTFLoader, MODEL_URL);
  const faceplateTexture = useLoader(THREE.TextureLoader, FACEPLATE_URL);
  const gl = useThree((state) => state.gl);

  const model = useMemo(() => {
    const texture = faceplateTexture.clone();
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = gl.capabilities.getMaxAnisotropy();
    texture.needsUpdate = true;

    const cloned = gltf.scene.clone(true);
    cloned.scale.setScalar(SCALE);
    cloned.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      // 面板正面的贴图由 R3F 侧的独立平面精确覆盖(GLB 自带的贴图平面在部分设备上不出图)
      if (mesh.name.startsWith("product_faceplate_finish") || mesh.name.startsWith("window_lip")) {
        mesh.visible = false;
        return;
      }
      materials.forEach((material) => {
        const standard = material as THREE.MeshStandardMaterial;
        if (!standard.isMeshStandardMaterial) return;
        const name = standard.name;
        if (name.includes("recessed") || name.includes("rack hole")) {
          standard.color.set("#080a0d");
          standard.metalness = 0.35;
          standard.roughness = 0.55;
        } else if (name.includes("graphite")) {
          standard.color.set("#1b2027");
          standard.metalness = 0.88;
          standard.roughness = 0.4;
        } else if (name.includes("machined")) {
          standard.color.set("#2d3640");
          standard.metalness = 0.95;
          standard.roughness = 0.3;
        } else if (name.includes("screw")) {
          standard.color.set("#9a948a");
          standard.metalness = 0.9;
          standard.roughness = 0.32;
        }
        standard.envMapIntensity = 0.56;
        standard.needsUpdate = true;
      });
    });
    return { cloned, texture };
  }, [gltf, faceplateTexture, gl]);

  useEffect(() => () => model.texture.dispose(), [model]);

  return (
    <>
      <primitive object={model.cloned} />
      {/* 面板正面烘焙贴图:与 GLB 的 product_faceplate_finish 同位置同尺寸,不受光、不做色调映射,保持产品摄影原色 */}
      <mesh position={[0, 0, 0.39 * SCALE + 0.004]}>
        <planeGeometry args={[11.92 * SCALE, 2.96 * SCALE]} />
        <meshBasicMaterial map={model.texture} toneMapped={false} />
      </mesh>
    </>
  );
}
