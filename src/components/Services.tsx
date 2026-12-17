"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, prefersReduced } from "@/lib/gsap";
import { services } from "@/lib/content";
import { Arrow } from "./icons";
import Ico from "@/components/Ico";

/** Két egymásba fonódó „szem”: a binokuláris együttműködés jele a neuro csempén. */
function FusionArt() {
  return (
    <svg className="tile-art" viewBox="0 0 300 200" fill="none" aria-hidden="true">
      {[70, 52, 34].map((r, i) => (
        <g key={r} stroke="#141619" strokeWidth={i === 0 ? 2.2 : 1.4} opacity={1 - i * 0.22}>
          <circle cx="112" cy="100" r={r} />
          <circle cx="188" cy="100" r={r} />
        </g>
      ))}
      <circle cx="112" cy="100" r="12" fill="#141619" />
      <circle cx="188" cy="100" r="12" fill="#141619" />
      <path d="M150 48v104" stroke="#141619" strokeWidth="1.4" strokeDasharray="3 5" />
    </svg>
  );
}

export default function Services() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      gsap.from(".tile", {
        clipPath: "inset(18% 6% 0% 6% round 30px)",
        y: 50,
        duration: 1.3,
        stagger: { each: 0.07, from: "start" },
        ease: "expo.out",
        scrollTrigger: { trigger: ".bento", start: "top 80%", once: true },
        clearProps: "clipPath,transform",
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="szolgaltatasok" className="section" aria-labelledby="svc-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="svc-title" className="h2">
            Szolgáltatások
          </h2>
          <p className="lead">Vizsgálat, terápia és korrekció egy helyen, 3 éves kortól felnőttkorig.</p>
        </div>

        <div className="bento">
          {services.map((s) => (
            <Link key={s.id} href={s.href} className={`tile ${s.img ? "has-media" : "coral"}`}>
              {s.img ? (
                <div className="tile-media">
                  <Image src={s.img} alt={s.alt ?? ""} fill sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 40vw" />
                </div>
              ) : (
                <FusionArt />
              )}
              <span className="chip"><Ico name={s.icon} />{s.tag}</span>
              <div className="tile-body">
                <div>
                  <h3 className="h3">{s.title}</h3>
                  <p>{s.short}</p>
                </div>
                <span className="tile-plus" aria-hidden="true">
                  <Arrow />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
