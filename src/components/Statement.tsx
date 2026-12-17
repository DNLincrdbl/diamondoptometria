"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP, prefersReduced } from "@/lib/gsap";

export default function Statement() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReduced()) return;
      const el = root.current!.querySelector<HTMLElement>(".big")!;
      SplitText.create(el, {
        type: "words",
        wordsClass: "w",
        autoSplit: true,
        onSplit: (self) =>
          gsap.to(self.words, {
            opacity: 1,
            stagger: 0.12,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 42%", scrub: true },
          }),
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="statement" aria-label="A látás és a tanulás" data-nav-dark>
      <div className="wrap">
        <p className="big">
          Tanulás közben az információk <em>70–80%-a</em> a szemen keresztül érkezik.
        </p>
        <div className="statement-foot">
          <p>
            Sok gyermek látásélessége 100%, mégis nehezen olvas. Ha a két szem nem dolgozik jól együtt, az az olvasásban, az
            írásban és a figyelemben is megmutatkozik. Ezt mérjük, és célzottan fejlesztjük.
          </p>
        </div>
      </div>
    </section>
  );
}
