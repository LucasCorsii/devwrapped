import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export const ESTIMATED_HINT =
  "Sem token do GitHub, estimamos os números pelos eventos públicos recentes (até 90 dias). Os valores reais podem ser maiores.";

/** Selo exibido quando os números vêm do fallback por eventos públicos. */
export function EstimatedBadge({ className }: { className?: string }) {
  return (
    <span
      title={ESTIMATED_HINT}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-xs font-medium text-amber-200",
        className,
      )}
    >
      <Info className="size-3.5" aria-hidden="true" />
      <span aria-hidden="true">Estimado</span>
      <span className="sr-only">Valores estimados. {ESTIMATED_HINT}</span>
    </span>
  );
}
