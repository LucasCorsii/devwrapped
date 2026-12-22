import type { LanguageStat } from "@/types/wrapped";

/** Cores oficiais do linguist para as linguagens mais comuns. */
const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572a5",
  Java: "#b07219",
  Go: "#00add8",
  Rust: "#dea584",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  PHP: "#4f5d95",
  Ruby: "#701516",
  Swift: "#f05138",
  Kotlin: "#a97bff",
  "Objective-C": "#438eff",
  Dart: "#00b4ab",
  "Vue": "#41b883",
  "Svelte": "#ff3e00",
  HTML: "#e34c26",
  CSS: "#563d7c",
  SCSS: "#c6538c",
  Shell: "#89e051",
  "PowerShell": "#012456",
  Lua: "#000080",
  Zig: "#ec915c",
  Elixir: "#6e4a7e",
  Erlang: "#b83998",
  Scala: "#c22d40",
  Haskell: "#5e5086",
  Clojure: "#db5855",
  R: "#198ce7",
  MATLAB: "#e16737",
  SQL: "#e38c00",
  Dockerfile: "#384d54",
  Makefile: "#427819",
  "Jupyter Notebook": "#da5b0b",
  "Vim Script": "#199f4b",
  TeX: "#3d6117",
  Assembly: "#6e4c13",
  Perl: "#39457e",
  Julia: "#a270ba",
  Nim: "#ffc200",
  "Emacs Lisp": "#c065db",
  Batchfile: "#c1f12e",
  "Visual Basic .NET": "#945db7",
  "Object Pascal": "#e3f171",
  Groovy: "#4298b8",
  "Processing": "#0096d8",
};

const FALLBACK_COLORS = ["#a78bfa", "#60a5fa", "#f472b6", "#34d399", "#fbbf24"];

export function languageColor(name: string, index = 0): string {
  return LANGUAGE_COLORS[name] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

export interface LanguageSource {
  language: string | null;
  /** Tamanho do repositório em KB (usado como peso quando não há bytes por linguagem). */
  size: number;
  /** Bytes por linguagem, quando disponíveis (`/repos/:owner/:repo/languages`). */
  languages?: Record<string, number>;
}

export const MAX_LANGUAGES = 5;

/** Agrega linguagens (bytes reais quando houver; senão peso pelo tamanho do repositório). */
export function aggregateLanguages(sources: LanguageSource[]): LanguageStat[] {
  const totals = new Map<string, number>();

  for (const source of sources) {
    const exact = source.languages;
    if (exact && Object.keys(exact).length > 0) {
      for (const [name, bytes] of Object.entries(exact)) {
        if (bytes > 0) totals.set(name, (totals.get(name) ?? 0) + bytes);
      }
    } else if (source.language) {
      totals.set(source.language, (totals.get(source.language) ?? 0) + Math.max(source.size, 1) * 1024);
    }
  }

  const total = [...totals.values()].reduce((sum, bytes) => sum + bytes, 0) || 1;

  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_LANGUAGES)
    .map(([name, bytes], index) => ({
      name,
      bytes,
      percentage: (bytes / total) * 100,
      color: languageColor(name, index),
    }));
}
