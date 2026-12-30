import { describe, expect, it } from "vitest";
import { settle } from "./settle";

describe("settle", () => {
  it("devolve ok:true com os dados quando a promessa resolve", async () => {
    const result = await settle(Promise.resolve(42));
    expect(result).toEqual({ ok: true, data: 42 });
  });

  it("devolve ok:false com o erro quando a promessa rejeita — sem lançar", async () => {
    const error = new Error("falhou");
    const result = await settle(Promise.reject(error));
    expect(result).toEqual({ ok: false, error });
  });

  it("a rejeição não vira unhandled rejection", async () => {
    const result = await settle(Promise.reject(new Error("qualquer")));
    expect(result.ok).toBe(false);
  });
});
