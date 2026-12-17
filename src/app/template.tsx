"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReduced } from "@/lib/gsap";

/** Oldalváltáskor a tartalom finoman beúszik (az első betöltésnél a Loader viszi a belépőt). */
export default function Template({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (prefersReduced() || !document.documentElement.classList.contains("intro-done")) return;
    gsap.fromTo(ref.current, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out", clearProps: "transform,opacity,visibility" });
  });
  return <div ref={ref}>{children}</div>;
}
