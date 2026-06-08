import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";

/**
 * Interactive 3D solitaire ring — gold band, faceted brilliant-cut diamond,
 * six-prong setting. Drag to rotate; idles into a slow cinematic turntable.
 * Rendered client-side only (lazy-loaded from Hero3D).
 */

const GOLD = "#E6C15A";

function useReducedMotion() {
  return useMemo(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);
}

function Diamond() {
  // Faceted brilliant cut: short faceted crown (table) + tapered pavilion.
  return (
    <group position={[0, 1.62, 0]}>
      {/* Crown — wide girdle tapering up to the table */}
      <mesh castShadow position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.17, 0.3, 0.12, 10, 1]} />
        <DiamondMaterial />
      </mesh>
      {/* Pavilion — facets tapering down to the culet */}
      <mesh castShadow position={[0, -0.16, 0]}>
        <coneGeometry args={[0.3, 0.32, 10, 1]} />
        <DiamondMaterial />
      </mesh>
    </group>
  );
}

function DiamondMaterial() {
  return (
    <meshPhysicalMaterial
      color={"#ffffff"}
      metalness={0}
      roughness={0}
      transmission={1}
      thickness={0.55}
      ior={2.42}
      dispersion={5}
      clearcoat={1}
      clearcoatRoughness={0}
      specularIntensity={1}
      envMapIntensity={3.4}
      flatShading
      attenuationColor={"#f3f8ff"}
      attenuationDistance={6}
    />
  );
}

function GoldMaterial({ roughness = 0.16 }: { roughness?: number }) {
  return (
    <meshStandardMaterial color={GOLD} metalness={1} roughness={roughness} envMapIntensity={1.5} />
  );
}

function Prongs() {
  const prongs = useMemo(() => Array.from({ length: 6 }), []);
  return (
    <group position={[0, 1.45, 0]}>
      {prongs.map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        const r = 0.27;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[r, 0, 0]} rotation={[0, 0, -0.12]} castShadow>
              <cylinderGeometry args={[0.028, 0.034, 0.42, 12]} />
              <GoldMaterial />
            </mesh>
            {/* Rounded prong tip gripping the girdle */}
            <mesh position={[r - 0.02, 0.22, 0]} castShadow>
              <sphereGeometry args={[0.04, 16, 16]} />
              <GoldMaterial />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Ring() {
  const group = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();

  useFrame((state) => {
    if (!group.current || reduced) return;
    const t = state.clock.elapsedTime;
    // Gentle cinematic float so the metal keeps catching the light.
    group.current.position.y = -0.1 + Math.sin(t * 0.9) * 0.04;
  });

  return (
    <group ref={group} position={[0, -0.1, 0]} scale={0.92}>
      {/* Band — torus standing on its profile, hole facing camera */}
      <mesh castShadow>
        <torusGeometry args={[1, 0.12, 40, 200]} />
        <GoldMaterial roughness={0.13} />
      </mesh>

      {/* Gallery rail under the head */}
      <mesh position={[0, 1.28, 0]}>
        <torusGeometry args={[0.26, 0.03, 16, 48]} />
        <GoldMaterial />
      </mesh>

      <Prongs />
      <Diamond />

      {/* Inner glints around the stone */}
      <Sparkles
        count={26}
        scale={[2.2, 2.2, 2.2]}
        position={[0, 1.6, 0]}
        size={2.5}
        speed={0.35}
        opacity={0.7}
        color={"#FFF3CC"}
      />
    </group>
  );
}

function StudioEnvironment() {
  // HDR-free studio: Lightformers generate the reflections on metal + diamond.
  return (
    <Environment resolution={256}>
      <Lightformer
        form="rect"
        intensity={2.2}
        position={[0, 5, -2]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[10, 10, 1]}
        color={"#fff7e6"}
      />
      <Lightformer
        form="rect"
        intensity={3}
        position={[3.5, 2, 3]}
        scale={[3.5, 4, 1]}
        color={"#ffffff"}
      />
      <Lightformer
        form="rect"
        intensity={2}
        position={[-3.5, 1.5, 2.5]}
        scale={[3, 4, 1]}
        color={"#ffe6b0"}
      />
      <Lightformer
        form="rect"
        intensity={1.6}
        position={[0, 1, -5]}
        scale={[8, 4, 1]}
        color={"#ffffff"}
      />
      {/* Bright backing panel so the diamond catches fire through its facets */}
      <Lightformer
        form="circle"
        intensity={6}
        position={[0, 1.5, -2.2]}
        scale={[1.4, 1.4, 1]}
        color={"#ffffff"}
      />
    </Environment>
  );
}

export default function RingScene() {
  const reduced = useReducedMotion();
  return (
    <Canvas
      camera={{ position: [0, 0.45, 6.4], fov: 32 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.18} />
      <spotLight position={[4, 6, 4]} angle={0.5} penumbra={1} intensity={2.2} color={"#fff4d6"} />
      <pointLight position={[-4, 2, -2]} intensity={1.2} color={"#bfae7a"} />

      <Suspense fallback={null}>
        <Ring />
        <StudioEnvironment />

        {/* Dark reflective surface, echoing the reference video */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.32, 0]}>
          <planeGeometry args={[40, 40]} />
          <MeshReflectorMaterial
            resolution={512}
            mixBlur={1}
            mixStrength={6}
            blur={[400, 120]}
            mirror={0.55}
            color={"#0A120D"}
            metalness={0.6}
            roughness={0.85}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.2}
          />
        </mesh>
      </Suspense>

      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        autoRotate={!reduced}
        autoRotateSpeed={0.9}
        target={[0, 0.45, 0]}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.62}
        rotateSpeed={0.7}
      />
    </Canvas>
  );
}
