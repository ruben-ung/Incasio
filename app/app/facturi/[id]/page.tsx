"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { addDays, daysBetween, daysOverdue, invoiceState, totals } from "@/lib/calc";
import { dateRo, money, plural, uid } from "@/lib/format";
import { channelLabel, nextStep, toneLabel } from "@/lib/reminders";
import { update } from "@/lib/store";
import { useActive } from "@/lib/use";
import type { Invoice } from "@/lib/types";
import { Icon } from "@/components/icon";
import { StepsTimeline } from "@/components/steps-timeline";
import { InvoiceTag, Sheet, toast, useConfirm } from "@/components/ui";
import { SendSheet } from "@/components/send-sheet";

export default function FacturaDetaliu() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { firm, invoices, clientById, logs, today } = useActive();
  const [paying, setPaying] = useState(false);
  const [sending, setSending] = useState(false);
  const { ask, node: confirmNode } = useConfirm();
  const inv = invoices.find((i) => i.id === id);
  if (!inv) return <div className="empty"><b>Factura nu există sau a fost ștearsă.</b><Link href="/app/facturi">Înapoi la facturi</Link></div>;

  const client = clientById.get(inv.clientId);
  const t = totals(inv);
  const st = invoiceState(inv, today);
  const steps = [...firm.steps].sort((a, b) => a.offsetDays - b.offsetDays);
  const invLogs = logs.filter((l) => l.invoiceId === inv.id).sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  const sent = new Set(invLogs.map((l) => l.stepId));
  const next = nextStep(firm, inv, logs);
  const open = st === "restanta" || st === "in-termen" || st === "partiala";
  const lastPay = inv.payments.at(-1);
  const patch = (fn: (i: Invoice) => void) => update((ws) => { const i = ws.invoices.find((x) => x.id === inv.id); if (i) fn(i); });

  const history = [
    ...inv.payments.map((p) => ({ at: p.date, text: `Plată ${money(p.amount)} · ${p.method}`, id: p.id, pay: true })),
    ...invLogs.map((l) => ({ at: l.sentAt.slice(0, 10), text: `Reminder ${toneLabel[steps.find((s) => s.id === l.stepId)?.tone ?? "prietenos"].toLowerCase()} · ${channelLabel[l.channel]}`, id: l.id, pay: false })),
    { at: inv.issueDate, text: inv.source === "manual" ? "Factură emisă" : "Factură importată", id: "issued", pay: false },
  ].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <div className="rise">
      <Link href="/app/facturi" className="back"><Icon name="inapoi" size={18} /> Facturi</Link>

      <article className="inv-card card" aria-labelledby="inv-t">
        <div className="inv-top"><b id="inv-t">Factura {inv.series}-{inv.number}</b><InvoiceTag inv={inv} today={today} /></div>
        <div>
          <p className="muted">{client?.name ?? "Fără client"}</p>
          <div className={`inv-amount ${st === "platita" ? "inv-paid" : ""}`}>{money(st === "platita" ? t.gross : t.balance)}</div>
          <p className="muted small" style={{ marginTop: 6 }}>
            {st === "platita" ? `Plătită integral${lastPay ? ` pe ${dateRo(lastPay.date)}` : ""}` :
              st === "restanta" ? `Restantă de ${plural(daysOverdue(inv, today), "zi", "zile")} · scadentă ${dateRo(inv.dueDate)}` :
                `Scadentă pe ${dateRo(inv.dueDate)}`}
            {t.paid > 0 && st !== "platita" && ` · încasat ${money(t.paid)} din ${money(t.gross)}`}
          </p>
        </div>
        {inv.status === "issued" && st !== "platita" && (
          <StepsTimeline steps={steps.map((s, i) => ({
            channel: s.channel,
            label: s.tone === "somatie" ? "Somație de plată" : channelLabel[s.channel],
            when: s.offsetDays < 0 ? `cu ${-s.offsetDays} zile înainte` : `la ${plural(s.offsetDays, "zi", "zile")}`,
            state: sent.has(s.id) ? "sent" : next && s.id === next.id && !inv.remindersPaused && !client?.paused ? "next" : "todo",
            note: sent.has(s.id) ? `Trimis ${dateRo(invLogs.find((l) => l.stepId === s.id)!.sentAt.slice(0, 10))}` : next && s.id === next.id ? `Urmează` : i > 0 ? "Dacă nu se plătește" : undefined,
          }))} />
        )}
        {open && (inv.remindersPaused || client?.paused || !next) && (
          <p className="inv-note"><Icon name={next ? "pauza" : "somatie"} size={18} />
            {inv.remindersPaused ? "Reminderele sunt oprite pentru factura asta." : client?.paused ? "Reminderele sunt oprite pentru acest client." : "Toate treptele au fost trimise. Urmează ordonanța de plată sau recuperarea."}
          </p>
        )}
        {st === "platita" && <p className="inv-note ok"><Icon name="check" size={18} /> Încasată. Reminderele s-au oprit.</p>}
      </article>

      <div className="actions-grid">
        {open && <button className="btn btn-primary wide" onClick={() => setPaying(true)}><Icon name="plata" /> Înregistrează plata</button>}
        {open && next && client && <button className="btn" onClick={() => setSending(true)}><Icon name="trimite" /> Trimite reminder</button>}
        {inv.status === "draft" && <button className="btn btn-primary wide" onClick={() => { patch((i) => void (i.status = "issued")); toast("Factura e emisă."); }}>Emite factura</button>}
        <Link className="btn" href={`/app/facturi/${inv.id}/tiparire`}><Icon name="print" /> Factura PDF</Link>
        {st === "restanta" && <Link className="btn" href={`/app/facturi/${inv.id}/somatie`}><Icon name="somatie" /> Somație</Link>}
        {open && (
          <button className="btn btn-quiet wide" onClick={() => { patch((i) => void (i.remindersPaused = !i.remindersPaused)); toast(inv.remindersPaused ? "Reminderele au repornit." : "Reminderele sunt oprite."); }}>
            <Icon name={inv.remindersPaused ? "porneste" : "pauza"} /> {inv.remindersPaused ? "Repornește reminderele" : "Oprește reminderele"}
          </button>
        )}
        <Link className="btn btn-quiet" href={`/app/facturi/${inv.id}/editeaza`}><Icon name="edit" /> Editează</Link>
        <button className="btn btn-quiet" onClick={() => {
          const copy: Invoice = { ...structuredClone(inv), id: uid(), number: String(firm.nextNumber).padStart(4, "0"), series: firm.series, issueDate: today, dueDate: addDays(today, Math.max(0, daysBetween(inv.issueDate, inv.dueDate))), payments: [], status: "draft", createdAt: new Date().toISOString() };
          update((ws) => { ws.invoices.push(copy); const f = ws.firms.find((x) => x.id === firm.id); if (f) f.nextNumber++; });
          router.push(`/app/facturi/${copy.id}/editeaza`);
        }}><Icon name="copie" /> Duplică</button>
        <button className="btn btn-quiet" onClick={() => ask(`Ștergi factura ${inv.series}-${inv.number}? Se șterg și plățile și istoricul ei.`, () => {
          update((ws) => { ws.invoices = ws.invoices.filter((x) => x.id !== inv.id); ws.logs = ws.logs.filter((l) => l.invoiceId !== inv.id); });
          toast("Factura a fost ștearsă."); router.push("/app/facturi");
        })}><Icon name="sterge" /> Șterge</button>
      </div>

      <section className="section" aria-labelledby="pr-t">
        <div className="section-head"><h2 id="pr-t">Detalii</h2></div>
        <dl className="kv card">
          <dt>Emisă</dt><dd>{dateRo(inv.issueDate)}</dd>
          <dt>Scadență</dt><dd>{dateRo(inv.dueDate)}</dd>
          <dt>Fără TVA</dt><dd>{money(t.net)}</dd>
          <dt>TVA</dt><dd>{money(t.vat)}</dd>
          <dt>Total</dt><dd>{money(t.gross)}</dd>
          <dt>Încasat</dt><dd>{money(t.paid)}</dd>
          {client && <><dt>Client</dt><dd><Link href={`/app/clienti/${client.id}`}>{client.name}</Link></dd></>}
        </dl>
        <ul className="rows" style={{ marginTop: 16 }}>
          {inv.lines.map((l, i) => (
            <li className="row" key={i}><span>{l.desc}</span><span className="amount">{money(l.qty * l.price)}</span><span className="row-meta">{l.qty} {l.unit} × {money(l.price)} · TVA {l.vat}%</span></li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="ist-t">
        <div className="section-head"><h2 id="ist-t">Istoric</h2></div>
        <ul className="rows">
          {history.map((h) => (
            <li className="row" key={h.id}>
              <span className={h.pay ? "row-title" : ""} style={h.pay ? { color: "var(--accent)" } : undefined}>{h.text}</span>
              <span className="row-meta">{dateRo(h.at)}</span>
              {h.pay && (
                <button className="btn btn-quiet btn-sm" style={{ gridColumn: "1 / -1", justifySelf: "start" }} onClick={() => ask("Anulezi această plată?", () => { patch((i) => void (i.payments = i.payments.filter((p) => p.id !== h.id))); toast("Plata a fost anulată."); })}>Anulează plata</button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {paying && <PaySheet inv={inv} balance={t.balance} today={today} onClose={() => setPaying(false)} />}
      {sending && client && next && <SendSheet firm={firm} client={client} inv={inv} step={next} today={today} onClose={() => setSending(false)} />}
      {confirmNode}
    </div>
  );
}

function PaySheet({ inv, balance, today, onClose }: { inv: Invoice; balance: number; today: string; onClose: () => void }) {
  const [amount, setAmount] = useState(String(balance));
  const [date, setDate] = useState(today);
  const [method, setMethod] = useState("Transfer bancar");
  const [err, setErr] = useState("");
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const a = Number(amount.replace(",", "."));
    if (!(a > 0)) return setErr("Scrie o sumă mai mare decât zero.");
    if (a > balance + 0.009) return setErr(`Suma depășește restul de plată (${money(balance)}).`);
    update((ws) => { ws.invoices.find((x) => x.id === inv.id)?.payments.push({ id: uid(), date, amount: Math.round(a * 100) / 100, method }); });
    toast(a >= balance - 0.009 ? "Încasat integral. Reminderele s-au oprit." : "Plată parțială înregistrată.");
    onClose();
  };
  return (
    <Sheet title="Înregistrează plata" onClose={onClose}>
      <form onSubmit={save} className="stack" noValidate>
        <label className="field"><span>Suma încasată (lei)</span><input className="input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={!!err} /></label>
        <div className="grid-2">
          <label className="field"><span>Data</span><input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="field"><span>Metoda</span>
            <select className="select" value={method} onChange={(e) => setMethod(e.target.value)}>
              {["Transfer bancar", "Numerar", "Card", "Compensare", "Altă metodă"].map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
        </div>
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn btn-primary btn-block">Salvează plata</button>
      </form>
    </Sheet>
  );
}
