"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { useLedger, type NewBill } from "@/hooks/useLedger";
import { useSoundFx } from "@/hooks/useSoundFx";
import type { BillFields } from "@/lib/billInput";
import type { BanishKind, HauntLevel } from "@/lib/types";
import { AddBillForm } from "./AddBillForm";
import { Atmosphere } from "./Atmosphere";
import { BillSections } from "./BillSections";
import { CursedVault } from "./CursedVault";
import { GraveyardLedger } from "./GraveyardLedger";
import { Header } from "./Header";

export function HauntedLedgerApp() {
  const { state, analysis, isEmpty, setBudget, setCurrency, addBill, updateBill, exorcise, summonDemo, resetVault } = useLedger();
  const { enabled: soundOn, toggle: toggleSound, play } = useSoundFx();
  const [notice, setNotice] = useState("");

  // A heartbeat when the level climbs into Possessed. Not on first load, and not
  // right after Summon Demo Data, which already has its own sound.
  const level: HauntLevel | null = analysis?.level ?? null;
  const prevLevel = useRef<HauntLevel | null>(null);
  const quietUntil = useRef(0);
  useEffect(() => {
    const prev = prevLevel.current;
    prevLevel.current = level;
    if (level === "possessed" && prev && prev !== "possessed" && Date.now() > quietUntil.current) {
      play("heartbeat");
    }
  }, [level, play]);

  function handleEdit(id: string, fields: BillFields) {
    updateBill(id, fields);
    setNotice(`${fields.name} has been reshaped.`);
  }

  function handleAdd(bill: NewBill) {
    addBill(bill);
    play("conjure");
  }

  function handleSummon() {
    quietUntil.current = Date.now() + 2000;
    summonDemo();
    play("summon");
  }

  function handleToggleSound() {
    setNotice(toggleSound() ? "Sound effects on." : "Sound effects off.");
  }

  function handleCurrency(code: string) {
    setCurrency(code);
    setNotice(`Currency set to ${code}. Amounts are not converted.`);
  }

  function handleExorcise(id: string, outcome: BanishKind) {
    const bill = exorcise(id, outcome);
    if (bill) {
      setNotice(
        outcome === "paid"
          ? `${bill.name} has been banished to the graveyard.`
          : `${bill.name} has been severed forever.`,
      );
    }
  }

  const ready = state && analysis;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-phantom focus:px-3 focus:py-2">
          Skip to the ledger
        </a>
        <Atmosphere level={analysis?.level ?? "calm"} />
        <Header
          hasData={!!state && !isEmpty}
          disabled={!ready}
          onSummon={handleSummon}
          soundOn={soundOn}
          onToggleSound={handleToggleSound}
          onReset={() => {
            resetVault();
            setNotice("The vault has been wiped clean.");
          }}
        />
        <main id="main" className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6">
          {ready ? (
            <>
              {isEmpty && (
                <p className="rounded-xl border border-phantom/40 bg-phantom/10 p-4 text-center text-sm text-purple-200">
                  The vault is empty and eerily silent. Conjure a bill below, or press <strong>Summon Demo Data</strong> to wake the spirits.
                </p>
              )}
              <CursedVault currency={state.currency} onCurrencyChange={handleCurrency} budget={state.budget} analysis={analysis} onBudgetChange={setBudget} />
              <BillSections currency={state.currency} spectral={analysis.spectral} lurking={analysis.lurking} onExorcise={handleExorcise} onEdit={handleEdit} onBanishStart={(o) => play(o === "paid" ? "exorcise" : "sever")} />
              <AddBillForm currency={state.currency} onAdd={handleAdd} />
              <GraveyardLedger entries={state.graveyard} currency={state.currency} />
            </>
          ) : (
            <p role="status" className="py-24 text-center font-gothic text-xl text-zinc-400">
              Opening the crypt doors…
            </p>
          )}
        </main>
        <footer className="relative z-10 border-t border-zinc-900 py-4 text-center text-xs text-zinc-400">
          Your ledger lives only in this browser&apos;s LocalStorage. No spirits leave the crypt.
        </footer>
        <div role="status" aria-live="polite" className="sr-only">{notice}</div>
      </div>
    </MotionConfig>
  );
}
