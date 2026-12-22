import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Curva de easing padrão das animações dos slides. */
export const EASE = [0.22, 1, 0.36, 1] as const;

interface SlideShellProps {
  /** Rótulo curto acima do conteúdo (ex.: "2026 · Commits"). */
  kicker: string;
  /** Nome acessível do slide. */
  title: string;
  children: ReactNode;
  className?: string;
}

/** Estrutura comum de todos os slides: centered, largura máxima e espaçamento consistente. */
export function SlideShell({ kicker, title, children, className }: SlideShellProps) {
  return (
    <section
      aria-roledescription="slide"
      aria-label={title}
      className={cn(
        "mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-7 px-5 py-8 text-center sm:gap-9 sm:py-12",
        className,
      )}
    >
      <p className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium tracking-widest text-muted-foreground uppercase">
        {kicker}
      </p>
      {children}
    </section>
  );
}

/** Número gigante com gradiente — herda `font-heading`. */
export function BigNumber({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "font-heading text-gradient text-[clamp(4.5rem,17vw,11rem)] leading-none font-bold tracking-tight",
        className,
      )}
    >
      {children}
    </p>
  );
}
