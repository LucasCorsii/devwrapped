"use client";

import { Star } from "lucide-react";
import { Reveal } from "../reveal";
import { BigNumber, SlideShell } from "../slide-shell";
import { CountUp } from "../count-up";
import type { WrappedData } from "@/types/wrapped";
import { formatNumber } from "@/lib/format";

/** Slide 4 — estrelas recebidas nos próprios repositórios. */
export function StarsSlide({ data }: { data: WrappedData }) {
  const { topRepo } = data;

  return (
    <SlideShell kicker="Estrelas" title="Estrelas recebidas">
      <Reveal>
        <p className="text-lg text-muted-foreground sm:text-xl">Seus repositórios receberam</p>
      </Reveal>
      <Reveal delay={0.1}>
        <BigNumber>
          <CountUp value={data.stars} />
        </BigNumber>
      </Reveal>
      <Reveal delay={0.25} className="flex flex-col items-center gap-5">
        <p className="text-xl font-medium sm:text-2xl">
          {data.stars === 1 ? "estrela" : "estrelas"}
        </p>
        <p className="text-sm text-muted-foreground">
          {data.stars === 0
            ? "Nenhuma estrela ainda — mas o ano só está começando."
            : `em ${formatNumber(data.starredRepos)} ${data.starredRepos === 1 ? "repositório" : "repositórios"} com estrelas, de ${formatNumber(data.publicRepos)} públicos`}
        </p>
        {topRepo && (
          <a
            href={topRepo.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Repositório mais estrelado: ${topRepo.fullName}, ${formatNumber(topRepo.stars)} estrelas`}
            className="group flex w-full max-w-xl items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-left transition-colors hover:border-amber-300/40 hover:bg-white/[0.07] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
              <Star className="size-5 fill-current" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold group-hover:underline">{topRepo.fullName}</span>
              <span className="block truncate text-sm text-muted-foreground">
                {topRepo.description ?? topRepo.language ?? "Repositório mais estrelado"}
              </span>
            </span>
            <span className="shrink-0 text-sm font-medium tabular-nums text-amber-300">
              ★ {formatNumber(topRepo.stars)}
            </span>
          </a>
        )}
      </Reveal>
    </SlideShell>
  );
}
