"use client";
import Link from "next/link";
import { aging, daysBetween, daysOverdue, invoiceState, totals } from "@/lib/calc";
import { dateRo, money, moneyShort, plural } from "@/lib/format";
import { channelLabel } from "@/lib/reminders";
import { useActive } from "@/lib/use";
import { Icon } from "@/components/icon";
import { TicketStock } from "@/components/ticket";
import { Punches } from "@/components/ui";

export default function Panou() {
  const { firm, invoices, clientById, due, today, logs } = useActive();
  const open = invoices.filter((i) => i.status === "issued" && totals(i).balance > 0);
  const late = open.filter((i) => invoiceState(i, today) === "restanta").sort((a, b) => daysOverdue(b, today) - daysOverdue(a, today));
  const owed = open.reduce((s, i) => s + totals(i).balance, 0);
  const lateSum = late.reduce((s, i) => s + totals(i).balance, 0);
  const ag = aging(invoices, today);
  const buckets = [
    { k: "În termen", v: ag.current, c: "var(--rule-soft)" },
    { k: "1–30 zile", v: ag.d30, c: "#b9a9b3" },
    { k: "31–60", v: ag.d60, c: "#c77aa2" },
    { k: "61–90", v: ag.d90, c: "#c8448a" },
    { k: "90+", v: ag.over90, c: "var(--accent)" },
  ];
  // Money expected soon: open invoices whose due date falls in the next 7 / 30 days.
  const soon = (days: number) => open.filter((i) => { const d = daysBetween(today, i.dueDate); return d >= 0 && d <= days; });
  const next7 = soon(7), next30 = soon(30);
  const payments = invoices
    .flatMap((i) => i.payments.map((p) => ({ p, i })))
    .sort((a, b) => b.p.date.localeCompare(a.p.date))
    .slice(0, 4);

  if (invoices.length === 0) {
    return (
      <div className="rise">
        <div className="page-head"><h1>Bun venit.</h1></div>
        <div className="empty">
          <b>Încă nu ai nicio factură aici.</b>
          <span>Adaugă prima factură sau încarcă XML-urile din e-Factura. Restul îl face Incasio.</span>
          <div className="actions-bar">
            <Link href="/app/facturi/noua" className="btn btn-primary"><Icon name="plus" /> Factură nouă</Link>
            <Link href="/app/import" className="btn"><Icon name="import" /> Importă din e-Factura</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rise">
      <section className="owed" aria-labelledby="owed-t">
        <TicketStock className="ticket-stock" id="owed" bandY={0.3} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: -1 }} />
        <p className="serial"><span>DE ÎNCASAT · {firm.name.toUpperCase()}</span><span>{dateRo(today)}</span></p>
        <h1 id="owed-t" className="sr-only">Panou</h1>
        <div className="owed-amount">{moneyShort(owed)}</div>
        <div className="owed-sub">
          <span><b>{moneyShort(lateSum)}</b> restanți</span>
          <span><b>{late.length}</b> {late.length === 1 ? "factură întârziată" : "facturi întârziate"}</span>
          <span><b>{due.length}</b> {due.length === 1 ? "reminder de trimis azi" : "remindere de trimis azi"}</span>
        </div>
        <div className="aging-bar" aria-hidden="true">
          {buckets.map((b) => owed > 0 && b.v > 0 && <i key={b.k} style={{ width: `${(b.v / owed) * 100}%`, background: b.c }} />)}
        </div>
        <div className="aging">
          {buckets.map((b) => <div key={b.k}><span>{b.k}</span><b>{moneyShort(b.v)}</b></div>)}
        </div>
      </section>

      <div className="actions-bar">
        <Link href="/app/facturi/noua" className="btn btn-primary"><Icon name="plus" /> Factură nouă</Link>
        <Link href="/app/import" className="btn"><Icon name="import" /> Import</Link>
        <Link href="/app/contabil" className="btn btn-quiet"><Icon name="contabil" /> Toate firmele</Link>
      </div>

      <section className="section" aria-labelledby="azi-t">
        <div className="section-head">
          <h2 id="azi-t">De trimis azi</h2>
          {due.length > 0 && <Link href="/app/remindere">Vezi toate ({due.length})</Link>}
        </div>
        {due.length === 0 ? (
          <div className="empty"><b>Nimic de trimis azi.</b><span>Când o factură ajunge la o treaptă, apare aici.</span></div>
        ) : (
          <ul className="rows">
            {due.slice(0, 3).map((d) => (
              <li key={d.invoice.id}>
                <Link href="/app/remindere" className="row">
                  <span className="row-title">{d.client.name}</span>
                  <span className="amount">{money(totals(d.invoice).balance)}</span>
                  <span className="row-meta">{channelLabel[d.step.channel]} · {d.lateDays > 0 ? `restantă de ${plural(d.lateDays, "zi", "zile")}` : `scadentă pe ${dateRo(d.invoice.dueDate)}`}</span>
                  <Punches firm={firm} inv={d.invoice} logs={logs} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section" aria-labelledby="urm-t">
        <div className="section-head"><h2 id="urm-t">Urmează să încasezi</h2></div>
        <dl className="forecast">
          <div><dt>În 7 zile</dt><dd className="amount">{moneyShort(next7.reduce((s, i) => s + totals(i).balance, 0))}</dd><dd className="muted small">{plural(next7.length, "factură", "facturi")}</dd></div>
          <div><dt>În 30 de zile</dt><dd className="amount">{moneyShort(next30.reduce((s, i) => s + totals(i).balance, 0))}</dd><dd className="muted small">{plural(next30.length, "factură", "facturi")}</dd></div>
          <div><dt>Restant acum</dt><dd className="amount" style={{ color: "var(--warn)" }}>{moneyShort(lateSum)}</dd><dd className="muted small">{plural(late.length, "factură", "facturi")}</dd></div>
        </dl>
      </section>

      <section className="section" aria-labelledby="vechi-t">
        <div className="section-head"><h2 id="vechi-t">Cele mai vechi restanțe</h2><Link href="/app/facturi?f=restante">Toate</Link></div>
        {late.length === 0 ? (
          <div className="empty"><b>Nicio factură restantă.</b><span>Toți clienții sunt la zi.</span></div>
        ) : (
          <ul className="rows">
            {late.slice(0, 5).map((i) => (
              <li key={i.id}>
                <Link href={`/app/facturi/${i.id}`} className="row">
                  <span className="row-title">{clientById.get(i.clientId)?.name ?? "Client șters"}</span>
                  <span className="amount">{money(totals(i).balance)}</span>
                  <span className="row-meta">{i.series}-{i.number} · {plural(daysOverdue(i, today), "zi", "zile")} întârziere</span>
                  <Punches firm={firm} inv={i} logs={logs} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {payments.length > 0 && (
        <section className="section" aria-labelledby="plati-t">
          <div className="section-head"><h2 id="plati-t">Ultimele încasări</h2></div>
          <ul className="rows">
            {payments.map(({ p, i }) => (
              <li key={p.id}>
                <Link href={`/app/facturi/${i.id}`} className="row">
                  <span className="row-title">{clientById.get(i.clientId)?.name}</span>
                  <span className="amount" style={{ color: "var(--accent)" }}>+{money(p.amount)}</span>
                  <span className="row-meta">{dateRo(p.date)} · {i.series}-{i.number}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
