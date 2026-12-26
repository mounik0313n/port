"use client";
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MeshDistortMaterial, Sphere } from "@react-three/drei";
import type * as THREE from "three";
import { useAccent } from "./useAccent";

function Orb({ active, accent }: { active: boolean; accent: string }) {
  const mat = useRef<THREE.Material & { distort: number; speed: number }>(null);
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((state, dt) => {
    if (mat.current) {
      mat.current.distort += ((active ? 0.55 : 0.3) - mat.current.distort) * Math.min(1, dt * 4);
      mat.current.speed = active ? 5 : 2;
    }
    if (mesh.current) mesh.current.rotation.y += dt * 0.4;
  });
  return (
    <Sphere ref={mesh} args={[1, 64, 64]}>
      <MeshDistortMaterial ref={mat as never} color={accent} roughness={0.15} metalness={0.2} distort={0.3} speed={2} />
    </Sphere>
  );
}

/** Small animated 3D orb used as the chatbot's face; it wobbles faster while "talking". */
export default function ChatOrb({ active = false, size = 56 }: { active?: boolean; size?: number }) {
  const { accent } = useAccent();
  return (
    <div style={{ width: size, height: size }} aria-hidden>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 3.1], fov: 45 }} gl={{ alpha: true }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[2, 3, 3]} intensity={2} />
        <pointLight position={[-2, -1, 2]} intensity={6} color="#ffffff" />
        <Orb active={active} accent={accent} />
      </Canvas>
    </div>
  );
}
