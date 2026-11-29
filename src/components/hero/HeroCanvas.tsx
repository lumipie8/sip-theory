"use client";

import React, { useMemo, useRef } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { FlavorTheme } from "@/types/ecommerce";

interface HeroStudioStageProps {
  imageSrc: string;
  productName: string;
  theme: FlavorTheme;
  active?: boolean;
  onSwipeNext?: () => void;
  onSwipePrev?: () => void;
}

export default function HeroCanvas({
  imageSrc,
  productName,
  theme,
  active = true,
  onSwipeNext,
  onSwipePrev,
}: HeroStudioStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Interactive 3D tilt tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 180, damping: 22, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-11, 11]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [9, -9]);
  const glowX = useTransform(smoothX, [-0.5, 0.5], [-24, 24]);
  const glowY = useTransform(smoothY, [-0.5, 0.5], [-18, 18]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Generate 26 deterministic lightweight ambient sparkles
  const sparkles = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        id: i,
        left: `${((i * 37) % 86) + 7}%`,
        top: `${((i * 53) % 82) + 9}%`,
        size: (i % 3) + 2,
        duration: 2.8 + (i % 4) * 0.75,
        delay: (i % 6) * 0.35,
      })),
    [],
  );

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: 1100 }}
      className="relative flex h-full w-full select-none items-center justify-center overflow-visible"
    >
      {/* Seamless Studio Radial Ambient Glow (Tanpa Kotak/Border) */}
      <motion.div
        style={{
          x: glowX,
          y: glowY,
          background: `radial-gradient(circle, ${theme.accentColor}33 0%, ${theme.liquidColor}1A 45%, transparent 72%)`,
        }}
        className="pointer-events-none absolute h-[320px] w-[320px] rounded-full blur-3xl transition-colors duration-700 sm:h-[420px] sm:w-[420px]"
      />

      {/* Lightweight Ambient Sparkles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {sparkles.map((sp) => (
          <motion.span
            key={sp.id}
            style={{
              left: sp.left,
              top: sp.top,
              width: sp.size,
              height: sp.size,
              backgroundColor: theme.accentColor,
              boxShadow: `0 0 ${sp.size * 3}px ${theme.accentColor}`,
            }}
            animate={
              active
                ? {
                    opacity: [0.15, 0.85, 0.15],
                    y: [0, -14, 0],
                    scale: [0.85, 1.25, 0.85],
                  }
                : { opacity: 0.15, y: 0, scale: 0.85 }
            }
            transition={{
              duration: sp.duration,
              delay: sp.delay,
              repeat: active ? Infinity : 0,
              ease: "easeInOut",
            }}
            className="absolute rounded-full"
          />
        ))}
      </div>

      {/* Floating Cutout Product Render + Swipe Gesture */}
      <AnimatePresence mode="wait">
        <motion.div
          key={imageSrc}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={(_, info) => {
            if (info.offset.x < -55 && onSwipeNext) onSwipeNext();
            if (info.offset.x > 55 && onSwipePrev) onSwipePrev();
          }}
          initial={{ opacity: 0, scale: 0.9, y: 24, rotate: -3 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: -20, rotate: 3 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative z-10 flex cursor-grab items-center justify-center active:cursor-grabbing"
        >
          {/* Continuous Organic Levitation Loop */}
          <motion.div
            animate={
              active
                ? { y: [-9, 9, -9], rotate: [-1.1, 1.1, -1.1] }
                : { y: 0, rotate: 0 }
            }
            transition={{
              duration: 5.2,
              repeat: active ? Infinity : 0,
              ease: "easeInOut",
            }}
            className="relative flex flex-col items-center"
          >
            <img
              src={imageSrc}
              alt={productName}
              draggable={false}
              className="h-[330px] w-auto object-contain drop-shadow-[0_28px_38px_rgba(0,0,0,0.85)] sm:h-[420px] lg:h-[510px]"
            />

            {/* Soft Ground Contact Shadow */}
            <motion.div
              animate={{
                scaleX: [0.92, 1.06, 0.92],
                opacity: [0.55, 0.35, 0.55],
              }}
              transition={{
                duration: 5.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="-mt-4 h-4 w-44 rounded-full bg-black/80 blur-md sm:w-56"
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
