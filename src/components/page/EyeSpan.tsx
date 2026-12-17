"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReduced } from "@/lib/gsap";

const LINE = "Az írás és olvasás a látással kezdődik.";

/** Élő demó az eredeti szöveg állításához: olvasáskor a bal szem kb. 2, a jobb szem 4 karaktert lát előre. */
export default function EyeSpan() {
  const [i, setI] = useState(3);
  const [run, setRun] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const vis = useRef(false);
  useEffect(() => {
    if (prefersReduced()) {
      setRun(false);
      return;
    }
    const io = new IntersectionObserver(([e]) => (vis.current = e.isIntersecting));
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => {
      if (!vis.current) return;
      setI((x) => (x + 3 >= LINE.length ? 2 : x + 3 + (LINE[x + 3] === " " ? 1 : 0)));
    }, 650);
    return () => clearInterval(t);
  }, [run]);
  const chars = [...LINE];
  return (
    <div ref={box} className="es">
      <p className="es-line" aria-label={LINE}>
        {chars.map((ch, k) => {
          const left = k >= i - 2 && k < i;
          const right = k >= i && k < i + 4;
          return (
            <span key={k} aria-hidden="true" className={`${left ? "l" : ""}${right ? " r" : ""}${k === i ? " fix" : ""}`}>
              {ch}
            </span>
          );
        })}
      </p>
      <div className="es-legend" aria-hidden="true">
        <span className="es-k l">Bal szem · 2 karakter</span>
        <span className="es-k r">Jobb szem · 4 karakter előre</span>
      </div>
      <button type="button" className="es-toggle" onClick={() => setRun((r) => !r)} aria-pressed={!run}>
        {run ? "Megállítás" : "Lejátszás"}
      </button>
    </div>
  );
}
