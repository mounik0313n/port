"use client";
import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, MeshTransmissionMaterial, PerformanceMonitor, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useAccent, useInView } from "./useAccent";

function Crystal({ accent, accent2, mobile, lite }: { accent: string; accent2: string; mobile: boolean; lite: boolean }) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  useFrame((state, dt) => {
    if (!group.current) return;
    // ease toward the pointer for a subtle parallax tilt
    const { x, y } = state.pointer;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, x * 0.6 + state.clock.elapsedTime * 0.15, 3, dt);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -y * 0.35, 3, dt);
    if (core.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 1.6) * 0.06;
      core.current.scale.setScalar(s);
    }
  });
  return (
    <group ref={group} scale={mobile ? 0.85 : 0.78}>
      <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.8}>
        <mesh>
          <icosahedronGeometry args={[1.25, 0]} />
          {lite ? (
            <meshPhysicalMaterial color="#f4f3f0" roughness={0.12} metalness={0.05} clearcoat={1} clearcoatRoughness={0.1} transparent opacity={0.55} envMapIntensity={1.4} />
          ) : (
            <MeshTransmissionMaterial
              samples={4}
              resolution={384}
              background={GLASS_BG}
              thickness={0.6}
              roughness={0.08}
              transmission={1}
              ior={1.25}
              chromaticAberration={0.05}
              anisotropy={0.1}
              distortion={0.1}
              distortionScale={0.3}
              temporalDistortion={0.04}
              color="#ffffff"
            />
          )}
        </mesh>
        <mesh ref={core}>
          <sphereGeometry args={[0.42, 48, 48]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.1} roughness={0.3} />
        </mesh>
      </Float>
      <Orbit accent={accent} accent2={accent2} />
    </group>
  );
}

/** A ring of small glass "data" tiles orbiting the crystal. */
function Orbit({ accent, accent2 }: { accent: string; accent2: string }) {
  const ref = useRef<THREE.Group>(null);
  const tiles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const r = 2.15 + (i % 3) * 0.18;
        return { pos: [Math.cos(a) * r, Math.sin(a * 2) * 0.25, Math.sin(a) * r] as [number, number, number], i };
      }),
    []
  );
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y -= dt * 0.18;
  });
  return (
    <group ref={ref} rotation={[0.35, 0, -0.12]}>
      {tiles.map(({ pos, i }) => (
        <RoundedBox key={i} args={[0.16, 0.16, 0.16]} radius={0.04} position={pos}>
          <meshStandardMaterial
            color={i % 4 === 0 ? accent : i % 4 === 2 ? accent2 : "#f5f5f3"}
            emissive={i % 4 === 0 ? accent : "#000"}
            emissiveIntensity={i % 4 === 0 ? 0.8 : 0}
            roughness={0.35}
            metalness={0.1}
          />
        </RoundedBox>
      ))}
    </group>
  );
}

// Light backdrop the glass refracts (a transparent canvas would make it refract black).
const GLASS_BG = new THREE.Color("#efede9");

export default function HeroScene() {
  const { accent, accent2 } = useAccent();
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap);
  const mobile = typeof window !== "undefined" && window.innerWidth < 768;
  // Low-power devices get a cheap glass material; everyone drops resolution if FPS dips.
  const [lite, setLite] = useState(() => {
    if (typeof navigator === "undefined") return true;
    const nav = navigator as Navigator & { deviceMemory?: number };
    return mobile || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  });
  const [dpr, setDpr] = useState(mobile ? 1.25 : 1.5);
  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden>
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0, 6], fov: 40 }}
        frameloop={inView ? "always" : "never"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <PerformanceMonitor onDecline={() => { setDpr(1); setLite(true); }} flipflops={2} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 5]} intensity={1.4} />
        <pointLight position={[-3, -2, 2]} intensity={12} color={accent} />
        <Crystal accent={accent} accent2={accent2} mobile={mobile} lite={lite} />
        {/* procedural studio lighting: no HDR file to download */}
        <Environment resolution={128}>
          <Lightformer form="rect" intensity={3} position={[0, 4, -6]} scale={[10, 2, 1]} />
          <Lightformer form="rect" intensity={2} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
          <Lightformer form="ring" intensity={4} color={accent} position={[5, -1, 3]} scale={2.5} />
          <Lightformer form="circle" intensity={1.5} position={[0, -4, 3]} scale={4} />
        </Environment>
      </Canvas>
    </div>
  );
}
