"use client";

import { CircleDot, GitPullRequest, MessageSquare } from "lucide-react";
import { EstimatedBadge } from "../estimated-badge";
import { Reveal } from "../reveal";
import { SlideShell } from "../slide-shell";
import { StatTile } from "../stat-tile";
import type { WrappedData } from "@/types/wrapped";
import { formatNumber } from "@/lib/format";

/** Slide 5 — PRs e issues abertas no ano. */
export function ContributionsSlide({ data }: { data: WrappedData }) {
  return (
    <SlideShell kicker="Comunidade" title="PRs e issues abertas">
      <Reveal>
        <p className="text-lg text-muted-foreground sm:text-xl">
          {data.pullRequests + data.issues > 0 ? "Você também abriu" : "Neste ano você não abriu"}
        </p>
      </Reveal>
      <div className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
        <StatTile
          icon={GitPullRequest}
          label={`Pull requests abertos em ${data.year}`}
          value={data.pullRequests}
          singular="pull request aberto"
          plural="pull requests abertos"
          delay={0.1}
          tone="violet"
        />
        <StatTile
          icon={CircleDot}
          label={`Issues abertas em ${data.year}`}
          value={data.issues}
          singular="issue aberta"
          plural="issues abertas"
          delay={0.2}
          tone="pink"
        />
      </div>
      <Reveal delay={0.3} className="flex flex-col items-center gap-3">
        {data.reviews > 0 && (
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <MessageSquare className="size-4 text-blue-300" aria-hidden="true" />
            + {formatNumber(data.reviews)} {data.reviews === 1 ? "review" : "reviews"} em pull requests
          </p>
        )}
        {data.estimated && <EstimatedBadge />}
      </Reveal>
    </SlideShell>
  );
}
