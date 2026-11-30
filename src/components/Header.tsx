"use client";

import { Ghost, RotateCcw, Sparkles } from "lucide-react";
import { useArmedAction } from "@/hooks/useArmedAction";

interface Props {
  hasData: boolean;
  disabled: boolean;
  onSummon: () => void;
  onReset: () => void;
}

export function Header({ hasData, disabled, onSummon, onReset }: Props) {
  const [summonArmed, summon] = useArmedAction(onSummon);
  const [resetArmed, reset] = useArmedAction(onReset);

  return (
    <header className="relative z-10 border-b border-phantom/30 bg-obsidian/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Ghost aria-hidden className="h-8 w-8 text-phantom-soft drop-shadow-[0_0_8px_#7e22ce]" />
          <div>
            <h1 className="font-gothic text-2xl font-extrabold tracking-wide text-bone sm:text-3xl">
              Haunted Ledger
            </h1>
            <p className="text-xs text-zinc-400">Where your bills come back to haunt you.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => summon(hasData)}
            className="inline-flex items-center gap-2 rounded-lg bg-phantom px-4 py-2 text-sm font-semibold text-white shadow-[0_0_18px_rgba(126,34,206,0.6)] transition hover:bg-phantom-soft disabled:opacity-50"
          >
            <Sparkles aria-hidden className="h-4 w-4" />
            {summonArmed ? "Replace my vault? Click again" : "Summon Demo Data"}
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => reset()}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${
              resetArmed
                ? "border-blood bg-blood/20 text-blood"
                : "border-zinc-700 text-zinc-300 hover:border-blood hover:text-blood"
            }`}
          >
            <RotateCcw aria-hidden className="h-4 w-4" />
            {resetArmed ? "Erase everything? Click again" : "Reset Vault"}
          </button>
        </div>
      </div>
    </header>
  );
}
