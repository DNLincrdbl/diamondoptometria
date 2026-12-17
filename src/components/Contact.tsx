"use client";

import { useEffect, useState, type FormEvent } from "react";
import { contact, hours } from "@/lib/content";
import { Arrow } from "./icons";

type Errors = Partial<Record<"name" | "email" | "message" | "consent", string>>;

export default function Contact({ headless = false }: { headless?: boolean }) {
  const [today, setToday] = useState<number | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  useEffect(() => setToday(new Date().getDay()), []);

  // Nincs még szerveroldali küldés: az űrlap az e-mail-programban nyitja meg a kitöltött levelet.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const email = String(f.get("email") ?? "").trim();
    const phone = String(f.get("phone") ?? "").trim();
    const message = String(f.get("message") ?? "").trim();
    const err: Errors = {};
    if (!name) err.name = "Kérjük, adja meg a nevét.";
    if (!/^\S+@\S+\.\S+$/.test(email)) err.email = "Kérjük, érvényes e-mail-címet adjon meg.";
    if (message.length < 5) err.message = "Írja le röviden, miben segíthetünk.";
    if (!f.get("consent")) err.consent = "A küldéshez fogadja el az adatkezelési tájékoztatót.";
    setErrors(err);
    if (Object.keys(err).length) {
      const first = e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(err)[0]}"]`);
      first?.focus();
      return;
    }
    const body = `${message}\n\n${name}\n${email}${phone ? "\n" + phone : ""}`;
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent("Időpontkérés – " + name)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <section id="kapcsolat" className={`section${headless ? " headless" : ""}`} aria-labelledby="contact-title">
      <div className="wrap contact-grid">
        <div className="contact-info">
          <p className="addr-city">{contact.city}</p>
          <h2 id="contact-title" className="sr-only">
            Kapcsolat és időpontfoglalás
          </h2>
          <address className="address">{contact.street}</address>
          <div className="contact-quick">
            <a href={contact.phoneHref} className="btn">
              {contact.phone}
              <span className="btn-ic">
                <Arrow />
              </span>
            </a>
            <a href={contact.mapsHref} className="btn ghost" target="_blank" rel="noopener">
              Útvonaltervezés
            </a>
          </div>
          <p style={{ margin: "18px 0 0" }}>
            <a className="link" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
          </p>

          <div className="hours">
            <h3>Nyitvatartás</h3>
            <dl>
              {hours.map((h) => (
                <div key={h.day} className={`row${today === h.idx ? " today" : ""}`}>
                  <dt>
                    {h.day}
                    {h.note && <small>{h.note}</small>}
                  </dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <form className="contact-form" noValidate onSubmit={submit} aria-labelledby="form-title">
          <h3 id="form-title" className="h3">
            Kérjen időpontot
          </h3>
          <p>Hagyjon üzenetet, és visszahívjuk.</p>
          <div className="field">
            <label htmlFor="f-name">Név</label>
            <input id="f-name" name="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined} />
            {errors.name && <span id="e-name" className="err">{errors.name}</span>}
          </div>
          <div className="field">
            <label htmlFor="f-email">E-mail-cím</label>
            <input id="f-email" name="email" type="email" inputMode="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "e-email" : undefined} />
            {errors.email && <span id="e-email" className="err">{errors.email}</span>}
          </div>
          <div className="field">
            <label htmlFor="f-phone">Telefonszám (nem kötelező)</label>
            <input id="f-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" />
          </div>
          <div className="field">
            <label htmlFor="f-msg">Üzenet</label>
            <textarea id="f-msg" name="message" aria-invalid={!!errors.message} aria-describedby={errors.message ? "e-msg" : undefined} />
            {errors.message && <span id="e-msg" className="err">{errors.message}</span>}
          </div>
          <label className="check">
            <input type="checkbox" name="consent" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "e-consent" : undefined} />
            <span>
              Elfogadom az{" "}
              <a href="/jotallas-aszf">
                adatkezelési tájékoztatót és az ÁSZF-et
              </a>
              .
              {errors.consent && (
                <span id="e-consent" className="err" style={{ display: "block", color: "var(--coral-text)", fontWeight: 600 }}>
                  {errors.consent}
                </span>
              )}
            </span>
          </label>
          <button type="submit" className="btn">
            Üzenetet küldök
            <span className="btn-ic">
              <Arrow />
            </span>
          </button>
          {sent && (
            <p className="form-ok" role="status">
              Megnyitottuk a levelet az e-mail-programjában. Ha nem jelent meg, írjon a {contact.email} címre.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
