import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Fundo escuro com "aurora" roxo → azul → rosa.
 * - Uma base estática com os mesmos três gradientes radiais do card PNG (identidade visual).
 * - Três blobs animados por cima, com pouco deslocamento, para dar movimento sem "pulsar".
 * Os blobs ficam em `aria-hidden` (decorativos) e param com `prefers-reduced-motion`.
 */

const AURORA_BASE =
  "radial-gradient(circle at 14% 6%, rgba(124,58,237,0.5) 0%, rgba(124,58,237,0) 42%)," +
  "radial-gradient(circle at 94% 30%, rgba(37,99,235,0.45) 0%, rgba(37,99,235,0) 40%)," +
  "radial-gradient(circle at 50% 106%, rgba(236,72,153,0.45) 0%, rgba(236,72,153,0) 44%)";

const BLOBS = [
  "left-[-12%] top-[-16%] h-[32rem] w-[32rem] bg-violet-500 animate-aurora-1",
  "right-[-16%] top-[16%] h-[28rem] w-[28rem] bg-blue-500 animate-aurora-2",
  "left-[18%] bottom-[-22%] h-[30rem] w-[30rem] bg-pink-500 animate-aurora-3",
];

export function AuroraBackground({
  children,
  className,
  intensity = "default",
}: {
  children: ReactNode;
  className?: string;
  intensity?: "default" | "soft";
}) {
  return (
    <div className={cn("relative isolate min-h-dvh overflow-hidden bg-background text-foreground", className)}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div
          className={cn("absolute inset-0", intensity === "soft" ? "opacity-60" : "opacity-100")}
          style={{ backgroundImage: AURORA_BASE }}
        />
        {BLOBS.map((position) => (
          <div
            key={position}
            className={cn(
              "absolute rounded-full opacity-25 blur-3xl motion-reduce:animate-none sm:opacity-35",
              position,
            )}
          />
        ))}
        {/* Escurece topo e base para manter o cabeçalho e a navegação legíveis. */}
        <div className="absolute inset-0 bg-linear-to-b from-background/80 via-transparent to-background/80" />
      </div>
      {children}
    </div>
  );
}
