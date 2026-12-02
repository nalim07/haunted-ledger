"use client";

import { Ghost, RotateCcw, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useArmedAction } from "@/hooks/useArmedAction";

interface Props {
  hasData: boolean;
  disabled: boolean;
  onSummon: () => void;
  onReset: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
}

export function Header({ hasData, disabled, onSummon, onReset, soundOn, onToggleSound }: Props) {
  const [summonArmed, summon] = useArmedAction(onSummon);
  const [resetArmed, reset] = useArmedAction(onReset);

  return (
    <header className="relative z-10 border-b border-white/10 bg-obsidian/60 shadow-[inset_0_-1px_0_rgba(168,85,247,0.25),0_12px_32px_-12px_rgba(0,0,0,0.8)] backdrop-blur-md">
      <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3 max-sm:pr-12">
          <Ghost aria-hidden className="h-8 w-8 text-phantom-soft drop-shadow-[0_0_8px_#7e22ce]" />
          <div>
            <h1 className="font-gothic text-2xl font-extrabold tracking-wide text-bone [text-shadow:0_0_24px_rgb(168_85_247/0.5)] sm:text-3xl">
              Haunted Ledger
            </h1>
            <p className="text-xs text-zinc-300">Where your bills come back to haunt you.</p>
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
                ? "border-blood bg-blood/20 text-rose-300"
                : "border-zinc-700 text-zinc-300 hover:border-blood hover:text-rose-400"
            }`}
          >
            <RotateCcw aria-hidden className="h-4 w-4" />
            {resetArmed ? "Erase everything? Click again" : "Reset Vault"}
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundOn}
            aria-label="Sound effects"
            title={soundOn ? "Sound effects: on" : "Sound effects: off"}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition max-sm:absolute max-sm:right-4 max-sm:top-4 ${
              soundOn
                ? "border-phantom-soft bg-phantom/25 text-purple-200"
                : "border-zinc-700 text-zinc-300 hover:border-phantom-soft hover:text-phantom-soft"
            }`}
          >
            {soundOn ? <Volume2 aria-hidden className="h-4 w-4" /> : <VolumeX aria-hidden className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
