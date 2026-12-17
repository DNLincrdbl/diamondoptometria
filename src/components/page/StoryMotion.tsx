"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReduced } from "@/lib/gsap";

/** Az aloldalak mozgása egy helyen: kártyák beúsznak, a felvezetők szóról szóra előjönnek,
 *  a képek kinyílnak, a számok felpörögnek, az idővonal vonala kirajzolódik. */
export default function StoryMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReduced()) return;
      const el = root.current!;

      const rv = gsap.utils.toArray<HTMLElement>("[data-rv]", el);
      gsap.set(rv, { autoAlpha: 0, y: 36 });
      ScrollTrigger.batch(rv, {
        start: "top 88%",
        once: true,
        onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease: "expo.out", overwrite: true }),
      });

      gsap.utils.toArray<HTMLElement>("[data-words]", el).forEach((p) => {
        const split = SplitText.create(p, { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.16 },
          { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 45%", scrub: 0.6 } },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-clip]", el).forEach((f) => {
        const img = f.querySelector("img");
        gsap.fromTo(f, { clipPath: "inset(18% 8% 18% 8% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "expo.out", duration: 1.6, scrollTrigger: { trigger: f, start: "top 85%", once: true } });
        if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } });
      });

      gsap.utils.toArray<HTMLElement>("[data-count]", el).forEach((b) => {
        const to = Number(b.dataset.count);
        if (!to || to < 10) return;
        const from = to > 1900 ? to - 40 : 0;
        const o = { v: from };
        b.textContent = String(from);
        gsap.to(o, { v: to, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: b, start: "top 88%", once: true }, onUpdate: () => (b.textContent = String(Math.round(o.v))) });
      });

      gsap.utils.toArray<HTMLElement>("[data-line]", el).forEach((t) => {
        gsap.fromTo(t, { "--line": 0 }, { "--line": 1, ease: "none", scrollTrigger: { trigger: t, start: "top 75%", end: "bottom 60%", scrub: 0.6 } });
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="story">
      {children}
    </div>
  );
}
