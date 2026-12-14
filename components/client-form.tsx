"use client";
import { useState } from "react";
import { update } from "@/lib/store";
import { uid } from "@/lib/format";
import type { Client } from "@/lib/types";
import { toast } from "./ui";

export type CuiResult = { name: string; address: string; regCom: string; phone: string; city: string; vat: boolean; active: boolean };

export async function lookupCui(cui: string): Promise<CuiResult | { error: string }> {
  try {
    const r = await fetch(`/api/cui?cui=${encodeURIComponent(cui)}`);
    return await r.json();
  } catch {
    return { error: "Nu am putut contacta ANAF. Completează manual." };
  }
}

export function ClientForm({ firmId, initial, onSaved }: { firmId: string; initial?: Client; onSaved: (c: Client) => void }) {
  const [c, setC] = useState<Client>(
    initial ?? { id: uid(), firmId, name: "", cui: "", regCom: "", address: "", city: "", email: "", phone: "", contact: "", notes: "", paused: false, createdAt: new Date().toISOString() },
  );
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof Client, v: string) => setC((x) => ({ ...x, [k]: v }));

  async function fill() {
    const cui = c.cui.replace(/\D/g, "");
    if (!cui) return setErr("Scrie întâi CUI-ul.");
    setBusy(true); setErr("");
    const r = await lookupCui(cui);
    setBusy(false);
    if ("error" in r) return setErr(r.error);
    setC((x) => ({ ...x, cui, name: r.name || x.name, address: r.address || x.address, regCom: r.regCom || x.regCom, phone: x.phone || r.phone, city: r.city || x.city }));
    toast(r.active ? "Date preluate de la ANAF." : "Atenție: firma apare inactivă la ANAF.");
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!c.name.trim()) return setErr("Numele clientului e obligatoriu.");
    if (c.email && !/^\S+@\S+\.\S+$/.test(c.email)) return setErr("Adresa de e-mail nu pare corectă.");
    update((ws) => {
      const i = ws.clients.findIndex((x) => x.id === c.id);
      if (i >= 0) ws.clients[i] = c; else ws.clients.push(c);
    });
    toast(initial ? "Client salvat." : "Client adăugat.");
    onSaved(c);
  }

  return (
    <form onSubmit={save} className="stack" noValidate>
      <div className="field">
        <span>CUI</span>
        <div className="cui-row">
          <input className="input" inputMode="numeric" placeholder="ex. 14399840" value={c.cui} onChange={(e) => set("cui", e.target.value)} aria-label="CUI" />
          <button type="button" className="btn" onClick={fill} disabled={busy}>{busy ? "Caut…" : "Completează de la ANAF"}</button>
        </div>
      </div>
      <label className="field"><span>Nume firmă</span><input className="input" value={c.name} onChange={(e) => set("name", e.target.value)} required aria-invalid={!!err && !c.name} /></label>
      <div className="grid-2">
        <label className="field"><span>Persoană de contact</span><input className="input" value={c.contact} onChange={(e) => set("contact", e.target.value)} placeholder="ex. dna Popescu" /></label>
        <label className="field"><span>Nr. Reg. Com.</span><input className="input" value={c.regCom} onChange={(e) => set("regCom", e.target.value)} /></label>
        <label className="field"><span>E-mail pentru facturi</span><input className="input" type="email" inputMode="email" value={c.email} onChange={(e) => set("email", e.target.value)} /></label>
        <label className="field"><span>Telefon (SMS, WhatsApp)</span><input className="input" type="tel" inputMode="tel" value={c.phone} onChange={(e) => set("phone", e.target.value)} /></label>
        <label className="field"><span>Adresă</span><input className="input" value={c.address} onChange={(e) => set("address", e.target.value)} /></label>
        <label className="field"><span>Localitate</span><input className="input" value={c.city} onChange={(e) => set("city", e.target.value)} /></label>
      </div>
      <label className="field"><span>Note</span><textarea className="textarea" style={{ minHeight: 90 }} value={c.notes} onChange={(e) => set("notes", e.target.value)} placeholder="ex. plătește mereu la final de lună" /></label>
      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn btn-primary btn-block">{initial ? "Salvează" : "Adaugă clientul"}</button>
    </form>
  );
}
