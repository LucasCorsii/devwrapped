/**
 * Layouts do card PNG (1080×1350) renderizados pelo satori.
 * IMPORTANTE: satori só entende CSS inline e exige `display: flex` explícito em qualquer elemento
 * com mais de um filho — nada de Tailwind aqui, nem de hooks/event handlers
 * (o JSX é avaliado no servidor, não no DOM).
 */

/* eslint-disable @next/next/no-img-element -- o <img> aqui é interpretado pelo satori, não pelo navegador */
import type { CSSProperties, ReactNode } from "react";
import { formatNumber, formatPercent } from "@/lib/format";
import type { WrappedData } from "@/types/wrapped";

export const OG_WIDTH = 1080;
export const OG_HEIGHT = 1350;

const PADDING = 72;
const INNER_WIDTH = OG_WIDTH - PADDING * 2;
const TILE_GAP = 20;
const TILE_WIDTH = (INNER_WIDTH - TILE_GAP) / 2;

const palette = {
  background: "#09080d",
  text: "#f4f4f5",
  muted: "#a1a1aa",
  line: "rgba(255,255,255,0.10)",
  tile: "rgba(255,255,255,0.05)",
  tileIcon: "rgba(139,92,246,0.22)",
};

const aurora: CSSProperties = {
  backgroundColor: palette.background,
  backgroundImage: [
    "radial-gradient(circle at 14% 6%, rgba(124,58,237,0.55) 0%, rgba(124,58,237,0) 40%)",
    "radial-gradient(circle at 94% 30%, rgba(37,99,235,0.5) 0%, rgba(37,99,235,0) 38%)",
    "radial-gradient(circle at 50% 108%, rgba(236,72,153,0.5) 0%, rgba(236,72,153,0) 42%)",
  ].join(", "),
};

const gradientText: CSSProperties = {
  backgroundImage: "linear-gradient(90deg, #c4b5fd 0%, #93c5fd 50%, #f9a8d4 100%)",
  backgroundClip: "text",
  WebkitBackgroundClip: "text",
  color: "transparent",
};

/** Atalho para `display: flex` + estilos extras (evita esquecer o `display`). */
function flex(style: CSSProperties = {}): CSSProperties {
  return { display: "flex", ...style };
}

/** Ícone (traço estilo Lucide) embutido como SVG em data URL — formato 100% suportado pelo satori. */
function icon(stroke: string, color = "#ffffff"): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ` +
    `fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${stroke}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const ICONS = {
  flame: icon(
    '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  ),
  star: icon('<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>'),
  pullRequest: icon(
    '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><path d="M6 9v12"/>',
  ),
  issue: icon('<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>'),
};

const GITHUB_MARK = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#f4f4f5"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
)}`;

function Brand() {
  return (
    <div style={flex({ alignItems: "center", gap: 16 })}>
      <img src={GITHUB_MARK} width={38} height={38} alt="" />
      <div style={flex({ fontSize: 34, fontWeight: 700, letterSpacing: -0.5 })}>DevWrapped</div>
    </div>
  );
}

function Footer({ host, path }: { host: string; path?: string }) {
  return (
    <div style={flex({ alignItems: "center", justifyContent: "space-between", marginTop: 40 })}>
      <Brand />
      <div style={flex({ fontSize: 26, color: palette.muted })}>
        {host}
        {path ?? ""}
      </div>
    </div>
  );
}

function Stat({ src, label, value }: { src: string; label: string; value: string }) {
  return (
    <div
      style={flex({
        width: TILE_WIDTH,
        alignItems: "center",
        gap: 22,
        padding: "26px 30px",
        borderRadius: 28,
        backgroundColor: palette.tile,
        border: `1px solid ${palette.line}`,
      })}
    >
      <div
        style={flex({
          width: 68,
          height: 68,
          borderRadius: 20,
          backgroundColor: palette.tileIcon,
          alignItems: "center",
          justifyContent: "center",
        })}
      >
        <img src={src} width={36} height={36} alt="" />
      </div>
      <div style={flex({ flexDirection: "column" })}>
        <div style={flex({ fontSize: 24, color: palette.muted })}>{label}</div>
        <div style={flex({ fontSize: 48, fontWeight: 700, lineHeight: 1.15 })}>{value}</div>
      </div>
    </div>
  );
}

interface CardFrameProps {
  fontFamily: string;
  children: ReactNode;
}

/** Estrutura comum: fundo aurora, padding e coluna flex ocupando os 1080×1350. */
function CardFrame({ fontFamily, children }: CardFrameProps) {
  return (
    <div
      style={{
        ...aurora,
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: PADDING,
        fontFamily,
        color: palette.text,
      }}
    >
      {children}
    </div>
  );
}

interface WrappedCardProps {
  data: WrappedData;
  /** Avatar já baixado e convertido em data URL (ou `null`). */
  avatar: string | null;
  fontFamily: string;
  host: string;
}

/** Card com o resumo das stats do ano. */
export function WrappedCard({ data, avatar, fontFamily, host }: WrappedCardProps) {
  const legendLanguages = data.languages.slice(0, 3);
  const languageTotal = data.languages.reduce((sum, language) => sum + language.bytes, 0) || 1;
  const commitsLabel = `${data.commits === 1 ? "commit" : "commits"} em ${data.year}`;

  return (
    <CardFrame fontFamily={fontFamily}>
      {/* Perfil */}
      <div style={flex({ alignItems: "center", gap: 28 })}>
        {avatar ? (
          <img src={avatar} width={132} height={132} alt="" style={{ borderRadius: 9999, objectFit: "cover" }} />
        ) : (
          <div
            style={{
              display: "flex",
              width: 132,
              height: 132,
              borderRadius: 9999,
              backgroundImage: "linear-gradient(135deg, #8b5cf6, #3b82f6, #ec4899)",
            }}
          />
        )}
        <div style={flex({ flexDirection: "column", gap: 6, minWidth: 0 })}>
          <div style={flex({ fontSize: 54, fontWeight: 700, lineHeight: 1.1, maxWidth: 700 })}>
            {data.name ?? data.username}
          </div>
          <div style={flex({ fontSize: 32, color: palette.muted })}>@{data.username}</div>
          <div style={flex({ fontSize: 26, color: palette.muted })}>
            {`${formatNumber(data.followers)} ${data.followers === 1 ? "seguidor" : "seguidores"} · ${formatNumber(data.publicRepos)} repositórios`}
          </div>
        </div>
      </div>

      {/* Destaque: commits */}
      <div style={flex({ flexDirection: "column", marginTop: 64 })}>
        <div style={flex({ fontSize: 28, color: palette.muted, letterSpacing: 4, textTransform: "uppercase" })}>
          {`Wrapped ${data.year}`}
        </div>
        <div style={{ ...flex(), ...gradientText, fontSize: 190, fontWeight: 700, lineHeight: 1 }}>
          {formatNumber(data.commits)}
        </div>
        <div style={flex({ fontSize: 40, marginTop: 10, alignItems: "center", gap: 16 })}>
          <div style={flex()}>{commitsLabel}</div>
          {data.estimated && (
            <div
              style={flex({
                fontSize: 22,
                color: "#fcd34d",
                border: "2px solid rgba(252,211,77,0.5)",
                borderRadius: 9999,
                padding: "4px 16px",
              })}
            >
              estimado
            </div>
          )}
        </div>
      </div>

      {/* Grade de stats */}
      <div style={flex({ flexWrap: "wrap", gap: TILE_GAP, marginTop: 56 })}>
        <Stat src={ICONS.flame} label="Maior sequência" value={`${formatNumber(data.streak.days)} dias`} />
        <Stat src={ICONS.star} label="Estrelas recebidas" value={formatNumber(data.stars)} />
        <Stat src={ICONS.pullRequest} label="Pull requests" value={formatNumber(data.pullRequests)} />
        <Stat src={ICONS.issue} label="Issues abertas" value={formatNumber(data.issues)} />
      </div>

      {/* Linguagens */}
      {legendLanguages.length > 0 && (
        <div style={flex({ flexDirection: "column", gap: 16, marginTop: 48 })}>
          <div style={flex({ fontSize: 26, color: palette.muted })}>Linguagens</div>
          <div style={flex({ height: 28, borderRadius: 14, overflow: "hidden", backgroundColor: "rgba(255,255,255,0.08)" })}>
            {data.languages.map((language) => (
              <div
                key={language.name}
                style={{
                  display: "flex",
                  width: `${(language.bytes / languageTotal) * 100}%`,
                  backgroundColor: language.color,
                }}
              />
            ))}
          </div>
          <div style={flex({ gap: 28 })}>
            {legendLanguages.map((language) => (
              <div key={language.name} style={flex({ alignItems: "center", gap: 10, fontSize: 26 })}>
                <div style={{ display: "flex", width: 18, height: 18, borderRadius: 9, backgroundColor: language.color }} />
                <div style={flex()}>{language.name}</div>
                <div style={flex({ color: palette.muted })}>{formatPercent(language.percentage / 100)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: "flex", flexGrow: 1 }} />

      <Footer host={host} path={`/u/${data.username}`} />
    </CardFrame>
  );
}

/** Card promocional usado na home (sem usuário). */
export function PromoCard({ fontFamily, host, year }: { fontFamily: string; host: string; year: number }) {
  const pills = ["Commits", "Sequência", "Linguagens", "Estrelas", "PRs e issues"];

  return (
    <CardFrame fontFamily={fontFamily}>
      <div style={flex({ flexGrow: 1, flexDirection: "column", justifyContent: "center", gap: 24 })}>
        <div style={flex({ fontSize: 30, color: palette.muted, letterSpacing: 4, textTransform: "uppercase" })}>
          {`GitHub Wrapped ${year}`}
        </div>
        <div style={flex({ fontSize: 108, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 })}>
          Seu ano no GitHub,
        </div>
        <div style={{ ...flex(), ...gradientText, fontSize: 108, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
          em slides.
        </div>
        <div style={flex({ flexWrap: "wrap", gap: 14, marginTop: 24 })}>
          {pills.map((pill) => (
            <div
              key={pill}
              style={flex({
                fontSize: 30,
                padding: "12px 26px",
                borderRadius: 9999,
                backgroundColor: palette.tile,
                border: `1px solid ${palette.line}`,
              })}
            >
              {pill}
            </div>
          ))}
        </div>
      </div>

      <Footer host={host} />
    </CardFrame>
  );
}

/** Card de fallback (usuário inexistente, sem contribuições, limite da API etc.). */
export function MessageCard({
  fontFamily,
  host,
  title,
  message,
}: {
  fontFamily: string;
  host: string;
  title: string;
  message: string;
}) {
  return (
    <CardFrame fontFamily={fontFamily}>
      <div style={flex({ flexGrow: 1, flexDirection: "column", justifyContent: "center", gap: 28 })}>
        <div
          style={flex({
            width: 132,
            height: 132,
            borderRadius: 9999,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: palette.tileIcon,
          })}
        >
          <span style={{ fontSize: 64, fontWeight: 700, ...gradientText }}>?</span>
        </div>
        <div style={{ ...flex(), ...gradientText, fontSize: 84, fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
        <div style={flex({ fontSize: 36, color: palette.muted, lineHeight: 1.4, maxWidth: 860 })}>{message}</div>
      </div>

      <Footer host={host} />
    </CardFrame>
  );
}
