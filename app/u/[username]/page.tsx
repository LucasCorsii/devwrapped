import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WrappedDeck } from "@/components/wrapped/wrapped-deck";
import { WrappedEmptyState, WrappedErrorState } from "@/components/wrapped/wrapped-states";
import { getWrappedData, getYearRange, isGitHubError } from "@/lib/github";
import { settle } from "@/lib/settle";
import { buildOgUrl } from "@/lib/site";
import { isValidUsername } from "@/lib/username";

interface WrappedPageProps {
  params: Promise<{ username: string }>;
}

/**
 * Metadata de compartilhamento. É estático de propósito: consultar o GitHub aqui atrasaria
 * o primeiro byte (e o skeleton) sem trazer nenhum 404 "de verdade" — com `loading.tsx` o
 * shell já vai com 200, e o Next marca a página de não encontrado com `noindex`.
 */
export async function generateMetadata({ params }: WrappedPageProps): Promise<Metadata> {
  const { username } = await params;
  if (!isValidUsername(username)) notFound();

  const { year } = getYearRange();
  const who = `@${username}`;
  const title = `Wrapped ${year} de ${who}`;
  const description = `Commits, maior sequência, linguagens, estrelas, PRs e issues de ${who} em ${year} — em slides.`;
  const image = buildOgUrl(username);

  return {
    title,
    description,
    alternates: { canonical: `/u/${username}` },
    openGraph: {
      type: "profile",
      locale: "pt_BR",
      title,
      description,
      images: [{ url: image, width: 1080, height: 1350, alt: `DevWrapped ${year} de ${who}` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

function isMissingUser(error: unknown): boolean {
  return isGitHubError(error) && (error.kind === "not_found" || error.kind === "invalid_username");
}

export default async function WrappedPage({ params }: WrappedPageProps) {
  const { username } = await params;
  if (!isValidUsername(username)) notFound();

  const result = await settle(getWrappedData(username));
  if (!result.ok) {
    if (!isGitHubError(result.error)) throw result.error;
    if (isMissingUser(result.error)) notFound();
    return <WrappedErrorState kind={result.error.kind} message={result.error.message} />;
  }

  const data = result.data;
  return data.hasContributions ? <WrappedDeck data={data} /> : <WrappedEmptyState data={data} />;
}
