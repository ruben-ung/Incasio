"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { replaceWorkspace, signOut, startDemo, update, useMode, syncError } from "@/lib/store";
import { useActive, useQuery } from "@/lib/use";
import { download } from "@/lib/csv";
import type { Firm, Workspace } from "@/lib/types";
import { Icon } from "@/components/icon";
import { lookupCui } from "@/components/client-form";
import { toast, useConfirm } from "@/components/ui";

export default function Setari() {
  const router = useRouter();
  const mode = useMode();
  const { ws, firm } = useActive();
  const [f, setF] = useState<Firm>(firm);
  const [prevFirm, setPrevFirm] = useState(firm);
  if (firm !== prevFirm) { setPrevFirm(firm); setF(firm); }
  const isNew = useQuery("nou") === "1";
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const { ask, node } = useConfirm();

  const set = <K extends keyof Firm>(k: K, v: Firm[K]) => setF((x) => ({ ...x, [k]: v }));

  async function fromAnaf() {
    const cui = f.cui.replace(/\D/g, "");
    if (!cui) return setErr("Scrie întâi CUI-ul firmei.");
    setBusy(true); setErr("");
    const r = await lookupCui(cui);
    setBusy(false);
    if ("error" in r) return setErr(r.error);
    setF((x) => ({ ...x, cui, name: r.name || x.name, address: r.address || x.address, regCom: r.regCom || x.regCom, city: r.city || x.city, phone: x.phone || r.phone, vatPayer: r.vat }));
    toast("Date preluate de la ANAF.");
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return setErr("Firma are nevoie de un nume.");
    if (!f.series.trim()) return setErr("Alege o serie pentru facturi.");
    if (f.iban && !/^RO\d{2}[A-Z]{4}[A-Z0-9]{16}$/.test(f.iban.replace(/\s/g, "").toUpperCase())) return setErr("IBAN-ul nu pare corect (RO + 22 de caractere).");
    setErr("");
    update((w) => { const i = w.firms.findIndex((x) => x.id === f.id); if (i >= 0) w.firms[i] = { ...f, iban: f.iban.replace(/\s/g, "").toUpperCase() }; });
    toast("Setări salvate.");
    if (isNew) router.push("/app");
  }

  function restore(file: File) {
    file.text().then((t) => {
      try {
        const data = JSON.parse(t) as Workspace;
        if (data.version !== 1 || !Array.isArray(data.firms) || !data.firms.length) throw new Error();
        ask("Înlocuiești toate datele de aici cu cele din backup?", () => { replaceWorkspace(data); toast("Backup restaurat."); });
      } catch { toast("Fișierul nu e un backup Incasio."); }
    });
  }

  return (
    <div className="rise">
      <div className="page-head"><h1>Setări</h1></div>
      {isNew && (
        <div className="banner"><b>Încă un pas.</b><span>Completează datele firmei: apar pe facturi, în remindere și în somații. Cu CUI-ul, restul vine de la ANAF.</span></div>
      )}

      <form onSubmit={save} noValidate>
        <section className="panel" aria-labelledby="fi-t">
          <h2 id="fi-t">Firma</h2>
          <div className="stack">
            <div className="field">
              <span>CUI</span>
              <div className="cui-row">
                <input className="input" inputMode="numeric" value={f.cui} onChange={(e) => set("cui", e.target.value)} aria-label="CUI" />
                <button type="button" className="btn" onClick={fromAnaf} disabled={busy}>{busy ? "Caut…" : "Completează de la ANAF"}</button>
              </div>
            </div>
            <label className="field"><span>Denumire</span><input className="input" value={f.name} onChange={(e) => set("name", e.target.value)} /></label>
            <div className="grid-2">
              <label className="field"><span>Nr. Reg. Com.</span><input className="input" value={f.regCom} onChange={(e) => set("regCom", e.target.value)} /></label>
              <label className="field"><span>Localitate</span><input className="input" value={f.city} onChange={(e) => set("city", e.target.value)} /></label>
            </div>
            <label className="field"><span>Adresă</span><input className="input" value={f.address} onChange={(e) => set("address", e.target.value)} /></label>
            <div className="grid-2">
              <label className="field"><span>IBAN</span><input className="input" value={f.iban} onChange={(e) => set("iban", e.target.value)} placeholder="RO49 AAAA 1B31 0075 9384 0000" /></label>
              <label className="field"><span>Banca</span><input className="input" value={f.bank} onChange={(e) => set("bank", e.target.value)} /></label>
              <label className="field"><span>E-mail</span><input className="input" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></label>
              <label className="field"><span>Telefon</span><input className="input" type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></label>
            </div>
            <label className="switch"><input type="checkbox" checked={f.vatPayer} onChange={(e) => set("vatPayer", e.target.checked)} /> Firma e plătitoare de TVA</label>
          </div>
        </section>

        <section className="panel" aria-labelledby="fa-t">
          <h2 id="fa-t">Facturi și somații</h2>
          <div className="grid-2">
            <label className="field"><span>Seria facturilor</span><input className="input" value={f.series} onChange={(e) => set("series", e.target.value.toUpperCase())} /></label>
            <label className="field"><span>Următorul număr</span><input className="input" type="number" min={1} value={f.nextNumber} onChange={(e) => set("nextNumber", Math.max(1, Number(e.target.value) || 1))} /></label>
            <label className="field"><span>Termen de plată implicit (zile)</span><input className="input" type="number" min={0} value={f.defaultTermDays} onChange={(e) => set("defaultTermDays", Math.max(0, Number(e.target.value) || 0))} /></label>
            <label className="field"><span>Dobândă penalizatoare (% pe an)</span><input className="input" type="number" step="0.01" min={0} value={f.penaltyRate} onChange={(e) => set("penaltyRate", Number(e.target.value) || 0)} />
              <small>Rata de referință BNR + 8 puncte procentuale (Legea 72/2013).</small></label>
          </div>
        </section>

        {err && <p className="error" role="alert" style={{ marginTop: 16 }}>{err}</p>}
        <div className="form-actions"><button className="btn btn-primary">Salvează</button></div>
      </form>

      <section className="panel" aria-labelledby="dt-t" style={{ marginTop: 16 }}>
        <h2 id="dt-t">Datele tale</h2>
        <p className="muted" style={{ marginBottom: 16 }}>
          {mode === "cloud" ? "Datele se salvează în contul tău." : mode === "demo" ? "Ești în demo: datele sunt fictive și stau doar în acest browser." : "Datele stau doar în acest browser. Fă un backup din când în când."}
          {syncError && <><br /><span className="error">{syncError}</span></>}
        </p>
        <div className="actions-bar" style={{ marginTop: 0 }}>
          <button className="btn" onClick={() => download(`incasio-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(ws, null, 2), "application/json")}><Icon name="descarca" /> Descarcă backup</button>
          <label className="btn" style={{ cursor: "pointer" }}><Icon name="import" /> Restaurează backup<input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => e.target.files?.[0] && restore(e.target.files[0])} /></label>
          {mode === "demo" && <button className="btn btn-quiet" onClick={() => ask("Repornești demo-ul de la zero?", () => { startDemo(); toast("Demo repornit."); })}>Repornește demo-ul</button>}
          <button className="btn btn-quiet" onClick={() => ask(mode === "cloud" ? "Ieși din cont pe acest dispozitiv?" : "Ieși? Datele din acest browser se șterg. Descarcă întâi un backup dacă le vrei.", async () => { await signOut(); router.push("/"); })}>
            <Icon name="iesire" /> Ieși
          </button>
        </div>
      </section>
      {node}
    </div>
  );
}
