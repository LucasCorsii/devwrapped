import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";
import type { ReactElement } from "react";
import { MessageCard, OG_HEIGHT, OG_WIDTH, PromoCard, WrappedCard } from "@/components/og/cards";
import { getWrappedData, isGitHubError } from "@/lib/github";
import { getBaseUrl } from "@/lib/site";
import { isValidUsername } from "@/lib/username";
import { loadFonts } from "./fonts";

/** O satori + resvg/sharp rodam no runtime Node.js. */
export const runtime = "nodejs";

/**
 * O padrão do pacote é `immutable` por 1 ano — longo demais para stats que mudam ao longo do ano.
 * Cache de 1h no navegador, 1 dia na CDN e até 7 dias servindo o antigo enquanto regenera.
 */
const CACHE_CONTROL = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";
const ERROR_CACHE_CONTROL = "public, max-age=60, s-maxage=300";

const AVATAR_TIMEOUT_MS = 8_000;
const AVATAR_MAX_BYTES = 1_500_000;
const AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

interface CardOptions {
  status?: number;
  headers?: Record<string, string>;
}

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "localhost:3000";
  }
}

/** Baixa o avatar e converte em data URL — assim o card não depende de fetch remoto dentro do satori. */
async function fetchAvatarDataUrl(avatarUrl: string): Promise<string | null> {
  try {
    const response = await fetch(avatarUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(AVATAR_TIMEOUT_MS),
    });
    const type = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() ?? "";
    if (!response.ok || !AVATAR_TYPES.has(type)) return null;

    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength === 0 || buffer.byteLength > AVATAR_MAX_BYTES) return null;
    return `data:${type};base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Renderiza e lança se o satori reprovar o layout (ex.: `display: flex` faltando). */
async function renderPng(
  element: ReactElement,
  fonts: Awaited<ReturnType<typeof loadFonts>>["fonts"],
  options: CardOptions = {},
): Promise<Response> {
  const response = new ImageResponse(element, {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts,
    status: options.status,
    headers: {
      "cache-control": (options.status ?? 200) >= 400 ? ERROR_CACHE_CONTROL : CACHE_CONTROL,
      ...options.headers,
    },
  });

  // O ImageResponse renderiza em streaming; materializar o corpo aqui faz qualquer erro
  // de layout virar uma exceção capturável em vez de uma conexão fechada no meio.
  const body = await response.arrayBuffer();
  return new Response(body, { status: response.status, headers: response.headers });
}

/** `GET /api/og?u=USERNAME` → PNG 1080×1350. Sem `u`, devolve o card promocional. */
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("u");
  const username = raw?.trim() ? raw.trim() : null;

  const { family, fonts } = await loadFonts();
  const host = hostOf(getBaseUrl());

  const render = async (element: ReactElement, options: CardOptions = {}): Promise<Response> => {
    try {
      return await renderPng(element, fonts, options);
    } catch (error) {
      console.error("[devwrapped] Erro ao renderizar o card OG:", error);
      try {
        return await renderPng(
          <MessageCard
            fontFamily={family}
            host={host}
            title="Algo deu errado"
            message="Não foi possível gerar este card agora. Tente novamente em instantes."
          />,
          fonts,
          { status: 500, headers: { "cache-control": "no-store" } },
        );
      } catch (fallbackError) {
        console.error("[devwrapped] Falha também no card de fallback:", fallbackError);
        return new Response("Não foi possível gerar a imagem.", {
          status: 500,
          headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
        });
      }
    }
  };

  const message = (title: string, text: string, options: CardOptions = {}) =>
    render(<MessageCard fontFamily={family} host={host} title={title} message={text} />, options);

  // Sem usuário: card promocional (OG image da home).
  if (!username) {
    return render(<PromoCard fontFamily={family} host={host} year={new Date().getUTCFullYear()} />);
  }

  if (!isValidUsername(username)) {
    return message("Usuário inválido", `@${username} não é um usuário do GitHub válido.`, { status: 400 });
  }

  try {
    const data = await getWrappedData(username);

    if (!data.hasContributions) {
      return message(
        `Sem contribuições em ${data.year}`,
        `Não encontramos contribuições públicas de @${data.username} em ${data.year}.`,
      );
    }

    const avatar = await fetchAvatarDataUrl(data.avatarUrl);
    return render(<WrappedCard data={data} avatar={avatar} fontFamily={family} host={host} />);
  } catch (error) {
    if (isGitHubError(error)) {
      if (error.kind === "not_found" || error.kind === "invalid_username") {
        return message("Usuário não encontrado", `Não existe nenhum usuário @${username} no GitHub.`, {
          status: 404,
        });
      }
      if (error.kind === "rate_limited") {
        return message(
          "Limite do GitHub atingido",
          "O card volta em alguns minutos. Tente novamente logo.",
          { status: 503, headers: { "retry-after": "300" } },
        );
      }
    }

    console.error("[devwrapped] Falha ao gerar o card OG:", error);
    return message("Algo deu errado", "Não foi possível gerar este card agora. Tente novamente em instantes.", {
      status: 502,
    });
  }
}
