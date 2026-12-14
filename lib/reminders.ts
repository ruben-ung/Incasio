import { daysBetween, invoiceState, totals } from "./calc.ts";
import { dateRo, money } from "./format.ts";
import type { Client, Firm, Invoice, ReminderLog, Step } from "./types.ts";

export const defaultSteps = (): Step[] => [
  {
    id: "s1", offsetDays: -3, channel: "email", tone: "prietenos",
    subject: "Factura {numar} are scadența pe {scadenta}",
    body: "Bună ziua, {client}!\n\nVă reamintim cu drag că factura {numar}, în valoare de {suma}, are scadența pe {scadenta}.\n\nIBAN: {iban}\n\nMulțumim,\n{firma}",
  },
  {
    id: "s2", offsetDays: 3, channel: "email", tone: "prietenos",
    subject: "Factura {numar} a depășit scadența",
    body: "Bună ziua, {client}!\n\nFactura {numar} ({suma}) a ajuns la scadență pe {scadenta} și nu am primit încă plata. Poate s-a pierdut printre e-mailuri: o găsiți atașată.\n\nIBAN: {iban}\n\nMulțumim,\n{firma}",
  },
  {
    id: "s3", offsetDays: 10, channel: "sms", tone: "ferm",
    subject: "",
    body: "{firma}: factura {numar} de {suma} este restantă de {zile} zile. Vă rugăm să efectuați plata în IBAN {iban}. Mulțumim!",
  },
  {
    id: "s4", offsetDays: 20, channel: "whatsapp", tone: "ferm",
    subject: "",
    body: "Bună ziua, {client}. Factura {numar} ({suma}) este restantă de {zile} zile. Ne puteți spune când efectuați plata? Mulțumim, {firma}",
  },
  {
    id: "s5", offsetDays: 30, channel: "email", tone: "somatie",
    subject: "Somație de plată: factura {numar}",
    body: "Către {client},\n\nPrin prezenta vă somăm să achitați suma de {suma}, reprezentând contravaloarea facturii {numar}, scadentă la {scadenta}, în termen de 5 zile de la primire.\n\nÎn caz contrar, vom recurge la procedura ordonanței de plată / cererii cu valoare redusă și vom solicita dobânda legală penalizatoare și cheltuielile de recuperare.\n\n{firma}",
  },
];

export type DueReminder = { invoice: Invoice; client: Client; step: Step; dueOn: string; lateDays: number };

/**
 * Reminders that should go out now: the latest reached step not yet logged, per invoice.
 * Earlier unsent steps are skipped so a late import never fires five messages at once.
 */
export function dueReminders(
  firm: Firm, invoices: Invoice[], clients: Client[], logs: ReminderLog[], today: string,
): DueReminder[] {
  const byId = new Map(clients.map((c) => [c.id, c]));
  const out: DueReminder[] = [];
  const steps = [...firm.steps].sort((a, b) => a.offsetDays - b.offsetDays);
  for (const inv of invoices) {
    if (inv.firmId !== firm.id || inv.remindersPaused) continue;
    const st = invoiceState(inv, today);
    if (st === "platita" || st === "ciorna" || st === "anulata") continue;
    const client = byId.get(inv.clientId);
    if (!client || client.paused) continue;
    const sent = new Set(logs.filter((l) => l.invoiceId === inv.id).map((l) => l.stepId));
    const lastSentIdx = steps.reduce((m, s, i) => (sent.has(s.id) ? i : m), -1);
    const since = daysBetween(inv.dueDate, today);
    const reached = steps
      .map((s, i) => ({ s, i }))
      .filter(({ s, i }) => i > lastSentIdx && since >= s.offsetDays);
    const step = reached.at(-1)?.s;
    if (!step) continue;
    out.push({ invoice: inv, client, step, dueOn: today, lateDays: Math.max(0, since) });
  }
  return out.sort((a, b) => b.lateDays - a.lateDays);
}

/** Next step that will fire for an invoice, with the date it fires. */
export function nextStep(firm: Firm, inv: Invoice, logs: ReminderLog[]) {
  const sent = new Set(logs.filter((l) => l.invoiceId === inv.id).map((l) => l.stepId));
  const steps = [...firm.steps].sort((a, b) => a.offsetDays - b.offsetDays);
  const lastSentIdx = steps.reduce((m, s, i) => (sent.has(s.id) ? i : m), -1);
  return steps[lastSentIdx + 1];
}

export function fill(tpl: string, firm: Firm, client: Client, inv: Invoice, today: string) {
  const t = totals(inv);
  const vars: Record<string, string> = {
    client: client.contact || client.name,
    firma: firm.name,
    numar: inv.series ? `${inv.series}-${inv.number}` : inv.number,
    suma: money(t.balance),
    scadenta: dateRo(inv.dueDate),
    zile: String(Math.max(0, daysBetween(inv.dueDate, today))),
    iban: firm.iban || "(IBAN necompletat)",
  };
  return tpl.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
}

export const channelLabel = { email: "E-mail", sms: "SMS", whatsapp: "WhatsApp" } as const;
export const toneLabel = { prietenos: "Prietenos", ferm: "Ferm", somatie: "Somație" } as const;
