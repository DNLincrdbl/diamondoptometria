"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReduced } from "@/lib/gsap";

type Eye = "left" | "right" | "both";
const RED = "#ff5a4f";
const GREEN = "#2fd27a";

const STARS = [
  { x: 110, d: 0, s: 1 },
  { x: 250, d: 1.1, s: 0.8 },
  { x: 390, d: 0.5, s: 1.1 },
  { x: 500, d: 1.7, s: 0.9 },
  { x: 180, d: 2.3, s: 0.75 },
  { x: 450, d: 2.9, s: 1 },
];

function Star({ x, s }: { x: number; s: number }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 7 * s : 16 * s;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return `${(x + Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
  return <polygon points={pts} fill={GREEN} stroke={GREEN} strokeWidth="5" strokeLinejoin="round" />;
}

export default function AmblyoPlay() {
  const root = useRef<HTMLElement>(null);
  const segRef = useRef<HTMLDivElement>(null);
  const [eye, setEye] = useState<Eye>("both");

  useLayoutEffect(() => {
    const seg = segRef.current!;
    const btn = seg.querySelector<HTMLElement>(`[data-eye="${eye}"]`)!;
    const pill = seg.querySelector<HTMLElement>(".seg-pill")!;
    pill.style.width = btn.offsetWidth + "px";
    pill.style.transform = `translateX(${btn.offsetLeft}px)`;
    const d = prefersReduced() ? 0 : 0.6;
    gsap.to(".layer-red", { opacity: eye === "right" ? 0.06 : 1, duration: d, ease: "power2.out" });
    gsap.to(".layer-green", { opacity: eye === "left" ? 0.06 : 1, duration: d, ease: "power2.out" });
  }, [eye]);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      const loop = gsap.timeline({ paused: true });
      loop.to(".ship", { x: 360, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);
      gsap.utils.toArray<SVGGElement>(".star").forEach((st, i) => {
        loop.fromTo(
          st,
          { y: -30, rotation: 0, svgOrigin: `${STARS[i].x} 0` },
          { y: 330, rotation: 180, duration: 3.4, ease: "none", repeat: -1, delay: STARS[i].d },
          0,
        );
      });
      loop.to(".beam", { attr: { opacity: 0.9 }, duration: 0.35, yoyo: true, repeat: -1, ease: "sine.inOut" }, 0);
      ScrollTrigger.create({
        trigger: ".ambly-stage",
        start: "top bottom",
        end: "bottom top",
        onToggle: (s) => (s.isActive ? loop.play() : loop.pause()),
      });
      gsap.from(".ambly-stage, .ambly-side > *", {
        y: 60,
        autoAlpha: 0,
        duration: 1.3,
        stagger: 0.08,
        scrollTrigger: { trigger: ".ambly-grid", start: "top 80%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="amblyoplay" className="section dark ambly" aria-labelledby="amb-title" data-nav-dark>
      <div className="wrap">
        <div className="section-head">
          <h2 id="amb-title" className="h2">
            Tompalátás kezelése játékkal.
          </h2>
          <p className="lead">
            Az AmblyoPlay piros-zöld szemüveggel külön ingerli a két szemet, majd megtanítja őket együtt dolgozni.
          </p>
        </div>

        <div className="ambly-grid">
          <div className="ambly-stage">
            <svg className="game" viewBox="0 0 600 400" role="img" aria-label="Dichoptikus játék: a hajót az egyik, a csillagokat a másik szem látja">
              <defs>
                <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1.2" fill="#fff" opacity=".08" />
                </pattern>
              </defs>
              <rect width="600" height="400" fill="url(#dots)" />
              {/* mindkét szem látja: keret, talaj */}
              <g opacity=".5" stroke="#fff" strokeWidth="1.5" fill="none">
                <path d="M40 350h520" strokeDasharray="2 8" strokeLinecap="round" />
              </g>
              <g className="layer-green">
                {STARS.map((s, i) => (
                  <g key={i} className="star" transform="translate(0,-30)">
                    <Star x={s.x} s={s.s} />
                  </g>
                ))}
              </g>
              <g className="layer-red">
                <g className="ship" transform="translate(0,0)">
                  <path className="beam" d="M120 300 L102 210 L138 210 Z" fill={RED} opacity=".35" />
                  <rect x="80" y="300" width="80" height="34" rx="17" fill={RED} />
                  <circle cx="120" cy="300" r="20" fill={RED} />
                  <circle cx="120" cy="298" r="8" fill="#16181b" />
                </g>
              </g>
            </svg>
            <div className="ambly-controls">
              <div ref={segRef} className="seg" role="group" aria-label="Melyik szem nézi">
                <span className="seg-pill" aria-hidden="true" />
                <button data-eye="left" aria-pressed={eye === "left"} onClick={() => setEye("left")}>
                  Piros lencse
                </button>
                <button data-eye="right" aria-pressed={eye === "right"} onClick={() => setEye("right")}>
                  Zöld lencse
                </button>
                <button data-eye="both" aria-pressed={eye === "both"} onClick={() => setEye("both")}>
                  Együtt
                </button>
              </div>
              <div className="ambly-legend" aria-hidden="true">
                <span>
                  <i style={{ background: RED }} /> egyik szem
                </span>
                <span>
                  <i style={{ background: GREEN }} /> másik szem
                </span>
              </div>
            </div>
          </div>

          <div className="ambly-side">
            <div className="ambly-photo">
              <Image src="/img/amblyoplay-girl.jpg" alt="Kislány tablettel, rajta az AmblyoPlay terápiás játék" fill sizes="(max-width: 960px) 100vw, 40vw" />
            </div>
            <ol className="steps">
              <li>
                <span className="n">01</span>
                <div>
                  <h3>Felmérés</h3>
                  <p>Életkor és látási nehézség alapján igazodik a terápia.</p>
                </div>
              </li>
              <li>
                <span className="n">02</span>
                <div>
                  <h3>Napi 30 perc játék</h3>
                  <p>Otthon, a meglévő tableten vagy számítógépen.</p>
                </div>
              </li>
              <li>
                <span className="n">03</span>
                <div>
                  <h3>Követhető javulás</h3>
                  <p>A jelentésekből látszik a fejlődés, mi pedig kontrollon követjük.</p>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
