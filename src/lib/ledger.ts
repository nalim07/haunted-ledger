import { addMonths, daysBetween, endOfMonthISO } from "./dates";
import type { Bill, HauntLevel } from "./types";

export const DUE_SOON_DAYS = 5;
export const UNEASY_AT = 0.6;
export const POSSESSED_AT = 0.9;

export interface AnnotatedBill {
  bill: Bill;
  /** Negative when overdue */
  daysUntil: number;
  dueSoon: boolean;
  overdue: boolean;
  overBudget: boolean;
  /** Counts toward this month's spending */
  inMonth: boolean;
  spectral: boolean;
}

export interface Analysis {
  outstanding: number;
  remaining: number;
  overBy: number;
  ratio: number;
  level: HauntLevel;
  spectral: AnnotatedBill[];
  lurking: AnnotatedBill[];
}

export function levelFor(ratio: number): HauntLevel {
  if (ratio >= POSSESSED_AT) return "possessed";
  if (ratio >= UNEASY_AT) return "uneasy";
  return "calm";
}

/**
 * Outstanding = every unbanished bill due on or before the end of the current
 * month (overdue included). Bills are walked in due-date order; any bill whose
 * running total passes the budget is flagged as pushing the user over.
 */
export function analyze(bills: Bill[], budget: number, today: string): Analysis {
  const monthEnd = endOfMonthISO(today);
  const sorted = [...bills].sort(
    (a, b) => a.dueDate.localeCompare(b.dueDate) || a.amount - b.amount,
  );

  let running = 0;
  const annotated: AnnotatedBill[] = sorted.map((bill) => {
    const daysUntil = daysBetween(today, bill.dueDate);
    const inMonth = bill.dueDate <= monthEnd;
    let overBudget = false;
    if (inMonth) {
      running += bill.amount;
      overBudget = running > budget;
    }
    const dueSoon = daysUntil <= DUE_SOON_DAYS;
    return {
      bill,
      daysUntil,
      dueSoon,
      overdue: daysUntil < 0,
      overBudget,
      inMonth,
      spectral: dueSoon || overBudget,
    };
  });

  const outstanding = Math.round(running * 100) / 100;
  const ratio = budget > 0 ? outstanding / budget : outstanding > 0 ? Infinity : 0;

  return {
    outstanding,
    remaining: Math.max(0, budget - outstanding),
    overBy: Math.max(0, outstanding - budget),
    ratio,
    level: levelFor(ratio),
    spectral: annotated.filter((a) => a.spectral),
    lurking: annotated.filter((a) => !a.spectral),
  };
}

/** Next due date strictly after today, keeping the original day-of-month. */
export function nextDueDate(due: string, today: string): string {
  let n = 1;
  let next = addMonths(due, n);
  while (next <= today && n < 600) next = addMonths(due, ++n);
  return next;
}

