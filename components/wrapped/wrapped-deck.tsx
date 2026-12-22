"use client";

import { ChevronLeft, ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import { AnimatePresence, MotionConfig, motion, type Variants } from "framer-motion";
import { AuroraBackground } from "@/components/aurora-background";
import { Button } from "@/components/ui/button";
import type { WrappedData } from "@/types/wrapped";
import { cn } from "@/lib/utils";
import { ProfileBar } from "./profile-bar";
import { CommitsSlide } from "./slides/commits-slide";
import { ContributionsSlide } from "./slides/contributions-slide";
import { FinalSlide } from "./slides/final-slide";
import { LanguagesSlide } from "./slides/languages-slide";
import { StarsSlide } from "./slides/stars-slide";
import { StreakSlide } from "./slides/streak-slide";

interface SlideDefinition {
  id: string;
  /** Nome curto usado nos rótulos acessíveis dos controles. */
  label: string;
  render: (data: WrappedData) => ReactNode;
}

const SLIDES: SlideDefinition[] = [
  { id: "commits", label: "Commits no ano", render: (data) => <CommitsSlide data={data} /> },
  { id: "streak", label: "Maior sequência", render: (data) => <StreakSlide data={data} /> },
  { id: "languages", label: "Linguagens", render: (data) => <LanguagesSlide data={data} /> },
  { id: "stars", label: "Estrelas", render: (data) => <StarsSlide data={data} /> },
  { id: "contributions", label: "PRs e issues", render: (data) => <ContributionsSlide data={data} /> },
  { id: "final", label: "Card final", render: (data) => <FinalSlide data={data} /> },
];

const SWIPE_THRESHOLD_PX = 48;
const CARD_PRELOAD_DELAY_MS = 1500;

const slideVariants: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 64, scale: 0.98 }),
  center: { opacity: 1, x: 0, scale: 1 },
  exit: (direction: number) => ({ opacity: 0, x: direction * -64, scale: 0.98 }),
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

/** Experiência de slides do Wrapped: teclado, swipe, progresso e navegação por dots. */
export function WrappedDeck({ data }: { data: WrappedData }) {
  const total = SLIDES.length;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.min(Math.max(next, 0), total - 1);
      setDirection(clamped >= index ? 1 : -1);
      setIndex(clamped);
    },
    [index, total],
  );

  // Teclado: setas, espaço, PageUp/Down, Home/End.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      const onInteractive =
        event.target instanceof HTMLElement && event.target.closest("a, button") !== null;

      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown":
        case "PageDown":
          event.preventDefault();
          goTo(index + 1);
          break;
        case " ":
          // Espaço em botão/link ativa o próprio elemento; não interceptamos.
          if (onInteractive) return;
          event.preventDefault();
          goTo(index + 1);
          break;
        case "ArrowLeft":
        case "ArrowUp":
        case "PageUp":
          event.preventDefault();
          goTo(index - 1);
          break;
        case "Home":
          event.preventDefault();
          goTo(0);
          break;
        case "End":
          event.preventDefault();
          goTo(total - 1);
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goTo, index, total]);

  // Pré-carrega o PNG do card enquanto o usuário navega, para o último slide já ter a imagem.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const image = new window.Image();
      image.src = `/api/og?u=${encodeURIComponent(data.username)}`;
    }, CARD_PRELOAD_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [data.username]);

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null) return;
    const deltaX = (event.changedTouches[0]?.clientX ?? startX) - startX;
    if (Math.abs(deltaX) > SWIPE_THRESHOLD_PX) {
      goTo(index + (deltaX < 0 ? 1 : -1));
    }
  };

  const current = SLIDES[index];
  const progress = (index + 1) / total;

  return (
    <MotionConfig reducedMotion="user">
      <AuroraBackground>
        <div
          className="flex min-h-dvh flex-col"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* Barra de progresso */}
          <div aria-hidden="true" className="fixed inset-x-0 top-0 z-40 h-1 bg-white/5">
            <motion.div
              className="h-full origin-left bg-linear-to-r from-violet-400 via-blue-400 to-pink-400"
              initial={{ scaleX: 1 / total }}
              animate={{ scaleX: progress }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "0% 50%" }}
            />
          </div>

          <header className="flex items-center justify-between gap-3 px-4 pt-5 sm:px-8">
            <Button variant="ghost" size="icon" asChild aria-label="Voltar ao início">
              <Link href="/">
                <Home />
              </Link>
            </Button>
            <ProfileBar
              avatarUrl={data.avatarUrl}
              name={data.name}
              username={data.username}
              followers={data.followers}
            />
            <span className="text-xs text-muted-foreground tabular-nums" aria-hidden="true">
              {index + 1}/{total}
            </span>
          </header>

          {/* Anúncio do slide atual para leitores de tela */}
          <p aria-live="polite" className="sr-only">
            {`Slide ${index + 1} de ${total}: ${current.label}`}
          </p>

          <main className="relative flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
            <AnimatePresence mode="wait" custom={direction} initial>
              <motion.div
                key={current.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-1 flex-col"
              >
                {current.render(data)}
              </motion.div>
            </AnimatePresence>
          </main>

          <nav
            aria-label="Navegação dos slides"
            className="sticky bottom-0 z-30 flex items-center justify-center gap-3 border-t border-white/5 bg-background/90 px-4 py-3 sm:gap-5"
          >
            <Button
              variant="outline"
              size="icon-lg"
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              aria-label="Slide anterior"
              className="rounded-full border-white/15 bg-white/5 hover:bg-white/10"
            >
              <ChevronLeft />
            </Button>

            <div className="flex items-center gap-1">
              {SLIDES.map((slide, slideIndex) => {
                const isActive = slideIndex === index;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => goTo(slideIndex)}
                    aria-label={
                      isActive ? `Slide ${slideIndex + 1} de ${total}: ${slide.label} (atual)` : `Ir para o slide ${slideIndex + 1}: ${slide.label}`
                    }
                    aria-current={isActive ? "step" : undefined}
                    className="flex h-11 w-8 cursor-pointer items-center justify-center rounded-full focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:w-9"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "block h-2 rounded-full transition-all duration-300",
                        isActive
                          ? "w-7 bg-linear-to-r from-violet-400 to-pink-400"
                          : "w-2 bg-white/25 hover:bg-white/50",
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="icon-lg"
              onClick={() => goTo(index + 1)}
              disabled={index === total - 1}
              aria-label="Próximo slide"
              className="rounded-full border-white/15 bg-white/5 hover:bg-white/10"
            >
              <ChevronRight />
            </Button>
          </nav>
        </div>
      </AuroraBackground>
    </MotionConfig>
  );
}
