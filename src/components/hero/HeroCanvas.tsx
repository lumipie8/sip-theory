"use client";

import { ContactShadows, Float } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import type { ProductTheme } from "@/types/ecommerce";

interface HeroCanvasProps {
  theme: ProductTheme;
  active: boolean;
}

function Cup({ theme, active }: HeroCanvasProps) {
  const cupRef = useRef<Group>(null);

  useFrame(({ clock }, delta) => {
    if (!active || !cupRef.current) return;
    cupRef.current.rotation.y += delta * 0.18;
    cupRef.current.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.06;
  });

  return (
    <Float speed={active ? 1.15 : 0} rotationIntensity={0.06} floatIntensity={0.2}>
      <group ref={cupRef} rotation={[0.02, -0.22, -0.04]}>
        <mesh position={[0, -0.12, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.63, 0.48, 1.55, 64, 1, true]} />
          <meshPhysicalMaterial
            color="#ffffff"
            roughness={0.12}
            metalness={0.04}
            transmission={0.82}
            thickness={0.18}
            transparent
            opacity={0.36}
            side={2}
          />
        </mesh>
        <mesh position={[0, -0.47, 0]} castShadow>
          <cylinderGeometry args={[0.58, 0.49, 0.76, 64]} />
          <meshPhysicalMaterial
            color={theme.liquidColor}
            roughness={0.24}
            metalness={0.02}
            clearcoat={0.6}
            clearcoatRoughness={0.18}
          />
        </mesh>
        <mesh position={[0, 0.66, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.59, 0.035, 12, 64]} />
          <meshStandardMaterial
            color="#f4eee5"
            roughness={0.24}
            metalness={0.12}
          />
        </mesh>
        <mesh position={[0, -0.92, 0]} castShadow>
          <cylinderGeometry args={[0.49, 0.49, 0.1, 64]} />
          <meshStandardMaterial
            color="#f0e9df"
            roughness={0.3}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[0.2, 0.97, 0]} rotation={[0, 0, -0.13]}>
          <cylinderGeometry args={[0.035, 0.035, 0.95, 16]} />
          <meshStandardMaterial color="#f4eee5" roughness={0.25} />
        </mesh>
      </group>
    </Float>
  );
}

export default function HeroCanvas({ theme, active }: HeroCanvasProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.8], fov: 34 }}
      dpr={[1, 1.6]}
      gl={{ alpha: true, antialias: true }}
      className="pointer-events-none"
    >
      <ambientLight intensity={1.6} />
      <directionalLight position={[3, 4, 4]} intensity={3} />
      <pointLight position={[-3, 1, 2]} color={theme.liquidColor} intensity={22} />
      <Cup theme={theme} active={active} />
      <ContactShadows
        position={[0, -1.08, 0]}
        opacity={0.28}
        scale={3.5}
        blur={2.2}
        far={2}
      />
    </Canvas>
  );
}
