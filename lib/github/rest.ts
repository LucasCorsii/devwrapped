import type { GitHubEvent, GitHubRepo, GitHubUser } from "@/types/github";
import { GitHubError } from "./errors";

const API_URL = "https://api.github.com";
const TIMEOUT_MS = 15_000;
const PAGE_SIZE = 100;

/** Sem token são 60 req/h por IP, então paginamos menos. */
const REPO_PAGES_WITH_TOKEN = 5;
const REPO_PAGES_ANONYMOUS = 2;
/** A API de eventos devolve no máximo 300 eventos / 90 dias. */
const EVENT_PAGES = 3;

export function getToken(): string | undefined {
  const token = process.env.GITHUB_TOKEN?.trim();
  return token ? token : undefined;
}

interface GhFetchInit {
  headers?: Record<string, string>;
  method?: "GET" | "POST";
  body?: string;
  timeoutMs?: number;
}

export async function ghFetch<T>(path: string, init: GhFetchInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "DevWrapped/1.0",
    ...init.headers,
  };

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: init.method ?? "GET",
      body: init.body,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(init.timeoutMs ?? TIMEOUT_MS),
    });
  } catch {
    throw new GitHubError("network", "Não foi possível conectar à API do GitHub.");
  }

  throwForStatus(response);
  return (await response.json()) as T;
}

function throwForStatus(response: Response): void {
  if (response.ok) return;

  if (response.status === 404) {
    throw new GitHubError("not_found", "Não encontrado no GitHub.", 404);
  }

  if (response.status === 403 || response.status === 429) {
    const isPrimaryLimit =
      response.headers.has("x-ratelimit-limit") &&
      response.headers.get("x-ratelimit-remaining") === "0";
    const isSecondaryLimit =
      response.status === 429 || response.headers.has("retry-after");
    if (isPrimaryLimit || isSecondaryLimit) {
      throw new GitHubError(
        "rate_limited",
        "Limite de requisições da API do GitHub atingido.",
        response.status,
      );
    }
  }

  if (response.status === 401 || response.status === 403) {
    // 401/403 só acontecem quando há token (requisições anônimas recebem 404 ou rate limit).
    if (getToken()) {
      throw new GitHubError(
        "bad_token",
        "O GitHub recusou o token (inválido, expirado ou sem permissão).",
        response.status,
      );
    }
  }

  throw new GitHubError("http", `O GitHub respondeu com status ${response.status}.`, response.status);
}

function encodeSegment(value: string): string {
  return encodeURIComponent(value);
}

export function fetchUser(login: string): Promise<GitHubUser> {
  return ghFetch<GitHubUser>(`/users/${encodeSegment(login)}`);
}

/** Repositórios próprios (sem organizações), ordenados por atualização. */
export async function fetchRepos(login: string): Promise<GitHubRepo[]> {
  const maxPages = getToken() ? REPO_PAGES_WITH_TOKEN : REPO_PAGES_ANONYMOUS;
  const repos: GitHubRepo[] = [];

  for (let page = 1; page <= maxPages; page++) {
    const batch = await ghFetch<GitHubRepo[]>(
      `/users/${encodeSegment(login)}/repos?per_page=${PAGE_SIZE}&type=owner&sort=updated&direction=desc&page=${page}`,
    );
    repos.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }

  return repos;
}

/** Bytes por linguagem de um repositório (mesma fonte das barras de linguagem do GitHub). */
export function fetchRepoLanguages(fullName: string): Promise<Record<string, number>> {
  const path = fullName.split("/").map(encodeSegment).join("/");
  return ghFetch<Record<string, number>>(`/repos/${path}/languages`, { timeoutMs: 8_000 });
}

/** Eventos públicos recentes — base do fallback quando não há token. */
export async function fetchPublicEvents(login: string): Promise<GitHubEvent[]> {
  const events = new Map<string, GitHubEvent>();

  for (let page = 1; page <= EVENT_PAGES; page++) {
    const batch = await ghFetch<GitHubEvent[]>(
      `/users/${encodeSegment(login)}/events/public?per_page=${PAGE_SIZE}&page=${page}`,
    );
    for (const event of batch) events.set(String(event.id), event);
    if (batch.length < PAGE_SIZE) break;
  }

  return [...events.values()];
}
