"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const COLORS = ["#a78bfa", "#60a5fa", "#f472b6", "#c4b5fd", "#f9a8d4", "#ffffff"];
const FRAME_MS = 1000 / 60;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  rotation: number;
  spin: number;
  color: string;
  age: number;
  ttl: number;
}

/** Confete leve em canvas (sem dependências). Respeita `prefers-reduced-motion`. */
export function Confetti({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduceMotion) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const particles: Particle[] = [];
    const burst = (count: number, spread: number) => {
      for (let index = 0; index < count; index++) {
        particles.push({
          x: width / 2 + (Math.random() - 0.5) * spread,
          y: -20 - Math.random() * height * 0.3,
          vx: (Math.random() - 0.5) * 5,
          vy: 2.5 + Math.random() * 4,
          width: 6 + Math.random() * 6,
          height: 9 + Math.random() * 9,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.3,
          color: COLORS[index % COLORS.length],
          age: 0,
          ttl: 260 + Math.random() * 140,
        });
      }
    };

    burst(90, width * 0.6);
    const secondBurst = window.setTimeout(() => burst(70, width * 0.9), 450);

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      // Delta normalizado para 60fps (limitado para evitar saltos ao voltar de outra aba).
      const delta = Math.min((now - last) / FRAME_MS, 3);
      last = now;
      context.clearRect(0, 0, width, height);

      for (let index = particles.length - 1; index >= 0; index--) {
        const particle = particles[index];
        particle.age += delta;
        particle.vy += 0.075 * delta;
        particle.vx *= 0.996;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.rotation += particle.spin * delta;

        const alpha = 1 - particle.age / particle.ttl;
        if (alpha <= 0 || particle.y > height + 30) {
          particles.splice(index, 1);
          continue;
        }

        // "Flip" do papelzinho: a altura oscila com a idade.
        const flutter = 0.35 + 0.65 * Math.abs(Math.cos(particle.age * 0.09));

        context.save();
        context.globalAlpha = alpha;
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.fillStyle = particle.color;
        context.fillRect(-particle.width / 2, (-particle.height * flutter) / 2, particle.width, particle.height * flutter);
        context.restore();
      }

      if (particles.length > 0) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(secondBurst);
      window.removeEventListener("resize", resize);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none fixed inset-0 z-50", className)} />;
}
