"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Lenis a GSAP tickerén: egyetlen rAF hurok, így a ScrollTrigger és a smooth scroll szinkronban marad. */
export default function SmoothScroll() {
  const pathname = usePathname();

  // oldalváltás: azonnal a tetejére, majd a triggerek újramérése, ha a képek/fontok helyére kerültek
  useEffect(() => {
    if (!location.hash) {
      window.__lenis?.scrollTo(0, { immediate: true, force: true });
      if (!window.__lenis) window.scrollTo(0, 0);
    }
    const t = setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!;
      if (id.length < 2) return;
      const el = document.querySelector<HTMLElement>(id);
      if (!el) return;
      e.preventDefault();
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: id === "#top" ? 0 : -8, duration: 1.4, force: true });
      else el.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth" });
      history.replaceState(null, "", id);
      // fókusz a cél szekcióra (billentyűzetes használat)
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    };
    document.addEventListener("click", onAnchor);

    if (prefersReduced()) {
      return () => document.removeEventListener("click", onAnchor);
    }

    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, autoRaf: false });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      document.removeEventListener("click", onAnchor);
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);
  return null;
}
