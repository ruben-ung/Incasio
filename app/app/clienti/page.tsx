"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { invoiceState, totals } from "@/lib/calc";
import { money, plural } from "@/lib/format";
import { useActive } from "@/lib/use";
import { Icon } from "@/components/icon";
import { ClientForm } from "@/components/client-form";
import { Sheet } from "@/components/ui";

export default function Clienti() {
  const { firm, clients, invoices, today } = useActive();
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [sort, setSort] = useState<"datorii" | "nume">("datorii");

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return clients
      .filter((c) => !needle || `${c.name} ${c.cui} ${c.city}`.toLowerCase().includes(needle))
      .map((c) => {
        const mine = invoices.filter((i) => i.clientId === c.id && i.status === "issued");
        const owed = mine.reduce((s, i) => s + totals(i).balance, 0);
        const late = mine.filter((i) => invoiceState(i, today) === "restanta").length;
        return { c, owed, late, count: mine.length };
      })
      .sort((a, b) => (sort === "datorii" ? b.owed - a.owed : a.c.name.localeCompare(b.c.name, "ro")));
  }, [clients, invoices, q, sort, today]);

  return (
    <div className="rise">
      <div className="page-head">
        <h1>Clienți</h1>
        <div className="actions"><button className="btn btn-primary btn-sm" onClick={() => setAdding(true)}><Icon name="plus" /> Client nou</button></div>
      </div>
      <div className="searchbox">
        <Icon name="cauta" />
        <input className="input" type="search" placeholder="Caută după nume, CUI sau oraș" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Caută clienți" />
      </div>
      <div className="filters" role="group" aria-label="Ordonează">
        <button className="chip" aria-pressed={sort === "datorii"} onClick={() => setSort("datorii")}>Cine datorează mai mult</button>
        <button className="chip" aria-pressed={sort === "nume"} onClick={() => setSort("nume")}>Alfabetic</button>
      </div>
      {rows.length === 0 ? (
        <div className="empty">
          <b>{clients.length ? "Niciun client găsit." : "Încă nu ai clienți."}</b>
          {!clients.length && <span>Adaugă-l pe primul. Cu CUI-ul, restul datelor vin de la ANAF.</span>}
        </div>
      ) : (
        <ul className="rows">
          {rows.map(({ c, owed, late, count }) => (
            <li key={c.id}>
              <Link href={`/app/clienti/${c.id}`} className="row">
                <span className="row-title">{c.name}</span>
                <span className="amount" style={{ color: owed > 0 ? undefined : "var(--ink-3)" }}>{money(owed)}</span>
                <span className="row-meta">{[c.city, plural(count, "factură", "facturi")].filter(Boolean).join(" · ")}{c.paused ? " · remindere oprite" : ""}</span>
                {late > 0 ? <span className="tag tag-late">{plural(late, "restantă", "restante")}</span> : <span className="tag tag-quiet">La zi</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {adding && (
        <Sheet title="Client nou" onClose={() => setAdding(false)}>
          <ClientForm firmId={firm.id} onSaved={() => setAdding(false)} />
        </Sheet>
      )}
    </div>
  );
}
