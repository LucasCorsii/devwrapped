import { Ghost } from "lucide-react";
import Link from "next/link";
import { AuroraBackground } from "@/components/aurora-background";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <AuroraBackground intensity="soft">
      <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-12 text-center">
        <div className="flex w-full max-w-xl flex-col items-center gap-6 rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-sm sm:p-12">
          <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500/30 to-pink-500/30">
            <Ghost className="size-8" aria-hidden="true" />
          </span>
          <div className="space-y-3">
            <h1 className="font-heading text-3xl font-bold sm:text-4xl">Página não encontrada</h1>
            <p className="text-base text-muted-foreground">O endereço não existe ou foi movido.</p>
          </div>
          <Button asChild size="lg" className="rounded-xl bg-linear-to-r from-violet-500 via-blue-500 to-pink-500 px-6 text-white shadow-lg shadow-violet-500/30 hover:brightness-110">
            <Link href="/">Ir para o início</Link>
          </Button>
        </div>
      </main>
    </AuroraBackground>
  );
}
