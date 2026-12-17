"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP, prefersReduced } from "@/lib/gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

gsap.registerPlugin(DrawSVGPlugin);

const MARK =
  "M16.3 28.2 3.3 7.4l3.2-4.8h18.8l4.3 5.6 2-1.6-5-6.6H5.2L.3 7.3 15.7 32l1.1-.9c.4-.3 10.5-8.4 10.5-16.6 0-3.6-.8-6.1-2.3-7.4-1.2-1-2.4-1.1-2.7-1.1h-16v2.5h8.6v11.7l2.5 4.5V8.6h5.1s.5 0 1 .5 1.4 1.9 1.4 5.5c-.2 5.4-6.1 11.3-8.6 13.6";

/** Az intro vége: a hero és más belépők erre várnak. */
export function onIntroDone(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  if (document.documentElement.classList.contains("intro-done")) {
    cb();
    return () => {};
  }
  const h = () => cb();
  window.addEventListener("intro:done", h, { once: true });
  return () => window.removeEventListener("intro:done", h);
}

function finish() {
  document.documentElement.classList.add("intro-done");
  window.dispatchEvent(new Event("intro:done"));
}

export default function Loader() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const html = document.documentElement;
    if (html.classList.contains("intro-done")) {
      gsap.set(el, { display: "none" });
      return;
    }
    try {
      sessionStorage.setItem("do-intro", "1");
    } catch {}
    window.__lenis?.stop();

    if (prefersReduced()) {
      gsap.to(el, {
        autoAlpha: 0,
        duration: 0.4,
        delay: 0.2,
        onStart: finish,
        onComplete: () => {
          window.__lenis?.start();
          gsap.set(el, { display: "none" });
        },
      });
      return;
    }

    const word = SplitText.create(el.querySelector(".ld-word"), { type: "chars", mask: "chars" });
    const tl = gsap.timeline({ delay: 0.15 });
    tl.from(".ld-outline", { drawSVG: "0% 0%", duration: 1.1, ease: "power2.inOut" })
      .from(".ld-fill", { opacity: 0, scale: 0.92, transformOrigin: "50% 50%", duration: 0.6, ease: "expo.out" }, "-=0.25")
      .to(".ld-outline", { opacity: 0, duration: 0.4 }, "<")
      .from(word.chars, { yPercent: 110, duration: 0.9, stagger: 0.022, ease: "expo.out" }, "-=0.45")
      .from(".ld-line i", { scaleX: 0, duration: 0.9, ease: "expo.inOut" }, "<")
      .add("out", "+=0.25")
      .to(".ld-inner", { y: -40, autoAlpha: 0, duration: 0.7, ease: "expo.in" }, "out")
      .to(
        el,
        {
          clipPath: "inset(0% 0% 100% 0% round 0px 0px 48px 48px)",
          duration: 1.1,
          ease: "expo.inOut",
          onStart: () => {
            finish();
            window.__lenis?.start();
          },
        },
        "out+=0.35",
      )
      .set(el, { display: "none" });
  });

  return (
    <div ref={root} className="loader" aria-hidden="true">
      <div className="ld-inner">
        <svg className="ld-mark" viewBox="-1 -1 34 34">
          <path className="ld-outline" d={MARK} fill="none" stroke="#ff6665" strokeWidth="0.45" strokeLinejoin="round" />
          <path className="ld-fill" d={MARK} fill="#ff6665" />
        </svg>
        <div className="ld-word">
          Diamond <span>Optometria</span>
        </div>
        <div className="ld-line">
          <i />
        </div>
      </div>
    </div>
  );
}
