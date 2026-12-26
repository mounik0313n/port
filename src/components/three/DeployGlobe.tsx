"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAccent, useInView, useMode } from "./useAccent";

/*
 * "Forward-deployed" in one picture: a quiet sphere of points, a core node, and customer
 * sites around it. Data pulses travel out along arcs and come back. Minimal and dark:
 * white hairline points, the visit's accent colour for everything that moves.
 * Pointer tilts it, hover speeds it up, a click fires a burst of deployments.
 */

const R = 1.15;
const fib = (n: number) => {
  const out: THREE.Vector3[] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), t = g * i;
    out.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(R));
  }
  return out;
};
const ll = (lat: number, lon: number) => {
  const p = (90 - lat) * (Math.PI / 180), t = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(-Math.sin(p) * Math.cos(t), Math.cos(p), Math.sin(p) * Math.sin(t)).multiplyScalar(R);
};

// core (India) and deployment sites spread around the globe
const CORE = ll(20, 78);
const SITES = [ll(51, 0), ll(40, -74), ll(37, -122), ll(1, 103), ll(25, 55), ll(35, 139), ll(-33, 151), ll(52, 13)];

function arc(a: THREE.Vector3, b: THREE.Vector3) {
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const lift = 1 + a.distanceTo(b) * 0.38;
  mid.normalize().multiplyScalar(R * lift);
  return new THREE.QuadraticBezierCurve3(a, mid, b);
}

const dotVert = /* glsl */ `
uniform float uDpr; attribute float aR; varying float vA;
void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * mv;
  // fade the far side for depth
  vec3 n = normalize(normalMatrix * normalize(position)); vA = smoothstep(-0.2, 0.5, n.z) * (0.55 + aR*0.45);
  gl_PointSize = (2.4 + aR * 1.2) * uDpr * (4.6 / -mv.z); }`;
const dotFrag = /* glsl */ `
uniform vec3 uCol; varying float vA;
void main(){ float r = length(gl_PointCoord-.5); if(r>.5) discard; gl_FragColor = vec4(uCol, vA * smoothstep(.5,.1,r)); }`;

type Pulse = { arc: number; t: number; speed: number; back: boolean };

function Globe({ accent, bg, boost, burstKey, reduced, light }: { accent: string; bg: string; boost: number; burstKey: number; reduced: boolean; light: boolean }) {
  const ink = light ? "#16171b" : "#ffffff";
  const group = useRef<THREE.Group>(null);
  const pulsesRef = useRef<THREE.InstancedMesh>(null);
  const siteRefs = useRef<(THREE.Mesh | null)[]>([]);
  const speed = useRef(1);
  const pulses = useRef<Pulse[]>([]);
  const arcs = useMemo(() => SITES.map((s) => arc(CORE, s)), []);
  const arcGeos = useMemo(() => arcs.map((c) => new THREE.BufferGeometry().setFromPoints(c.getPoints(64))), [arcs]);
  const dots = useMemo(() => {
    const pts = fib(1600);
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    g.setAttribute("aR", new THREE.BufferAttribute(new Float32Array(pts.map((_, i) => (Math.sin(i * 12.9898) * 43758.5453) % 1 * 0.5 + 0.5)), 1));
    return g;
  }, []);
  const dotUniforms = useMemo(() => ({ uCol: { value: new THREE.Color("#e9e9ef") }, uDpr: { value: 1 } }), []);
  const dotMat = useRef<THREE.ShaderMaterial>(null);
  const col = useMemo(() => new THREE.Color(accent), [accent]);
  const lines = useMemo(() => arcGeos.map((g) => new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.28 }))), [arcGeos, col]);
  useEffect(() => () => lines.forEach((l) => (l.material as THREE.Material).dispose()), [lines]);
  const MAX = 48;
  const tmp = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => () => { dots.dispose(); arcGeos.forEach((g) => g.dispose()); }, [dots, arcGeos]);
  useEffect(() => {
    pulses.current = arcs.map((_, i) => ({ arc: i, t: Math.random(), speed: 0.18 + Math.random() * 0.12, back: Math.random() > 0.5 }));
  }, [arcs]);
  useEffect(() => {
    if (!burstKey) return;
    for (let i = 0; i < 16 && pulses.current.length < MAX; i++)
      pulses.current.push({ arc: i % arcs.length, t: 0, speed: 0.5 + Math.random() * 0.3, back: false });
  }, [burstKey, arcs.length]);

  useFrame((state, dt) => {
    if (dotMat.current) {
      dotMat.current.uniforms.uDpr.value = state.gl.getPixelRatio();
      dotMat.current.uniforms.uCol.value.set(light ? "#26272d" : "#e9e9ef");
    }
    speed.current = THREE.MathUtils.damp(speed.current, boost, 3, dt);
    const g = group.current;
    if (g && !reduced) {
      g.rotation.y += dt * 0.08 * speed.current;
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.25 - state.pointer.y * 0.25, 2.5, dt);
      g.rotation.z = THREE.MathUtils.damp(g.rotation.z, state.pointer.x * -0.12, 2.5, dt);
    }
    // pulses: travel along arcs; extra burst pulses retire at the end
    const list = pulses.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.t += dt * p.speed * (reduced ? 0 : speed.current);
      if (p.t >= 1) {
        if (i >= arcs.length) { list.splice(i, 1); continue; }
        p.t = 0; p.back = !p.back;
      }
    }
    const mesh = pulsesRef.current;
    if (mesh) {
      for (let i = 0; i < MAX; i++) {
        const p = list[i];
        if (!p) { tmp.scale.setScalar(0); tmp.updateMatrix(); mesh.setMatrixAt(i, tmp.matrix); continue; }
        const pt = arcs[p.arc].getPoint(p.back ? 1 - p.t : p.t);
        tmp.position.copy(pt);
        tmp.scale.setScalar(0.6 + Math.sin(p.t * Math.PI) * 0.8);
        tmp.updateMatrix();
        mesh.setMatrixAt(i, tmp.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
    const t = state.clock.elapsedTime;
    siteRefs.current.forEach((m, i) => m && m.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.25));
  });

  return (
    <group ref={group} rotation={[0.25, -1.9, 0]}>
      <points geometry={dots}>
        <shaderMaterial ref={dotMat} vertexShader={dotVert} fragmentShader={dotFrag} uniforms={dotUniforms} transparent depthWrite={false} />
      </points>
      {/* faint inner core so the far side reads as a solid ball */}
      <mesh><sphereGeometry args={[R * 0.985, 48, 48]} /><meshBasicMaterial color={bg} transparent opacity={light ? 0.7 : 0.78} /></mesh>
      {lines.map((l, i) => <primitive key={i} object={l} />)}
      <mesh position={CORE}><sphereGeometry args={[0.035, 16, 16]} /><meshBasicMaterial color={col} /></mesh>
      <mesh position={CORE}><sphereGeometry args={[0.07, 16, 16]} /><meshBasicMaterial color={col} transparent opacity={0.25} /></mesh>
      {SITES.map((s, i) => (
        <mesh key={i} position={s} ref={(m) => { siteRefs.current[i] = m; }}>
          <sphereGeometry args={[0.022, 12, 12]} /><meshBasicMaterial color={ink} />
        </mesh>
      ))}
      <instancedMesh ref={pulsesRef} args={[undefined, undefined, MAX]} frustumCulled={false}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshBasicMaterial color={col} toneMapped={false} />
      </instancedMesh>
      {/* tilted orbit ring */}
      <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
        <torusGeometry args={[R * 1.32, 0.0025, 8, 160]} />
        <meshBasicMaterial color={ink} transparent opacity={light ? 0.18 : 0.14} />
      </mesh>
    </group>
  );
}

export default function DeployGlobe() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const { accent, bg } = useAccent();
  const mode = useMode();
  const [hover, setHover] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return (
    <div ref={ref} className="relative size-full cursor-pointer" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
      onClick={() => setBurstKey((k) => k + 1)} role="img" aria-label="Globe showing AI deployments travelling from a core to customer sites. Click to deploy.">
      <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 6.3], fov: 38 }} frameloop={inView ? "always" : "never"} gl={{ antialias: true, alpha: true }}>
        <Globe accent={accent} bg={bg} boost={hover ? 2.6 : 1} burstKey={burstKey} reduced={reduced} light={mode === "light"} />
      </Canvas>
    </div>
  );
}
