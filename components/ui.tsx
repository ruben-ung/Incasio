"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "./icon";
import { invoiceState, stateLabel, type InvoiceState } from "@/lib/calc";
import type { Firm, Invoice, ReminderLog } from "@/lib/types";

/* Toast: one message at a time, global. */
let toastMsg = "";
let toastTimer: ReturnType<typeof setTimeout> | undefined;
const toastSubs = new Set<() => void>();
export function toast(msg: string) {
  toastMsg = msg;
  toastSubs.forEach((f) => f());
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastMsg = ""; toastSubs.forEach((f) => f()); }, 2800);
}
export function Toaster() {
  const msg = useSyncExternalStore((f) => (toastSubs.add(f), () => toastSubs.delete(f)), () => toastMsg, () => "");
  return <div aria-live="polite">{msg && <div className="toast" key={msg}>{msg}</div>}</div>;
}

/* Sheet: bottom drawer on phones, dialog on desktop. Native <dialog> semantics via role + focus trap-lite. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input,select,textarea,button:not(.sheet-close)")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus(); };
  }, [onClose]);
  return (
    <div className="sheet-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="btn btn-quiet sheet-close" onClick={onClose} aria-label="Închide"><Icon name="inchide" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function StateTag({ state }: { state: InvoiceState }) {
  const cls = state === "platita" ? "tag tag-paid" : state === "restanta" ? "tag tag-late" : state === "ciorna" || state === "anulata" ? "tag tag-quiet" : "tag";
  return <span className={cls}>{stateLabel[state]}</span>;
}

export function InvoiceTag({ inv, today }: { inv: Invoice; today: string }) {
  return <StateTag state={invoiceState(inv, today)} />;
}

/** Five little holes: sent steps punched, next step dashed in magenta. */
export function Punches({ firm, inv, logs }: { firm: Firm; inv: Invoice; logs: ReminderLog[] }) {
  const sent = new Set(logs.filter((l) => l.invoiceId === inv.id).map((l) => l.stepId));
  const steps = [...firm.steps].sort((a, b) => a.offsetDays - b.offsetDays);
  const nextIdx = steps.reduce((m, s, i) => (sent.has(s.id) ? i : m), -1) + 1;
  return (
    <span className="punches" role="img" aria-label={`${sent.size} din ${steps.length} remindere trimise`}>
      {steps.map((s, i) => <i key={s.id} className={sent.has(s.id) ? "on" : i === nextIdx ? "next" : ""} />)}
    </span>
  );
}

export function useConfirm() {
  const [pending, setPending] = useState<null | { text: string; run: () => void }>(null);
  const ask = (text: string, run: () => void) => setPending({ text, run });
  const node = pending && (
    <Sheet title="Ești sigur?" onClose={() => setPending(null)}>
      <p style={{ marginBottom: 20 }}>{pending.text}</p>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button className="btn" onClick={() => setPending(null)}>Renunță</button>
        <button className="btn btn-primary" onClick={() => { pending.run(); setPending(null); }}>Da, continuă</button>
      </div>
    </Sheet>
  );
  return { ask, node };
}
