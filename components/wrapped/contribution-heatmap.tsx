"use client";

import { useId, useMemo, type CSSProperties } from "react";
import type { CalendarDay, Streak } from "@/types/wrapped";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const DAY_MS = 86_400_000;
const MONTH_LABELS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const LEVEL_CLASSES = [
  "bg-white/[0.08]",
  "bg-violet-500/40",
  "bg-violet-400/65",
  "bg-violet-300/85",
  "bg-fuchsia-300",
];

interface Cell {
  key: string;
  level: number;
  count: number;
  inStreak: boolean;
  future: boolean;
}

interface HeatmapModel {
  /** Uma coluna por semana; cada coluna tem 7 células (ou `null` fora do ano). */
  weeks: Array<Array<Cell | null>>;
  monthStarts: Array<{ label: string; week: number }>;
  total: number;
}

function toDateKey(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

function buildModel(calendar: CalendarDay[], streak: Streak, year: number): HeatmapModel {
  const counts = new Map(calendar.map((day) => [day.date, day.count] as const));
  const max = Math.max(1, ...calendar.map((day) => day.count));

  const yearStart = Date.UTC(year, 0, 1);
  const daysInYear = Math.round((Date.UTC(year + 1, 0, 1) - yearStart) / DAY_MS);
  // O calendário do GitHub começa no domingo; alinhamos a primeira semana igual.
  const gridStart = yearStart - new Date(yearStart).getUTCDay() * DAY_MS;
  const weekCount = Math.ceil((new Date(yearStart).getUTCDay() + daysInYear) / 7);
  const today = Date.now();

  const streakStart = streak.start ?? "";
  const streakEnd = streak.end ?? "";

  const weeks: Array<Array<Cell | null>> = [];
  let total = 0;

  for (let week = 0; week < weekCount; week++) {
    const column: Array<Cell | null> = [];
    for (let weekday = 0; weekday < 7; weekday++) {
      const timestamp = gridStart + (week * 7 + weekday) * DAY_MS;
      if (timestamp < yearStart || timestamp >= Date.UTC(year + 1, 0, 1)) {
        column.push(null);
        continue;
      }
      const key = toDateKey(timestamp);
      const count = counts.get(key) ?? 0;
      total += count;
      const level = count === 0 ? 0 : Math.min(4, 1 + Math.floor(((count - 1) / max) * 4));
      column.push({
        key,
        level,
        count,
        inStreak: streakStart !== "" && key >= streakStart && key <= streakEnd,
        future: timestamp > today,
      });
    }
    weeks.push(column);
  }

  const monthStarts = MONTH_LABELS.map((label, month) => {
    const timestamp = Date.UTC(year, month, 1);
    return { label, week: Math.floor((timestamp - gridStart) / DAY_MS / 7) };
  });

  return { weeks, monthStarts, total };
}

interface ContributionHeatmapProps {
  calendar: CalendarDay[];
  streak: Streak;
  year: number;
  className?: string;
}

/** Grade estilo "gráfico de contribuições" do GitHub, com a maior sequência destacada. */
export function ContributionHeatmap({ calendar, streak, year, className }: ContributionHeatmapProps) {
  const model = useMemo(() => buildModel(calendar, streak, year), [calendar, streak, year]);
  const descriptionId = useId();

  const description = `${formatNumber(model.total)} contribuições em ${year}. ${
    streak.days > 0
      ? `Maior sequência: ${streak.days} dias.`
      : "Nenhuma sequência de dias consecutivos."
  }`;

  const gridStyle = {
    gridTemplateColumns: `repeat(${model.weeks.length}, minmax(0, 1fr))`,
  } as CSSProperties;

  return (
    <figure className={cn("w-full", className)}>
      <div role="img" aria-describedby={descriptionId} className="rounded-xl border border-white/10 bg-black/20 p-2 sm:p-3">
        <div className="grid gap-[3px] sm:gap-[4px]" style={gridStyle}>
          {model.weeks.map((column, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-[3px] sm:gap-[4px]">
              {column.map((cell, dayIndex) => (
                <div key={dayIndex}>
                  {cell && (
                    <div
                      className={cn(
                        "aspect-square rounded-[2px] sm:rounded-[3px]",
                        LEVEL_CLASSES[cell.level],
                        cell.future && "opacity-30",
                        cell.inStreak && "ring-2 ring-pink-400 ring-offset-1 ring-offset-background",
                      )}
                    />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="mt-1.5 grid text-[10px] text-muted-foreground sm:text-xs" style={gridStyle}>
        {model.monthStarts.map(({ label, week }) => (
          <span key={label} style={{ gridColumn: week + 1, gridRow: 1 }} className="overflow-visible whitespace-nowrap">
            {label}
          </span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-muted-foreground sm:text-xs">
        <span aria-hidden="true">Menos</span>
        {LEVEL_CLASSES.map((levelClass) => (
          <span key={levelClass} aria-hidden="true" className={cn("size-[10px] rounded-[2px]", levelClass)} />
        ))}
        <span aria-hidden="true">Mais</span>
        <span className="ml-3 inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-[10px] rounded-[2px] bg-violet-400/65 ring-2 ring-pink-400" />
          <span aria-hidden="true">sequência</span>
        </span>
      </div>
      <figcaption id={descriptionId} className="sr-only">
        {description}
      </figcaption>
    </figure>
  );
}
