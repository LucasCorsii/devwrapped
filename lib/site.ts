/** URL pública do site, usada em metadata e no card OG. */

function resolveBaseUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return vercel.startsWith("http") ? vercel : `https://${vercel}`;

  return "http://localhost:3000";
}

export function getBaseUrl(): string {
  return resolveBaseUrl();
}

export function safeBaseUrl(): URL | undefined {
  try {
    return new URL(resolveBaseUrl());
  } catch {
    return undefined;
  }
}

/** URL absoluta do card PNG (1080×1350). Sem `username`, devolve o card promocional. */
export function buildOgUrl(username?: string): string {
  const base = resolveBaseUrl();
  return username ? `${base}/api/og?u=${encodeURIComponent(username)}` : `${base}/api/og`;
}

export function buildWrappedUrl(username: string): string {
  return `${resolveBaseUrl()}/u/${encodeURIComponent(username)}`;
}
