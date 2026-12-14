"use client";
import { useRouter } from "next/navigation";
import { daysOverdue, invoiceState, todayISO, totals } from "@/lib/calc";
import { money, plural, uid } from "@/lib/format";
import { dueReminders } from "@/lib/reminders";
import { blankFirm } from "@/lib/demo";
import { update, useWorkspace } from "@/lib/store";
import { Icon } from "@/components/icon";
import { toast } from "@/components/ui";

export default function Contabil() {
  const ws = useWorkspace()!;
  const router = useRouter();
  const today = todayISO();

  const firms = ws.firms.map((f) => {
    const inv = ws.invoices.filter((i) => i.firmId === f.id && i.status === "issued");
    const clients = ws.clients.filter((c) => c.firmId === f.id);
    const late = inv.filter((i) => invoiceState(i, today) === "restanta");
    return {
      f,
      owed: inv.reduce((s, i) => s + totals(i).balance, 0),
      lateSum: late.reduce((s, i) => s + totals(i).balance, 0),
      late: late.length,
      oldest: late.reduce((m, i) => Math.max(m, daysOverdue(i, today)), 0),
      due: dueReminders(f, inv, clients, ws.logs, today).length,
    };
  }).sort((a, b) => b.lateSum - a.lateSum);
  const total = firms.reduce((s, x) => s + x.lateSum, 0);

  const open = (id: string, to = "/app") => { update((w) => void (w.activeFirmId = id)); router.push(to); };

  return (
    <div className="rise">
      <div className="page-head">
        <h1>Toate firmele</h1>
        <div className="actions">
          <button className="btn btn-primary btn-sm" onClick={() => {
            const id = uid();
            update((w) => { w.firms.push(blankFirm(id, "Firmă nouă SRL")); w.activeFirmId = id; });
            toast("Firmă adăugată. Completează datele ei.");
            router.push("/app/setari");
          }}><Icon name="plus" /> Adaugă firmă</button>
        </div>
      </div>
      <p className="muted" style={{ marginBottom: 16 }}>
        {plural(firms.length, "firmă", "firme")} · <b style={{ color: "var(--ink)" }}>{money(total)}</b> restanți în total. Ordonate după cât au de recuperat.
      </p>
      <ul className="rows">
        {firms.map(({ f, owed, lateSum, late, oldest, due }) => (
          <li key={f.id}>
            <button className="row" onClick={() => open(f.id)}>
              <span className="row-title">{f.name}{f.id === ws.activeFirmId && <span className="muted small"> · deschisă acum</span>}</span>
              <span className="amount">{money(lateSum)}</span>
              <span className="row-meta">
                {late ? `${plural(late, "factură restantă", "facturi restante")} · cea mai veche de ${plural(oldest, "zi", "zile")}` : "Nicio restanță"}
                {` · de încasat în total ${money(owed)}`}
              </span>
              {oldest > 30 ? <span className="tag tag-late">Somație</span> : due ? <span className="tag">{plural(due, "reminder azi", "remindere azi")}</span> : <span className="tag tag-quiet">La zi</span>}
            </button>
          </li>
        ))}
      </ul>
      <section className="section">
        <div className="banner">
          <b>Programul pentru contabili</b>
          <span>Panoul e gratuit. Pentru fiecare firmă care se abonează la recomandarea ta primești lunar 20–30% din abonamentul ei.</span>
        </div>
      </section>
    </div>
  );
}
