"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, prefersReduced } from "@/lib/gsap";
import { gallery } from "@/lib/content";

export default function Place() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px)", () => {
        const track = root.current!.querySelector<HTMLElement>(".place-track")!;
        const dist = () => track.scrollWidth - window.innerWidth;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".place-pin",
            start: "top top",
            end: () => "+=" + dist(),
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
        tl.to(track, { x: () => -dist() }, 0).to(".place-progress i", { scaleX: 1 }, 0);
        // a képek finoman úsznak a keretükben, ahogy haladnak
        gsap.utils.toArray<HTMLElement>(".place-card img").forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -6, scale: 1.12 },
            {
              xPercent: 6,
              ease: "none",
              scrollTrigger: {
                trigger: img.parentElement!,
                containerAnimation: tl,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="rendelo" className="section place" aria-labelledby="place-title">
      <div className="place-pin">
        <div className="wrap place-head">
          <h2 id="place-title" className="h2">
            A rendelő
          </h2>
          <p className="lead">Világos terek a II. kerületben, külön terápiás teremmel. A szülők kávé és tea mellett várnak.</p>
        </div>
        <div className="place-track" tabIndex={0} aria-label="Fotók a rendelőről">
          {gallery.map((g) => (
            <figure key={g.src} className="place-card" style={{ margin: 0 }}>
              <Image src={g.src} alt={g.alt} fill sizes="(max-width: 900px) 90vw, 50vw" />
            </figure>
          ))}
        </div>
        <div className="wrap">
          <div className="place-progress" aria-hidden="true">
            <i />
          </div>
        </div>
      </div>
    </section>
  );
}
