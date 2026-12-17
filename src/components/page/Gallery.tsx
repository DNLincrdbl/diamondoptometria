"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReduced } from "@/lib/gsap";
import gallery from "@/lib/gallery.json";
import { Arrow, ArrowLeft, Close } from "../icons";

export default function Gallery() {
  const root = useRef<HTMLElement>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const [idx, setIdx] = useState<number | null>(null);
  const startX = useRef(0);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      gsap.utils.toArray<HTMLElement>(".gal-item").forEach((el) => {
        gsap.from(el, {
          y: 60,
          clipPath: "inset(12% 0% 0% 0% round 26px)",
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          clearProps: "clipPath,transform",
        });
      });
    },
    { scope: root },
  );

  const go = useCallback((d: number) => setIdx((i) => (i === null ? i : (i + d + gallery.length) % gallery.length)), []);

  useEffect(() => {
    const d = dlg.current!;
    if (idx !== null && !d.open) {
      d.showModal();
      window.__lenis?.stop();
      if (!prefersReduced()) gsap.fromTo(d, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" });
    }
    if (idx === null && d.open) {
      d.close();
      window.__lenis?.start();
    }
  }, [idx]);

  useEffect(() => {
    if (idx === null || prefersReduced()) return;
    gsap.fromTo(".lb-img", { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "expo.out" });
  }, [idx]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (idx === null) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [idx, go]);

  const cur = idx !== null ? gallery[idx] : null;

  return (
    <section ref={root} className="section gallery" aria-label="Galéria">
      <div className="wrap">
        <ul className="gal-grid">
          {gallery.map((g, i) => (
            <li key={g.src} className={`gal-item${g.h > g.w ? " tall" : ""}`}>
              <button onClick={() => setIdx(i)} aria-label={`${i + 1}. kép megnyitása`}>
                <Image src={g.src} alt={`Fotó a Diamond Optometria rendelőjéből (${i + 1}/${gallery.length})`} fill sizes="(max-width: 640px) 50vw, 33vw" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <dialog
        ref={dlg}
        className="lightbox"
        aria-label="Képnézegető"
        onCancel={(e) => {
          e.preventDefault();
          setIdx(null);
        }}
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          const dx = e.clientX - startX.current;
          if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
        }}
      >
        {cur && (
          <>
            <div className="lb-stage" onClick={(e) => e.target === e.currentTarget && setIdx(null)}>
              <div className="lb-img" style={{ aspectRatio: `${cur.w} / ${cur.h}` }}>
                <Image src={cur.src} alt="" fill sizes="90vw" />
              </div>
            </div>
            <div className="lb-bar">
              <span className="lb-count">
                {idx! + 1} / {gallery.length}
              </span>
              <div className="slider-nav">
                <button className="round-btn" onClick={() => go(-1)} aria-label="Előző kép">
                  <ArrowLeft />
                </button>
                <button className="round-btn" onClick={() => go(1)} aria-label="Következő kép">
                  <Arrow />
                </button>
                <button className="round-btn" onClick={() => setIdx(null)} aria-label="Bezárás">
                  <Close />
                </button>
              </div>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
