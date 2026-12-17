"use client";

import { useRef, useState } from "react";
import { gsap, Draggable, useGSAP, prefersReduced } from "@/lib/gsap";
import { reviews } from "@/lib/content";
import { Arrow, ArrowLeft } from "./icons";

const initials = (n: string) =>
  n
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(-2)
    .map((p) => p[0])
    .join("");

export default function Reviews() {
  const root = useRef<HTMLElement>(null);
  const api = useRef<{ go: (dir: number) => void } | null>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useGSAP(
    () => {
      const vp = root.current!.querySelector<HTMLElement>(".slider-viewport")!;
      const track = vp.querySelector<HTMLElement>(".slider-track")!;
      const cards = Array.from(track.children) as HTMLElement[];
      let snaps: number[] = [];
      let minX = 0;

      const measure = () => {
        minX = Math.min(0, vp.clientWidth - track.scrollWidth);
        snaps = cards.map((c) => Math.max(minX, -c.offsetLeft));
        if (snaps[snaps.length - 1] !== minX) snaps.push(minX);
      };
      measure();

      const report = (x: number) => setEdge({ start: x > -4, end: x < minX + 4 });

      const [drag] = Draggable.create(track, {
        type: "x",
        bounds: { minX: 0, maxX: 0 },
        inertia: true,
        edgeResistance: 0.85,
        dragClickables: true,
        zIndexBoost: false,
        snap: { x: (v: number) => gsap.utils.snap(snaps, v) },
        onPress() {
          this.applyBounds({ minX, maxX: 0 });
        },
        onThrowUpdate() {
          report(this.x);
        },
        onDragEnd() {
          report(this.x);
        },
      });
      drag.applyBounds({ minX, maxX: 0 });

      api.current = {
        go: (dir) => {
          const x = Number(gsap.getProperty(track, "x"));
          let i = snaps.findIndex((s) => s <= x + 2);
          if (i < 0) i = snaps.length - 1;
          const ni = gsap.utils.clamp(0, snaps.length - 1, i + dir);
          gsap.to(track, {
            x: snaps[ni],
            duration: prefersReduced() ? 0 : 0.9,
            ease: "expo.out",
            onUpdate: () => drag.update(),
            onComplete: () => report(snaps[ni]),
          });
        },
      };

      const ro = new ResizeObserver(() => {
        measure();
        drag.applyBounds({ minX, maxX: 0 });
        report(Number(gsap.getProperty(track, "x")));
      });
      ro.observe(vp);

      if (!prefersReduced()) {
        gsap.from(cards, {
          x: 120,
          autoAlpha: 0,
          duration: 1.4,
          stagger: 0.07,
          scrollTrigger: { trigger: vp, start: "top 80%", once: true },
        });
      }
      return () => ro.disconnect();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="velemenyek" className="section reviews" aria-labelledby="rev-title">
      <div className="wrap">
        <div className="reviews-head">
          <h2 id="rev-title" className="h2">
            Akik már jártak nálunk
          </h2>
          <div className="slider-nav">
            <button className="round-btn" aria-label="Előző vélemény" disabled={edge.start} onClick={() => api.current?.go(-1)}>
              <ArrowLeft />
            </button>
            <button className="round-btn" aria-label="Következő vélemény" disabled={edge.end} onClick={() => api.current?.go(1)}>
              <Arrow />
            </button>
          </div>
        </div>
        <div className="slider-viewport">
          <ul className="slider-track" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {reviews.map((r) => (
              <li key={r.name} className="review">
                <q>{r.quote}</q>
                <div className="review-who">
                  <span className="av" aria-hidden="true">
                    {initials(r.name)}
                  </span>
                  <div>
                    <b>{r.name}</b>
                    <span>{r.role}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
