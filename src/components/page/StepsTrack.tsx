"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReduced } from "@/lib/gsap";
import Ico, { type IcoName } from "../Ico";

type Item = { title: string; html: string; icon: IcoName };

/** Folyamat: a lépések mellett görgetésre töltődik a vonal, a bal oldali számláló követi (kontaktlencse). */
export default function StepsTrack({ label, items }: { label?: string; items: Item[] }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = root.current!;
      const counter = el.querySelector<HTMLElement>(".sx-counter b")!;
      const steps = gsap.utils.toArray<HTMLElement>(".sx-step", el);
      steps.forEach((s, i) =>
        ScrollTrigger.create({
          trigger: s,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (t) => {
            s.classList.toggle("on", t.isActive || t.progress === 1);
            if (t.isActive) counter.textContent = String(i + 1).padStart(2, "0");
          },
        }),
      );
      if (prefersReduced()) return;
      gsap.fromTo(el.querySelector(".sx-fill"), { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: el.querySelector(".sx-list"), start: "top 55%", end: "bottom 55%", scrub: 0.4 } });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="sx">
      <div className="sx-aside">
        {label && <h2 className="h2">{label}</h2>}
        <p className="sx-counter" aria-hidden="true">
          <b>01</b>
          <span>/ {String(items.length).padStart(2, "0")}</span>
        </p>
      </div>
      <ol className="sx-list">
        <span className="sx-rail" aria-hidden="true">
          <span className="sx-fill" />
        </span>
        {items.map((it, i) => (
          <li key={it.title} className={`sx-step${i === 0 ? " on" : ""}`}>
            <span className="sx-node">
              <Ico name={it.icon} size={24} />
            </span>
            <div>
              <span className="st-row-n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{it.title}</h3>
              <p dangerouslySetInnerHTML={{ __html: it.html }} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
