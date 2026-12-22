"use client";

import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useEffect, useState } from "react";
import { formatNumber } from "@/lib/format";

interface CountUpProps {
  value: number;
  /** Duração da animação em segundos. */
  duration?: number;
  /** Atraso (s) antes de começar a contar. */
  delay?: number;
  format?: (value: number) => string;
  className?: string;
}

/**
 * Número que sobe de 0 até `value` quando o componente monta.
 * O texto animado fica oculto de leitores de tela; eles recebem o valor final direto.
 */
export function CountUp({
  value,
  duration = 1.8,
  delay = 0,
  format = formatNumber,
  className,
}: CountUpProps) {
  const reduceMotion = useReducedMotion();
  const progress = useMotionValue(0);
  const text = useTransform(progress, (latest) => format(Math.round(latest)));
  const [display, setDisplay] = useState(() => format(0));

  useMotionValueEvent(text, "change", (latest) => setDisplay(latest));

  useEffect(() => {
    progress.set(0);
    if (reduceMotion) {
      progress.set(value);
      return;
    }
    const controls = animate(progress, value, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
  }, [progress, value, duration, delay, reduceMotion]);

  return (
    <span className={className}>
      <span aria-hidden="true" className="tabular-nums">
        {display}
      </span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
