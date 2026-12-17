"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap, SplitText, useGSAP, prefersReduced } from "@/lib/gsap";
import { contact, nav } from "@/lib/content";
import { Arrow, Brand } from "./icons";

const Diamond3D = dynamic(() => import("./Diamond3D"), { ssr: false });

export default function Closing() {
  const root = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  // a 3D csak akkor töltődik be és renderel, ha a szekció közel van / látszik
  useEffect(() => {
    const el = root.current!;
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    const vis = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    pre.observe(el);
    vis.observe(el);
    return () => {
      pre.disconnect();
      vis.disconnect();
    };
  }, []);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      SplitText.create(".closing-title", {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.4,
            stagger: 0.1,
            scrollTrigger: { trigger: ".closing-title", start: "top 80%", once: true },
          }),
      });
      gsap.from(".closing [data-fade]", {
        y: 30,
        autoAlpha: 0,
        duration: 1.2,
        stagger: 0.1,
        scrollTrigger: { trigger: ".closing-title", start: "top 75%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <>
      <section ref={root} className="closing" aria-labelledby="close-title" data-nav-dark>
        <div className="closing-canvas" aria-hidden="true">
          {near && !prefersReducedSafe() && <Diamond3D active={visible} />}
        </div>
        <div className="wrap">
          <h2 id="close-title" className="closing-title">
            Lássunk tisztán.
          </h2>
          <p data-fade>Hétfőtől péntekig, csütörtök kivételével, 10 és 18 óra között. A szerda terápiás nap.</p>
          <div className="closing-actions" data-fade>
            <Link href="/kapcsolat" className="btn light">
              Időpontot foglalok
              <span className="btn-ic">
                <Arrow />
              </span>
            </Link>
            <a href={contact.phoneHref} className="btn on-dark-ghost">
              Hívom: {contact.phone}
            </a>
          </div>
        </div>
      </section>

      <footer className="footer" data-nav-dark>
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link href="/" className="brand" aria-label="Diamond Optometria, főoldal">
                <Brand />
              </Link>
              <p>
                {contact.city}, {contact.street}
                <br />
                Az Essilor kiemelt partnere.
              </p>
            </div>
            <div className="footer-col">
              <h3>Szolgáltatások</h3>
              <ul>
                {nav[0].children!.slice(0, 6).map((n) => (
                  <li key={n.href}>
                    <Link href={n.href}>{n.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="footer-col">
              <h3>Kapcsolat</h3>
              <ul>
                <li>
                  <a href={contact.phoneHref}>{contact.phone}</a>
                </li>
                <li>
                  <a href={`mailto:${contact.email}`}>E-mail</a>
                </li>
                <li>
                  <a href={contact.facebook} target="_blank" rel="noopener">
                    Facebook
                  </a>
                </li>
                <li>
                  <a href={contact.instagram} target="_blank" rel="noopener">
                    Instagram
                  </a>
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h3>Dokumentumok</h3>
              <ul>
                <li>
                  <Link href="/impresszum">Impresszum</Link>
                </li>
                <li>
                  <Link href="/jotallas-aszf">Jótállás és ÁSZF</Link>
                </li>
                <li>
                  <Link href="/informaciok">Információk</Link>
                </li>
                <li>
                  <Link href="/miert-fontos-az-omega-3">Omega-3 a szemészetben</Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Diamond Optometria</span>
            <span>
              Írisz-fotó:{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Iris_(49597764638).jpg" target="_blank" rel="noopener">
                Cristian Ibarra Santillan
              </a>
              ,{" "}
              <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">
                CC BY 2.0
              </a>
              , vágva · Szem-fotó:{" "}
              <a href="https://unsplash.com/@ventiviews" target="_blank" rel="noopener">
                Venti Views, Unsplash
              </a>
            </span>
          </div>
        </div>
      </footer>

      <nav className="action-bar" aria-label="Gyors elérés">
        <a href={contact.phoneHref}>Hívás</a>
        <Link href="/kapcsolat">Időpontot kérek</Link>
      </nav>
    </>
  );
}

function prefersReducedSafe() {
  return typeof window !== "undefined" && prefersReduced();
}
