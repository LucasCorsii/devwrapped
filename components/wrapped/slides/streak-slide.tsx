"use client";

import { ContributionHeatmap } from "../contribution-heatmap";
import { EstimatedBadge } from "../estimated-badge";
import { CountUp } from "../count-up";
import { Reveal } from "../reveal";
import { BigNumber, SlideShell } from "../slide-shell";
import type { WrappedData } from "@/types/wrapped";
import { formatLongDate } from "@/lib/format";

/** Slide 2 — maior sequência de dias consecutivos com contribuição. */
export function StreakSlide({ data }: { data: WrappedData }) {
  const { streak } = data;
  const start = formatLongDate(streak.start);
  const end = formatLongDate(streak.end);

  const rangeText =
    streak.days <= 0 || !start
      ? "Nenhuma sequência registrada neste ano."
      : streak.days === 1
        ? `Em ${start}`
        : `De ${start} a ${end}`;

  return (
    <SlideShell kicker="Sequência" title="Maior sequência de dias consecutivos">
      <Reveal>
        <p className="text-lg text-muted-foreground sm:text-xl">Sua maior sequência foi de</p>
      </Reveal>
      <Reveal delay={0.1} className="flex items-baseline justify-center gap-4">
        <BigNumber>
          <CountUp value={streak.days} duration={1.4} />
        </BigNumber>
        <span className="font-heading text-3xl font-bold text-foreground/90 sm:text-5xl">
          {streak.days === 1 ? "dia" : "dias"}
        </span>
      </Reveal>
      <Reveal delay={0.25} className="flex flex-col items-center gap-3">
        <p className="text-sm text-muted-foreground sm:text-base">{rangeText}</p>
        {data.estimated && <EstimatedBadge />}
      </Reveal>
      {data.calendar && (
        <Reveal delay={0.35} className="w-full">
          <ContributionHeatmap calendar={data.calendar} streak={streak} year={data.year} />
        </Reveal>
      )}
    </SlideShell>
  );
}
