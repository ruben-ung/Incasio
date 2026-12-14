"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Overprint, PunchCell, TicketStock } from "./ticket";

const steps = [
  { when: "Cu 3 zile înainte de scadență", ch: "E-mail prietenos", msg: "„Vă reamintim că factura AN-0241 are scadența vineri.”" },
  { when: "La 3 zile după scadență", ch: "E-mail", msg: "„Poate s-a pierdut printre e-mailuri: o găsiți atașată.”" },
  { when: "La 10 zile", ch: "SMS", msg: "„Factura AN-0241 de 12.480 lei este restantă de 10 zile.”" },
  { when: "La 20 de zile", ch: "WhatsApp", msg: "„Ne puteți spune când efectuați plata?”" },
  { when: "La 30 de zile", ch: "Somație", msg: "„Vă somăm să achitați suma în termen de 5 zile.”" },
];

export function HeroTicket() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);
      const holes = q(".punch-hole");
      const chads = q(".chad");
      const caps = q(".cap");
      gsap.set(holes, { opacity: 0, scale: 0.2, transformOrigin: "50% 50%" });
      gsap.set(caps, { autoAlpha: 0, y: 14 });
      gsap.set(caps[0], { autoAlpha: 1, y: 0 });
      gsap.set(q(".overprint"), { autoAlpha: 0, scale: 1.35, rotate: -14 });
      gsap.set(q(".paid-note"), { autoAlpha: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: { trigger: q(".punch-track")[0], start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      steps.forEach((_, i) => {
        const at = i * 1;
        if (i > 0) tl.to(caps[i - 1], { autoAlpha: 0, y: -14, duration: 0.3 }, at).to(caps[i], { autoAlpha: 1, y: 0, duration: 0.35 }, at + 0.15);
        tl.to(holes[i], { opacity: 1, scale: 1, duration: 0.18, ease: "back.out(3)" }, at + 0.35)
          .fromTo(chads[i], { autoAlpha: 1, y: 0, x: 0, rotate: 0 }, { y: 220, x: i % 2 ? 40 : -30, rotate: 260, autoAlpha: 0, duration: 0.6, ease: "power2.in" }, at + 0.38);
      });
      tl.to(caps[4], { autoAlpha: 0, y: -14, duration: 0.3 }, 5)
        .to(q(".overprint"), { autoAlpha: 1, scale: 1, rotate: -7, duration: 0.25, ease: "power4.in" }, 5.1)
        .fromTo(q(".ticket"), { x: 0 }, { x: 3, duration: 0.05, yoyo: true, repeat: 3, ease: "none" }, 5.35)
        .to(q(".stub"), { y: 60, rotate: 7, autoAlpha: 0, duration: 0.6, ease: "power2.in" }, 5.5)
        .to(q(".paid-note"), { autoAlpha: 1, duration: 0.3 }, 5.7)
        .to(q(".ticket-amount"), { color: "var(--accent)", duration: 0.2 }, 5.2)
        .to({}, { duration: 0.6 });
      return () => tl.scrollTrigger?.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="hero">
      <div className="punch-track">
        <div className="sticky-stage">
          <article className="ticket" aria-labelledby="hero-title">
            <TicketStock className="ticket-stock" id="hero" bandY={0.42} />
            <div className="ticket-body">
              <p className="serial"><span>BILET DE ÎNCASARE · Nr. 004817</span><span className="serial-ron">RON</span></p>
              <h1 id="hero-title" className="hero-title">Facturile tale, plătite la timp.</h1>
              <p className="hero-lede">Incasio ține evidența fiecărei facturi și le amintește clienților care întârzie, în trepte, până la somație. Când plătesc, se oprește.</p>

              <ol className="punch-col" aria-label="Treptele de reminder">
                {steps.map((s, i) => (
                  <li key={i} className="punch-item">
                    <PunchCell n={i + 1} punched size={52} />
                    <span className="chad" aria-hidden="true" />
                    <span className="punch-legend"><b>{s.when}</b>{s.ch}</span>
                  </li>
                ))}
              </ol>

              <div className="ticket-state">
                <div className="state-line">
                  <span>Factura AN-0241 · Termocom Instal SRL</span>
                  <span className="ticket-amount amount">12.480 lei</span>
                </div>
                <div className="caps" aria-hidden="true">
                  {steps.map((s, i) => (
                    <p key={i} className="cap">
                      <span className="cap-when"><b>{i + 1}</b> {s.when} · {s.ch}</span>
                      <span className="cap-msg">{s.msg}</span>
                    </p>
                  ))}
                  <p className="paid-note"><b>Plătit.</b> Reminderele s-au oprit singure.</p>
                </div>
              </div>

              <div className="validate">
                <Link href="/intra" className="validate-btn">
                  <span>Pornește gratuit</span>
                  <small>fără card</small>
                </Link>
              </div>
            </div>
            <Overprint className="overprint" date="ACHITAT INTEGRAL" />
            <div className="stub" aria-hidden="true">
              <span>CUPON DE CONTROL</span><span>004817</span>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
