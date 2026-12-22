"use client";

import { motion } from "framer-motion";
import { Reveal } from "../reveal";
import { BigNumber, SlideShell, EASE } from "../slide-shell";
import type { WrappedData } from "@/types/wrapped";
import { formatPercent } from "@/lib/format";

/** Slide 3 — linguagem nº 1 + barras das top 5. */
export function LanguagesSlide({ data }: { data: WrappedData }) {
  const languages = data.languages;
  const top = languages[0];

  return (
    <SlideShell kicker="Linguagens" title="Linguagens mais usadas" className="gap-6 sm:gap-8">
      {languages.length === 0 ? (
        <Reveal className="flex flex-col items-center gap-4">
          <BigNumber>?</BigNumber>
          <p className="text-lg text-muted-foreground">
            Nenhum repositório público com código detectado ainda.
          </p>
        </Reveal>
      ) : (
        <>
          <Reveal className="flex flex-col items-center gap-2 sm:gap-3">
            <p className="text-lg text-muted-foreground sm:text-xl">Sua linguagem nº 1 foi</p>
            <p className="font-heading text-gradient text-[clamp(2.75rem,10vw,6.5rem)] leading-none font-bold">
              {top.name}
            </p>
            <p className="text-sm text-muted-foreground sm:text-base">
              {formatPercent(top.percentage / 100)} do código dos seus repositórios públicos
            </p>
          </Reveal>

          <div className="w-full max-w-xl space-y-3 text-left sm:space-y-4">
            {languages.map((language, index) => {
              // Barras proporcionais à linguagem nº 1 (que ocupa 100%).
              const width = Math.max((language.percentage / top.percentage) * 100, 2);
              return (
                <Reveal key={language.name} delay={0.25 + index * 0.08}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-medium">{language.name}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {formatPercent(language.percentage / 100)}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${language.name}: ${formatPercent(language.percentage / 100)}`}
                    aria-valuenow={Math.round(language.percentage)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-3 overflow-hidden rounded-full bg-white/[0.07]"
                  >
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: language.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${width}%` }}
                      transition={{ duration: 1.1, delay: 0.3 + index * 0.08, ease: EASE }}
                    />
                  </div>
                </Reveal>
              );
            })}
          </div>
        </>
      )}
    </SlideShell>
  );
}
