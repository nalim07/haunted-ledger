"use client";

import { useState } from "react";
import { Coins, Flame, ShieldCheck } from "lucide-react";
import { currencySymbol, formatMoney, moneyStep, roundMoney } from "@/lib/money";
import { HAUNT } from "@/lib/haunt";
import type { Analysis } from "@/lib/ledger";
import { CornerOrnaments } from "./CornerOrnaments";
import { CurrencySelect } from "./CurrencySelect";
import { HauntingMeter } from "./HauntingMeter";

interface Props {
  currency: string;
  onCurrencyChange: (code: string) => void;
  budget: number;
  analysis: Analysis;
  onBudgetChange: (n: number) => void;
}

export function CursedVault({ currency, onCurrencyChange, budget, analysis, onBudgetChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const h = HAUNT[analysis.level];
  const over = analysis.overBy > 0;

  return (
    <section
      aria-labelledby="vault-title"
      className={`glass overflow-hidden rounded-2xl border p-5 backdrop-blur-md transition-colors duration-700 sm:p-8 ${h.border} ${h.glow}`}
    >
      <CornerOrnaments className={h.text} />
      <div className="relative text-bone">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <h2 id="vault-title" className="font-gothic text-xl font-extrabold">
            The Cursed Vault
          </h2>
          <div className="flex flex-wrap items-start gap-4">
          <CurrencySelect value={currency} onChange={onCurrencyChange} />
          <div>
            <label htmlFor="budget" className="mb-1 block text-xs uppercase tracking-wider text-zinc-400">
              Monthly budget limit ({currency})
            </label>
            <div className="flex items-center rounded-lg border border-zinc-700 bg-obsidian px-3 focus-within:border-phantom-soft focus-within:ring-2 focus-within:ring-phantom-soft">
              <span aria-hidden className="text-zinc-400">{currencySymbol(currency)}</span>
              <input
                id="budget"
                type="number"
                inputMode="decimal"
                min={0}
                step={moneyStep(currency)}
                value={draft ?? String(budget)}
                onChange={(e) => {
                  setDraft(e.target.value);
                  const n = Number(e.target.value);
                  if (e.target.value !== "" && Number.isFinite(n) && n >= 0) onBudgetChange(roundMoney(n, currency));
                }}
                onBlur={() => setDraft(null)}
                className="w-32 bg-transparent px-2 py-2 text-right outline-none"
              />
            </div>
          </div>
          </div>
        </div>

        <dl className="mb-8 grid gap-3 sm:grid-cols-3">
          <Stat big icon={<Flame aria-hidden className="h-5 w-5 text-phantom-soft" />} label="Spending this month" value={formatMoney(analysis.outstanding, currency)} />
          <Stat
            icon={<ShieldCheck aria-hidden className={`h-5 w-5 ${over ? "text-blood" : "text-ecto"}`} />}
            label={over ? "Over the limit by" : "Remaining safe budget"}
            value={formatMoney(over ? analysis.overBy : analysis.remaining, currency)}
            tone={over ? "text-blood" : "text-ecto"}
          />
          <Stat icon={<Coins aria-hidden className="h-5 w-5 text-zinc-400" />} label="Budget limit" value={formatMoney(budget, currency)} />
        </dl>

        <HauntingMeter ratio={analysis.ratio} level={analysis.level} />
      </div>
    </section>
  );
}

function Stat({ icon, label, value, tone = "text-bone", big = false }: { icon: React.ReactNode; label: string; value: string; tone?: string; big?: boolean }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/35 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),inset_0_-8px_16px_-8px_rgba(0,0,0,0.6)]">
      <dt className="flex items-center gap-2 text-xs uppercase tracking-wider text-zinc-400">
        {icon}
        {label}
      </dt>
      <dd className={`mt-1 font-bold tabular-nums ${big ? "text-3xl text-bone" : "text-2xl"} ${tone}`}>{value}</dd>
    </div>
  );
}
