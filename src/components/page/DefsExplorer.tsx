"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, prefersReduced } from "@/lib/gsap";
import Ico, { type IcoName } from "../Ico";

type Item = { title: string; html: string; icon: IcoName };

/** Választó: a bal oldali listából kiválasztott típus leírása nagyban jelenik meg (speciális szemüvegek). */
export default function DefsExplorer({ label, items }: { label?: string; items: Item[] }) {
  const [on, setOn] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReduced()) return;
      gsap.fromTo(panel.current!.querySelectorAll(".dx-anim"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.06, ease: "expo.out" });
    },
    { dependencies: [on], scope: panel },
  );
  const cur = items[on];
  return (
    <div className="dx">
      {label && <h2 className="h2 dx-label">{label}</h2>}
      <div className="dx-grid">
        <div className="dx-list" role="tablist" aria-label={label ?? "Típusok"}>
          {items.map((it, i) => (
            <button
              key={it.title}
              role="tab"
              id={`dx-tab-${i}`}
              aria-selected={on === i}
              aria-controls="dx-panel"
              className={on === i ? "on" : undefined}
              onClick={() => setOn(i)}
              onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setOn(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                  e.preventDefault();
                  const n = (i + 1) % items.length;
                  setOn(n);
                  document.getElementById(`dx-tab-${n}`)?.focus();
                }
                if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  const n = (i - 1 + items.length) % items.length;
                  setOn(n);
                  document.getElementById(`dx-tab-${n}`)?.focus();
                }
              }}
            >
              <span className="st-row-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="dx-t">{it.title}</span>
              <Ico name={it.icon} size={22} />
            </button>
          ))}
        </div>
        <div ref={panel} id="dx-panel" role="tabpanel" aria-labelledby={`dx-tab-${on}`} className="dx-panel" aria-live="polite">
          <span className="dx-big dx-anim" aria-hidden="true">
            <Ico name={cur.icon} size={120} />
          </span>
          <h3 className="dx-anim">{cur.title}</h3>
          <p className="dx-anim" dangerouslySetInnerHTML={{ __html: cur.html }} />
          <span className="dx-count dx-anim">
            {String(on + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  );
}
