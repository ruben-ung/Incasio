"use client";
import { fill, channelLabel, toneLabel } from "@/lib/reminders";
import { phoneIntl, uid } from "@/lib/format";
import { update } from "@/lib/store";
import type { Channel, Client, Firm, Invoice, Step } from "@/lib/types";
import { Icon } from "./icon";
import { Sheet, toast } from "./ui";

export function messageLink(channel: Channel, client: Client, subject: string, body: string) {
  if (channel === "email") return client.email ? `mailto:${client.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : "";
  const ph = phoneIntl(client.phone);
  if (!ph) return "";
  if (channel === "sms") return `sms:+${ph}?&body=${encodeURIComponent(body)}`;
  return `https://wa.me/${ph}?text=${encodeURIComponent(body)}`;
}

export function logSent(inv: Invoice, step: Step, channel: Channel, to: string) {
  update((ws) => void ws.logs.push({ id: uid(), invoiceId: inv.id, stepId: step.id, channel, to, sentAt: new Date().toISOString() }));
}

export function SendSheet({ firm, client, inv, step, today, onClose }: { firm: Firm; client: Client; inv: Invoice; step: Step; today: string; onClose: () => void }) {
  const subject = fill(step.subject, firm, client, inv, today);
  const body = fill(step.body, firm, client, inv, today);
  const channels: Channel[] = [step.channel, ...(["email", "sms", "whatsapp"] as Channel[]).filter((c) => c !== step.channel)];

  const send = (ch: Channel) => {
    const href = messageLink(ch, client, subject, body);
    logSent(inv, step, ch, ch === "email" ? client.email : client.phone);
    toast(`Reminder marcat ca trimis (${channelLabel[ch]}).`);
    onClose();
    if (href) window.open(href, ch === "whatsapp" ? "_blank" : "_self");
  };

  return (
    <Sheet title={`${toneLabel[step.tone]} · ${client.name}`} onClose={onClose}>
      <div className="preview">
        {step.channel === "email" && subject && <span className="subj">{subject}</span>}
        {body}
      </div>
      <p className="muted small" style={{ margin: "12px 0" }}>Mesajul se deschide în aplicația ta de {channelLabel[step.channel].toLowerCase()}, completat. Verifici și apeși Trimite.</p>
      <div className="q-actions">
        {channels.map((ch, i) => {
          const ok = !!messageLink(ch, client, subject, body);
          return (
            <button key={ch} className={`btn ${i === 0 ? "btn-primary" : ""}`} disabled={!ok} onClick={() => send(ch)} title={ok ? undefined : ch === "email" ? "Clientul nu are e-mail" : "Clientul nu are telefon"}>
              <Icon name={ch === "email" ? "email" : ch} /> {channelLabel[ch]}
            </button>
          );
        })}
        <button className="btn btn-quiet" onClick={() => { navigator.clipboard?.writeText(step.channel === "email" ? `${subject}\n\n${body}` : body); toast("Text copiat."); }}>
          <Icon name="copie" /> Copiază
        </button>
        <button className="btn btn-quiet" onClick={() => { logSent(inv, step, step.channel, ""); toast("Marcat ca trimis."); onClose(); }}>
          <Icon name="check" /> L-am trimis deja
        </button>
      </div>
    </Sheet>
  );
}
