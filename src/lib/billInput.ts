import { isISODate } from "./dates";
import { DEFAULT_CURRENCY, roundMoney } from "./money";
import type { Bill, BillKind, Category } from "./types";

export interface BillDraft {
  name: string;
  amount: string;
  category: Category;
  dueDate: string;
  kind: BillKind;
}

export type BillFields = Omit<Bill, "id">;

export type BillValidation =
  | { ok: true; value: BillFields }
  | { ok: false; errors: string[] };

/** Shared by the add and edit forms. */
export function validateBillDraft(draft: BillDraft, currency: string = DEFAULT_CURRENCY): BillValidation {
  const errors: string[] = [];
  const amt = Number(draft.amount);
  const rounded = roundMoney(amt, currency);
  if (!draft.name.trim()) errors.push("Give the spirit a name.");
  if (draft.amount === "" || !Number.isFinite(amt) || rounded <= 0) errors.push("The cost must be greater than zero.");
  if (!isISODate(draft.dueDate)) errors.push("Choose a due date.");
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name: draft.name.trim().slice(0, 60),
      amount: rounded,
      category: draft.category,
      dueDate: draft.dueDate,
      kind: draft.kind,
    },
  };
}
