import { BarChart3, ImageDown, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { AuroraBackground } from "@/components/aurora-background";
import { GitHubIcon } from "@/components/icons/github-icon";
import { UsernameForm } from "@/components/username-form";

const FEATURES = [
  {
    icon: BarChart3,
    title: "Dados reais do GitHub",
    description:
      "Commits, maior sequência de dias, linguagens, estrelas, PRs e issues do ano — direto da API pública.",
  },
  {
    icon: ShieldCheck,
    title: "Sem login, sem cadastro",
    description:
      "Basta digitar o usuário. Sem token funciona com eventos públicos; com GITHUB_TOKEN fica completo e exato.",
  },
  {
    icon: ImageDown,
    title: "Card PNG compartilhável",
    description:
      "Um card 1080×1350 gerado na hora, com link de preview automático para X, LinkedIn e WhatsApp.",
  },
];

export default function HomePage() {
  return (
    <AuroraBackground>
      <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-5 pb-12 sm:px-8">
        <header className="flex items-center justify-between py-6">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg font-heading text-lg font-bold focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <GitHubIcon className="size-6 text-foreground" />
            DevWrapped
          </Link>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted-foreground">
            {new Date().getFullYear()} · beta
          </span>
        </header>

        <section className="flex flex-1 flex-col items-center justify-center py-10 text-center sm:py-16">
          <p className="mb-4 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-200">
            De volta para o ano de {new Date().getFullYear()}
          </p>
          <h1 className="font-heading max-w-3xl text-balance text-5xl leading-[1.05] font-bold tracking-tight sm:text-7xl">
            Seu ano no GitHub, <span className="text-gradient">em slides.</span>
          </h1>
          <p className="mt-6 max-w-xl text-balance text-base text-muted-foreground sm:text-lg">
            Digite seu usuário e veja commits, sequências, linguagens e estrelas do ano em uma
            apresentação animada — com um card PNG pronto para compartilhar.
          </p>

          <div className="mt-10 w-full max-w-2xl">
            <UsernameForm />
          </div>
        </section>

        <section aria-label="Como funciona" className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-left"
            >
              <div className="mb-4 inline-flex size-10 items-center justify-center rounded-xl bg-linear-to-br from-violet-500/30 to-pink-500/30 text-foreground">
                <feature.icon className="size-5" aria-hidden="true" />
              </div>
              <h2 className="font-semibold">{feature.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </section>

        <footer className="mt-12 flex flex-col items-center gap-2 text-center text-xs text-muted-foreground">
          <p>
            Feito com Next.js 15, Tailwind, shadcn/ui, framer-motion e <code className="font-mono">@vercel/og</code>.
          </p>
          <p>Dados públicos da API do GitHub. Não é um produto oficial do GitHub.</p>
        </footer>
      </main>
    </AuroraBackground>
  );
}
