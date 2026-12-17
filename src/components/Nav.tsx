"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReduced } from "@/lib/gsap";
import { nav, contact } from "@/lib/content";
import { Arrow, Brand } from "./icons";

export default function Nav() {
  const ref = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState<number | null>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const pathname = usePathname();

  // oldalváltáskor zárjunk mindent
  useEffect(() => {
    setOpen(false);
    setDrop(null);
  }, [pathname]);

  // görgetés: háttér; sötét szekciók fölött világos szín. A nav mindig látszik.
  useGSAP(
    () => {
      const el = ref.current!;
      el.classList.remove("on-dark");
      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const y = self.scroll();
          el.classList.toggle("scrolled", y > 24);
          document.querySelector(".action-bar")?.classList.toggle("show", y > window.innerHeight * 0.6);
        },
      });
      let triggers: ScrollTrigger[] = [];
      // a szekciók az új oldal renderelése után kerülnek a DOM-ba
      const id = requestAnimationFrame(() => {
        triggers = gsap.utils.toArray<HTMLElement>("[data-nav-dark]").map((d) =>
          ScrollTrigger.create({
            // pinelt szekciónál a pin-spacer adja a valódi magasságot
            trigger: d.parentElement?.classList.contains("pin-spacer") ? d.parentElement : d,
            start: "top 38px",
            end: "bottom 38px",
            onToggle: (s) => el.classList.toggle("on-dark", s.isActive),
          }),
        );
      });
      return () => {
        cancelAnimationFrame(id);
        st.kill();
        triggers.forEach((t) => t.kill());
      };
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  // mobil menü
  useGSAP(() => {
    const m = menuRef.current!;
    tl.current = gsap
      .timeline({ paused: true, defaults: { ease: "expo.inOut" } })
      .set(m, { visibility: "visible" })
      .fromTo(m, { clipPath: "inset(0 0 100% 0 round 0 0 40px 40px)" }, { clipPath: "inset(0 0 0% 0 round 0 0 0px 0px)", duration: 0.8 })
      .from(m.querySelectorAll(".mm-item"), { yPercent: 60, autoAlpha: 0, stagger: 0.04, duration: 0.7, ease: "expo.out" }, "-=0.35")
      .from(m.querySelector(".menu-foot"), { autoAlpha: 0, y: 20, duration: 0.6, ease: "expo.out" }, "-=0.5");
  });

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (open) {
      window.__lenis?.stop();
      if (prefersReduced()) gsap.set(menuRef.current, { visibility: "visible", clipPath: "none" });
      else tl.current?.timeScale(1).play();
    } else {
      window.__lenis?.start();
      if (prefersReduced()) gsap.set(menuRef.current, { visibility: "hidden" });
      else tl.current?.timeScale(1.6).reverse();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setDrop(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string, children?: { href: string }[]) =>
    pathname === href || !!children?.some((c) => c.href === pathname);

  return (
    <>
      <header ref={ref} className={`nav${open ? " menu-is-open" : ""}`} onMouseLeave={() => setDrop(null)}>
        <div className="wrap">
          <div className="nav-inner">
            <Link href="/" className="brand" aria-label="Diamond Optometria, főoldal">
              <Brand />
            </Link>
            <nav aria-label="Fő navigáció">
              <ul className="nav-links">
                {nav.map((n, i) =>
                  n.children ? (
                    <li key={n.label} className="has-drop" onMouseEnter={() => setDrop(i)}>
                      <button
                        className={isActive(n.href, n.children) ? "active" : undefined}
                        aria-expanded={drop === i}
                        aria-controls={`drop-${i}`}
                        onClick={() => setDrop(drop === i ? null : i)}
                      >
                        {n.label}
                        <svg viewBox="0 0 12 12" aria-hidden="true">
                          <path d="M3 4.5 6 7.5l3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                        </svg>
                      </button>
                      <div id={`drop-${i}`} className={`drop${drop === i ? " open" : ""}`}>
                        <ul>
                          {n.children.map((c) => (
                            <li key={c.href}>
                              <Link href={c.href} aria-current={pathname === c.href ? "page" : undefined} onClick={() => setDrop(null)}>
                                {c.label}
                                <Arrow />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  ) : (
                    <li key={n.label} onMouseEnter={() => setDrop(null)}>
                      <Link href={n.href} className={isActive(n.href) ? "active" : undefined} aria-current={pathname === n.href ? "page" : undefined}>
                        {n.label}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </nav>
            <Link href="/kapcsolat" className="btn nav-cta">
              Időpontot foglalok
              <span className="btn-ic">
                <Arrow />
              </span>
            </Link>
            <button
              className="menu-btn"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Menü bezárása" : "Menü megnyitása"}
              onClick={() => setOpen((o) => !o)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" ref={menuRef} className="mobile-menu" aria-hidden={!open} inert={!open}>
        <div className="mm-scroll">
          {nav.map((n) =>
            n.children ? (
              <div key={n.label} className="mm-group mm-item">
                <span className="mm-label">{n.label}</span>
                <ul>
                  {n.children.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href}>{c.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Link key={n.label} href={n.href} className="mm-big mm-item">
                {n.label}
              </Link>
            ),
          )}
        </div>
        <div className="menu-foot">
          <a href={contact.phoneHref} className="btn ghost">
            {contact.phone}
          </a>
          <Link href="/kapcsolat" className="btn">
            Időpontot foglalok
            <span className="btn-ic">
              <Arrow />
            </span>
          </Link>
        </div>
      </div>
    </>
  );
}
