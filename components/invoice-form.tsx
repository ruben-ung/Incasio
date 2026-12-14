"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { addDays, daysBetween, lineNet, totals } from "@/lib/calc";
import { money, uid } from "@/lib/format";
import { update } from "@/lib/store";
import { useActive } from "@/lib/use";
import type { Invoice, Line } from "@/lib/types";
import { Icon } from "./icon";
import { ClientForm } from "./client-form";
import { Sheet, toast } from "./ui";

const VAT = [21, 11, 0];
const UNITS = ["buc", "oră", "zi", "lună", "lucrare", "kg", "l", "m", "m²", "proiect", "cursă"];
const emptyLine = (vatPayer: boolean): Line => ({ desc: "", qty: 1, unit: "buc", price: 0, vat: vatPayer ? 21 : 0 });

export function InvoiceForm({ initial }: { initial?: Invoice }) {
  const router = useRouter();
  const { firm, clients, invoices, today } = useActive();
  const [inv, setInv] = useState<Invoice>(
    initial ?? {
      id: uid(), firmId: firm.id, clientId: "", series: firm.series, number: String(firm.nextNumber).padStart(4, "0"),
      issueDate: today, dueDate: addDays(today, firm.defaultTermDays), lines: [emptyLine(firm.vatPayer)], notes: "",
      payments: [], status: "draft", remindersPaused: false, source: "manual", createdAt: new Date().toISOString(),
    },
  );
  const [newClient, setNewClient] = useState(false);
  const [err, setErr] = useState("");
  const t = totals(inv);
  const term = daysBetween(inv.issueDate, inv.dueDate);

  const set = <K extends keyof Invoice>(k: K, v: Invoice[K]) => setInv((x) => ({ ...x, [k]: v }));
  const setLine = (i: number, patch: Partial<Line>) => setInv((x) => ({ ...x, lines: x.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));

  function save(status: Invoice["status"]) {
    setErr("");
    if (!inv.clientId) return setErr("Alege clientul.");
    if (!inv.number.trim()) return setErr("Factura are nevoie de un număr.");
    if (inv.lines.some((l) => !l.desc.trim())) return setErr("Fiecare rând are nevoie de o descriere.");
    if (t.gross <= 0) return setErr("Totalul facturii trebuie să fie mai mare decât zero.");
    if (inv.dueDate < inv.issueDate) return setErr("Scadența nu poate fi înaintea datei de emitere.");
    if (invoices.some((x) => x.id !== inv.id && x.series === inv.series && x.number === inv.number))
      return setErr(`Există deja factura ${inv.series}-${inv.number}. Schimbă numărul.`);
    const isNew = !initial;
    update((ws) => {
      const saved = { ...inv, status };
      const i = ws.invoices.findIndex((x) => x.id === inv.id);
      if (i >= 0) ws.invoices[i] = saved; else ws.invoices.push(saved);
      const f = ws.firms.find((x) => x.id === inv.firmId)!;
      const n = parseInt(inv.number, 10);
      if (isNew && inv.series === f.series && n >= f.nextNumber) f.nextNumber = n + 1;
    });
    toast(status === "issued" ? "Factura e emisă. Remindere programate." : "Ciornă salvată.");
    router.push(`/app/facturi/${inv.id}`);
  }

  return (
    <div className="rise">
      <section className="panel" aria-labelledby="cl-t">
        <h2 id="cl-t">Client</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <label className="field" style={{ flex: 1 }}>
            <span className="sr-only">Client</span>
            <select className="select" value={inv.clientId} onChange={(e) => set("clientId", e.target.value)} aria-invalid={!!err && !inv.clientId}>
              <option value="">Alege clientul…</option>
              {clients.slice().sort((a, b) => a.name.localeCompare(b.name, "ro")).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <button type="button" className="btn" onClick={() => setNewClient(true)}><Icon name="plus" /> Nou</button>
        </div>
      </section>

      <section className="panel" aria-labelledby="dt-t">
        <h2 id="dt-t">Date</h2>
        <div className="grid-2">
          <div className="grid-2" style={{ gridTemplateColumns: "1fr 1.4fr" }}>
            <label className="field"><span>Serie</span><input className="input" value={inv.series} onChange={(e) => set("series", e.target.value.toUpperCase())} /></label>
            <label className="field"><span>Număr</span><input className="input" inputMode="numeric" value={inv.number} onChange={(e) => set("number", e.target.value)} /></label>
          </div>
          <label className="field"><span>Data emiterii</span><input className="input" type="date" value={inv.issueDate} onChange={(e) => setInv((x) => ({ ...x, issueDate: e.target.value, dueDate: addDays(e.target.value, Math.max(0, term)) }))} /></label>
          <label className="field">
            <span>Termen de plată</span>
            <select className="select" value={[0, 7, 15, 30, 45, 60, 90].includes(term) ? term : "alt"} onChange={(e) => e.target.value !== "alt" && set("dueDate", addDays(inv.issueDate, Number(e.target.value)))}>
              {[0, 7, 15, 30, 45, 60, 90].map((d) => <option key={d} value={d}>{d === 0 ? "La emitere" : `${d} zile`}</option>)}
              <option value="alt">Altă dată</option>
            </select>
          </label>
          <label className="field"><span>Scadența</span><input className="input" type="date" value={inv.dueDate} onChange={(e) => set("dueDate", e.target.value)} /></label>
        </div>
      </section>

      <section className="panel" aria-labelledby="ln-t">
        <h2 id="ln-t">Produse și servicii</h2>
        <div className="lines">
          {inv.lines.map((l, i) => (
            <div className="line" key={i}>
              <label className="field desc"><span>Descriere</span><input className="input" value={l.desc} onChange={(e) => setLine(i, { desc: e.target.value })} placeholder="ex. Revizie centrală termică" /></label>
              <label className="field"><span>Cantitate</span><input className="input" type="number" inputMode="decimal" min="0" step="any" value={l.qty} onChange={(e) => setLine(i, { qty: Number(e.target.value) })} /></label>
              <label className="field"><span>UM</span>
                <select className="select" value={l.unit} onChange={(e) => setLine(i, { unit: e.target.value })}>{[...new Set([l.unit, ...UNITS])].map((u) => <option key={u}>{u}</option>)}</select>
              </label>
              <label className="field"><span>Preț unitar</span><input className="input" type="number" inputMode="decimal" min="0" step="0.01" value={l.price} onChange={(e) => setLine(i, { price: Number(e.target.value) })} /></label>
              <label className="field"><span>TVA</span>
                <select className="select" value={l.vat} onChange={(e) => setLine(i, { vat: Number(e.target.value) })}>{[...new Set([l.vat, ...VAT])].map((v) => <option key={v} value={v}>{v}%</option>)}</select>
              </label>
              <div className="line-foot">
                <span className="amount">{money(lineNet(l))}</span>
                {inv.lines.length > 1 && (
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => setInv((x) => ({ ...x, lines: x.lines.filter((_, j) => j !== i) }))} aria-label={`Șterge rândul ${i + 1}`}><Icon name="sterge" /></button>
                )}
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="btn btn-sm" style={{ marginTop: 12 }} onClick={() => setInv((x) => ({ ...x, lines: [...x.lines, emptyLine(firm.vatPayer)] }))}><Icon name="plus" /> Adaugă rând</button>
        <div className="totals">
          <div><span className="muted">Fără TVA</span><span>{money(t.net)}</span></div>
          <div><span className="muted">TVA</span><span>{money(t.vat)}</span></div>
          <div className="grand"><span>Total</span><span>{money(t.gross)}</span></div>
        </div>
      </section>

      <section className="panel">
        <label className="field"><span>Mențiuni pe factură</span><textarea className="textarea" style={{ minHeight: 80 }} value={inv.notes} onChange={(e) => set("notes", e.target.value)} placeholder="ex. Plata prin transfer bancar" /></label>
      </section>

      {err && <p className="error" role="alert" style={{ marginTop: 16 }}>{err}</p>}
      <div className="form-actions">
        <button type="button" className="btn" onClick={() => save("draft")}>Salvează ciornă</button>
        <button type="button" className="btn btn-primary" onClick={() => save("issued")}>Emite factura</button>
      </div>

      {newClient && (
        <Sheet title="Client nou" onClose={() => setNewClient(false)}>
          <ClientForm firmId={firm.id} onSaved={(c) => { set("clientId", c.id); setNewClient(false); }} />
        </Sheet>
      )}
    </div>
  );
}
