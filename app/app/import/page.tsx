"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { addDays } from "@/lib/calc";
import { dateRo, money, plural, uid } from "@/lib/format";
import { parseUbl, splitNumber, type ParsedInvoice } from "@/lib/ubl";
import { parseCsv, download } from "@/lib/csv";
import { unzip } from "@/lib/unzip";
import { update } from "@/lib/store";
import { useActive } from "@/lib/use";
import type { Client, Invoice } from "@/lib/types";
import { Icon } from "@/components/icon";
import { toast } from "@/components/ui";

type Row = { key: string; p: ParsedInvoice; paid: number; source: Invoice["source"]; status: "nou" | "duplicat" | "primita"; include: boolean };

const CSV_HEAD = "client;cui;email;telefon;serie;numar;data_emiterii;scadenta;total;achitat";

export default function Import() {
  const router = useRouter();
  const { firm, invoices } = useActive();
  const [rows, setRows] = useState<Row[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);

  const classify = (p: ParsedInvoice): Row["status"] => {
    const { series, number } = splitNumber(p.number);
    if (firm.cui && p.supplier.cui && p.supplier.cui.replace(/\D/g, "") !== firm.cui.replace(/\D/g, "") && p.customer.cui.replace(/\D/g, "") === firm.cui.replace(/\D/g, "")) return "primita";
    return invoices.some((i) => i.series === series && i.number === number) ? "duplicat" : "nou";
  };

  async function handle(files: FileList | File[]) {
    setBusy(true);
    const errs: string[] = [];
    const found: Row[] = [];
    for (const f of [...files]) {
      try {
        const lower = f.name.toLowerCase();
        if (lower.endsWith(".zip")) {
          for (const e of await unzip(await f.arrayBuffer())) {
            if (!e.name.toLowerCase().endsWith(".xml") || /semnatura/i.test(e.name)) continue;
            try { const p = parseUbl(e.text); found.push({ key: uid(), p, paid: 0, source: "efactura", status: classify(p), include: true }); }
            catch { /* signature or non-invoice XML inside archive */ }
          }
        } else if (lower.endsWith(".xml")) {
          const p = parseUbl(await f.text());
          found.push({ key: uid(), p, paid: 0, source: "efactura", status: classify(p), include: true });
        } else if (lower.endsWith(".csv")) {
          const [head, ...data] = parseCsv(await f.text());
          const idx = (k: string) => head.findIndex((h) => h.toLowerCase().replace(/\s+/g, "_") === k);
          const col = Object.fromEntries(CSV_HEAD.split(";").map((k) => [k, idx(k)]));
          if (col.client < 0 || col.total < 0) throw new Error("CSV-ul trebuie să aibă cel puțin coloanele „client” și „total”.");
          data.forEach((r, n) => {
            const g = (k: string) => (col[k] >= 0 ? r[col[k]] ?? "" : "");
            const amount = parseAmount(g("total"));
            if (!g("client") || !(amount > 0)) return errs.push(`${f.name}, rândul ${n + 2}: lipsește clientul sau totalul.`);
            const issue = toIso(g("data_emiterii")) || new Date().toISOString().slice(0, 10);
            const p: ParsedInvoice = {
              number: `${g("serie")}${g("numar") || n + 1}`, issueDate: issue, dueDate: toIso(g("scadenta")) || addDays(issue, firm.defaultTermDays), currency: "RON",
              supplier: { name: firm.name, cui: firm.cui, regCom: "", address: "", city: "", email: "", phone: "" },
              customer: { name: g("client"), cui: g("cui").replace(/\D/g, ""), regCom: "", address: "", city: "", email: g("email"), phone: g("telefon") },
              lines: [{ desc: "Conform facturii", qty: 1, unit: "buc", price: amount, vat: 0 }], payable: amount,
            };
            const paid = parseAmount(g("achitat"));
            found.push({ key: uid(), p, paid, source: "import", status: classify(p), include: true });
          });
        } else errs.push(`${f.name}: încarcă fișiere .xml, .zip sau .csv.`);
      } catch (e) {
        errs.push(`${f.name}: ${e instanceof Error ? e.message : "nu am putut citi fișierul."}`);
      }
    }
    setRows((prev) => {
      const seen = new Set(prev.map((r) => r.p.number));
      return [...prev, ...found.map((x) => {
        const status = x.status === "nou" && seen.has(x.p.number) ? "duplicat" : x.status;
        seen.add(x.p.number);
        return { ...x, status, include: status === "nou" };
      })];
    });
    setErrors(errs);
    setBusy(false);
  }

  function commit() {
    const chosen = rows.filter((r) => r.include);
    let created = 0;
    update((ws) => {
      for (const r of chosen) {
        const cuiKey = r.p.customer.cui.replace(/\D/g, "");
        let c: Client | undefined = ws.clients.find((x) => x.firmId === firm.id && ((cuiKey && x.cui.replace(/\D/g, "") === cuiKey) || x.name.toLowerCase() === r.p.customer.name.toLowerCase()));
        if (!c) {
          c = { id: uid(), firmId: firm.id, name: r.p.customer.name || "Client fără nume", cui: cuiKey, regCom: r.p.customer.regCom, address: r.p.customer.address, city: r.p.customer.city,
            email: r.p.customer.email, phone: r.p.customer.phone, contact: "", notes: "", paused: false, createdAt: new Date().toISOString() };
          ws.clients.push(c);
        }
        const { series, number } = splitNumber(r.p.number);
        const lines = r.p.lines.length ? r.p.lines : [{ desc: "Conform facturii", qty: 1, unit: "buc", price: r.p.payable, vat: 0 }];
        ws.invoices.push({
          id: uid(), firmId: firm.id, clientId: c.id, series, number, issueDate: r.p.issueDate, dueDate: r.p.dueDate, lines, notes: "",
          payments: r.paid > 0 ? [{ id: uid(), date: r.p.issueDate, amount: r.paid, method: "Import" }] : [],
          status: "issued", remindersPaused: false, source: r.source, createdAt: new Date().toISOString(),
        });
        created++;
      }
    });
    toast(`${plural(created, "factură importată", "facturi importate")}.`);
    router.push("/app/facturi");
  }

  const toggle = (key: string) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, include: !r.include } : r)));
  const count = rows.filter((r) => r.include).length;

  return (
    <div className="rise">
      <Link href="/app/facturi" className="back"><Icon name="inapoi" size={18} /> Facturi</Link>
      <div className="page-head"><h1>Import facturi</h1></div>

      <label
        className={`dropzone ${drag ? "on" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files); }}
      >
        <input type="file" multiple accept=".xml,.zip,.csv" className="sr-only" onChange={(e) => e.target.files && handle(e.target.files)} />
        <Icon name="import" size={36} />
        <b>{busy ? "Citesc fișierele…" : "Alege fișierele sau trage-le aici"}</b>
        <span>XML sau arhiva ZIP descărcată din SPV (e-Factura), ori un tabel CSV din programul tău.</span>
      </label>
      <p className="muted small" style={{ marginTop: 8 }}>
        Fără coloanele potrivite?{" "}
        <button className="linklike" onClick={() => download("model-import-incasio.csv", CSV_HEAD + "\nTermocom Instal SRL;31245780;plati@exemplu.ro;0722000000;AN;0241;01.11.2026;01.12.2026;12480,00;0")}>Descarcă modelul CSV</button>
      </p>

      {errors.length > 0 && <ul className="error" role="alert" style={{ marginTop: 16, paddingLeft: 18 }}>{errors.map((e) => <li key={e}>{e}</li>)}</ul>}

      {rows.length > 0 && (
        <section className="section" aria-labelledby="pv-t">
          <div className="section-head"><h2 id="pv-t">Verifică înainte de import</h2><button className="linklike" onClick={() => setRows([])}>Golește</button></div>
          <ul className="rows">
            {rows.map((r) => (
              <li key={r.key} className="row" style={{ gridTemplateColumns: "auto 1fr auto" }}>
                <input type="checkbox" checked={r.include} onChange={() => toggle(r.key)} disabled={r.status === "primita"} aria-label={`Importă ${r.p.number}`} style={{ width: 22, height: 22, accentColor: "var(--accent)" }} />
                <span>
                  <span className="row-title">{r.p.customer.name || "Fără nume"}</span>
                  <span className="row-meta" style={{ display: "block" }}>{r.p.number} · emisă {dateRo(r.p.issueDate)} · scadență {dateRo(r.p.dueDate)}</span>
                  {r.status !== "nou" && <span className="tag tag-quiet" style={{ marginTop: 6 }}>{r.status === "duplicat" ? "Există deja" : "Factură primită, nu emisă de tine"}</span>}
                </span>
                <span className="amount">{money(r.p.payable || r.p.lines.reduce((s, l) => s + l.qty * l.price * (1 + l.vat / 100), 0))}</span>
              </li>
            ))}
          </ul>
          <div className="form-actions">
            <button className="btn btn-primary" disabled={!count} onClick={commit}>Importă {plural(count, "factură", "facturi")}</button>
          </div>
        </section>
      )}
    </div>
  );
}

function toIso(s: string) {
  const t = s.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(t)) return t.slice(0, 10);
  const m = t.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : "";
}

/** "12.480,50" (RO) or "12480.50" → 12480.5 */
function parseAmount(s: string) {
  const t = s.replace(/\s|lei|ron/gi, "");
  const n = t.includes(",") ? Number(t.replace(/\./g, "").replace(",", ".")) : Number(t);
  return Number.isFinite(n) ? n : 0;
}
