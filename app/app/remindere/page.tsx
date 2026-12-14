"use client";
import { useState } from "react";
import Link from "next/link";
import { totals } from "@/lib/calc";
import { dateRo, money, plural, uid } from "@/lib/format";
import { channelLabel, defaultSteps, fill, toneLabel, type DueReminder } from "@/lib/reminders";
import { update } from "@/lib/store";
import { useActive } from "@/lib/use";
import type { Channel, Step, Tone } from "@/lib/types";
import { Icon } from "@/components/icon";
import { Punches, toast, useConfirm } from "@/components/ui";
import { SendSheet } from "@/components/send-sheet";

export default function Remindere() {
  const [tab, setTab] = useState<"azi" | "trepte">("azi");
  return (
    <div className="rise">
      <div className="page-head"><h1>Remindere</h1></div>
      <div className="filters" role="tablist" aria-label="Secțiuni">
        <button role="tab" className="chip" aria-selected={tab === "azi"} onClick={() => setTab("azi")}>De trimis azi</button>
        <button role="tab" className="chip" aria-selected={tab === "trepte"} onClick={() => setTab("trepte")}>Treptele</button>
      </div>
      {tab === "azi" ? <Queue /> : <Steps />}
    </div>
  );
}

function Queue() {
  const { firm, due, today, logs, invoices, clientById } = useActive();
  const [open, setOpen] = useState<DueReminder | null>(null);
  const recent = [...logs].filter((l) => invoices.some((i) => i.id === l.invoiceId)).sort((a, b) => b.sentAt.localeCompare(a.sentAt)).slice(0, 8);

  return (
    <>
      {due.length === 0 ? (
        <div className="empty"><b>Ești la zi.</b><span>Nicio factură nu a ajuns azi la o treaptă de reminder.</span></div>
      ) : (
        <>
          <p className="muted" style={{ marginBottom: 8 }}>{plural(due.length, "mesaj", "mesaje")} de trimis. Fiecare se deschide gata scris; tu doar apeși Trimite.</p>
          <ul className="rows" style={{ listStyle: "none" }}>
            {due.map((d) => (
              <li key={d.invoice.id} className="q-item">
                <div className="q-top">
                  <span><b>{d.client.name}</b><br /><span className="muted small">{d.invoice.series}-{d.invoice.number} · {d.lateDays > 0 ? `restantă de ${plural(d.lateDays, "zi", "zile")}` : `scadentă pe ${dateRo(d.invoice.dueDate)}`}</span></span>
                  <span className="amount">{money(totals(d.invoice).balance)}</span>
                </div>
                <div className="q-top" style={{ alignItems: "center" }}>
                  <span className="small"><b>{toneLabel[d.step.tone]}</b> · {channelLabel[d.step.channel]}</span>
                  <Punches firm={firm} inv={d.invoice} logs={logs} />
                </div>
                <p className="muted small" style={{ overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                  {fill(d.step.body, firm, d.client, d.invoice, today)}
                </p>
                <div className="q-actions">
                  <button className="btn btn-primary btn-sm" onClick={() => setOpen(d)}><Icon name="trimite" /> Trimite</button>
                  <Link className="btn btn-quiet btn-sm" href={`/app/facturi/${d.invoice.id}`}>Factura</Link>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {recent.length > 0 && (
        <section className="section" aria-labelledby="rec-t">
          <div className="section-head"><h2 id="rec-t">Trimise recent</h2></div>
          <ul className="rows">
            {recent.map((l) => {
              const inv = invoices.find((i) => i.id === l.invoiceId)!;
              const step = firm.steps.find((s) => s.id === l.stepId);
              return (
                <li key={l.id}>
                  <Link className="row" href={`/app/facturi/${inv.id}`}>
                    <span className="row-title">{clientById.get(inv.clientId)?.name}</span>
                    <span className="row-meta">{dateRo(l.sentAt.slice(0, 10))}</span>
                    <span className="row-meta">{step ? toneLabel[step.tone] : "Reminder"} · {channelLabel[l.channel]} · {inv.series}-{inv.number}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {open && <SendSheet firm={firm} client={open.client} inv={open.invoice} step={open.step} today={today} onClose={() => setOpen(null)} />}
    </>
  );
}

const VARS = ["{client}", "{firma}", "{numar}", "{suma}", "{scadenta}", "{zile}", "{iban}"];

function Steps() {
  const { firm, clients, invoices, today } = useActive();
  const { ask, node } = useConfirm();
  const steps = [...firm.steps].sort((a, b) => a.offsetDays - b.offsetDays);
  const sample = invoices.find((i) => i.status === "issued");
  const sampleClient = sample && clients.find((c) => c.id === sample.clientId);

  const patch = (id: string, p: Partial<Step>) =>
    update((ws) => { const f = ws.firms.find((x) => x.id === firm.id); const s = f?.steps.find((x) => x.id === id); if (s) Object.assign(s, p); });

  return (
    <>
      <p className="muted" style={{ marginBottom: 12 }}>
        Zilele se numără față de scadență: −3 înseamnă cu 3 zile înainte, 10 înseamnă la 10 zile după. Poți folosi în texte: {VARS.join(" ")}
      </p>
      <ol style={{ listStyle: "none", padding: 0, borderTop: "1px solid var(--ink)" }}>
        {steps.map((s, i) => (
          <li key={s.id} className="step">
            <span className="step-n" aria-hidden="true">{i + 1}</span>
            <div className="step-body">
              <div className="step-meta">
                <label className="field"><span>Ziua</span><input className="input" type="number" value={s.offsetDays} onChange={(e) => patch(s.id, { offsetDays: Number(e.target.value) || 0 })} /></label>
                <label className="field"><span>Canal</span>
                  <select className="select" value={s.channel} onChange={(e) => patch(s.id, { channel: e.target.value as Channel })}>
                    {(["email", "sms", "whatsapp"] as Channel[]).map((c) => <option key={c} value={c}>{channelLabel[c]}</option>)}
                  </select>
                </label>
                <label className="field"><span>Ton</span>
                  <select className="select" value={s.tone} onChange={(e) => patch(s.id, { tone: e.target.value as Tone })}>
                    {(["prietenos", "ferm", "somatie"] as Tone[]).map((t) => <option key={t} value={t}>{toneLabel[t]}</option>)}
                  </select>
                </label>
              </div>
              {s.channel === "email" && <label className="field"><span>Subiect</span><input className="input" value={s.subject} onChange={(e) => patch(s.id, { subject: e.target.value })} /></label>}
              <label className="field"><span>Mesaj</span><textarea className="textarea" value={s.body} onChange={(e) => patch(s.id, { body: e.target.value })} /></label>
              {sample && sampleClient && (
                <details>
                  <summary className="small" style={{ cursor: "pointer", fontWeight: 600 }}>Vezi cum arată pentru {sampleClient.name}</summary>
                  <div className="preview" style={{ marginTop: 8 }}>{fill(s.body, firm, sampleClient, sample, today)}</div>
                </details>
              )}
              {firm.steps.length > 1 && (
                <button className="btn btn-quiet btn-sm" style={{ justifySelf: "start" }} onClick={() => ask("Ștergi această treaptă?", () => update((ws) => { const f = ws.firms.find((x) => x.id === firm.id); if (f) f.steps = f.steps.filter((x) => x.id !== s.id); }))}>
                  <Icon name="sterge" /> Șterge treapta
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="actions-bar">
        <button className="btn" onClick={() => update((ws) => {
          const f = ws.firms.find((x) => x.id === firm.id);
          const last = Math.max(...(f?.steps.map((s) => s.offsetDays) ?? [0]));
          f?.steps.push({ id: uid(), offsetDays: last + 7, channel: "email", tone: "ferm", subject: "Factura {numar} este restantă", body: "Bună ziua, {client}. Factura {numar} ({suma}) este restantă de {zile} zile. Vă rugăm să efectuați plata.\n\n{firma}" });
        })}><Icon name="plus" /> Adaugă treaptă</button>
        <button className="btn btn-quiet" onClick={() => ask("Revii la cele 5 trepte implicite? Textele tale se pierd.", () => { update((ws) => { const f = ws.firms.find((x) => x.id === firm.id); if (f) f.steps = defaultSteps(); }); toast("Treptele implicite au revenit."); })}>Revino la implicite</button>
      </div>
      {node}
    </>
  );
}
