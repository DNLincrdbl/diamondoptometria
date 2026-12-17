"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, prefersReduced } from "@/lib/gsap";
import { timeline } from "@/lib/content";
import Ico from "@/components/Ico";

/** compact: a főoldali változat (link a teljes bemutatkozásra); különben csak az idővonal. */
export default function Specialist({ compact = true }: { compact?: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      const vertical = window.matchMedia("(max-width: 960px)").matches;
      gsap.to(".timeline-track i", {
        [vertical ? "scaleY" : "scaleX"]: 1,
        ease: "none",
        scrollTrigger: { trigger: ".timeline", start: "top 85%", end: "bottom 55%", scrub: true },
      });
      gsap.utils.toArray<HTMLElement>(".timeline li").forEach((li, i, all) => {
        gsap.from(li, {
          autoAlpha: 0.15,
          duration: 0.8,
          scrollTrigger: {
            trigger: ".timeline",
            start: () => `top+=${(i / all.length) * 100}% 80%`,
            toggleActions: "play none none reverse",
          },
        });
      });
    },
    { scope: root },
  );

  const list = (
    <div className="timeline">
      <span className="timeline-track" aria-hidden="true">
        <i />
      </span>
      <ol>
        {timeline.map((t) => (
          <li key={t.year}>
            <b>{t.year}</b>
            <span>{t.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );

  if (!compact) {
    return (
      <section ref={root} className="section spec-timeline" aria-labelledby="path-title">
        <div className="wrap">
          <h2 id="path-title" className="h2">
            Szakmai út
          </h2>
          {list}
        </div>
      </section>
    );
  }

  return (
    <section ref={root} id="szakember" className="section" aria-labelledby="spec-title">
      <div className="wrap">
        <div className="spec-grid">
          <div className="spec-photo">
            <Image src="/img/ildiko.jpg" alt="Dombrády Ildikó optometrista portréja" fill sizes="350px" />
          </div>
          <div className="spec-copy">
            <h2 id="spec-title" className="h2">
              Dombrády Ildikó OD.
            </h2>
            <p className="lead">
              Optometrista, neurooptometriai és Vision Therapy szakember. Fő területe a gyermekoptometria, a tompalátás
              rehabilitációja és az olvasáshoz szükséges szemmozgások fejlesztése.
            </p>
            <div className="spec-badges">
              <span className="chip"><Ico name="school" />OVDRA–COVD képzés, USA</span>
              <span className="chip"><Ico name="globe" />World Council of Optometry tag</span>
              <span className="chip"><Ico name="track" />LUMA eye-tracking</span>
            </div>
            <Link href="/dombrady-ildiko-od---neurooptometria-vision-therapy" className="btn ghost">
              Teljes szakmai bemutatkozás
            </Link>
          </div>
        </div>
        {list}
      </div>
    </section>
  );
}
