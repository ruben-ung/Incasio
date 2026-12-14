import type { Invoice, Line } from "./types.ts";

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function lineNet(l: Line) {
  return r2((Number(l.qty) || 0) * (Number(l.price) || 0));
}
export function lineVat(l: Line) {
  return r2(lineNet(l) * ((Number(l.vat) || 0) / 100));
}

export function totals(inv: Pick<Invoice, "lines" | "payments">) {
  const net = r2(inv.lines.reduce((s, l) => s + lineNet(l), 0));
  const vat = r2(inv.lines.reduce((s, l) => s + lineVat(l), 0));
  const gross = r2(net + vat);
  const paid = r2(inv.payments.reduce((s, p) => s + (Number(p.amount) || 0), 0));
  const balance = r2(Math.max(0, gross - paid));
  return { net, vat, gross, paid, balance };
}

/** Whole days between two ISO dates (b - a), timezone-safe. */
export function daysBetween(a: string, b: string) {
  const da = Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10));
  const db = Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10));
  return Math.round((db - da) / 86400000);
}

export function addDays(iso: string, days: number) {
  const d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + days));
  return d.toISOString().slice(0, 10);
}

export function todayISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export type InvoiceState = "ciorna" | "anulata" | "platita" | "partiala" | "restanta" | "in-termen";

export function invoiceState(inv: Invoice, today: string): InvoiceState {
  if (inv.status === "draft") return "ciorna";
  if (inv.status === "cancelled") return "anulata";
  const t = totals(inv);
  if (t.gross > 0 && t.balance <= 0) return "platita";
  if (daysBetween(inv.dueDate, today) > 0) return "restanta";
  return t.paid > 0 ? "partiala" : "in-termen";
}

export function daysOverdue(inv: Invoice, today: string) {
  return Math.max(0, daysBetween(inv.dueDate, today));
}

export const stateLabel: Record<InvoiceState, string> = {
  ciorna: "Ciornă",
  anulata: "Anulată",
  platita: "Plătită",
  partiala: "Plătită parțial",
  restanta: "Restantă",
  "in-termen": "În termen",
};

export type Aging = { current: number; d30: number; d60: number; d90: number; over90: number };

/** Open balances grouped by days past due. */
export function aging(invoices: Invoice[], today: string): Aging {
  const a: Aging = { current: 0, d30: 0, d60: 0, d90: 0, over90: 0 };
  for (const inv of invoices) {
    if (inv.status !== "issued") continue;
    const b = totals(inv).balance;
    if (b <= 0) continue;
    const d = daysBetween(inv.dueDate, today);
    if (d <= 0) a.current += b;
    else if (d <= 30) a.d30 += b;
    else if (d <= 60) a.d60 += b;
    else if (d <= 90) a.d90 += b;
    else a.over90 += b;
  }
  for (const k of Object.keys(a) as (keyof Aging)[]) a[k] = r2(a[k]);
  return a;
}

/** Simple-interest penalty: balance × rate% × days / 365 (Legea 72/2013 dobânda legală penalizatoare). */
export function penalty(balance: number, ratePct: number, days: number) {
  if (days <= 0 || balance <= 0) return 0;
  return r2((balance * ratePct * days) / 36500);
}
