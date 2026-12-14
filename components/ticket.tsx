// Authored "ticket stock" illustration system: card stock, guilloche, punched holes, perforation, magenta overprint.
import type { CSSProperties } from "react";

function guilloche(w: number, h: number, waves: number, amp: number, phase: number) {
  const pts: string[] = [];
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const x = (w * i) / steps;
    const t = (i / steps) * Math.PI * 2 * waves + phase;
    const y = h / 2 + Math.sin(t) * amp * (0.62 + 0.38 * Math.sin(t / 3.1 + phase));
    pts.push(`${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join("");
}

/** Full-bleed stock texture behind ticket content. Pure decoration. */
export function TicketStock({ id = "stk", bandY = 0.5, className, style }: { id?: string; bandY?: number; className?: string; style?: CSSProperties }) {
  const W = 400, H = 100;
  const lines = Array.from({ length: 9 }, (_, i) => guilloche(W, H, 5 + (i % 3), 18 + i * 3.2, i * 0.7));
  return (
    <svg className={className} style={style} viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id={`${id}-fibre`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="7" result="n" />
          <feColorMatrix in="n" values="0 0 0 0 0.07  0 0 0 0 0.09  0 0 0 0 0.07  0 0 0 0.11 0" />
        </filter>
        <filter id={`${id}-fleck`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="turbulence" baseFrequency="0.012 0.4" numOctaves="2" seed="3" />
          <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.56  0 0 0 0 0.49  0 0 0 0.9 -0.62" />
        </filter>
        <pattern id={`${id}-micro`} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 3h6" stroke="#c5cfc1" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="400" height="700" fill="var(--stock)" />
      <rect width="400" height="700" fill={`url(#${id}-micro)`} opacity="0.55" />
      <g transform={`translate(0 ${700 * bandY - 50})`} fill="none" stroke="#b6c2b1" strokeWidth="0.7">
        {lines.map((d, i) => <path key={i} d={d} opacity={0.5 + (i % 3) * 0.17} />)}
      </g>
      <g transform={`translate(0 ${700 * bandY + 170}) scale(1 0.6)`} fill="none" stroke="#c3cdbf" strokeWidth="0.6">
        {lines.slice(0, 5).map((d, i) => <path key={i} d={d} />)}
      </g>
      <rect width="400" height="700" filter={`url(#${id}-fleck)`} opacity="0.35" />
      <rect width="400" height="700" filter={`url(#${id}-fibre)`} />
    </svg>
  );
}

/** One punch cell: number printed in the corner, dashed target in the middle, real hole when punched (inner shadow = the one depth cue). */
export function PunchCell({ n, punched, size = 56 }: { n: number; punched: boolean; size?: number }) {
  const h = size * 1.2;
  const r = size * 0.22;
  const cx = size / 2, cy = h * 0.58;
  return (
    <svg width={size} height={h} viewBox={`0 0 ${size} ${h}`} className="punch-cell" data-punched={punched || undefined} aria-hidden="true">
      <defs>
        <radialGradient id={`hole-${n}-${size}`} cx="0.64" cy="0.68" r="0.72">
          <stop offset="0.5" stopColor="var(--ground)" />
          <stop offset="1" stopColor="#9aa596" />
        </radialGradient>
      </defs>
      <rect x="0.5" y="0.5" width={size - 1} height={h - 1} fill="none" stroke="var(--ink)" strokeWidth="1" />
      <text x="6" y="19" fontSize="16" fontWeight="800" fill="var(--ink)" style={{ fontStretch: "70%" }}>{n}</text>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--ink-3)" strokeWidth="1" strokeDasharray="2.5 3" />
      <g className="punch-hole" style={{ opacity: punched ? 1 : 0 }}>
        <circle cx={cx} cy={cy} r={r + 1.4} fill="#7f8a7b" opacity="0.28" />
        <circle cx={cx} cy={cy} r={r} fill={`url(#hole-${n}-${size})`} />
        <path d={`M${cx - r * 0.85} ${cy - r * 0.3} A${r} ${r} 0 0 1 ${cx + r * 0.3} ${cy - r * 0.86}`} stroke="#6f7a6b" strokeWidth="1.2" fill="none" opacity="0.55" />
      </g>
    </svg>
  );
}

/** Magenta overprint stamp with ink spread and slight misregistration. */
export function Overprint({ label = "ÎNCASAT", date, className, style }: { label?: string; date?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 320 130" aria-hidden="true">
      <defs>
        <filter id="ink-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11" result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="2.6" />
        </filter>
        <mask id="ink-wear">
          <rect width="320" height="130" fill="#fff" />
          <filter id="wear-f"><feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="2" seed="5" /><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3 1.6" /></filter>
          <rect width="320" height="130" filter="url(#wear-f)" fill="#000" />
        </mask>
      </defs>
      <g fill="none" stroke="var(--accent)" opacity="0.28" transform="translate(2.5 1.5)">
        <rect x="6" y="6" width="308" height="118" strokeWidth="5" />
      </g>
      <g mask="url(#ink-wear)" filter="url(#ink-rough)" fill="var(--accent)" stroke="var(--accent)">
        <rect x="6" y="6" width="308" height="118" strokeWidth="5" fill="none" />
        <rect x="16" y="16" width="288" height="98" strokeWidth="1.5" fill="none" />
        <text x="160" y="80" textAnchor="middle" fontSize="62" fontWeight="900" stroke="none" style={{ fontStretch: "75%", letterSpacing: "0.02em" }}>
          {label}
        </text>
        {date && (
          <text x="160" y="104" textAnchor="middle" fontSize="16" fontWeight="700" stroke="none" style={{ letterSpacing: "0.18em" }}>
            {date}
          </text>
        )}
      </g>
    </svg>
  );
}

/** Perforated tear line with half-circle notches at both edges. */
export function Perforation({ className }: { className?: string }) {
  return (
    <div className={`perf ${className ?? ""}`} aria-hidden="true">
      <span className="perf-notch perf-l" />
      <span className="perf-line" />
      <span className="perf-notch perf-r" />
    </div>
  );
}
