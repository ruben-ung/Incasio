"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { daysBetween, invoiceState, totals } from "@/lib/calc";
import { dateRo, money, phoneIntl } from "@/lib/format";
import { update } from "@/lib/store";
import { useActive } from "@/lib/use";
import { Icon } from "@/components/icon";
import { ClientForm } from "@/components/client-form";
import { InvoiceTag, Sheet, toast, useConfirm } from "@/components/ui";

export default function ClientDetaliu() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { firm, clients, invoices, today } = useActive();
  const [editing, setEditing] = useState(false);
  const { ask, node } = useConfirm();
  const c = clients.find((x) => x.id === id);
  if (!c) return <div className="empty"><b>Clientul nu există.</b><Link href="/app/clienti">Înapoi la clienți</Link></div>;

  const mine = invoices.filter((i) => i.clientId === c.id).sort((a, b) => b.issueDate.localeCompare(a.issueDate));
  const issued = mine.filter((i) => i.status === "issued");
  const owed = issued.reduce((s, i) => s + totals(i).balance, 0);
  const lateSum = issued.filter((i) => invoiceState(i, today) === "restanta").reduce((s, i) => s + totals(i).balance, 0);
  // Average days from issue to final payment, over fully paid invoices: how this client really pays.
  const paidDelays = issued.filter((i) => invoiceState(i, today) === "platita" && i.payments.length).map((i) => daysBetween(i.issueDate, i.payments.at(-1)!.date));
  const avgDays = paidDelays.length ? Math.round(paidDelays.reduce((a, b) => a + b, 0) / paidDelays.length) : null;

  return (
    <div className="rise">
      <Link href="/app/clienti" className="back"><Icon name="inapoi" size={18} /> Clienți</Link>
      <div className="page-head">
        <h1>{c.name}</h1>
        <div className="actions">
          <button className="btn btn-sm" onClick={() => setEditing(true)}><Icon name="edit" /> Editează</button>
          <Link className="btn btn-primary btn-sm" href="/app/facturi/noua"><Icon name="plus" /> Factură</Link>
        </div>
      </div>

      <dl className="kv" style={{ borderTop: "1px solid var(--ink)", paddingTop: 12 }}>
        <dt>De încasat</dt><dd className="amount" style={{ fontSize: 24 }}>{money(owed)}</dd>
        <dt>Din care restant</dt><dd>{money(lateSum)}</dd>
        <dt>Plătește în medie</dt><dd>{avgDays === null ? "Încă nu știm" : `la ${avgDays} zile de la emitere`}</dd>
        {c.cui && <><dt>CUI</dt><dd>{c.cui}</dd></>}
        {c.contact && <><dt>Contact</dt><dd>{c.contact}</dd></>}
        {c.email && <><dt>E-mail</dt><dd><a href={`mailto:${c.email}`}>{c.email}</a></dd></>}
        {c.phone && <><dt>Telefon</dt><dd><a href={`tel:+${phoneIntl(c.phone)}`}>{c.phone}</a></dd></>}
        {(c.address || c.city) && <><dt>Adresă</dt><dd>{[c.address, c.city].filter(Boolean).join(", ")}</dd></>}
      </dl>
      {c.notes && <p className="muted" style={{ marginTop: 12 }}>{c.notes}</p>}

      <div className="actions-bar">
        <button className="btn" onClick={() => { update((ws) => { const x = ws.clients.find((y) => y.id === c.id); if (x) x.paused = !x.paused; }); toast(c.paused ? "Reminderele au repornit pentru acest client." : "Nu mai trimitem remindere acestui client."); }}>
          <Icon name={c.paused ? "porneste" : "pauza"} /> {c.paused ? "Repornește reminderele" : "Oprește reminderele"}
        </button>
        <Link className="btn" href={`/app/clienti/${c.id}/extras`}><Icon name="print" /> Extras de cont</Link>
        <button className="btn btn-quiet" onClick={() => ask(mine.length ? `${c.name} are ${mine.length} facturi. Le ștergi și pe ele?` : `Ștergi clientul ${c.name}?`, () => {
          const ids = new Set(mine.map((i) => i.id));
          update((ws) => { ws.clients = ws.clients.filter((x) => x.id !== c.id); ws.invoices = ws.invoices.filter((i) => !ids.has(i.id)); ws.logs = ws.logs.filter((l) => !ids.has(l.invoiceId)); });
          toast("Client șters."); router.push("/app/clienti");
        })}><Icon name="sterge" /> Șterge</button>
      </div>

      <section className="section" aria-labelledby="f-t">
        <div className="section-head"><h2 id="f-t">Facturi</h2></div>
        {mine.length === 0 ? <div className="empty"><b>Nicio factură pentru acest client.</b></div> : (
          <ul className="rows">
            {mine.map((i) => (
              <li key={i.id}>
                <Link href={`/app/facturi/${i.id}`} className="row">
                  <span className="row-title">{i.series}-{i.number}</span>
                  <span className="amount">{money(totals(i).gross)}</span>
                  <span className="row-meta">emisă {dateRo(i.issueDate)} · scadență {dateRo(i.dueDate)}</span>
                  <InvoiceTag inv={i} today={today} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {editing && <Sheet title="Editează clientul" onClose={() => setEditing(false)}><ClientForm firmId={firm.id} initial={c} onSaved={() => setEditing(false)} /></Sheet>}
      {node}
    </div>
  );
}
