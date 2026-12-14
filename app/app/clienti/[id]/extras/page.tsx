"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { daysOverdue, totals } from "@/lib/calc";
import { dateRo, money } from "@/lib/format";
import { useActive } from "@/lib/use";
import { Icon } from "@/components/icon";

/** Statement of account: every open invoice for one client, ready to print or send. */
export default function Extras() {
  const { id } = useParams<{ id: string }>();
  const { firm, clients, invoices, today } = useActive();
  const c = clients.find((x) => x.id === id);
  if (!c) return <div className="empty"><b>Clientul nu există.</b></div>;
  const open = invoices
    .filter((i) => i.clientId === c.id && i.status === "issued" && totals(i).balance > 0)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const sum = open.reduce((s, i) => s + totals(i).balance, 0);

  return (
    <>
      <div className="doc-bar no-print">
        <Link href={`/app/clienti/${c.id}`} className="back"><Icon name="inapoi" size={18} /> {c.name}</Link>
        <button className="btn btn-primary" onClick={() => window.print()}><Icon name="print" /> Tipărește / PDF</button>
      </div>
      <article className="doc">
        <p><b>{firm.name}</b>{firm.cui && `, CUI ${firm.cui}`}</p>
        <h1 style={{ marginTop: 24 }}>Extras de cont</h1>
        <p>Către <b>{c.name}</b>{c.cui && `, CUI ${c.cui}`} · la data de {dateRo(today)}</p>
        {open.length === 0 ? (
          <p style={{ marginTop: 24 }}>Nu există facturi neachitate. Vă mulțumim!</p>
        ) : (
          <>
            <div className="table-wrap"><table>
              <thead><tr><th>Factura</th><th>Emisă</th><th>Scadența</th><th className="n">Total</th><th className="n">Achitat</th><th className="n">Rest</th><th className="n">Zile întârziere</th></tr></thead>
              <tbody>
                {open.map((i) => {
                  const t = totals(i);
                  return (
                    <tr key={i.id}>
                      <td>{i.series}-{i.number}</td><td>{dateRo(i.issueDate)}</td><td>{dateRo(i.dueDate)}</td>
                      <td className="n">{money(t.gross)}</td><td className="n">{money(t.paid)}</td><td className="n">{money(t.balance)}</td><td className="n">{daysOverdue(i, today) || "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table></div>
            <div className="sum"><b>Total de plată: {money(sum)}</b>{firm.iban && <span>IBAN {firm.iban}{firm.bank ? ` · ${firm.bank}` : ""}</span>}</div>
          </>
        )}
        <p style={{ marginTop: 28, color: "#555" }}>Dacă ați efectuat deja plata, vă rugăm să ignorați acest extras și să ne trimiteți dovada plății.</p>
      </article>
    </>
  );
}
