/** Utilidades puras de username (seguras para uso no client). */

/**
 * Guarda-rápido de formato (também garante que o valor é seguro em um caminho de URL).
 * Deliberadamente leniente com hífens consecutivos: a validação autoritativa é a própria
 * API do GitHub — um nome inválido lá vira 404 ("usuário não encontrado"), que já tratamos.
 * Regra oficial: alfanuméricos e hífens, sem hífen no início/fim, até 39 caracteres.
 */
export const USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

/**
 * Aceita `@usuario`, `github.com/usuario` e URLs completas,
 * devolvendo apenas o login (ou string vazia se não houver nada usável).
 */
export function normalizeUsername(input: string): string {
  let value = input.trim();
  if (!value) return "";
  value = value.replace(/^https?:\/\//i, "");
  value = value.replace(/^(?:www\.)?github\.com\//i, "");
  value = value.replace(/[/?#].*$/, "");
  value = value.replace(/^@/, "");
  return value.trim();
}

export function isValidUsername(username: string): boolean {
  return USERNAME_RE.test(username);
}
