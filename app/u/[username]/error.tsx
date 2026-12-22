"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { AuroraBackground } from "@/components/aurora-background";
import { Button } from "@/components/ui/button";

/** Error boundary da rota de slides — último recurso para erros inesperados. */
export default function WrappedError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[devwrapped] erro na página de slides:", error);
  }, [error]);

  return (
    <AuroraBackground intensity="soft">
      <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-12 text-center">
        <div className="flex w-full max-w-xl flex-col items-center gap-6 rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-sm sm:p-12">
          <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
            <AlertTriangle className="size-8" aria-hidden="true" />
          </span>
          <div className="space-y-3">
            <h1 className="font-heading text-3xl font-bold sm:text-4xl">Algo deu errado</h1>
            <p className="text-base text-muted-foreground">
              Aconteceu um erro inesperado ao montar este Wrapped. Tente novamente.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              size="lg"
              onClick={reset}
              className="rounded-xl bg-linear-to-r from-violet-500 via-blue-500 to-pink-500 px-6 text-white shadow-lg shadow-violet-500/30 hover:brightness-110"
            >
              <RotateCcw />
              Tentar novamente
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-xl border-white/15 bg-white/5 px-6 backdrop-blur-sm hover:bg-white/10">
              <Link href="/">Voltar ao início</Link>
            </Button>
          </div>
        </div>
      </main>
    </AuroraBackground>
  );
}
