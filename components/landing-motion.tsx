"use client";
import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll motion for the landing page. Content is visible without JS; every tween starts from
 * the visible state's opposite only after this runs, and reduced-motion users get none of it.
 */
export function LandingMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Hero card arrives, then drifts up a little slower than the page: a quiet depth cue.
      gsap.from(".hero-card", { autoAlpha: 0, y: 24, scale: 0.985, duration: 0.8, ease: "expo.out" });
      gsap.from(".hero-copy > *", { autoAlpha: 0, y: 16, duration: 0.7, ease: "expo.out", stagger: 0.07, delay: 0.15 });
      // Drift a little slower than the page: a quiet depth cue.
      gsap.to(".hero-card", {
        y: -36, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 },
      });

      // Section headings and blocks rise in once, batched so neighbours stagger.
      gsap.set("[data-reveal]", { autoAlpha: 0 });
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 88%",
        once: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.08, overwrite: true }),
      });

      // Signature: a progress rail draws through the "Cum funcționează" steps as you scroll.
      const how = document.querySelector<HTMLElement>(".how-wrap");
      if (how) {
        gsap.fromTo(".how-rail-fill", { scaleY: 0 }, {
          scaleY: 1, ease: "none", transformOrigin: "top center",
          scrollTrigger: { trigger: how, start: "top 70%", end: "bottom 60%", scrub: 0.4 },
        });
        how.querySelectorAll<HTMLElement>("li").forEach((li) =>
          ScrollTrigger.create({ trigger: li, start: "top 62%", toggleClass: { targets: li, className: "is-on" } }),
        );
      }

      // Messages arrive one after another, like a real thread.
      gsap.fromTo(".msgs .msg", { autoAlpha: 0, x: 40, rotate: 1.2 }, {
        autoAlpha: 1, x: 0, rotate: 0, duration: 0.7, ease: "back.out(1.4)", stagger: 0.22,
        scrollTrigger: { trigger: ".msgs", start: "top 78%", once: true },
      });

      // Accountant amounts count up from zero.
      document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        const obj = { v: 0 };
        el.textContent = "0 lei";
        gsap.to(obj, {
          v: target, duration: 1.2, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onUpdate: () => { el.textContent = `${Math.round(obj.v).toLocaleString("ro-RO")} lei`; },
        });
      });

      // Pricing cards rise with a small stagger; the recommended one settles last and slightly higher.
      gsap.fromTo(".plan", { autoAlpha: 0, y: 40 }, {
        autoAlpha: 1, y: (i) => (i === 1 ? -6 : 0), duration: 0.8, ease: "expo.out", stagger: 0.1,
        scrollTrigger: { trigger: ".plans", start: "top 80%", once: true },
      });

      // Closing band grows into place.
      gsap.fromTo(".cta-band", { scale: 0.94, borderRadius: 40 }, {
        scale: 1, borderRadius: 20, ease: "none",
        scrollTrigger: { trigger: ".cta-band", start: "top bottom", end: "top 55%", scrub: 0.5 },
      });
    });

    return () => mm.revert();
  }, []);
  return null;
}
