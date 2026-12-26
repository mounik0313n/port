"use client";
import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, MeshTransmissionMaterial, PerformanceMonitor, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useAccent, useInView, useMode } from "./useAccent";

/*
 * The hero crystal: a refractive glass icosahedron with lit edges, a glowing core inside a
 * slow wireframe cage, and two orbit rings carrying data tiles, with data pulses running the rings.
 * Every colour comes from the live brand kit, so it reads well on teal, gold, cream or black.
 */

type Palette = { accent: string; glassBg: THREE.Color; neutral: string; edge: string; glow: number; light: boolean };

const col = (v: string, fb: string) => { const c = new THREE.Color(); try { c.setStyle(v); } catch { c.set(fb); } return c; };
const lum = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

function usePalette(accent: string, bg: string, ink: string, light: boolean): Palette {
  return useMemo(() => {
    const a = col(accent, "#df5830"), b = col(bg, "#111111"), k = col(ink, "#f2f0ec");
    // The glass refracts a soft, neutral tint of the page (never a foreign blue on a teal kit).
    const glassBg = light ? b.clone().lerp(new THREE.Color("#ffffff"), 0.4) : b.clone().lerp(k, 0.14);
    // Bright accents (lime, gold) glow less so the core keeps its shape instead of blowing out.
    const glow = THREE.MathUtils.clamp(1.5 - lum(a) * 1.4, 0.35, 1.3);
    return { accent: `#${a.getHexString()}`, glassBg, neutral: light ? "#ffffff" : `#${b.clone().lerp(k, 0.55).getHexString()}`, edge: light ? `#${k.getHexString()}` : "#ffffff", glow, light };
  }, [accent, bg, ink, light]);
}

function Crystal({ pal, mobile, lite }: { pal: Palette; mobile: boolean; lite: boolean }) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const cage = useRef<THREE.LineSegments>(null);
  const shellGeo = useMemo(() => new THREE.IcosahedronGeometry(1.25, 0), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(shellGeo), [shellGeo]);
  const cageGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.6, 0)), []);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      const { x, y } = state.pointer;
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, x * 0.6 + t * 0.15, 3, dt);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -y * 0.35, 3, dt);
    }
    if (core.current) core.current.scale.setScalar(1 + Math.sin(t * 1.6) * 0.06);
    if (cage.current) { cage.current.rotation.y -= dt * 0.25; cage.current.rotation.z += dt * 0.1; }
  });
  return (
    <group ref={group} scale={mobile ? 0.8 : 0.72}>
      <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.8}>
        <mesh geometry={shellGeo}>
          {lite ? (
            <meshPhysicalMaterial color={pal.light ? "#f4f3f0" : pal.neutral} roughness={0.1} metalness={0.05} clearcoat={1} clearcoatRoughness={0.08} transparent opacity={pal.light ? 0.5 : 0.28} envMapIntensity={1.5} />
          ) : (
            <MeshTransmissionMaterial samples={6} resolution={512} background={pal.glassBg} thickness={0.45} roughness={0.12} transmission={1} ior={1.18}
              chromaticAberration={0.015} anisotropy={0} distortion={0} temporalDistortion={0} color="#ffffff" />
          )}
        </mesh>
        {/* lit facet edges: the detail that makes it read as cut glass */}
        <lineSegments geometry={edges} scale={1.002}>
          <lineBasicMaterial color={pal.edge} transparent opacity={pal.light ? 0.22 : 0.26} />
        </lineSegments>
        {/* core: glowing sphere, its halo, and a spinning wireframe cage */}
        <mesh ref={core}>
          <sphereGeometry args={[0.4, 64, 64]} />
          <meshStandardMaterial color={pal.accent} emissive={pal.accent} emissiveIntensity={pal.glow} roughness={0.25} metalness={0.1} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.52, 32, 32]} />
          <meshBasicMaterial color={pal.accent} transparent opacity={0.12} depthWrite={false} />
        </mesh>
        <lineSegments ref={cage} geometry={cageGeo}>
          <lineBasicMaterial color={pal.accent} transparent opacity={0.4} />
        </lineSegments>
      </Float>
      <Orbit pal={pal} tilt={[1.25, 0, -0.18]} radius={1.95} count={9} speed={-0.16} />
      <Orbit pal={pal} tilt={[1.6, 0.5, 0.35]} radius={2.25} count={6} speed={0.1} small />
    </group>
  );
}

/** A thin orbit ring with small rounded "data" tiles riding on it. */
function Orbit({ pal, tilt, radius, count, speed, small = false }: { pal: Palette; tilt: [number, number, number]; radius: number; count: number; speed: number; small?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const tiles = useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return { pos: [Math.cos(a) * radius, 0, Math.sin(a) * radius] as [number, number, number], i };
  }), [count, radius]);
  const pulses = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * speed;
    if (pulses.current) pulses.current.rotation.y += dt * speed * -3.2;
  });
  const s = small ? 0.1 : 0.14;
  // Two pulses per ring, each a bright head with a short fading tail.
  const TAIL = 6;
  return (
    <group rotation={tilt}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.004, 6, 200]} />
        <meshBasicMaterial color={pal.edge} transparent opacity={pal.light ? 0.16 : 0.12} />
      </mesh>
      <group ref={pulses}>
        {[0, Math.PI].map((start) => Array.from({ length: TAIL }, (_, j) => {
          const a = start - j * 0.045 * Math.sign(-speed || 1);
          return (
            <mesh key={`${start}-${j}`} position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]}>
              <sphereGeometry args={[0.03 * (1 - j / TAIL) + 0.008, 10, 10]} />
              <meshBasicMaterial color={pal.accent} transparent opacity={1 - j / TAIL} toneMapped={false} depthWrite={false} />
            </mesh>
          );
        }))}
      </group>
      <group ref={ref}>
        {tiles.map(({ pos, i }) => {
          const hot = i % 3 === 0;
          return (
            <RoundedBox key={i} args={[s, s, s]} radius={s * 0.25} position={pos}>
              <meshStandardMaterial color={hot ? pal.accent : pal.neutral} emissive={hot ? pal.accent : "#000000"} emissiveIntensity={hot ? pal.glow * 0.7 : 0} roughness={0.3} metalness={0.15} />
            </RoundedBox>
          );
        })}
      </group>
    </group>
  );
}

export default function HeroScene() {
  const { accent, bg, ink } = useAccent();
  const mode = useMode();
  const pal = usePalette(accent, bg, ink, mode === "light");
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
      <Canvas dpr={dpr} camera={{ position: [0, 0, 6], fov: 40 }} frameloop={inView ? "always" : "never"} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}>
        <PerformanceMonitor onDecline={() => { setDpr(1); setLite(true); }} flipflops={2} />
        <ambientLight intensity={pal.light ? 0.6 : 0.85} />
        <directionalLight position={[3, 4, 5]} intensity={1.1} />
        <pointLight position={[-3, -2, 2]} intensity={10} color={pal.accent} />
        <Crystal pal={pal} mobile={mobile} lite={lite} />
        {/* procedural studio lighting: no HDR file to download */}
        <Environment resolution={128}>
          <Lightformer form="rect" intensity={1.6} position={[0, 4, -6]} scale={[10, 2, 1]} />
          <Lightformer form="rect" intensity={2} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
          <Lightformer form="ring" intensity={3} color={pal.accent} position={[5, -1, 3]} scale={2.5} />
          <Lightformer form="circle" intensity={1.5} position={[0, -4, 3]} scale={4} />
        </Environment>
      </Canvas>
    </div>
  );
}
