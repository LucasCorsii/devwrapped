import type { GitHubEvent } from "@/types/github";
import type { CalendarDay, DataSource, Streak } from "@/types/wrapped";
import { isGitHubError } from "./errors";
import { fetchContributions } from "./graphql";
import { fetchPublicEvents, getToken } from "./rest";

const DAY_MS = 86_400_000;

export interface YearContributions {
  source: DataSource;
  estimated: boolean;
  commits: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  daysActive: number;
  streak: Streak;
  /** Calendário completo (GraphQL) ou `null` quando os dados vêm do fallback. */
  calendar: CalendarDay[] | null;
}

/** `YYYY-MM-DD` → timestamp UTC do meio-dia (evita deslocamento de fuso). */
function utcNoon(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year, month - 1, day, 12);
}

/**
 * Maior sequência de dias consecutivos com pelo menos 1 contribuição.
 * A entrada pode ser esparsa (dias sem contribuição simplesmente não aparecem).
 */
export function computeLongestStreak(days: Array<{ date: string; count: number }>): Streak {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));

  let best: Streak = { days: 0, start: null, end: null };
  let current = 0;
  let currentStart: string | null = null;
  let previousDate: string | null = null;

  for (const day of sorted) {
    if (day.count <= 0) continue;

    const continues =
      current > 0 && previousDate !== null && utcNoon(day.date) - utcNoon(previousDate) === DAY_MS;

    if (continues) {
      current += 1;
    } else {
      current = 1;
      currentStart = day.date;
    }

    if (current > best.days) {
      best = { days: current, start: currentStart, end: day.date };
    }
    previousDate = day.date;
  }

  return best;
}

/**
 * Estimativa a partir dos eventos públicos recentes (fallback sem token).
 * A API de eventos devolve no máximo ~90 dias / 300 eventos, por isso os números
 * são uma estimativa mínima — sinalizada na UI com o selo "estimado".
 */
export function estimateFromEvents(events: GitHubEvent[], from: Date): YearContributions {
  const dayCounts = new Map<string, number>();
  let commits = 0;
  let pullRequests = 0;
  let issues = 0;
  let reviews = 0;

  for (const event of events) {
    if (Date.parse(event.created_at) < from.getTime()) continue;

    const day = event.created_at.slice(0, 10);
    dayCounts.set(day, (dayCounts.get(day) ?? 0) + 1);

    const payload = (event.payload ?? {}) as Record<string, unknown>;

    switch (event.type) {
      case "PushEvent": {
        const size = payload.size;
        commits += typeof size === "number" && size > 0 ? size : 1;
        break;
      }
      case "PullRequestEvent":
        if (payload.action === "opened") pullRequests += 1;
        break;
      case "IssuesEvent":
        if (payload.action === "opened") issues += 1;
        break;
      case "PullRequestReviewEvent":
        if (payload.action === "submitted") reviews += 1;
        break;
      default:
        break;
    }
  }

  const calendar: CalendarDay[] = [...dayCounts.entries()]
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    source: "events",
    estimated: true,
    commits,
    pullRequests,
    issues,
    reviews,
    daysActive: calendar.length,
    streak: computeLongestStreak(calendar),
    calendar: null,
  };
}

export function hasAnyContribution(contributions: YearContributions): boolean {
  return (
    contributions.commits +
      contributions.pullRequests +
      contributions.issues +
      contributions.reviews +
      contributions.daysActive >
    0
  );
}

/**
 * Contribuições do ano: GraphQL quando há token, senão eventos públicos.
 * Se o token existir mas o GraphQL falhar por outro motivo, degradamos para o fallback.
 */
export async function fetchYearContributions(
  login: string,
  from: Date,
  to: Date = new Date(),
): Promise<YearContributions> {
  if (getToken()) {
    try {
      const raw = await fetchContributions(login, from, to);
      const calendar = raw.calendar;
      return {
        source: "graphql",
        estimated: false,
        commits: raw.commits,
        pullRequests: raw.pullRequests,
        issues: raw.issues,
        reviews: raw.reviews,
        daysActive: calendar.filter((day) => day.count > 0).length,
        streak: computeLongestStreak(calendar),
        calendar,
      };
    } catch (error) {
      // Token recusado, usuário inexistente ou rate limit não têm para onde degradar.
      if (
        isGitHubError(error) &&
        (error.kind === "not_found" || error.kind === "rate_limited" || error.kind === "bad_token")
      ) {
        throw error;
      }
      console.warn(
        "[devwrapped] GraphQL indisponível, usando fallback por eventos públicos:",
        error instanceof Error ? error.message : error,
      );
    }
  }

  return estimateFromEvents(await fetchPublicEvents(login), from);
}
