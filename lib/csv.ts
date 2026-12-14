import { daysOverdue, invoiceState, stateLabel, totals } from "./calc";
import type { Client, Invoice } from "./types";

const cell = (v: string | number) => {
  const s = String(v);
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function download(name: string, text: string, type = "text/csv;charset=utf-8") {
  const blob = new Blob(["﻿" + text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Semicolon-separated so Excel with Romanian locale opens it in columns.
export function exportInvoicesCsv(list: Invoice[], clients: Map<string, Client>, today: string) {
  const head = ["Serie", "Număr", "Client", "CUI client", "Emisă", "Scadență", "Total", "Încasat", "Rest", "Stare", "Zile întârziere"];
  const rows = list.map((i) => {
    const t = totals(i);
    const c = clients.get(i.clientId);
    return [i.series, i.number, c?.name ?? "", c?.cui ?? "", i.issueDate, i.dueDate, t.gross.toFixed(2).replace(".", ","),
      t.paid.toFixed(2).replace(".", ","), t.balance.toFixed(2).replace(".", ","), stateLabel[invoiceState(i, today)], daysOverdue(i, today)];
  });
  download(`facturi-${today}.csv`, [head, ...rows].map((r) => r.map(cell).join(";")).join("\n"));
}

/** Parse a simple CSV (comma or semicolon). Handles quoted cells. */
export function parseCsv(text: string): string[][] {
  const sep = (text.split("\n")[0].match(/;/g)?.length ?? 0) >= (text.split("\n")[0].match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cur); cur = "";
      if (row.some((c) => c.trim())) rows.push(row);
      row = [];
    } else cur += ch;
  }
  row.push(cur);
  if (row.some((c) => c.trim())) rows.push(row);
  return rows.map((r) => r.map((c) => c.replace(/^﻿/, "").trim()));
}
