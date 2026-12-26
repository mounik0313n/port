"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { AnimatePresence, motion } from "motion/react";
import { useAccent, useInView } from "./useAccent";

/*
 * A point-cloud hologram built from the real portrait cut-out (public/media/avatar-cutout.png).
 * Every point keeps the photo's colour, so it looks like the person, with a light tint of the
 * visit's accent colour, a scan line, a little glitch, and depth so it turns in 3D.
 * Interactions: follows the pointer, points scatter around the cursor, a click bursts and
 * reassembles it and opens the chat.
 */

const vert = /* glsl */ `
attribute vec3 aScatter;
attribute vec3 aColor;
attribute float aRand;
uniform float uTime, uProgress, uSize, uBurst, uHover, uDpr;
uniform vec2 uMouse;
varying vec3 vColor;
varying float vAlpha;
varying float vScan;
void main() {
  vec3 target = position;
  float delay = aRand * 0.3 + (1.0 - (target.y + 1.2) / 2.4) * 0.3;
  float p = clamp((uProgress - delay) / 0.4, 0.0, 1.0);
  p = p * p * (3.0 - 2.0 * p);
  vec3 pos = mix(aScatter, target, p);
  pos += 0.005 * vec3(sin(uTime * 2.0 + aRand * 40.0), cos(uTime * 1.7 + aRand * 30.0), 0.0);
  vec2 d = pos.xy - uMouse;
  float f = uHover * smoothstep(0.2, 0.0, length(d));
  pos.xy += normalize(d + 1e-5) * f * 0.08;
  pos.z += f * 0.3;
  pos += normalize(target - vec3(0.0, 0.1, -0.4)) * (0.5 + aRand * 0.9) * uBurst;
  float gy = fract(uTime * 0.23) * 2.8 - 1.4;
  float glitch = step(0.93, fract(sin(floor(uTime * 5.0) * 12.9898) * 43758.5453));
  pos.x += glitch * step(abs(pos.y - gy), 0.035) * 0.07;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uDpr * (0.85 + aRand * 0.3) / -mv.z;
  float scanY = mod(uTime * 0.5, 3.2) - 1.6;
  vScan = smoothstep(0.07, 0.0, abs(target.y - scanY));
  vColor = aColor;
  vAlpha = p * smoothstep(-1.22, -0.8, target.y);
}`;

const frag = /* glsl */ `
uniform vec3 uAccent;
uniform float uMix;
varying vec3 vColor;
varying float vAlpha;
varying float vScan;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  vec3 col = mix(vColor, uAccent, uMix + vScan * 0.6);
  col += vScan * 0.25;
  gl_FragColor = vec4(col, smoothstep(0.5, 0.2, r) * vAlpha);
}`;

type Cloud = { pos: Float32Array; scatter: Float32Array; color: Float32Array; rand: Float32Array; step: number };

/** Sample the cut-out into points, with an ellipsoid "bust" depth so it has real volume. */
function sample(img: HTMLImageElement, step: number): Cloud {
  const S = 360;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, S, S);
  const { data } = ctx.getImageData(0, 0, S, S);
  const pos: number[] = [], col: number[] = [], sc: number[] = [], rnd: number[] = [];
  const push = (fx: number, fy: number) => {
    const px = Math.max(0, Math.min(S - 1, Math.round(fx))), py = Math.max(0, Math.min(S - 1, Math.round(fy)));
    const i = (py * S + px) * 4;
    if (data[i + 3] < 90) return;
    // gentle S-curve contrast so skin, glasses and tie read clearly on a light background
    const k = (c: number) => Math.min(1, Math.max(0, (c / 255 - 0.5) * 1.3 + 0.47));
    const r = k(data[i]), g = k(data[i + 1]), b = k(data[i + 2]);
    const u = fx / S, v = fy / S;
    const hx = (u - 0.505) / 0.14, hy = (v - 0.235) / 0.18;
    const head = hx * hx + hy * hy;
    const torso = Math.max(0, 1 - ((u - 0.5) / 0.38) ** 2);
    let z = 0.22 * Math.sqrt(torso);
    if (head < 1) z = Math.max(z, 0.12 + 0.3 * Math.sqrt(1 - head));
    z += (r + g + b) * 0.012;
    pos.push((u - 0.5) * 2.4, (0.5 - v) * 2.4, z);
    col.push(r, g, b);
    const a = Math.random() * Math.PI * 2, rad = 1.6 + Math.random() * 1.6;
    sc.push(Math.cos(a) * rad, (Math.random() - 0.5) * 3.2, Math.sin(a) * rad - 0.5);
    rnd.push(Math.random());
  };
  const jit = () => (Math.random() - 0.5) * step * 0.3;
  for (let y = 0; y < S; y += step) for (let x = 0; x < S; x += step) push(x + jit(), y + jit());
  // the face gets a second, offset pass: twice the detail where recognition happens
  const fh = step / 2;
  for (let y = 0.1 * S; y < 0.44 * S; y += step) for (let x = 0.33 * S; x < 0.68 * S; x += step) {
    const hx = (x / S - 0.505) / 0.15, hy = (y / S - 0.235) / 0.2;
    if (hx * hx + hy * hy < 1) push(x + fh + jit(), y + fh + jit());
  }
  return { pos: new Float32Array(pos), color: new Float32Array(col), scatter: new Float32Array(sc), rand: new Float32Array(rnd), step };
}

function Hologram({ cloud, accent, burstKey, reduced, onClick }: { cloud: Cloud; accent: string; burstKey: number; reduced: boolean; onClick: () => void }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const burst = useRef(0);
  useEffect(() => { if (burstKey) burst.current = 1; }, [burstKey]);
  const group = useRef<THREE.Group>(null);
  const hoverT = useRef(0);
  const mouse = useRef(new THREE.Vector2(9, 9));
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(cloud.pos, 3));
    g.setAttribute("aScatter", new THREE.BufferAttribute(cloud.scatter, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(cloud.color, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(cloud.rand, 1));
    return g;
  }, [cloud]);
  const uniforms = useMemo(() => ({
      uTime: { value: 0 }, uProgress: { value: reduced ? 1 : 0 }, uSize: { value: cloud.step * 5.2 }, uBurst: { value: 0 },
      uHover: { value: 0 }, uDpr: { value: 1 }, uMouse: { value: new THREE.Vector2(9, 9) },
      uAccent: { value: new THREE.Color(accent) }, uMix: { value: 0.12 },
  }), [cloud, accent, reduced]);
  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((state, dt) => {
    if (!matRef.current) return;
    const u = matRef.current.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uDpr.value = state.gl.getPixelRatio();
    if (!reduced) u.uProgress.value = Math.min(1, u.uProgress.value + dt * 0.45);
    u.uHover.value = THREE.MathUtils.damp(u.uHover.value, hoverT.current, 6, dt);
    (u.uMouse.value as THREE.Vector2).lerp(mouse.current, 0.25);
    burst.current = THREE.MathUtils.damp(burst.current, 0, 2.6, dt);
    u.uBurst.value = burst.current;
    if (group.current && !reduced) {
      const { x, y } = state.pointer;
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, x * 0.5 + Math.sin(state.clock.elapsedTime * 0.4) * 0.08, 3, dt);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -y * 0.18, 3, dt);
      group.current.position.y = -0.12 + Math.sin(state.clock.elapsedTime * 1.1) * 0.025;
    }
  });

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!group.current) return;
    const p = group.current.worldToLocal(e.point.clone());
    mouse.current.set(p.x, p.y);
  };

  return (
    <group ref={group} scale={0.82} position={[0, -0.12, 0]}>
      <points geometry={geo} frustumCulled={false} raycast={() => null}>
        <shaderMaterial ref={matRef} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent depthWrite={false} />
      </points>
      {/* invisible hit plane for hover and click */}
      <mesh position={[0, 0, 0.25]} onPointerMove={onMove} onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerOver={() => { hoverT.current = 1; document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { hoverT.current = 0; mouse.current.set(9, 9); document.body.style.cursor = ""; }}>
        <planeGeometry args={[1.9, 2.4]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <Projector accent={accent} />
    </group>
  );
}

/** Holographic projector base: two rotating dashed rings and a soft light disc. */
function Projector({ accent }: { accent: string }) {
  const a = useRef<THREE.Mesh>(null), b = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (a.current) a.current.rotation.z += dt * 0.5;
    if (b.current) b.current.rotation.z -= dt * 0.3;
  });
  return (
    <group position={[0, -1.22, 0.1]} rotation={[-Math.PI / 2.15, 0, 0]}>
      <mesh ref={a}><ringGeometry args={[0.78, 0.8, 64, 1, 0, Math.PI * 1.6]} /><meshBasicMaterial color={accent} transparent opacity={0.8} side={THREE.DoubleSide} /></mesh>
      <mesh ref={b}><ringGeometry args={[0.9, 0.905, 64, 1, 0, Math.PI * 1.2]} /><meshBasicMaterial color={accent} transparent opacity={0.45} side={THREE.DoubleSide} /></mesh>
      <mesh><circleGeometry args={[0.74, 48]} /><meshBasicMaterial color={accent} transparent opacity={0.1} side={THREE.DoubleSide} /></mesh>
    </group>
  );
}

export default function HoloAvatar({ src, lines, onActivate }: { src: string; lines: string[]; onActivate?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const { accent } = useAccent();
  const [cloud, setCloud] = useState<Cloud | null>(null);
  const [line, setLine] = useState(0);
  const [hover, setHover] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  // client-only component (loaded with ssr: false), so window is available here
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 768px)").matches;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => setCloud(sample(img, mobile ? 3 : 2));
    img.src = src;
  }, [src]);

  useEffect(() => {
    if (lines.length < 2) return;
    const id = setInterval(() => setLine((v) => (v + 1) % lines.length), 3600);
    return () => clearInterval(id);
  }, [lines.length]);

  const activate = () => { setBurstKey((k) => k + 1); setTimeout(() => onActivate?.(), 450); };
  const say = hover ? "Click me to chat" : lines[line] ?? "";

  return (
    <div ref={ref} className="relative size-full" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      {cloud && (
        <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.05, 3.3], fov: 42 }} frameloop={inView ? "always" : "never"}
          gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }} aria-label="Interactive 3D hologram of Mounik. Click to open the chat.">
          <Hologram cloud={cloud} accent={accent} burstKey={burstKey} reduced={reduced} onClick={activate} />
        </Canvas>
      )}
      {!cloud && <div className="absolute inset-0 grid place-items-center"><div className="size-40 animate-pulse rounded-full bg-accent/20 blur-2xl" /></div>}
      {say && (
        <div className="pointer-events-none absolute right-3 top-2 sm:right-auto sm:left-1/2 sm:top-[14%] sm:translate-x-[26%]">
          <AnimatePresence mode="wait">
            <motion.div key={say} initial={{ opacity: 0, y: 8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.95 }} transition={{ duration: 0.3 }}
              className="glass glass-solid relative whitespace-nowrap !rounded-2xl !rounded-bl-sm px-3.5 py-2 text-sm font-medium shadow-lg">
              <span className="mr-1.5 inline-block size-1.5 rounded-full bg-accent align-middle motion-safe:animate-pulse" />{say}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
      <button type="button" onClick={activate} className="sr-only">Open the chat</button>
    </div>
  );
}
