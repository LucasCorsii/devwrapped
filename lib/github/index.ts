import type { GitHubRepo } from "@/types/github";
import type { LanguageStat, TopRepo, WrappedData } from "@/types/wrapped";
import { isValidUsername } from "@/lib/username";
import { memoize } from "./cache";
import { fetchYearContributions, hasAnyContribution } from "./contributions";
import { GitHubError } from "./errors";
import { aggregateLanguages, type LanguageSource } from "./languages";
import { fetchRepoLanguages, fetchRepos, fetchUser, getToken } from "./rest";

export { GitHubError, isGitHubError } from "./errors";
export type { GitHubErrorKind } from "./errors";
export { computeLongestStreak, estimateFromEvents } from "./contributions";
export { aggregateLanguages, languageColor } from "./languages";

/** Repositórios cujas linguagens buscamos byte a byte quando há token. */
const DETAILED_LANGUAGE_REPOS = 30;

const CACHE_TTL_MS = 10 * 60_000;
const ERROR_TTL_MS = 60_000;

/** O Wrapped cobre o ano-calendário corrente (1º de janeiro até agora, em UTC). */
export function getYearRange(now: Date = new Date()): { year: number; from: Date; to: Date } {
  const year = now.getUTCFullYear();
  return { year, from: new Date(Date.UTC(year, 0, 1, 0, 0, 0)), to: now };
}

/**
 * Monta o Wrapped de um usuário, com memo em memória por username.
 * Lança `GitHubError` (`kind`): `invalid_username`, `not_found`,
 * `rate_limited`, `network` ou `http`.
 */
export async function getWrappedData(username: string): Promise<WrappedData> {
  const login = username.trim();
  if (!isValidUsername(login)) {
    throw new GitHubError("invalid_username", "Username inválido.");
  }

  const { year, from, to } = getYearRange();
  const cacheKey = `wrapped:${year}:${login.toLowerCase()}`;

  return memoize(
    cacheKey,
    async () => {
      const user = await fetchUser(login);
      const [repos, contributions] = await Promise.all([
        fetchRepos(user.login),
        fetchYearContributions(user.login, from, to),
      ]);

      const ownRepos = repos.filter((repo) => !repo.fork);
      const [languages, starsSummary] = await Promise.all([
        collectLanguages(ownRepos),
        Promise.resolve(summarizeStars(ownRepos)),
      ]);

      const data: WrappedData = {
        year,
        username: user.login,
        name: user.name,
        avatarUrl: user.avatar_url,
        profileUrl: user.html_url,
        followers: user.followers,
        publicRepos: user.public_repos,
        source: contributions.source,
        estimated: contributions.estimated,
        commits: contributions.commits,
        daysActive: contributions.daysActive,
        streak: contributions.streak,
        calendar: contributions.calendar,
        languages,
        stars: starsSummary.stars,
        starredRepos: starsSummary.starredRepos,
        topRepo: starsSummary.topRepo,
        pullRequests: contributions.pullRequests,
        issues: contributions.issues,
        reviews: contributions.reviews,
        hasContributions: hasAnyContribution(contributions),
        fetchedAt: new Date().toISOString(),
      };
      return data;
    },
    { ttl: CACHE_TTL_MS, errorTtl: ERROR_TTL_MS },
  );
}

/**
 * Linguagens por bytes reais (com token, para os N repositórios maiores) e,
 * nos demais casos, peso pelo tamanho do repositório.
 */
async function collectLanguages(repos: GitHubRepo[]): Promise<LanguageStat[]> {
  const candidates = [...repos].sort((a, b) => b.size - a.size);
  const sources: LanguageSource[] = candidates.map((repo) => ({
    language: repo.language,
    size: repo.size,
  }));

  if (getToken() && candidates.length > 0) {
    const detailed = candidates.slice(0, DETAILED_LANGUAGE_REPOS);
    const results = await Promise.allSettled(
      detailed.map((repo) => fetchRepoLanguages(repo.full_name)),
    );
    results.forEach((result, index) => {
      if (result.status === "fulfilled") sources[index].languages = result.value;
    });
  }

  return aggregateLanguages(sources);
}

function summarizeStars(repos: GitHubRepo[]): {
  stars: number;
  starredRepos: number;
  topRepo: TopRepo | null;
} {
  let stars = 0;
  let starredRepos = 0;
  let topRepo: TopRepo | null = null;

  for (const repo of repos) {
    stars += repo.stargazers_count;
    if (repo.stargazers_count === 0) continue;
    starredRepos += 1;
    if (!topRepo || repo.stargazers_count > topRepo.stars) {
      topRepo = {
        name: repo.name,
        fullName: repo.full_name,
        url: repo.html_url,
        stars: repo.stargazers_count,
        description: repo.description,
        language: repo.language,
      };
    }
  }

  return { stars, starredRepos, topRepo };
}
