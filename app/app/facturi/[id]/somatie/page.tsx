"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { addDays, daysOverdue, penalty, totals } from "@/lib/calc";
import { dateRo, money } from "@/lib/format";
import { useActive } from "@/lib/use";
import { Icon } from "@/components/icon";

export default function Somatie() {
  const { id } = useParams<{ id: string }>();
  const { firm, invoices, clientById, today } = useActive();
  const [days, setDays] = useState(5);
  const [withPenalty, setWithPenalty] = useState(true);
  const inv = invoices.find((i) => i.id === id);
  if (!inv) return <div className="empty"><b>Factura nu există.</b></div>;
  const c = clientById.get(inv.clientId);
  const t = totals(inv);
  const late = daysOverdue(inv, today);
  const pen = penalty(t.balance, firm.penaltyRate, late);

  return (
    <>
      <div className="doc-bar no-print" style={{ flexWrap: "wrap" }}>
        <Link href={`/app/facturi/${id}`} className="back"><Icon name="inapoi" size={18} /> Înapoi</Link>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "end" }}>
          <label className="field" style={{ width: 150 }}><span>Termen (zile)</span><input className="input" type="number" min={1} value={days} onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))} /></label>
          <label style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 48 }}><input type="checkbox" checked={withPenalty} onChange={(e) => setWithPenalty(e.target.checked)} style={{ width: 22, height: 22, accentColor: "var(--accent)" }} /> Cu dobândă penalizatoare</label>
          <button className="btn btn-primary" onClick={() => window.print()}><Icon name="print" /> Tipărește / PDF</button>
        </div>
      </div>
      <article className="doc">
        <p><b>{firm.name}</b>{firm.cui && `, CUI ${firm.cui}`}{firm.regCom && `, ${firm.regCom}`}<br />{[firm.address, firm.city].filter(Boolean).join(", ")}</p>
        <p style={{ marginTop: 18 }}>Către: <b>{c?.name}</b>{c?.cui && `, CUI ${c.cui}`}<br />{[c?.address, c?.city].filter(Boolean).join(", ")}</p>
        <p style={{ marginTop: 18 }}>Data: {dateRo(today)}</p>
        <h1 style={{ marginTop: 28, textAlign: "center" }}>SOMAȚIE DE PLATĂ</h1>
        <p style={{ marginTop: 22 }}>
          Prin prezenta, vă aducem la cunoștință că figurați în evidențele noastre cu un debit restant în cuantum de <b>{money(t.balance)}</b>,
          reprezentând contravaloarea facturii seria {inv.series} nr. {inv.number} din data de {dateRo(inv.issueDate)}, scadentă la data de {dateRo(inv.dueDate)},
          neachitată până la data prezentei ({late} zile de întârziere).
        </p>
        {withPenalty && pen > 0 && (
          <p style={{ marginTop: 12 }}>
            Conform Legii nr. 72/2013, pentru întârzierea la plată datorați dobânda legală penalizatoare, calculată la data prezentei la
            <b> {money(pen)}</b> ({String(firm.penaltyRate).replace(".", ",")}% pe an, {late} zile), care continuă să curgă până la achitarea integrală, precum și suma fixă de 40 de euro, în echivalent lei, pentru cheltuielile de recuperare.
          </p>
        )}
        <p style={{ marginTop: 12 }}>
          Vă somăm ca, în termen de <b>{days} zile</b> de la primirea prezentei (până la {dateRo(addDays(today, days))}), să achitați suma datorată în contul
          {firm.iban ? <> IBAN <b>{firm.iban}</b>{firm.bank && `, deschis la ${firm.bank}`}</> : " nostru bancar"}.
        </p>
        <p style={{ marginTop: 12 }}>
          În cazul în care nu veți da curs prezentei somații, ne rezervăm dreptul de a recurge la procedura ordonanței de plată (art. 1014 și urm. Cod procedură civilă)
          sau la alte căi legale de recuperare a creanței, cu toate cheltuielile aferente în sarcina dumneavoastră.
        </p>
        <p style={{ marginTop: 40 }}>Cu stimă,<br /><b>{firm.name}</b><br />Semnătura și ștampila</p>
      </article>
      <p className="muted small no-print" style={{ maxWidth: 820, margin: "16px auto 0" }}>
        Rata dobânzii penalizatoare se schimbă în setări ({String(firm.penaltyRate).replace(".", ",")}% acum). Verifică rata de referință BNR curentă înainte de trimitere. Acesta este un model, nu consultanță juridică.
      </p>
    </>
  );
}
