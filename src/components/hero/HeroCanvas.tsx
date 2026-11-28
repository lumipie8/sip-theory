"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  RoundedBox,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";
import { FlavorTheme } from "@/types/ecommerce";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uAccent;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float dist = length(p * vec2(0.85, 1.05));
    float wave = sin(p.x * 2.4 + uTime * 0.45) * cos(p.y * 2.2 - uTime * 0.35);

    // Studio obsidian dark base dengan ambient glow sesuai varian rasa
    vec3 obsidian = vec3(0.032, 0.032, 0.042);
    vec3 mood = mix(uColorA, uColorB, smoothstep(-0.8, 0.8, wave)) * 0.38;
    float spotlight = smoothstep(1.35, 0.15, dist);

    vec3 finalColor = mix(obsidian, obsidian + mood, spotlight);
    finalColor += uAccent * pow(max(0.0, 1.0 - dist * 1.15), 3.0) * 0.22;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

function StudioDarkBackdrop({ theme }: { theme: FlavorTheme }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(theme.shaderA) },
      uColorB: { value: new THREE.Color(theme.shaderB) },
      uAccent: { value: new THREE.Color(theme.accentColor) },
    }),
    [theme.accentColor, theme.shaderA, theme.shaderB],
  );

  const targetA = useMemo(
    () => new THREE.Color(theme.shaderA),
    [theme.shaderA],
  );
  const targetB = useMemo(
    () => new THREE.Color(theme.shaderB),
    [theme.shaderB],
  );
  const targetAccent = useMemo(
    () => new THREE.Color(theme.accentColor),
    [theme.accentColor],
  );

  useFrame((_, delta) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value += delta;
    matRef.current.uniforms.uColorA.value.lerp(targetA, 0.06);
    matRef.current.uniforms.uColorB.value.lerp(targetB, 0.06);
    matRef.current.uniforms.uAccent.value.lerp(targetAccent, 0.06);
  });

  return (
    <mesh position={[0, 0, -4.5]} scale={[20, 14, 1]}>
      <planeGeometry args={[1, 1, 32, 32]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
}

// Membuat profil gelas berkontur realistis dengan ketebalan dasar
function createCupLathePoints(
  scaleRadius = 1,
  bottomOffset = 0,
): THREE.Vector2[] {
  return [
    new THREE.Vector2(0.0, -1.25 + bottomOffset),
    new THREE.Vector2(0.56 * scaleRadius, -1.25 + bottomOffset),
    new THREE.Vector2(0.61 * scaleRadius, -1.18 + bottomOffset),
    new THREE.Vector2(0.66 * scaleRadius, -0.85),
    new THREE.Vector2(0.76 * scaleRadius, 0.15),
    new THREE.Vector2(0.86 * scaleRadius, 1.05),
    new THREE.Vector2(0.9 * scaleRadius, 1.12),
    new THREE.Vector2(0.87 * scaleRadius, 1.14),
  ];
}

// Tekstur organik pusaran minuman + sablon tipografi pada gelas
function useProceduralTextures(liquidHex: string, labelCode: string) {
  return useMemo(() => {
    // 1. Tekstur pusaran cairan & crema
    const liqCanvas = document.createElement("canvas");
    liqCanvas.width = 512;
    liqCanvas.height = 512;
    const ctx = liqCanvas.getContext("2d")!;
    ctx.fillStyle = liquidHex;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * 512;
      const alpha = 0.04 + (i % 5) * 0.015;
      ctx.fillStyle =
        i % 2 === 0
          ? `rgba(255,255,255,${alpha})`
          : `rgba(0,0,0,${alpha * 1.4})`;
      ctx.beginPath();
      ctx.ellipse(
        256 + Math.sin(i * 0.7) * 90,
        y,
        240,
        14 + (i % 4) * 5,
        Math.sin(i) * 0.15,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    const liquidTex = new THREE.CanvasTexture(liqCanvas);
    liquidTex.wrapS = THREE.RepeatWrapping;
    liquidTex.wrapT = THREE.RepeatWrapping;

    // 2. Tekstur sablon minimalis pada gelas
    const printCanvas = document.createElement("canvas");
    printCanvas.width = 1024;
    printCanvas.height = 512;
    const pCtx = printCanvas.getContext("2d")!;
    pCtx.clearRect(0, 0, 1024, 512);

    pCtx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    pCtx.lineWidth = 2;
    pCtx.strokeRect(390, 175, 244, 150);

    pCtx.fillStyle = "rgba(255, 255, 255, 0.88)";
    pCtx.font = "700 26px sans-serif";
    pCtx.textAlign = "center";
    pCtx.fillText("SIP THEORY", 512, 222);

    pCtx.fillStyle = "rgba(255, 255, 255, 0.55)";
    pCtx.font = "500 13px monospace";
    pCtx.fillText(`LAB SERIES // ${labelCode}`, 512, 252);
    pCtx.fillText("COLD EXTRACTION • 350ML", 512, 295);

    const printTex = new THREE.CanvasTexture(printCanvas);
    return { liquidTex, printTex };
  }, [liquidHex, labelCode]);
}

function CondensationDroplets() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 220;

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const droplets = useMemo(() => {
    const items = [];
    for (let i = 0; i < count; i++) {
      const t = ((i * 73) % 100) / 100; // tinggi relatif -0.95 s/d 0.85
      const y = -0.95 + t * 1.8;
      const angle = i * 2.39996; // golden angle distribution
      const radiusAtY = 0.65 + ((y + 1.1) / 2.2) * 0.215;
      const scale = 0.011 + ((i * 19) % 10) * 0.0018;
      items.push({
        x: Math.cos(angle) * radiusAtY,
        y,
        z: Math.sin(angle) * radiusAtY,
        scale,
        angle,
      });
    }
    return items;
  }, []);

  React.useLayoutEffect(() => {
    if (!meshRef.current) return;
    droplets.forEach((d, idx) => {
      dummy.position.set(d.x, d.y, d.z);
      dummy.rotation.set(0, -d.angle, 0);
      dummy.scale.set(d.scale, d.scale * 1.35, d.scale * 0.65);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [droplets, dummy]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 12, 12]} />
      <meshPhysicalMaterial
        color="#ffffff"
        transmission={0.94}
        roughness={0.03}
        ior={1.33}
        thickness={0.12}
        reflectivity={1}
      />
    </instancedMesh>
  );
}

function PhotorealisticBeverageCup({ theme }: { theme: FlavorTheme }) {
  const cupGroup = useRef<THREE.Group>(null);
  const liquidMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const targetColor = useMemo(
    () => new THREE.Color(theme.liquidColor),
    [theme.liquidColor],
  );

  const outerPoints = useMemo(() => createCupLathePoints(1, 0), []);
  const innerLiquidPoints = useMemo(
    () => createCupLathePoints(0.935, 0.12),
    [],
  );
  const { liquidTex, printTex } = useProceduralTextures(
    theme.liquidColor,
    theme.watermarkText,
  );
  const liquidTextureRef = useRef(liquidTex);

  useEffect(() => {
    liquidTextureRef.current = liquidTex;
  }, [liquidTex]);

  useFrame((state, delta) => {
    if (cupGroup.current) {
      cupGroup.current.position.y =
        Math.sin(state.clock.elapsedTime * 1.4) * 0.06;
    }
    if (liquidMat.current) {
      liquidMat.current.color.lerp(targetColor, 0.08);
    }
    liquidTextureRef.current.offset.x += delta * 0.015;
  });

  return (
    <Float speed={1.5} rotationIntensity={0.14} floatIntensity={0.28}>
      <group
        ref={cupGroup}
        rotation={[0.08, -0.35, -0.04]}
        position={[0, -0.05, 0]}
      >
        {/* 1. Gelas Kaca Luar Berkontur (PBR Transmission + Specular Rim) */}
        <mesh castShadow receiveShadow>
          <latheGeometry args={[outerPoints, 64]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transmission={0.95}
            transparent
            opacity={1}
            roughness={0.05}
            metalness={0.02}
            ior={1.5}
            thickness={0.32}
            clearcoat={1}
            clearcoatRoughness={0.04}
            envMapIntensity={2.1}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* 2. Sablon Tipografi Studio pada Dinding Gelas */}
        <mesh position={[0, -0.05, 0]} rotation={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.818, 0.695, 1.35, 64, 1, true]} />
          <meshStandardMaterial
            map={printTex}
            transparent
            opacity={0.92}
            roughness={0.25}
            depthWrite={false}
          />
        </mesh>

        {/* 3. Cairan Minuman Berlapis dengan Tekstur Pusaran */}
        <mesh scale={[1, 0.86, 1]} position={[0, -0.14, 0]}>
          <latheGeometry args={[innerLiquidPoints, 64]} />
          <meshPhysicalMaterial
            ref={liquidMat}
            map={liquidTex}
            color={theme.liquidColor}
            roughness={0.14}
            transmission={0.32}
            thickness={1.1}
            ior={1.34}
            clearcoat={0.75}
            sheen={0.4}
            sheenColor={theme.accentColor}
          />
        </mesh>

        {/* 4. Lapisan Micro-Foam / Crema Permukaan Atas */}
        <mesh position={[0, 0.83, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.805, 64]} />
          <meshStandardMaterial
            map={liquidTex}
            color="#F5EFE6"
            roughness={0.55}
            metalness={0.02}
          />
        </mesh>

        {/* 5. Es Batu Kristal Ber-bevel dengan Refraksi */}
        {[
          [-0.24, 0.72, 0.22, [0.42, 0.3, 0.2]],
          [0.26, 0.66, -0.18, [-0.35, 0.6, 0.4]],
          [-0.02, 0.78, -0.26, [0.25, -0.4, 0.5]],
          [0.14, 0.62, 0.28, [0.55, 0.2, -0.3]],
        ].map(([x, y, z, rot], idx) => (
          <RoundedBox
            key={idx}
            args={[0.31, 0.29, 0.31]}
            radius={0.045}
            smoothness={4}
            position={[x as number, y as number, z as number]}
            rotation={rot as [number, number, number]}
          >
            <meshPhysicalMaterial
              color="#f8fafc"
              transmission={0.88}
              roughness={0.1}
              ior={1.31}
              thickness={0.75}
              envMapIntensity={2}
            />
          </RoundedBox>
        ))}

        {/* 6. Tutup Dome Kaca Bening + Rim Cincin */}
        <mesh position={[0, 1.13, 0]}>
          <sphereGeometry
            args={[0.885, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2.15]}
          />
          <meshPhysicalMaterial
            color="#ffffff"
            transmission={0.95}
            roughness={0.04}
            ior={1.49}
            thickness={0.18}
            clearcoat={1}
            envMapIntensity={2.3}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 1.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.885, 0.022, 16, 64]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transmission={0.85}
            roughness={0.08}
            ior={1.5}
          />
        </mesh>

        {/* 7. Sedotan Titanium Brushed Dark Chrome */}
        <mesh position={[0.16, 1.05, 0.06]} rotation={[0.06, 0, -0.16]}>
          <cylinderGeometry args={[0.048, 0.048, 2.75, 32]} />
          <meshStandardMaterial
            color="#27272A"
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>

        {/* 8. 220 Butir Embun Kondensasi Dingin */}
        <CondensationDroplets />
      </group>
    </Float>
  );
}

export default function HeroCanvas({
  theme,
  active,
}: {
  theme: FlavorTheme;
  active: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.15, 4.95], fov: 38 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
      className="h-full w-full cursor-grab active:cursor-grabbing"
    >
      <color attach="background" args={["#08080A"]} />
      <ambientLight intensity={0.35} />
      <spotLight
        position={[4, 7, 5]}
        angle={0.45}
        penumbra={0.8}
        intensity={2.8}
        color="#ffffff"
      />
      <pointLight
        position={[-4.5, 1.5, -2]}
        intensity={2.2}
        color={theme.accentColor}
      />
      <pointLight position={[3.5, -2, 2.5]} intensity={1.4} color="#cbd5e1" />

      {/* Studio Softbox Lighting Rig untuk pantulan kaca fotorealistis */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#ffffff"
          scale={[2.2, 8, 1]}
          position={[-4.5, 1.5, 2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color={theme.accentColor}
          scale={[2.5, 7, 1]}
          position={[4.5, 1, 1.5]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.4}
          color="#f8fafc"
          scale={[4, 4, 1]}
          position={[0, 5.5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </Environment>

      <StudioDarkBackdrop theme={theme} />
      <PhotorealisticBeverageCup theme={theme} />

      <Sparkles
        count={22}
        scale={[4.8, 3.6, 2.5]}
        size={1.8}
        speed={0.25}
        opacity={0.45}
        color={theme.accentColor}
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.85}
        minPolarAngle={Math.PI / 2.5}
        maxPolarAngle={Math.PI / 1.85}
      />

      <ContactShadows
        position={[0, -1.58, 0]}
        opacity={0.65}
        scale={5.5}
        blur={2.2}
        color="#000000"
      />
    </Canvas>
  );
}
