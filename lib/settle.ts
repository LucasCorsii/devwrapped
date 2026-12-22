/** Resultado explícito de uma promessa, sem usar `catch`. */

export type Settled<T> = { ok: true; data: T } | { ok: false; error: unknown };

/**
 * Resolve uma promessa como `{ ok, data | error }`.
 * Útil em Server Components: chamar `notFound()` dentro de um `catch` faz o Next
 * logar o erro original como `⨯ Error` a cada requisição.
 */
export function settle<T>(promise: Promise<T>): Promise<Settled<T>> {
  return promise.then(
    (data) => ({ ok: true, data }),
    (error: unknown) => ({ ok: false, error }),
  );
}
