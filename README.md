<div align="center">

<img src="app/icon.svg" alt="Logotipo do DevWrapped" width="88" height="88" />

# DevWrapped

**Seu ano no GitHub, em slides.** Digite um usuário, veja commits, maior sequência, linguagens, estrelas e PRs em slides animados — e baixe um card PNG pronto para compartilhar.

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-radix-000000?logo=shadcnui&logoColor=white)](https://ui.shadcn.com/)
[![framer-motion](https://img.shields.io/badge/framer--motion-E64A19?logo=framer&logoColor=white)](https://motion.dev/)
[![Vercel OG](https://img.shields.io/badge/@vercel/og-1.4-000000?logo=vercel&logoColor=white)](https://vercel.com/docs/og-image-generation)

</div>

## Capturas de tela

<!-- 📸 PLACEHOLDER: adicione um print real em docs/screenshot.png e remova este comentário. -->

![Captura de tela dos slides do DevWrapped](docs/screenshot.png)

<!-- 🎬 PLACEHOLDER: adicione um GIF curto (navegação entre slides) em docs/demo.gif e remova este comentário. -->

![GIF de demonstração do DevWrapped](docs/demo.gif)

## Deploy na Vercel

O projeto está pronto para a Vercel (App Router + rota de OG image no runtime Node.js).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Flucassanchezcorsi%2Fdevwrapped&env=GITHUB_TOKEN&project-name=devwrapped&repository-name=devwrapped)

> O passo de `GITHUB_TOKEN` é opcional, mas recomendado (veja abaixo).

Depois do deploy, defina a URL de produção como domínio do projeto para que os links do card e as tags Open Graph apontem para o endereço correto (a Vercel injeta `VERCEL_URL` automaticamente; também aceitamos `SITE_URL`).

## Funcionalidades

- **Home** (`/`) — input de usuário + botão “Gerar meu Wrapped”, com validação e exemplos.
- **Slides** (`/u/[username]`) — 6 slides animados com framer-motion:
  1. Total de commits no ano (count-up)
  2. Maior sequência de dias consecutivos (com mapa de contribuições do ano)
  3. Linguagem nº 1 + barras das top 5
  4. Estrelas recebidas nos próprios repositórios
  5. PRs e issues abertas no ano
  6. Card final com “Baixar PNG”, “Copiar link” e confete
- **Card PNG** (`/api/og?u=USERNAME`) — 1080×1350 via satori, com resumo das stats. Também é a imagem Open Graph da página (pré-visualização em X, LinkedIn, WhatsApp etc.).
- **Navegação** por teclado (setas, espaço, Home/End), swipe no celular, barra de progresso e dots.
- **Dark por padrão**, responsivo, com `aria-label`s, regiões `aria-live` e skeleton de carregamento.
- **Erros tratados**: usuário inexistente (tela dedicada + `noindex`; `/api/og` responde 404), sem contribuições no ano, limite de rate limit, falha de rede.

## Stack

Next.js 15 (App Router, TypeScript) · Tailwind CSS v4 · shadcn/ui · framer-motion · @vercel/og (satori)

Sem outras dependências de runtime.

## Rodando localmente

Requisitos: Node.js 18.18+ (recomendado 20+) e npm.

```bash
npm install
# opcional, mas recomendado (veja a seção abaixo)
cp .env.example .env.local
npm run dev
```

Abra <http://localhost:3000>.

| Script          | Descrição                                    |
| --------------- | -------------------------------------------- |
| `npm run dev`   | Servidor de desenvolvimento (Turbopack)      |
| `npm run build` | Build de produção                            |
| `npm start`     | Serve o build de produção                    |
| `npm run lint`  | ESLint                                       |

## Configurando o `GITHUB_TOKEN`

O token é **opcional**. Sem ele o app funciona, porém com duas limitações da API pública:

|                         | Sem token                              | Com `GITHUB_TOKEN`                                        |
| ----------------------- | -------------------------------------- | --------------------------------------------------------- |
| Limite de requisições   | 60/hora por IP                         | 5.000/hora                                                |
| Commits, PRs e issues   | **Estimados** pelos eventos públicos recentes (até ~90 dias) | Exatos, via GraphQL (contribuições do ano inteiro)        |
| Mapa de contribuições   | Não exibido                            | Exibido no slide de sequência                             |
| Linguagens por repositório | Linguagem principal × tamanho do repo | Bytes reais por linguagem (nos 30 maiores repositórios)  |

Números estimados aparecem com o selo **“Estimado”** na interface e no card.

### Criar o token

1. Acesse **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Dê um nome (ex.: `devwrapped`), um prazo de validade e, em **Repository access**, escolha **Public repositories (read-only)**.
   - Para perfis públicos nenhuma permissão extra é necessária.
3. Copie o token (`github_pat_...`).

### Usar localmente

```bash
cp .env.example .env.local
# edite .env.local e cole o token em GITHUB_TOKEN
```

### Usar na Vercel

- **Dashboard:** Project → Settings → Environment Variables → adicione `GITHUB_TOKEN`.
- **CLI:** `vercel env add GITHUB_TOKEN` (cole o token quando solicitado) e faça um novo deploy.

> O token nunca vai para o navegador: ele só é lido no servidor (`lib/github/*`).

## Rotas

| Rota               | Descrição                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| `/`                | Input de usuário + “Gerar meu Wrapped”                                                            |
| `/u/[username]`    | Experiência de slides. `generateMetadata` aponta a imagem OG para `/api/og?u=USERNAME`            |
| `/api/og?u=USER`   | PNG 1080×1350 (satori). Sem `u`, devolve o card promocional. Erros viram card com status HTTP adequado |

## Estrutura

```
app/
  page.tsx                 # home
  layout.tsx               # fontes, metadata global, tema dark
  api/og/route.tsx         # card PNG (@vercel/og + satori)
  u/[username]/
    page.tsx               # busca dados + generateMetadata
    loading.tsx            # skeleton
    error.tsx              # error boundary
    not-found.tsx          # usuário inexistente
components/
  og/cards.tsx             # layouts do card (JSX puro para o satori)
  wrapped/                 # deck, slides, count-up, confetti, heatmap, estados
  username-form.tsx        # formulário da home
  aurora-background.tsx    # fundo roxo → azul → rosa
  ui/                      # componentes shadcn/ui (button, input, card, skeleton)
lib/
  github/                  # REST, GraphQL, fallback por eventos, cache em memória
  format.ts                # formatação pt-BR
  username.ts              # validação/normalização de username
types/                     # tipos da API do GitHub e do modelo do Wrapped
assets/fonts/              # Poppins (SIL Open Font License) usada no card e nos títulos
```

## Como os dados são calculados

- **Repositórios, estrelas, linguagens e seguidores** vêm da API REST (`api.github.com`). Repositórios próprios (sem forks e sem organizações), ordenados por atualização: até 200 sem token e 500 com token — para perfis maiores, as estrelas cobrem os repositórios mais recentes.
- **Commits, PRs, issues e sequência** vêm do GraphQL (`contributionsCollection`), quando há token.
- **Sem token**, estimamos pelos eventos públicos recentes: soma de `PushEvent.payload.size` para commits, PRs/issues com `action: opened`, e a maior sequência de dias com qualquer evento.
- **O ano** é o ano-calendário corrente (1º de janeiro até hoje, em UTC).
- **Cache em memória por usuário** (10 min) para não estourar o rate limit; erros ficam memorizados por 1 min e, se a API falhar com um dado antigo em cache, servimos o antigo.

## Decisões técnicas

- **Página de usuário inexistente responde `200` + `noindex`.** Como existe `loading.tsx` (skeleton), o Next envia o status logo no primeiro chunk e não consegue trocá-lo quando o `notFound()` acontece depois. A página mostra a tela “Usuário não encontrado” e vem com `<meta name="robots" content="noindex">`. Já `/api/og?u=…` responde `404` de verdade para esse caso.
- **Tags Open Graph por User-Agent.** Para navegadores, o Next transmite o metadata em streaming (o React o move para o `<head>`). Para crawlers sem JavaScript (Facebook, X, LinkedIn, WhatsApp, Slack, Discord…), o Next bloqueia até o `<head>` ficar completo, então a prévia do link sempre encontra as tags.
- **O card PNG é renderizado em buffer antes de responder.** O `ImageResponse` desenha em streaming; um erro de layout do satori derrubaria a conexão no meio. Renderizando antes, qualquer falha vira um card de fallback com status `500` em vez de uma imagem quebrada.
- **Sem `backdrop-filter`.** O blur de fundo sobre conteúdo animado é caro de compor e gerou artefatos de renderização em testes; o visual escuro não depende dele.
- **Username leniente.** A validação local só evita caracteres que não pertencem a um caminho de URL; quem decide se o usuário existe é o GitHub (404 tratado).

## Créditos

- Fonte [Poppins](https://fonts.google.com/specimen/Poppins) — SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).
- Logotipo e dados do GitHub são marcas/propriedade do GitHub, Inc. Este projeto não é oficial nem afiliado ao GitHub.

## Licença

[MIT](LICENSE) © Lucas Sanchez Corsi
