import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ImageResponseOptions } from "@vercel/og";

type Font = NonNullable<ImageResponseOptions["fonts"]>[number];

export interface FontSet {
  /** Família a usar em `fontFamily` no layout do card. */
  family: string;
  /** `undefined` = usa a fonte padrão embutida no `@vercel/og`. */
  fonts: Font[] | undefined;
}

const FONT_DIR = path.join(process.cwd(), "assets", "fonts");
/** Família da fonte padrão do `@vercel/og` (Geist Regular). */
const FALLBACK_FAMILY = "geist";

let cache: Promise<FontSet> | null = null;

async function readFont(file: string): Promise<ArrayBuffer> {
  const buffer = await readFile(path.join(FONT_DIR, file));
  // satori espera ArrayBuffer (não Buffer/Uint8Array) em `data`.
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
}

/**
 * Carrega a Poppins (OFL) uma única vez por processo.
 * Se os arquivos não existirem, degrada para a fonte padrão do pacote.
 */
export function loadFonts(): Promise<FontSet> {
  if (!cache) {
    cache = (async (): Promise<FontSet> => {
      try {
        const [regular, semibold, bold] = await Promise.all([
          readFont("Poppins-Regular.ttf"),
          readFont("Poppins-SemiBold.ttf"),
          readFont("Poppins-Bold.ttf"),
        ]);
        return {
          family: "Poppins",
          fonts: [
            { name: "Poppins", data: regular, weight: 400, style: "normal" },
            { name: "Poppins", data: semibold, weight: 600, style: "normal" },
            { name: "Poppins", data: bold, weight: 700, style: "normal" },
          ],
        };
      } catch (error) {
        console.warn(
          "[devwrapped] Fontes do card não encontradas, usando a fonte padrão:",
          error instanceof Error ? error.message : error,
        );
        return { family: FALLBACK_FAMILY, fonts: undefined };
      }
    })();

    // Nunca deve rejeitar, mas se rejeitar, permite tentar de novo na próxima chamada.
    cache.catch(() => {
      cache = null;
    });
  }

  return cache;
}
