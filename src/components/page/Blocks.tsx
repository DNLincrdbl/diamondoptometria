import Image from "next/image";
import Link from "next/link";
import { rawPage, confBySlug, pageTitle, pricesFor } from "@/lib/pages";
import { contact } from "@/lib/content";
import { Arrow } from "../icons";

const fmt = (n: number) => n.toLocaleString("hu-HU").replace(/\u00a0/g, " ");

/** A vélemények oldal: az eredeti, teljes szövegű vélemények kártyafalban. */
export function ReviewsWall() {
  const html = rawPage("velemenyek")?.html ?? "";
  const items: { name: string; body: string }[] = [];
  const re = /<h3>(.*?)<\/h3>(.*?)(?=<h3>|$)/gs;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const name = m[1].replace(/<[^>]+>/g, "").trim();
    if (!name || name.endsWith(":") || name.split(" ").length < 2) continue;
    items.push({ name, body: m[2].trim() });
  }
  return (
    <section className="section reviews-wall" aria-label="Vélemények">
      <div className="wrap">
        <ul className="rw-grid">
          {items.map((r) => (
            <li key={r.name} className="rw-card">
              <div className="rw-body" dangerouslySetInnerHTML={{ __html: r.body }} />
              <div className="review-who">
                <span className="av" aria-hidden="true">
                  {r.name
                    .split(/[\s-]+/)
                    .slice(-2)
                    .map((p) => p[0])
                    .join("")}
                </span>
                <div>
                  <b>{r.name}</b>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Team() {
  return (
    <section className="section" aria-label="Munkatársaink">
      <div className="wrap">
        <Link href="/dombrady-ildiko-od---neurooptometria-vision-therapy" className="team-card">
          <div className="team-photo">
            <Image src="/img/ildiko.jpg" alt="Dombrády Ildikó portréja" fill sizes="350px" />
          </div>
          <div className="team-body">
            <span className="muted">Funkcionális optometrista</span>
            <h2 className="h2">Dombrády Ildikó OD.</h2>
            <p className="lead">Neurooptometriai és Vision Therapy szakember, a Diamond Optometria szakmai vezetője.</p>
            <span className="btn ghost">
              Bemutatkozás
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}

/** A kapcsolódó díjak nagy számokkal, a tartalom végén. */
export function PriceStrip({ idx }: { idx?: number[] }) {
  const list = pricesFor(idx);
  if (!list.length) return null;
  return (
    <section className="section price-strip" aria-labelledby="ps-title">
      <div className="wrap">
        <div className="ps-head">
          <h2 id="ps-title" className="h2">
            Díjak
          </h2>
          <Link href="/araink" className="link">
            Teljes árlista
          </Link>
        </div>
        <ul className={`ps-list n${list.length}`}>
          {list.map((p) => (
            <li key={p.name}>
              <p className="ps-price">
                <b>{fmt(p.price)}</b>
                <span>Ft</span>
              </p>
              <h3>{p.name}</h3>
              {p.time && <span className="muted">{p.time}</span>}
            </li>
          ))}
        </ul>
        <div className="ps-actions">
          <a href={contact.phoneHref} className="btn">
            Időpont: {contact.phone}
            <span className="btn-ic">
              <Arrow />
            </span>
          </a>
          <Link href="/kapcsolat" className="btn ghost">
            Üzenetet írok
          </Link>
        </div>
      </div>
    </section>
  );
}

export function Related({ slugs }: { slugs?: string[] }) {
  if (!slugs?.length) return null;
  return (
    <section className="section related" aria-labelledby="rel-title">
      <div className="wrap">
        <h2 id="rel-title" className="h2">
          Kapcsolódó oldalak
        </h2>
        <ul className="rel-grid">
          {slugs.map((s) => {
            const c = confBySlug(s);
            return (
              <li key={s}>
                <Link href={`/${s}`} className="rel-card">
                  <div className="rel-media">
                    {c?.hero ? (
                      <Image src={c.hero.src} alt="" fill sizes="(max-width: 760px) 100vw, 33vw" />
                    ) : (
                      <span className="rel-mark" aria-hidden="true" />
                    )}
                  </div>
                  <div className="rel-body">
                    <h3 className="h3">{pageTitle(s)}</h3>
                    <span className="tile-plus" aria-hidden="true">
                      <Arrow />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
