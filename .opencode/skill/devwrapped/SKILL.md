---
name: devwrapped
description: Constrói o DevWrapped, gerador estilo Spotify Wrapped para perfis do GitHub (Next.js 15 + OG image compartilhável). Use ao implementar este projeto.
---

# DevWrapped

Gerador de "Wrapped" do GitHub: usuário digita o username → slides animados com stats do ano → card PNG compartilhável.

## Stack (fixa, sem extras)
Next.js 15 (App Router, TS), Tailwind, shadcn/ui, framer-motion, @vercel/og (satori).

## Rotas
- `/` — input de username + botão "Gerar meu Wrapped"
- `/u/[username]` — experiência de slides; `generateMetadata` aponta OG para `/api/og?u=USERNAME`
- `/api/og` — PNG 1080×1350 via satori com resumo das stats

## Dados
- REST `api.github.com`: repos, stars, languages, followers
- GraphQL (contribution graph): commits do ano + maior streak de dias consecutivos
- Env opcional `GITHUB_TOKEN`; sem token, degradar com fallback gracioso (estimar commits pelos events)
- Cache por username (ISR ou memo em memória) para não estourar rate limit

## Slides (framer-motion, dark, gradiente aurora roxo→azul→rosa)
1. Total de commits no ano (count-up animado)
2. Maior streak (dias consecutivos)
3. Linguagem #1 + barras das top 5
4. Estrelas recebidas nos próprios repos
5. PRs + issues abertas no ano
6. Card final: "Baixar PNG" + "Copiar link" + confetti

## Qualidade
- Responsivo, dark por padrão, aria-labels, skeletons no loading
- Erros tratados: usuário inexistente / sem contribuições no ano
- Componentes em `/components`, tipos em `/types`, `api/og` em `/app/api`
- UI em pt-BR

## README.md
Badges, screenshot placeholder, GIF de demo placeholder, deploy Vercel, como setar `GITHUB_TOKEN`.
