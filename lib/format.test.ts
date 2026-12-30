import { describe, expect, it } from "vitest";
import { formatLongDate, formatNumber, formatPercent, pluralize } from "./format";

describe("formatNumber", () => {
  it("formata com separador de milhar pt-BR", () => {
    expect(formatNumber(1234)).toBe("1.234");
    expect(formatNumber(1234567)).toBe("1.234.567");
    expect(formatNumber(0)).toBe("0");
  });
});

describe("formatPercent", () => {
  it("recebe fração e devolve percentual pt-BR com 1 casa", () => {
    expect(formatPercent(0.123)).toBe("12,3%");
    expect(formatPercent(0)).toBe("0%");
    expect(formatPercent(1)).toBe("100%");
  });
});

describe("formatLongDate", () => {
  it("converte ISO em 'dia de mês' por extenso, fixado em UTC", () => {
    expect(formatLongDate("2026-03-12")).toBe("12 de março");
  });

  it("devolve null para null e para ISO inválida — nunca lança", () => {
    expect(formatLongDate(null)).toBeNull();
    expect(formatLongDate("não-é-data")).toBeNull();
  });
});

describe("pluralize", () => {
  it("só 1 usa singular; 0 e 2+ usam plural", () => {
    expect(pluralize(1, "commit", "commits")).toBe("commit");
    expect(pluralize(0, "commit", "commits")).toBe("commits");
    expect(pluralize(2, "commit", "commits")).toBe("commits");
  });
});
