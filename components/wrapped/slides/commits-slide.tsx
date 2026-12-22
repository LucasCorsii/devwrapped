"use client";

import { EstimatedBadge } from "../estimated-badge";
import { CountUp } from "../count-up";
import { Reveal } from "../reveal";
import { BigNumber, SlideShell } from "../slide-shell";
import type { WrappedData } from "@/types/wrapped";
import { formatNumber } from "@/lib/format";

/** Slide 1 — total de commits no ano (count-up). */
export function CommitsSlide({ data }: { data: WrappedData }) {
  const firstName = data.name?.split(/\s+/)[0] || data.username;

  return (
    <SlideShell kicker={`${data.year} · Commits`} title="Commits no ano">
      <Reveal>
        <p className="text-lg text-muted-foreground sm:text-xl">{firstName}, você fez</p>
      </Reveal>
      <Reveal delay={0.1}>
        <BigNumber>
          <CountUp value={data.commits} />
        </BigNumber>
      </Reveal>
      <Reveal delay={0.25} className="flex flex-col items-center gap-3">
        <p className="text-xl font-medium sm:text-2xl">
          {data.commits === 1 ? "commit" : "commits"} em {data.year}
        </p>
        <p className="text-sm text-muted-foreground">
          {data.daysActive > 0
            ? `atividade em ${formatNumber(data.daysActive)} ${data.daysActive === 1 ? "dia" : "dias"} do ano`
            : `nenhum dia com atividade registrada em ${data.year}`}
        </p>
        {data.estimated && <EstimatedBadge />}
      </Reveal>
    </SlideShell>
  );
}
