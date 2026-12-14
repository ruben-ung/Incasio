"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { lineNet, lineVat, totals } from "@/lib/calc";
import { dateRo, money, num } from "@/lib/format";
import { useActive } from "@/lib/use";
import { Icon } from "@/components/icon";

export default function Tiparire() {
  const { id } = useParams<{ id: string }>();
  const { firm, invoices, clientById } = useActive();
  const inv = invoices.find((i) => i.id === id);
  if (!inv) return <div className="empty"><b>Factura nu există.</b></div>;
  const c = clientById.get(inv.clientId);
  const t = totals(inv);
  return (
    <>
      <div className="doc-bar no-print">
        <Link href={`/app/facturi/${id}`} className="back"><Icon name="inapoi" size={18} /> Înapoi</Link>
        <button className="btn btn-primary" onClick={() => window.print()}><Icon name="print" /> Tipărește / PDF</button>
      </div>
      <article className="doc">
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "start" }}>
          <div><h1>FACTURĂ</h1><p>Seria <b>{inv.series}</b> nr. <b>{inv.number}</b></p></div>
          <div style={{ textAlign: "right" }}><p>Data emiterii: <b>{dateRo(inv.issueDate)}</b></p><p>Scadența: <b>{dateRo(inv.dueDate)}</b></p></div>
        </div>
        <div className="parties">
          <div>
            <h3>FURNIZOR</h3>
            <p><b>{firm.name}</b></p>
            {firm.cui && <p>CUI: {firm.vatPayer ? "RO" : ""}{firm.cui}</p>}
            {firm.regCom && <p>Reg. Com.: {firm.regCom}</p>}
            {(firm.address || firm.city) && <p>{[firm.address, firm.city].filter(Boolean).join(", ")}</p>}
            {firm.iban && <p>IBAN: {firm.iban}{firm.bank ? ` · ${firm.bank}` : ""}</p>}
          </div>
          <div>
            <h3>CLIENT</h3>
            <p><b>{c?.name}</b></p>
            {c?.cui && <p>CUI: {c.cui}</p>}
            {c?.regCom && <p>Reg. Com.: {c.regCom}</p>}
            {(c?.address || c?.city) && <p>{[c?.address, c?.city].filter(Boolean).join(", ")}</p>}
          </div>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>#</th><th>Denumire</th><th>UM</th><th className="n">Cant.</th><th className="n">Preț</th><th className="n">Valoare</th><th className="n">TVA</th></tr></thead>
          <tbody>
            {inv.lines.map((l, i) => (
              <tr key={i}><td>{i + 1}</td><td>{l.desc}</td><td>{l.unit}</td><td className="n">{num(l.qty)}</td><td className="n">{num(l.price)}</td><td className="n">{num(lineNet(l))}</td><td className="n">{num(lineVat(l))} ({l.vat}%)</td></tr>
            ))}
          </tbody>
        </table></div>
        <div className="sum">
          <span>Total fără TVA: {money(t.net)}</span>
          <span>TVA: {money(t.vat)}</span>
          <b>Total de plată: {money(t.gross)}</b>
          {t.paid > 0 && <span>Achitat: {money(t.paid)} · Rest: {money(t.balance)}</span>}
        </div>
        {inv.notes && <p style={{ marginTop: 20 }}>{inv.notes}</p>}
        <p style={{ marginTop: 28, color: "#555" }}>Document generat cu Incasio. Factura fiscală se transmite prin sistemul național RO e-Factura.</p>
      </article>
    </>
  );
}
