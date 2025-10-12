"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const confettiColors = ["#F7931A", "#5546FF", "#A399FF", "#FFD875"];

const ConfettiParticle = ({ x, y, angle, color }: { x: number; y: number; angle: number; color: string }) => {
  return (
    <motion.div
      className="absolute rounded-full"
      style={{
        backgroundColor: color,
        left: "50%",
        top: "50%",
        width: "8px",
        height: "8px",
      }}
      initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      animate={{
        x: x,
        y: y,
        opacity: 0,
        scale: 0,
        rotate: angle
      }}
      transition={{ duration: 1, ease: "easeOut" }}
    />
  );
};

export const Confetti = ({ active }: { active: boolean }) => {
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    if (active) {
      const newParticles = Array.from({ length: 50 }).map((_, index) => {
        const angle = (index / 50) * 360;
        const radius = Math.random() * 200 + 100;
        return {
          id: index,
          x: Math.cos(angle * (Math.PI / 180)) * radius,
          y: Math.sin(angle * (Math.PI / 180)) * radius,
          angle: Math.random() * 360,
          color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
        };
      });
      setParticles(newParticles);
    } else {
      setParticles([]);
    }
  }, [active]);

  return (
    <AnimatePresence>
      {active && (
        <div className="pointer-events-none absolute inset-0 z-50">
          {particles.map((p) => (
            <ConfettiParticle key={p.id} {...p} />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
};
