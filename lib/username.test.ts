import { describe, expect, it } from "vitest";
import { isValidUsername, normalizeUsername } from "./username";

describe("normalizeUsername", () => {
  it("devolve login puro sem alteração (após trim)", () => {
    expect(normalizeUsername("torvalds")).toBe("torvalds");
    expect(normalizeUsername("  torvalds  ")).toBe("torvalds");
  });

  it("remove @ inicial", () => {
    expect(normalizeUsername("@torvalds")).toBe("torvalds");
  });

  it("extrai de github.com/usuario, com ou sem protocolo e www", () => {
    expect(normalizeUsername("github.com/torvalds")).toBe("torvalds");
    expect(normalizeUsername("https://github.com/torvalds")).toBe("torvalds");
    expect(normalizeUsername("http://www.github.com/torvalds")).toBe("torvalds");
  });

  it("corta em caminho, query ou hash", () => {
    expect(normalizeUsername("github.com/torvalds/linux")).toBe("torvalds");
    expect(normalizeUsername("github.com/torvalds?tab=repositories")).toBe("torvalds");
    expect(normalizeUsername("github.com/torvalds#projects")).toBe("torvalds");
  });

  it("entrada vazia devolve string vazia", () => {
    expect(normalizeUsername("")).toBe("");
    expect(normalizeUsername("   ")).toBe("");
  });
});

describe("isValidUsername", () => {
  it("aceita alfanuméricos e hífens internos (leniente com hífens consecutivos por decisão do projeto)", () => {
    expect(isValidUsername("torvalds")).toBe(true);
    expect(isValidUsername("Lucas-Corsi")).toBe(true);
    expect(isValidUsername("a-b-c")).toBe(true);
  });

  it("aceita nome de 1 caractere e até 39 (regra oficial)", () => {
    expect(isValidUsername("a")).toBe(true);
    expect(isValidUsername("a".repeat(39))).toBe(true);
    expect(isValidUsername("a".repeat(40))).toBe(false);
  });

  it("rejeita hífen nas pontas", () => {
    expect(isValidUsername("-torvalds")).toBe(false);
    expect(isValidUsername("torvalds-")).toBe(false);
  });

  it("rejeita vazios e caracteres fora do alfabeto do GitHub", () => {
    expect(isValidUsername("")).toBe(false);
    expect(isValidUsername("tor valds")).toBe(false);
    expect(isValidUsername("torvalds_")).toBe(false);
  });
});
