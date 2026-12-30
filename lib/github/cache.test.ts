import { describe, expect, it } from "vitest";
import { memoize } from "./cache";
import { GitHubError } from "./errors";

/**
 * O cache usa um store global (sobrevive entre módulos no runtime do Next).
 * Os testes usam chaves únicas por caso para não colidirem entre si.
 */

let n = 0;
const key = () => `cache-test:${++n}`;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("memoize", () => {
  it("cacheia o valor dentro do ttl e não chama o loader de novo", async () => {
    let calls = 0;
    const loader = async () => ++calls;
    const k = key();
    await expect(memoize(k, loader, { ttl: 10_000 })).resolves.toBe(1);
    await expect(memoize(k, loader, { ttl: 10_000 })).resolves.toBe(1);
    expect(calls).toBe(1);
  });

  it("requisições simultâneas com a mesma chave compartilham um único voo (dedupe)", async () => {
    let calls = 0;
    const loader = async () => {
      calls++;
      await wait(10);
      return calls;
    };
    const k = key();
    const [a, b, c] = await Promise.all([
      memoize(k, loader, { ttl: 10_000 }),
      memoize(k, loader, { ttl: 10_000 }),
      memoize(k, loader, { ttl: 10_000 }),
    ]);
    expect(calls).toBe(1);
    expect(a).toBe(1);
    expect(b).toBe(1);
    expect(c).toBe(1);
  });

  it("erro fica memorizado por errorTtl — loader não é reconvocado imediatamente", async () => {
    let calls = 0;
    const loader = async () => {
      calls++;
      throw new Error("falha qualquer");
    };
    const k = key();
    await expect(memoize(k, loader, { errorTtl: 10_000 })).rejects.toThrow("falha qualquer");
    await expect(memoize(k, loader, { errorTtl: 10_000 })).rejects.toThrow("falha qualquer");
    expect(calls).toBe(1);
  });

  it("erro retryable (rate_limited) serve o valor velho já expirado em vez de lançar", async () => {
    let calls = 0;
    const k = key();
    const good = async () => {
      calls++;
      return "dado velho";
    };
    const bad = async () => {
      calls++;
      throw new GitHubError("rate_limited", "limite de requisições", 403);
    };
    await expect(memoize(k, good, { ttl: 1 })).resolves.toBe("dado velho");
    await wait(5); // deixa o ttl expirar
    await expect(memoize(k, bad, { ttl: 1 })).resolves.toBe("dado velho");
    expect(calls).toBe(2); // o loader ruim rodou, mas o resultado servido é o velho
  });

  it("erro NÃO retryable (not_found) não serve valor velho — lança", async () => {
    const k = key();
    await expect(memoize(k, async () => "ok", { ttl: 1 })).resolves.toBe("ok");
    await wait(5);
    await expect(
      memoize(k, async () => {
        throw new GitHubError("not_found", "não achou", 404);
      }, { ttl: 1 }),
    ).rejects.toMatchObject({ kind: "not_found" });
  });

  it("passado o errorTtl, o loader volta a ser reconvocado", async () => {
    let calls = 0;
    const k = key();
    const loader = async () => {
      calls++;
      throw new GitHubError("rate_limited", "limite", 403);
    };
    await expect(memoize(k, loader, { errorTtl: 1 })).rejects.toThrow();
    await wait(5);
    await expect(memoize(k, loader, { errorTtl: 1 })).rejects.toThrow();
    expect(calls).toBe(2);
  });
});
