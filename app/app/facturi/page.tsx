"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { daysOverdue, invoiceState, totals, type InvoiceState } from "@/lib/calc";
import { dateRo, money, plural } from "@/lib/format";
import { useActive, useQuery } from "@/lib/use";
import { Icon } from "@/components/icon";
import { InvoiceTag, Punches } from "@/components/ui";
import { exportInvoicesCsv } from "@/lib/csv";

const filters: { id: string; label: string; match: (s: InvoiceState) => boolean }[] = [
  { id: "toate", label: "Toate", match: () => true },
  { id: "neplatite", label: "Neplătite", match: (s) => s === "restanta" || s === "in-termen" || s === "partiala" },
  { id: "restante", label: "Restante", match: (s) => s === "restanta" },
  { id: "platite", label: "Plătite", match: (s) => s === "platita" },
  { id: "ciorne", label: "Ciorne", match: (s) => s === "ciorna" || s === "anulata" },
];

export default function Facturi() {
  const { firm, invoices, clientById, today, logs } = useActive();
  const fromUrl = useQuery("f");
  const [picked, setF] = useState<string | null>(null);
  const f = picked ?? (filters.some((x) => x.id === fromUrl) ? fromUrl! : "toate");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const flt = filters.find((x) => x.id === f)!;
    const needle = q.trim().toLowerCase();
    return invoices
      .filter((i) => flt.match(invoiceState(i, today)))
      .filter((i) => !needle || `${i.series}${i.number} ${i.series}-${i.number} ${clientById.get(i.clientId)?.name ?? ""}`.toLowerCase().includes(needle))
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate) || b.number.localeCompare(a.number));
  }, [invoices, f, q, today, clientById]);
  const sum = list.reduce((s, i) => s + totals(i).balance, 0);

  return (
    <div className="rise">
      <div className="page-head">
        <h1>Facturi</h1>
        <div className="actions">
          <button className="btn btn-quiet btn-sm" onClick={() => exportInvoicesCsv(list, clientById, today)}><Icon name="descarca" /> CSV</button>
          <Link href="/app/import" className="btn btn-sm"><Icon name="import" /> Import</Link>
          <Link href="/app/facturi/noua" className="btn btn-primary btn-sm"><Icon name="plus" /> Nouă</Link>
        </div>
      </div>

      <div className="searchbox">
        <Icon name="cauta" />
        <input className="input" type="search" placeholder="Caută după număr sau client" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Caută facturi" />
      </div>
      <div className="filters" role="group" aria-label="Filtrează">
        {filters.map((x) => (
          <button key={x.id} className="chip" aria-pressed={f === x.id} onClick={() => setF(x.id)}>{x.label}</button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="empty">
          <b>{invoices.length ? "Nicio factură aici." : "Încă nu ai facturi."}</b>
          <span>{invoices.length ? "Schimbă filtrul sau căutarea." : "Creează una sau importă din e-Factura."}</span>
        </div>
      ) : (
        <>
          <p className="muted small" style={{ marginBottom: 8 }}>{plural(list.length, "factură", "facturi")} · rest de plată {money(sum)}</p>
          <ul className="rows">
            {list.map((i) => {
              const st = invoiceState(i, today);
              return (
                <li key={i.id}>
                  <Link href={`/app/facturi/${i.id}`} className="row inv-row">
                    <span>
                      <span className="row-title">{clientById.get(i.clientId)?.name ?? "Fără client"}</span>
                      <span className="row-meta" style={{ display: "block" }}>
                        {i.series}-{i.number} · emisă {dateRo(i.issueDate)}
                        {st === "restanta" ? ` · ${plural(daysOverdue(i, today), "zi", "zile")} întârziere` : ` · scadență ${dateRo(i.dueDate)}`}
                      </span>
                    </span>
                    <span className="r">
                      <span className="amount">{money(st === "platita" ? totals(i).gross : totals(i).balance)}</span>
                      <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        {(st === "restanta" || st === "in-termen" || st === "partiala") && <Punches firm={firm} inv={i} logs={logs} />}
                        <InvoiceTag inv={i} today={today} />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
