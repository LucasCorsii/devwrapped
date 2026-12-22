/** Modelo de domínio do Wrapped, já normalizado e serializável (server → client). */

/** `graphql` = dados exatos do gráfico de contribuições; `events` = estimativa pelos eventos públicos. */
export type DataSource = "graphql" | "events";

export interface CalendarDay {
  /** Data no formato `YYYY-MM-DD`. */
  date: string;
  count: number;
}

export interface Streak {
  days: number;
  start: string | null;
  end: string | null;
}

export interface LanguageStat {
  name: string;
  bytes: number;
  /** Participação (%) no total de bytes de todas as linguagens. */
  percentage: number;
  color: string;
}

export interface TopRepo {
  name: string;
  fullName: string;
  url: string;
  stars: number;
  description: string | null;
  language: string | null;
}

export interface WrappedData {
  year: number;
  username: string;
  name: string | null;
  avatarUrl: string;
  profileUrl: string;
  followers: number;
  publicRepos: number;

  source: DataSource;
  /** `true` quando os números vêm do fallback por eventos (sem token). */
  estimated: boolean;

  commits: number;
  daysActive: number;
  streak: Streak;
  /** Calendário completo do ano (somente via GraphQL). */
  calendar: CalendarDay[] | null;
  languages: LanguageStat[];
  stars: number;
  starredRepos: number;
  topRepo: TopRepo | null;
  pullRequests: number;
  issues: number;
  reviews: number;

  hasContributions: boolean;
  fetchedAt: string;
}
