"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, SplitText, ScrollTrigger, useGSAP, prefersReduced } from "@/lib/gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { onIntroDone } from "./Loader";
import { Arrow } from "./icons";
import { layout, createEyeGL, type Geo } from "./hero/eyeGL";

gsap.registerPlugin(DrawSVGPlugin);

// a vizsgálat „mérőcímkéi”: mindegyik a saját aloldalára visz
const TAGS = [
  { label: "Binokuláris látás", href: "/gyerekszemeszet-budapesten", angle: -42, dist: 1.3 },
  { label: "Szemmozgás és fixáció", href: "/optometriai-es-funkcionalis-optometriai-rendeles", angle: 204, dist: 1.5 },
  { label: "Szemfenék, OCT", href: "/diagnosztikai-szemeszet", angle: 22, dist: 1.3 },
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const sec = root.current!;
      const canvas = sec.querySelector<HTMLCanvasElement>(".eye-gl")!;
      const still = sec.querySelector<HTMLElement>(".eye-still")!;
      const hud = sec.querySelector<HTMLElement>(".eye-hud")!;
      const svg = hud.querySelector<SVGSVGElement>("svg")!;
      const tags = [...hud.querySelectorAll<HTMLElement>(".hud-tag")];
      const title = sec.querySelector<HTMLElement>(".hero-title")!;
      const fades = sec.querySelectorAll<HTMLElement>("[data-fade]");
      const reduced = prefersReduced();

      const st = { zoom: 1, mix: 0, focus: 0, dark: 0, expo: 1, parX: 0, parY: 0, hud: 1 };
      let geo: Geo = layout(sec.clientWidth, sec.clientHeight);
      let eye: ReturnType<typeof createEyeGL> | null = null;

      // HUD: gyűrűk és vezetővonalak a pupilla köré
      const ns = "http://www.w3.org/2000/svg";
      const mk = (tag: string, attrs: Record<string, string | number>) => {
        const el = document.createElementNS(ns, tag);
        for (const k in attrs) el.setAttribute(k, String(attrs[k]));
        svg.appendChild(el);
        return el;
      };
      const placeHud = () => {
        const { T, pupilR, irisR, W, H } = geo;
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
        svg.replaceChildren();
        mk("circle", { cx: T.x, cy: T.y, r: pupilR * 1.22, class: "hr hr-pupil" });
        mk("circle", { cx: T.x, cy: T.y, r: irisR * 1.1, class: "hr hr-iris" });
        mk("circle", { cx: T.x, cy: T.y, r: irisR * 1.34, class: "hr hr-outer", "stroke-dasharray": "2 9" });
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          const r1 = irisR * 1.1, r2 = irisR * 1.22;
          mk("line", { x1: T.x + Math.cos(a) * r1, y1: T.y + Math.sin(a) * r1, x2: T.x + Math.cos(a) * r2, y2: T.y + Math.sin(a) * r2, class: "hr hr-tick" });
        }
        const narrow = W < 760;
        TAGS.forEach((t, i) => {
          const a = (t.angle * Math.PI) / 180;
          const sx = T.x + Math.cos(a) * irisR * 1.1, sy = T.y + Math.sin(a) * irisR * 1.1;
          const ex = T.x + Math.cos(a) * irisR * t.dist, ey = T.y + Math.sin(a) * irisR * t.dist;
          const left = Math.cos(a) < 0;
          const hx = ex + (left ? -28 : 28);
          mk("polyline", { points: `${sx},${sy} ${ex},${ey} ${hx},${ey}`, class: "hr hr-lead" });
          mk("circle", { cx: sx, cy: sy, r: 3.5, class: "hr-node" });
          const tag = tags[i];
          tag.style.left = `${hx}px`;
          tag.style.top = `${ey}px`;
          tag.classList.toggle("to-left", left);
          const tw = tag.offsetWidth || 220;
          tag.hidden = narrow || (left ? hx - tw < 16 : hx + tw > W - 16) || ey < 96 || ey > H * (left ? 0.5 : 0.72);
        });
      };
      const placeStill = () => {
        Object.assign(still.style, { left: `${geo.A.x}px`, top: `${geo.A.y}px`, width: `${geo.A.w}px`, height: `${geo.A.h}px` });
      };
      const apply = () => {
        eye?.set(st);
        const { T } = geo;
        gsap.set(hud, {
          transformOrigin: `${T.x}px ${T.y}px`,
          scale: st.zoom,
          x: st.parX * st.zoom,
          y: st.parY * st.zoom,
          autoAlpha: st.hud,
        });
        if (!eye) gsap.set(still, { scale: st.zoom, transformOrigin: `${T.x - geo.A.x}px ${T.y - geo.A.y}px`, x: st.parX, y: st.parY });
      };
      placeStill();
      placeHud();

      // WebGL: ha nem megy, marad az állókép
      try {
        eye = createEyeGL(canvas, geo);
      } catch {
        eye = null;
      }

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(sec);
      const tick = (time: number) => {
        if (visible && eye) eye.render(time);
      };
      gsap.ticker.add(tick);

      const onResize = () => {
        geo = layout(sec.clientWidth, sec.clientHeight);
        eye?.setGeo(geo);
        placeStill();
        placeHud();
        apply();
      };
      const ro = new ResizeObserver(() => onResize());
      ro.observe(sec);

      // címsor sorai
      const split = SplitText.create(title, { type: "lines", mask: "lines", autoSplit: true });
      gsap.set(title, { autoAlpha: 1 });

      if (reduced) {
        eye?.ready.then(() => gsap.set(canvas, { autoAlpha: 1 })).catch(() => {});
        gsap.set([fades, tags], { autoAlpha: 1 });
        apply();
        return () => {
          io.disconnect();
          ro.disconnect();
          gsap.ticker.remove(tick);
          eye?.dispose();
        };
      }

      gsap.set(split.lines, { yPercent: 115 });
      gsap.set(fades, { autoAlpha: 0, y: 24 });
      gsap.set(tags, { autoAlpha: 0, y: 8 });
      gsap.set(svg.querySelectorAll(".hr"), { drawSVG: "0%" });
      gsap.set(svg.querySelectorAll(".hr-node"), { scale: 0, transformOrigin: "50% 50%" });

      // belépő: a szem „ráfókuszál”, aztán a műszer körberajzolja
      const enter = (glReady: boolean) => {
        const tl = gsap.timeline();
        if (glReady) {
          Object.assign(st, { focus: 6.5, expo: 0.25, zoom: 1.14 });
          apply();
          tl.to(canvas, { autoAlpha: 1, duration: 0.5, ease: "power1.out" }, 0)
            .to(st, { focus: 1.4, expo: 1, zoom: 1.05, duration: 0.7, ease: "power3.out", onUpdate: apply }, 0)
            .to(st, { focus: 3.2, duration: 0.22, ease: "power2.inOut", onUpdate: apply })
            .to(st, { focus: 0, zoom: 1, duration: 1.3, ease: "expo.out", onUpdate: apply });
        }
        tl.to(svg.querySelectorAll(".hr"), { drawSVG: "100%", duration: 1.4, stagger: 0.05, ease: "expo.inOut" }, glReady ? 0.9 : 0.2)
          .to(svg.querySelectorAll(".hr-node"), { scale: 1, duration: 0.6, stagger: 0.08, ease: "back.out(3)" }, "<0.7")
          .to(tags, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "expo.out" }, "<0.1")
          .to(split.lines, { yPercent: 0, duration: 1.3, stagger: 0.1, ease: "expo.out" }, glReady ? 0.5 : 0.1)
          .to(fades, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08, ease: "expo.out" }, "<0.35");
      };
      let started = false;
      const readyP = eye ? eye.ready.then(() => true).catch(() => false) : Promise.resolve(false);
      const off = onIntroDone(() => {
        readyP.then((ok) => {
          if (started) return;
          started = true;
          if (!ok) {
            eye?.dispose();
            eye = null;
          }
          enter(ok);
        });
      });

      // kurzor: a szem finoman követi
      const fine = window.matchMedia("(pointer: fine)").matches;
      const px = gsap.quickTo(st, "parX", { duration: 1.4, ease: "power3", onUpdate: apply });
      const py = gsap.quickTo(st, "parY", { duration: 1.4, ease: "power3", onUpdate: apply });
      const onMove = (e: PointerEvent) => {
        px((e.clientX / window.innerWidth - 0.5) * -22);
        py((e.clientY / window.innerHeight - 0.5) * -14);
      };
      if (fine) sec.addEventListener("pointermove", onMove);

      // görgetés: pin, zoom a pupillába; közben a makró írisz veszi át, majd fekete
      const zMax = () => {
        const { T, W, H, pupilR } = geo;
        const far = Math.max(Math.hypot(T.x, T.y), Math.hypot(W - T.x, T.y), Math.hypot(T.x, H - T.y), Math.hypot(W - T.x, H - T.y));
        return (far / pupilR) * 1.25;
      };
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: sec,
            start: "top top",
            end: "+=200%",
            pin: true,
            scrub: 0.9,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        })
        .to(".hero-copy", { y: -90, autoAlpha: 0, duration: 0.18, ease: "power2.in" }, 0)
        .to(st, { hud: 0, duration: 0.14, onUpdate: apply }, 0.02)
        .to(st, { zoom: zMax, duration: 0.9, ease: "power2.in", onUpdate: apply }, 0.04)
        .to(st, { mix: 1, duration: 0.5, ease: "power1.inOut", onUpdate: apply }, 0.16)
        .to(st, { dark: 1, duration: 0.14, onUpdate: apply }, 0.86);

      return () => {
        off();
        io.disconnect();
        ro.disconnect();
        gsap.ticker.remove(tick);
        sec.removeEventListener("pointermove", onMove);
        eye?.dispose();
        ScrollTrigger.refresh();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="hero eye" aria-labelledby="hero-title" data-nav-dark>
      <div className="eye-stage" aria-hidden="true">
        <Image
          className="eye-still"
          src="/img/eye.jpg"
          alt=""
          width={3072}
          height={4083}
          sizes="(min-aspect-ratio: 1/1) 145vw, 125vw"
          quality={90}
          preload
          fetchPriority="high"
        />
        <canvas className="eye-gl" />
        <div className="eye-shade" />
      </div>
      <div className="eye-hud">
        <svg />
        {TAGS.map((t) => (
          <Link key={t.href} href={t.href} className="hud-tag">
            <span>{t.label}</span>
            <Arrow />
          </Link>
        ))}
      </div>

      <div className="hero-copy">
        <div className="wrap">
          <h1 id="hero-title" className="hero-title display">
            Tisztán látni, könnyebben tanulni.
          </h1>
          <div className="hero-row">
            <p data-fade>
              Optometria, gyerekszemészet és Vision Therapy Budapesten, a II. kerületben. Dombrády Ildikó OD. rendelője 2000 óta.
            </p>
            <div className="hero-actions" data-fade>
              <Link href="/kapcsolat" className="btn light">
                Időpontot foglalok
                <span className="btn-ic">
                  <Arrow />
                </span>
              </Link>
              <a href="tel:+36306809925" className="btn on-dark-ghost">
                +36 30 680 9925
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
