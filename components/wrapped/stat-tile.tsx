"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { CountUp } from "./count-up";
import { Reveal } from "./reveal";
import { cn } from "@/lib/utils";

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: number;
  /** Forma no singular e no plural (ex.: "pull request" / "pull requests"). */
  singular: string;
  plural: string;
  delay?: number;
  tone?: "violet" | "pink" | "blue";
}

/** Card com ícone + número (count-up) + rótulo. Usado em PRs e issues. */
export function StatTile({
  icon: Icon,
  label,
  value,
  singular,
  plural,
  delay = 0,
  tone = "violet",
}: StatTileProps) {
  const tones = {
    violet: "from-violet-500/30 to-blue-500/20 text-violet-200",
    pink: "from-pink-500/30 to-rose-500/20 text-pink-200",
    blue: "from-blue-500/30 to-cyan-500/20 text-blue-200",
  } as const;

  return (
    <Reveal delay={delay} className="w-full">
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="flex w-full flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-7"
      >
        <span
          className={cn(
            "inline-flex size-12 items-center justify-center rounded-xl bg-linear-to-br",
            tones[tone],
          )}
        >
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <p className="font-heading text-gradient text-5xl leading-none font-bold sm:text-6xl">
          <CountUp value={value} delay={delay + 0.1} />
        </p>
        <p className="text-sm text-muted-foreground">{value === 1 ? singular : plural}</p>
        <span className="sr-only">{label}</span>
      </motion.div>
    </Reveal>
  );
}
