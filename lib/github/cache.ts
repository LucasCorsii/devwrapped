/**
 * Memo em memória por chave (username+ano) para não estourar o rate limit do GitHub.
 * - Acertos ficam válidos por `ttl` ms.
 * - Erros ficam memorizados por pouco tempo (`errorTtl`), para evitar de bater na API em loop.
 * - Requisições simultâneas com a mesma chave compartilham um único voo (dedupe).
 * - Se a API falhar de forma transitória e existir um valor "velho" em cache, servimos o velho.
 */

import { isGitHubError } from "./errors";

interface CacheEntry {
  value?: unknown;
  error?: unknown;
  expiresAt: number;
}

interface MemoizeOptions {
  ttl?: number;
  errorTtl?: number;
}

const MAX_ENTRIES = 500;

declare global {
  var __devwrappedCache: Map<string, CacheEntry> | undefined;
}

const store: Map<string, CacheEntry> = (globalThis.__devwrappedCache ??= new Map());
const inFlight = new Map<string, Promise<unknown>>();

function isRetryable(error: unknown): boolean {
  return (
    isGitHubError(error) &&
    (error.kind === "rate_limited" ||
      error.kind === "bad_token" ||
      error.kind === "network" ||
      error.kind === "http")
  );
}

function evictOverflow(): void {
  if (store.size <= MAX_ENTRIES) return;
  const entries = [...store.entries()].sort((a, b) => a[1].expiresAt - b[1].expiresAt);
  for (const [key] of entries.slice(0, entries.length - MAX_ENTRIES)) {
    store.delete(key);
  }
}

export async function memoize<T>(
  key: string,
  loader: () => Promise<T>,
  { ttl = 10 * 60_000, errorTtl = 60_000 }: MemoizeOptions = {},
): Promise<T> {
  const cached = store.get(key);
  const now = Date.now();

  if (cached && cached.expiresAt > now) {
    if (cached.error) throw cached.error;
    return cached.value as T;
  }

  const pending = inFlight.get(key);
  if (pending) return pending as Promise<T>;

  const flight = (async () => {
    try {
      const value = await loader();
      store.set(key, { value, expiresAt: Date.now() + ttl });
      evictOverflow();
      return value;
    } catch (error) {
      // Rate limit ou instabilidade: melhor entregar um dado antigo do que um erro.
      if (cached && cached.value !== undefined && isRetryable(error)) {
        store.set(key, { ...cached, expiresAt: Date.now() + errorTtl });
        return cached.value;
      }
      store.set(key, { error, expiresAt: Date.now() + errorTtl });
      throw error;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, flight);
  return flight as Promise<T>;
}
