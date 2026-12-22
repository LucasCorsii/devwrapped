import { AlertTriangle, CalendarOff, Ghost, Hourglass, KeyRound, SearchX, WifiOff, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { AuroraBackground } from "@/components/aurora-background";
import { GitHubIcon } from "@/components/icons/github-icon";
import { Button } from "@/components/ui/button";
import type { GitHubErrorKind } from "@/lib/github/errors";
import type { WrappedData } from "@/types/wrapped";

const ERROR_COPY: Record<GitHubErrorKind, { icon: LucideIcon; title: string; description: string }> = {
  rate_limited: {
    icon: Hourglass,
    title: "Limite do GitHub atingido",
    description:
      "O GitHub limitou temporariamente as consultas deste servidor (são 60 por hora sem token). Aguarde alguns minutos e tente de novo — ou configure GITHUB_TOKEN para elevar o limite.",
  },
  network: {
    icon: WifiOff,
    title: "Sem conexão com o GitHub",
    description: "Não foi possível falar com a API do GitHub agora. Verifique a conexão e tente novamente.",
  },
  bad_token: {
    icon: KeyRound,
    title: "Token do GitHub recusado",
    description:
      "A variável GITHUB_TOKEN está inválida, expirada ou sem permissão. Gere um novo token, atualize a variável e tente novamente.",
  },
  http: {
    icon: AlertTriangle,
    title: "Algo deu errado",
    description: "O GitHub respondeu de forma inesperada. Tente novamente em instantes.",
  },
  not_found: {
    icon: SearchX,
    title: "Usuário não encontrado",
    description: "Não existe um usuário do GitHub com esse nome. Confira a grafia e tente novamente.",
  },
  invalid_username: {
    icon: SearchX,
    title: "Usuário inválido",
    description: "O nome informado não é um usuário válido do GitHub. Use apenas letras, números e hífens.",
  },
};

function StateLayout({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  children?: ReactNode;
}) {
  return (
    <AuroraBackground intensity="soft">
      <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-12 text-center">
        <div className="flex w-full max-w-xl flex-col items-center gap-6 rounded-3xl border border-white/10 bg-white/[0.04] p-8 sm:p-12">
          <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500/30 to-pink-500/30 text-foreground">
            <Icon className="size-8" aria-hidden="true" />
          </span>
          <div className="space-y-3">
            <h1 className="font-heading text-3xl font-bold text-balance sm:text-4xl">{title}</h1>
            <p className="text-balance text-base text-muted-foreground">{description}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">{children}</div>
        </div>
      </main>
    </AuroraBackground>
  );
}

/** Usuário existe, mas não teve contribuições públicas no ano. */
export function WrappedEmptyState({ data }: { data: WrappedData }) {
  return (
    <StateLayout
      icon={CalendarOff}
      title={`Nada por aqui em ${data.year}`}
      description={
        <>
          Não encontramos contribuições públicas de <strong className="text-foreground">@{data.username}</strong> em{" "}
          {data.year}.
          {data.estimated && (
            <span className="mt-2 block">
              Sem token, só vemos os eventos públicos mais recentes (até 90 dias). Contribuições privadas ou mais
              antigas não aparecem.
            </span>
          )}
        </>
      }
    >
      <Button asChild size="lg" className="rounded-xl bg-linear-to-r from-violet-500 via-blue-500 to-pink-500 px-6 text-white shadow-lg shadow-violet-500/30 hover:brightness-110">
        <Link href="/">Tentar outro usuário</Link>
      </Button>
      <Button asChild size="lg" variant="outline" className="rounded-xl border-white/15 bg-white/5 px-6 hover:bg-white/10">
        <a href={data.profileUrl} target="_blank" rel="noopener noreferrer">
          <GitHubIcon className="size-4" />
          Ver perfil no GitHub
        </a>
      </Button>
    </StateLayout>
  );
}

/** Falha ao consultar o GitHub (rate limit, rede, erro HTTP). */
export function WrappedErrorState({ kind, message }: { kind: GitHubErrorKind; message?: string }) {
  const copy = ERROR_COPY[kind] ?? ERROR_COPY.http;

  return (
    <StateLayout icon={copy.icon} title={copy.title} description={copy.description}>
      <Button asChild size="lg" className="rounded-xl bg-linear-to-r from-violet-500 via-blue-500 to-pink-500 px-6 text-white shadow-lg shadow-violet-500/30 hover:brightness-110">
        {/* href vazio recarrega a página atual, refazendo a consulta. */}
        <a href="">Tentar novamente</a>
      </Button>
      <Button asChild size="lg" variant="outline" className="rounded-xl border-white/15 bg-white/5 px-6 hover:bg-white/10">
        <Link href="/">Voltar ao início</Link>
      </Button>
      {message && process.env.NODE_ENV !== "production" && (
        <code className="w-full rounded-lg bg-black/40 px-3 py-2 font-mono text-xs text-muted-foreground">{message}</code>
      )}
    </StateLayout>
  );
}

/** 404 — rota `/u/[username]` com um usuário que não existe. */
export function UserNotFoundState() {
  return (
    <StateLayout icon={Ghost} title={ERROR_COPY.not_found.title} description={ERROR_COPY.not_found.description}>
      <Button asChild size="lg" className="rounded-xl bg-linear-to-r from-violet-500 via-blue-500 to-pink-500 px-6 text-white shadow-lg shadow-violet-500/30 hover:brightness-110">
        <Link href="/">Tentar outro usuário</Link>
      </Button>
    </StateLayout>
  );
}
