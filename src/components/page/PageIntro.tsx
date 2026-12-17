"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, SplitText, useGSAP, prefersReduced } from "@/lib/gsap";
import { onIntroDone } from "../Loader";

type Props = {
  title: string;
  lead?: string;
  crumbs: { href: string; label: string }[];
  hero?: { src: string; alt: string; pos?: string };
  portrait?: boolean;
  variant?: "wide" | "split" | "overlay" | "type";
};

export default function PageIntro({ title, lead, crumbs, hero, portrait, variant = "wide" }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const h1 = el.querySelector<HTMLElement>("h1")!;
      const fades = el.querySelectorAll<HTMLElement>("[data-fade]");
      const media = el.querySelector<HTMLElement>(".pi-media");
      if (prefersReduced()) {
        gsap.set([h1, fades], { autoAlpha: 1 });
        return;
      }
      const split = SplitText.create(h1, { type: "lines", mask: "lines", autoSplit: true });
      gsap.set(h1, { autoAlpha: 1 });
      gsap.set(split.lines, { yPercent: 115 });
      gsap.set(fades, { autoAlpha: 0, y: 20 });
      const full = variant === "overlay";
      if (media) gsap.set(media, { clipPath: full ? "inset(0% 0% 0% 0%)" : "inset(30% 0% 0% 0% round 40px)" });

      const off = onIntroDone(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(split.lines, { yPercent: 0, duration: 1.3, stagger: 0.08 })
          .to(fades, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.06 }, 0.2);
        if (media) {
          tl.to(media, { clipPath: full ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 0% 0% round 40px)", duration: 1.5, ease: "expo.inOut" }, 0.1).fromTo(
            media.querySelector("img"),
            { scale: 1.2 },
            { scale: 1, duration: 1.8 },
            0.1,
          );
        }
      });
      if (media && !portrait) {
        gsap.to(media.querySelector("img"), {
          yPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: media, start: "top top+=80", end: "bottom top", scrub: true },
        });
      }
      return off;
    },
    { scope: root },
  );

  const crumbNav = (
    <nav aria-label="Morzsamenü" className="crumbs" data-fade>
      <ol>
        {crumbs.map((c, i) => (
          <li key={c.href}>
            {i < crumbs.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
  const h1 = (
    <h1 className="display pi-title" style={{ visibility: "hidden" }}>
      {title}
    </h1>
  );
  const leadEl = lead && (
    <p className="lead pi-lead" data-fade>
      {lead}
    </p>
  );

  if (variant === "overlay" && hero) {
    return (
      <header ref={root} className="page-intro pi-overlay" data-nav-dark>
        <div className="pi-media">
          <Image src={hero.src} alt={hero.alt} fill sizes="100vw" preload style={hero.pos ? { objectPosition: hero.pos } : undefined} />
          <div className="pi-shade" />
        </div>
        <div className="wrap pi-grid">
          {crumbNav}
          {h1}
          {leadEl}
        </div>
      </header>
    );
  }
  if (variant === "split" && hero && !portrait) {
    return (
      <header ref={root} className="page-intro pi-split">
        <div className="wrap pi-split-grid">
          <div className="pi-split-text">
            {crumbNav}
            {h1}
            {leadEl}
          </div>
          <div className="pi-media">
            <Image src={hero.src} alt={hero.alt} fill sizes="(max-width: 900px) 100vw, 45vw" preload style={hero.pos ? { objectPosition: hero.pos } : undefined} />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header ref={root} className={`page-intro${portrait ? " has-portrait" : ""}${hero ? "" : " no-media"}${variant === "type" ? " pi-type" : ""}`}>
      <div className="wrap pi-grid">
        {crumbNav}
        {h1}
        {leadEl}
        {portrait && hero && (
          <div className="pi-media pi-portrait">
            <Image src={hero.src} alt={hero.alt} fill sizes="350px" preload />
          </div>
        )}
      </div>
      {hero && !portrait && variant !== "type" && (
        <div className="wrap">
          <div className="pi-media">
            <Image src={hero.src} alt={hero.alt} fill sizes="(max-width: 1400px) 100vw, 1360px" preload style={hero.pos ? { objectPosition: hero.pos } : undefined} />
          </div>
        </div>
      )}
    </header>
  );
}
