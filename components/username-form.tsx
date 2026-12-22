"use client";

import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type FormEvent } from "react";
import { GitHubIcon } from "@/components/icons/github-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isValidUsername, normalizeUsername } from "@/lib/username";
import { cn } from "@/lib/utils";

const EXAMPLES = ["torvalds", "gaearon", "sindresorhus"];

export function UsernameForm({ className }: { className?: string }) {
  const router = useRouter();
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const username = normalizeUsername(value);

    if (!username) {
      setError("Digite um usuário do GitHub.");
      return;
    }
    if (!isValidUsername(username)) {
      setError("Usuário inválido. Use apenas letras, números e hífens.");
      return;
    }

    setError(null);
    startTransition(() => {
      router.push(`/u/${encodeURIComponent(username)}`);
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={cn("w-full", className)}>
      <label htmlFor={inputId} className="sr-only">
        Usuário do GitHub
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <GitHubIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            id={inputId}
            name="username"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="seu-usuario"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (error) setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="h-14 rounded-xl border-white/15 bg-white/5 pl-12 pr-4 text-base shadow-lg shadow-black/20 placeholder:text-muted-foreground/70 focus-visible:border-violet-400 focus-visible:ring-violet-400/40 md:text-base"
          />
        </div>
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="h-14 rounded-xl bg-linear-to-r from-violet-500 via-blue-500 to-pink-500 px-7 text-base font-semibold text-white shadow-lg shadow-violet-500/30 transition-transform hover:brightness-110 active:scale-[0.98] disabled:opacity-70"
        >
          {isPending ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {isPending ? "Gerando..." : "Gerar meu Wrapped"}
          {!isPending && <ArrowRight className="transition-transform group-hover/button:translate-x-0.5" />}
        </Button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground sm:justify-start">
        <span>Experimente:</span>
        {EXAMPLES.map((example) => (
          <a
            key={example}
            href={`/u/${example}`}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 transition-colors hover:border-violet-400/50 hover:bg-white/10 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            @{example}
          </a>
        ))}
      </div>
    </form>
  );
}
