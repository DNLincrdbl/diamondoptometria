"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, prefersReduced } from "@/lib/gsap";
import { prices, vtPdf } from "@/lib/content";
import { Arrow, Plus } from "./icons";
import Ico from "@/components/Ico";

const fmt = (n: number) => n.toLocaleString("hu-HU").replace(/\u00a0/g, " ");

export default function Pricing({ headless = false }: { headless?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      if (prefersReduced()) return;
      // az árak egyszer felpörögnek, mikor a lista beér
      gsap.utils.toArray<HTMLElement>(".price-val b").forEach((el) => {
        const target = Number(el.dataset.v);
        const o = { v: target * 0.6 };
        gsap.to(o, {
          v: target,
          duration: 1.6,
          ease: "expo.out",
          scrollTrigger: { trigger: ".price-list", start: "top 75%", once: true },
          onUpdate: () => (el.textContent = fmt(Math.round(o.v / 100) * 100)),
        });
      });
      gsap.from(".price-row", {
        y: 30,
        autoAlpha: 0,
        duration: 1.1,
        stagger: 0.06,
        scrollTrigger: { trigger: ".price-list", start: "top 80%", once: true },
      });
    },
    { scope: root },
  );

  const toggle = contextSafe((i: number) => {
    const next = open === i ? null : i;
    const d = prefersReduced() ? 0 : 0.6;
    root.current!.querySelectorAll<HTMLElement>(".price-desc").forEach((el, k) => {
      gsap.to(el, { height: k === next ? "auto" : 0, duration: d, ease: "expo.out" });
    });
    setOpen(next);
  });

  return (
    <section ref={root} id="arak" className={`section pricing${headless ? " headless" : ""}`} aria-labelledby={headless ? undefined : "price-title"} aria-label={headless ? "Vizsgálati díjak" : undefined}>
      <div className="wrap">
        {!headless && (
          <div className="section-head">
            <h2 id="price-title" className="h2">
              Árak
            </h2>
            <p className="lead">Az első komplex vizsgálat 60–90 perc. Szükség szerint szakmai leletet és javaslatot is kap.</p>
          </div>
        )}

        <ul className="price-list">
          {prices.map((p, i) => (
            <li key={p.name} className={`price-row${open === i ? " open" : ""}`}>
              <button className="price-btn" aria-expanded={open === i} aria-controls={`pd-${i}`} onClick={() => toggle(i)}>
                <span className="price-idx">{String(i + 1).padStart(2, "0")}</span>
                <span className="price-name">{p.name}</span>
                <span className="chip price-time"><Ico name="clock" size={18} />{p.time}</span>
                <span className="price-val">
                  <b data-v={p.price} style={{ font: "inherit" }}>
                    {fmt(p.price)}
                  </b>
                  <small>Ft</small>
                </span>
                <span className="price-tog" aria-hidden="true">
                  <Plus />
                </span>
              </button>
              <div id={`pd-${i}`} className="price-desc" role="region" aria-label={`${p.name}: részletek`}>
                <p>{p.desc}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="price-extra">
          <div className="vt-card">
            <div>
              <h3 className="h3">Vision Therapy díjak</h3>
              <p>Terápiás és kontrollalkalmak díjai, 2026.</p>
            </div>
            <a href={vtPdf} className="btn light" target="_blank" rel="noopener">
              Letöltöm a díjtáblát
              <span className="btn-ic">
                <Arrow />
              </span>
            </a>
          </div>
          <p className="price-note">
            A műszeres szűrővizsgálat célja az eltérésekre utaló jelek felismerése. Nem helyettesíti az indokolt szemész szakorvosi
            vizsgálatot; szükség esetén továbbirányítjuk.
          </p>
        </div>
      </div>
    </section>
  );
}
