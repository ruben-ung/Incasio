import { Icon, type IconName } from "./icon";
import "./timeline.css";

export type TimelineStep = { channel: "email" | "sms" | "whatsapp"; label: string; when: string; state: "sent" | "next" | "todo"; note?: string };

const channelIcon: Record<TimelineStep["channel"], IconName> = { email: "email", sms: "sms", whatsapp: "whatsapp" };

/** Vertical reminder timeline: sent steps checked, next step ringed, later steps muted. */
export function StepsTimeline({ steps, className = "" }: { steps: TimelineStep[]; className?: string }) {
  return (
    <ol className={`timeline ${className}`}>
      {steps.map((s, i) => (
        <li key={i} className={`tl-step tl-${s.state}`}>
          <span className="tl-dot" aria-hidden="true">{s.state === "sent" && <Icon name="check" size={14} />}</span>
          <span className="tl-body">
            <span className="tl-label"><Icon name={channelIcon[s.channel]} size={18} /><span>{s.label} <span className="tl-when">· {s.when}</span></span></span>
            <span className="tl-state">{s.state === "sent" && <Icon name="check" size={14} />}{s.note ?? (s.state === "sent" ? "Trimis" : s.state === "next" ? "Urmează" : "În așteptare")}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
