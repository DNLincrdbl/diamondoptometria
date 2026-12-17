"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReduced } from "@/lib/gsap";
import Link from "next/link";
import { Arrow } from "./icons";
import Ico from "@/components/Ico";

const SENTENCE = "A kis róka reggel átugrott a csillogó patakon, aztán vidáman hazaszaladt az erdőbe.";
const WORDS = SENTENCE.split(" ");

type Fix = { x: number; y: number; r: number; back: boolean };
type Mode = "smooth" | "hard";

// determinisztikus „véletlen”, hogy a minta minden betöltéskor ugyanaz legyen
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function buildFixations(rects: DOMRect[], box: DOMRect, mode: Mode): Fix[] {
  const rand = rng(mode === "smooth" ? 7 : 42);
  const out: Fix[] = [];
  const pos = (r: DOMRect, t: number, dy = 0) => ({
    x: r.left - box.left + r.width * t,
    y: r.top - box.top + r.height * 0.52 + dy,
  });
  rects.forEach((r, i) => {
    const short = WORDS[i].replace(/[^\p{L}]/gu, "").length <= 2;
    if (mode === "smooth") {
      if (short && rand() < 0.75) return; // a rövid szavakat átugorja a szem
      out.push({ ...pos(r, 0.38 + rand() * 0.12), r: 6 + rand() * 4, back: false });
      return;
    }
    const n = short ? 1 : 1 + Math.floor(rand() * 2.4);
    for (let k = 0; k < n; k++) {
      out.push({ ...pos(r, (k + 0.5) / n, (rand() - 0.5) * 18), r: 8 + rand() * 7, back: false });
    }
    if (i > 1 && rand() < 0.3) {
      const prev = rects[i - 1];
      out.push({ ...pos(prev, 0.3 + rand() * 0.4, (rand() - 0.5) * 14), r: 9 + rand() * 6, back: true });
      out.push({ ...pos(r, 0.6, (rand() - 0.5) * 10), r: 7 + rand() * 5, back: false });
    }
  });
  return out;
}

export default function Reading({ id = "gyerekeknek" }: { id?: string }) {
  const root = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const segRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("smooth");
  const [stats, setStats] = useState({ fix: 0, back: 0, time: 0 });
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const inView = useRef(false);

  // szegmens-kapcsoló csúszó pirulája
  useLayoutEffect(() => {
    const seg = segRef.current!;
    const btn = seg.querySelector<HTMLElement>(`[data-mode="${mode}"]`)!;
    const pill = seg.querySelector<HTMLElement>(".seg-pill")!;
    pill.style.width = btn.offsetWidth + "px";
    pill.style.transform = `translateX(${btn.offsetLeft}px)`;
  }, [mode]);

  useEffect(() => {
    const svg = svgRef.current!;
    const text = textRef.current!;
    let raf = 0;

    const build = () => {
      tlRef.current?.kill();
      svg.innerHTML = "";
      const box = text.getBoundingClientRect();
      const rects = Array.from(text.querySelectorAll<HTMLElement>(".wd")).map((w) => w.getBoundingClientRect());
      const fx = buildFixations(rects, box, mode);
      const ns = "http://www.w3.org/2000/svg";
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, paused: true });
      let total = 0;

      fx.forEach((f, i) => {
        const color = f.back ? "#2a62ff" : "#ff6665";
        if (i > 0) {
          const p = fx[i - 1];
          const line = document.createElementNS(ns, "line");
          line.setAttribute("x1", String(p.x));
          line.setAttribute("y1", String(p.y));
          line.setAttribute("x2", String(f.x));
          line.setAttribute("y2", String(f.y));
          line.setAttribute("stroke", color);
          line.setAttribute("stroke-width", "1.6");
          line.setAttribute("stroke-linecap", "round");
          line.setAttribute("opacity", "0.75");
          const len = Math.hypot(f.x - p.x, f.y - p.y);
          line.setAttribute("stroke-dasharray", String(len));
          line.setAttribute("stroke-dashoffset", String(len));
          svg.appendChild(line);
          tl.to(line, { strokeDashoffset: 0, duration: 0.07, ease: "power1.in" });
        }
        const c = document.createElementNS(ns, "circle");
        c.setAttribute("cx", String(f.x));
        c.setAttribute("cy", String(f.y));
        c.setAttribute("r", String(f.r));
        c.setAttribute("fill", color);
        c.setAttribute("fill-opacity", "0.22");
        c.setAttribute("stroke", color);
        c.setAttribute("stroke-width", "1.6");
        svg.appendChild(c);
        gsap.set(c, { scale: 0, transformOrigin: "50% 50%" });
        const hold = f.r / 70;
        total += 0.07 + hold + 0.12;
        tl.to(c, { scale: 1, duration: 0.22, ease: "back.out(2.4)" }).to({}, { duration: hold });
      });
      tl.to(svg.childNodes, { opacity: 0, duration: 0.45, ease: "power2.in" }, "+=1");
      tlRef.current = tl;

      setStats({
        fix: fx.length,
        back: fx.filter((f) => f.back).length,
        time: Math.round(total * (mode === "smooth" ? 1 : 1.15) * 10) / 10,
      });

      if (prefersReduced()) {
        tl.progress(0.9).pause();
        gsap.set(svg.childNodes, { opacity: 1 });
      } else if (inView.current) tl.play(0);
    };

    document.fonts.ready.then(() => {
      raf = requestAnimationFrame(build);
    });
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(build);
    });
    ro.observe(text);

    const st = ScrollTrigger.create({
      trigger: text,
      start: "top bottom",
      end: "bottom top",
      onToggle: (s) => {
        inView.current = s.isActive;
        if (prefersReduced()) return;
        if (s.isActive) tlRef.current?.play();
        else tlRef.current?.pause();
      },
    });

    return () => {
      ro.disconnect();
      st.kill();
      cancelAnimationFrame(raf);
      tlRef.current?.kill();
    };
  }, [mode]);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      gsap.from(".tracker, .reading-photos .ph", {
        y: 60,
        autoAlpha: 0,
        duration: 1.3,
        stagger: 0.1,
        scrollTrigger: { trigger: ".reading-visual", start: "top 80%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id={id} className="section reading" aria-labelledby="read-title">
      <div className="wrap">
        <div className="reading-copy">
          <h2 id="read-title" className="h2">
            Az írás és olvasás a látással kezdődik.
          </h2>
          <p className="lead">
            A két szem együttműködését alap szemészeti vizsgálaton általában nem nézik. Mi mérjük és fejlesztjük: műtét nélkül,
            játékos terápiás szoftverrel.
          </p>
          <div className="reading-impacts">
            <span>Ha nem működik jól, hatással lehet</span>
            <div>
              <span className="chip"><Ico name="read" />az olvasásra</span>
              <span className="chip"><Ico name="write" />az írásra</span>
              <span className="chip"><Ico name="focus" />a figyelemre</span>
              <span className="chip"><Ico name="tempo" />a tanulási tempóra</span>
            </div>
          </div>
          <Link href="/kapcsolat" className="btn">
            Gyermekvizsgálatot foglalok
            <span className="btn-ic">
              <Arrow />
            </span>
          </Link>
        </div>

        <div className="reading-visual">
          <div className="tracker">
            <div className="tracker-top">
              <span className="tracker-title">
                <i aria-hidden="true" /> Szemmozgás olvasás közben
              </span>
              <div ref={segRef} className="seg" role="group" aria-label="Olvasási minta">
                <span className="seg-pill" aria-hidden="true" />
                <button data-mode="smooth" aria-pressed={mode === "smooth"} onClick={() => setMode("smooth")}>
                  Összehangolt
                </button>
                <button data-mode="hard" aria-pressed={mode === "hard"} onClick={() => setMode("hard")}>
                  Nehézséggel
                </button>
              </div>
            </div>
            <p ref={textRef} className="tracker-text">
              {WORDS.map((w, i) => (
                <span key={i}>
                  <span className="wd">{w}</span>{" "}
                </span>
              ))}
              <svg ref={svgRef} className="tracker-svg" aria-hidden="true" />
            </p>
            <div className="tracker-stats" aria-live="polite">
              <div>
                <b>{stats.fix}</b>
                <span>fixáció</span>
              </div>
              <div>
                <b>{stats.back}</b>
                <span>visszaugrás</span>
              </div>
              <div>
                <b>{stats.time.toLocaleString("hu-HU")} mp</b>
                <span>olvasási idő</span>
              </div>
            </div>
          </div>
          <div className="reading-photos">
            <div className="ph">
              <Image src="/img/trial-frame-boy.jpg" alt="A szakember próbakeretet illeszt egy kisfiúra" fill sizes="(max-width: 960px) 50vw, 25vw" />
            </div>
            <div className="ph">
              <Image src="/img/boy-glasses.jpg" alt="Mosolygó kisfiú új szemüvegben" fill sizes="(max-width: 960px) 50vw, 25vw" style={{ objectPosition: "50% 30%" }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
