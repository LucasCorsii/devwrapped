"use client";

import { Check, Copy, Download, Loader2, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Confetti } from "../confetti";
import { Reveal } from "../reveal";
import { SlideShell } from "../slide-shell";
import type { WrappedData } from "@/types/wrapped";

type Status = { kind: "idle" } | { kind: "busy" } | { kind: "success"; text: string } | { kind: "error"; text: string };

/** Slide 6 — card final com download do PNG, copiar link e confete. */
export function FinalSlide({ data }: { data: WrappedData }) {
  const [downloadStatus, setDownloadStatus] = useState<Status>({ kind: "idle" });
  const [copyStatus, setCopyStatus] = useState<Status>({ kind: "idle" });

  const ogUrl = `/api/og?u=${encodeURIComponent(data.username)}`;

  async function handleDownload() {
    setDownloadStatus({ kind: "busy" });
    try {
      const response = await fetch(ogUrl);
      if (!response.ok) throw new Error(`status ${response.status}`);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `devwrapped-${data.username}-${data.year}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloadStatus({ kind: "success", text: "Download iniciado." });
    } catch {
      setDownloadStatus({ kind: "error", text: "Não foi possível gerar a imagem. Tente novamente." });
    }
  }

  async function handleCopy() {
    setCopyStatus({ kind: "busy" });
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus({ kind: "success", text: "Link copiado!" });
    } catch {
      setCopyStatus({ kind: "error", text: "Não deu para copiar. Copie o link da barra de endereço." });
    }
  }

  const downloading = downloadStatus.kind === "busy";
  const copying = copyStatus.kind === "busy";
  const statusText =
    downloadStatus.kind === "error" || downloadStatus.kind === "success"
      ? downloadStatus.text
      : copyStatus.kind === "error" || copyStatus.kind === "success"
        ? copyStatus.text
        : "";

  return (
    <>
      <Confetti />
      <SlideShell kicker="Card final" title="Seu card para compartilhar" className="gap-6 sm:gap-8">
        <Reveal>
          <p className="text-lg text-muted-foreground sm:text-xl">
            Esse é o Wrapped {data.year} de <span className="font-semibold text-foreground">{data.name ?? data.username}</span>
          </p>
        </Reveal>
        <Reveal delay={0.15} className="flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- imagem gerada dinamicamente pela rota /api/og */}
          <img
            src={ogUrl}
            alt={`Card DevWrapped ${data.year} de ${data.username}: ${data.commits} commits, sequência de ${data.streak.days} dias, ${data.stars} estrelas`}
            width={1080}
            height={1350}
            className="w-full max-w-[300px] rounded-2xl ring-1 ring-white/15 shadow-2xl shadow-violet-500/25"
          />
        </Reveal>
        <Reveal delay={0.25} className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              size="lg"
              onClick={handleDownload}
              disabled={downloading}
              aria-busy={downloading}
              className="h-12 rounded-xl bg-linear-to-r from-violet-500 via-blue-500 to-pink-500 px-6 text-base font-semibold text-white shadow-lg shadow-violet-500/30 hover:brightness-110"
            >
              {downloading ? <Loader2 className="animate-spin" /> : <Download />}
              {downloading ? "Gerando..." : "Baixar PNG"}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={handleCopy}
              disabled={copying}
              aria-busy={copying}
              className="h-12 rounded-xl border-white/15 bg-white/5 px-6 text-base hover:bg-white/10"
            >
              {copyStatus.kind === "success" ? <Check className="text-emerald-400" /> : copying ? <Loader2 className="animate-spin" /> : <Copy />}
              Copiar link
            </Button>
          </div>
          <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
            {statusText}
          </p>
          <Button asChild variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
            <Link href="/">
              <RotateCcw />
              Gerar outro Wrapped
            </Link>
          </Button>
        </Reveal>
      </SlideShell>
    </>
  );
}
