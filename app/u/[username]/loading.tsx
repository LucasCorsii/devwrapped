import { AuroraBackground } from "@/components/aurora-background";
import { Skeleton } from "@/components/ui/skeleton";

/** Skeleton exibido enquanto os dados do GitHub carregam. */
export default function Loading() {
  return (
    <AuroraBackground>
      <div role="status" aria-live="polite" aria-busy="true" className="flex min-h-dvh flex-col">
        <span className="sr-only">Carregando o Wrapped…</span>

        <div aria-hidden="true" className="fixed inset-x-0 top-0 h-1 bg-white/5">
          <Skeleton className="h-full w-1/6 rounded-none bg-violet-400/60" />
        </div>

        <header aria-hidden="true" className="flex items-center justify-between gap-3 px-4 pt-5 sm:px-8">
          <Skeleton className="size-8 rounded-lg" />
          <div className="flex flex-1 items-center justify-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-3 w-8" />
        </header>

        <div aria-hidden="true" className="flex flex-1 flex-col items-center justify-center gap-8 px-5 py-12">
          <Skeleton className="h-6 w-40 rounded-full" />
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-[9rem] w-3/4 sm:h-[11rem]" />
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>

        <nav aria-hidden="true" className="flex items-center justify-center gap-5 px-4 py-3">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-2 w-44 rounded-full" />
          <Skeleton className="size-9 rounded-full" />
        </nav>
      </div>
    </AuroraBackground>
  );
}
