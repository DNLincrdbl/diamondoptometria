// Az aloldalak törzse. Az eredeti szöveg fejezetekre bontva, és minden fejezet a saját alakja szerinti
// kompozíciót kapja (kijelentés, kártyák, sticky split, sorok, csempék, idővonal), így nincs két egyforma oldal.
import Image from "next/image";
import Link from "next/link";
import { story, groupChapters, shapeOf, type Block, type Chapter } from "@/lib/story";
import { toCard, firstSentence, type Card } from "@/lib/cards";
import Ico, { iconFor } from "../Ico";
import { Arrow } from "../icons";
import StoryMotion from "./StoryMotion";
import DefsExplorer from "./DefsExplorer";
import StepsTrack from "./StepsTrack";
import EyeSpan from "./EyeSpan";

export type StoryVariant = { defs?: "explorer" | "steps" | "index"; custom?: "ages" | "eyespan"; tone?: "warm" | "night" };

const strip = (h: string) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
const TONES = ["coral", "ink", "sand"] as const;

/* ───────── apró építőkockák ───────── */

function CardView({ c, n, big }: { c: Card; n?: number; big?: boolean }) {
  return (
    <article className={`st-card${big ? " big" : ""}${c.stat ? " has-stat" : ""}`} data-rv>
      <div className="st-card-top">
        <span className="st-ic">
          <Ico name={c.icon} size={26} />
        </span>
        {n !== undefined && <span className="st-n">{String(n).padStart(2, "0")}</span>}
      </div>
      {c.stat && (
        <p className="st-stat" aria-hidden="true">
          <b data-count={/^\d+$/.test(c.stat.n) ? c.stat.n : undefined}>{c.stat.n}</b>
          {c.stat.unit && <span>{c.stat.unit}</span>}
        </p>
      )}
      {c.title && <h3 className="st-card-title">{c.title}</h3>}
      <p className="st-card-body" dangerouslySetInnerHTML={{ __html: c.body }} />
    </article>
  );
}

function Cards({ ps, cols }: { ps: Extract<Block, { t: "p" }>[]; cols?: number }) {
  const cards = ps.map((p) => toCard(p.html, p.text));
  const n = cols ?? (cards.length === 4 ? 2 : Math.min(cards.length, 3));
  return (
    <div className={`st-cards c${n}${cards.length >= 5 ? " bento" : ""}`}>
      {cards.map((c, i) => (
        <CardView key={i} c={c} n={i + 1} big={cards.length >= 5 && i === 0} />
      ))}
    </div>
  );
}

function List({ items }: { items: string[] }) {
  const short = items.every((x) => strip(x).length <= 48);
  if (short && items.length >= 4) {
    return (
      <ul className={`st-tiles n${Math.min(items.length, 8)}`}>
        {items.map((x, i) => (
          <li key={i} data-rv>
            <span className="st-tile-ic">
              <Ico name={iconFor(strip(x)) === "eye" ? (["focus", "read", "track", "brain", "eye"] as const)[i % 5] : iconFor(strip(x))} size={22} />
            </span>
            <span dangerouslySetInnerHTML={{ __html: x }} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ol className="st-rows">
      {items.map((x, i) => (
        <li key={i} data-rv>
          <span className="st-row-n">{String(i + 1).padStart(2, "0")}</span>
          <span dangerouslySetInnerHTML={{ __html: x }} />
        </li>
      ))}
    </ol>
  );
}

function Defs({ b, variant }: { b: Extract<Block, { t: "defs" }>; variant?: StoryVariant["defs"] }) {
  const items = b.items.map((d) => ({ ...d, icon: iconFor(d.title) }));
  if (variant === "explorer") return <DefsExplorer label={b.label} items={items} />;
  if (variant === "steps") return <StepsTrack label={b.label} items={items} />;
  return (
    <div className="st-index">
      {b.label && <h3 className="st-index-label">{b.label}</h3>}
      <ol>
        {items.map((d, i) => (
          <li key={d.title} data-rv>
            <span className="st-row-n">{String(i + 1).padStart(2, "0")}</span>
            <span className="st-ic">
              <Ico name={d.icon} size={26} />
            </span>
            <h4>{d.title}</h4>
            <p dangerouslySetInnerHTML={{ __html: d.html }} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function Cta({ b }: { b: Extract<Block, { t: "cta" }> }) {
  return (
    <p className="st-cta" data-rv>
      <Link href={b.href} className="btn">
        {b.text.replace(/!$/, "")}
        <span className="btn-ic">
          <Arrow />
        </span>
      </Link>
    </p>
  );
}

/** Egy fejezet törzse a split jobb oldalán: bekezdésből kártya, lista sorokká vagy csempékké. */
function Flow({ blocks, variant }: { blocks: Block[]; variant: StoryVariant }) {
  const out: React.ReactNode[] = [];
  let run: Extract<Block, { t: "p" }>[] = [];
  const flush = (k: string) => {
    if (!run.length) return;
    const r = run;
    run = [];
    out.push(
      <div key={k} className="st-flow-cards">
        {r.map((p, i) => {
          const c = toCard(p.html, p.text);
          return <CardView key={i} c={c} />;
        })}
      </div>,
    );
  };
  blocks.forEach((b, i) => {
    if (b.t === "p") return void run.push(b);
    flush(`f${i}`);
    if (b.t === "list") out.push(<List key={i} items={b.items} />);
    else if (b.t === "defs") out.push(<Defs key={i} b={b} variant={variant.defs} />);
    else if (b.t === "sub")
      out.push(
        <h3 key={i} className="st-sub" data-rv>
          {b.text}
        </h3>,
      );
    else if (b.t === "cta") out.push(<Cta key={i} b={b} />);
    else if (b.t === "sign")
      out.push(<p key={i} className="st-sign" dangerouslySetInnerHTML={{ __html: b.html }} />);
    else if (b.t === "lede") out.push(<p key={i} className="st-lede-s" dangerouslySetInnerHTML={{ __html: b.html }} />);
  });
  flush("end");
  return <>{out}</>;
}

/* ───────── kompozíciók ───────── */

function Lede({ html }: { html: string }) {
  return (
    <section className="section st-lede-sec">
      <div className="wrap">
        <p className="st-lede" data-words dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </section>
  );
}

function LedeSplit({ text }: { text: string }) {
  const { head, rest } = firstSentence(text);
  return (
    <section className="section st-lede-sec">
      <div className="wrap st-lede-split">
        <p className="st-quote-big" data-words>
          {head}
        </p>
        {rest && (
          <p className="st-long" data-rv>
            {rest}
          </p>
        )}
      </div>
    </section>
  );
}

function Statement({ c, tone }: { c: Chapter; tone: (typeof TONES)[number] }) {
  const ps = c.blocks.filter((b): b is Extract<Block, { t: "p" }> => b.t === "p");
  return (
    <section className={`section st-statement tone-${tone}`} aria-labelledby={c.id}>
      <div className="wrap">
        <h2 id={c.id} className="st-statement-h">
          {c.title}
        </h2>
        {ps.map((p, i) => (
          <p key={i} className={`st-statement-p${p.text.length > 170 ? " long" : ""}`} data-words dangerouslySetInnerHTML={{ __html: p.html }} />
        ))}
        {c.blocks
          .filter((b) => b.t === "cta")
          .map((b, i) => (
            <Cta key={i} b={b as Extract<Block, { t: "cta" }>} />
          ))}
      </div>
    </section>
  );
}

function Split({ c, alt, variant }: { c: Chapter; alt: boolean; variant: StoryVariant }) {
  const imgs = c.blocks.filter((b): b is Extract<Block, { t: "img" }> => b.t === "img");
  const rest = c.blocks.filter((b) => b.t !== "img");
  return (
    <section className={`section st-split${alt ? " alt" : ""}`} aria-labelledby={c.id}>
      <div className="wrap st-split-grid">
        <div className="st-split-aside">
          <h2 id={c.id} className="h2" data-rv>
            {c.title}
          </h2>
          {imgs[0] && (
            <figure className="st-fig" data-clip>
              <Image src={imgs[0].src} alt="" fill sizes="(max-width: 960px) 100vw, 38vw" />
            </figure>
          )}
        </div>
        <div className="st-split-body">
          <Flow blocks={rest} variant={variant} />
          {imgs.slice(1).map((im) => (
            <figure key={im.src} className="st-fig wide" data-clip>
              <Image src={im.src} alt="" fill sizes="(max-width: 960px) 100vw, 50vw" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Csak bekezdésekből álló fejezet: kártyarács (egy bekezdésnél idézet + hasábok). */
function CardsChapter({ c, alt }: { c: Chapter; alt: boolean }) {
  const ps = c.blocks.filter((b): b is Extract<Block, { t: "p" }> => b.t === "p");
  const imgs = c.blocks.filter((b): b is Extract<Block, { t: "img" }> => b.t === "img");
  if (ps.length === 1) {
    const { head, rest } = firstSentence(ps[0].text);
    return (
      <section className={`section st-quote${alt ? " alt" : ""}`} aria-labelledby={c.id}>
        <div className="wrap">
          <h2 id={c.id} className="st-quote-h" data-rv>
            {c.title}
          </h2>
          <p className="st-quote-big" data-words>
            {head}
          </p>
          {rest && (
            <p className="st-quote-rest" data-rv>
              {rest}
            </p>
          )}
        </div>
      </section>
    );
  }
  return (
    <section className={`section st-grid-sec${alt ? " alt" : ""}`} aria-labelledby={c.id}>
      <div className="wrap">
        <h2 id={c.id} className="h2 st-grid-h" data-rv>
          {c.title}
        </h2>
        <Cards ps={ps} />
        {imgs.map((im) => (
          <figure key={im.src} className="st-band" data-clip>
            <Image src={im.src} alt="" fill sizes="100vw" />
          </figure>
        ))}
      </div>
    </section>
  );
}

function CardGroup({ title, chapters, dark }: { title?: string; chapters: Chapter[]; dark: boolean }) {
  return (
    <section className={`section st-group${dark ? " dark" : ""}`} {...(dark ? { "data-nav-dark": "" } : {})} aria-label={title ?? chapters[0].title}>
      <div className="wrap">
        {title && (
          <h2 className="h2 st-group-h" data-rv>
            {title}
          </h2>
        )}
        <div className={`st-group-grid n${Math.min(chapters.length, 4)}`}>
          {chapters.map((c, i) => {
            const ps = c.blocks.filter((b): b is Extract<Block, { t: "p" }> => b.t === "p");
            const lists = c.blocks.filter((b): b is Extract<Block, { t: "list" }> => b.t === "list");
            return (
              <article key={c.id} className="st-gcard" data-rv>
                <div className="st-card-top">
                  <span className="st-ic">
                    <Ico name={iconFor(c.title ?? "") === "eye" ? (["eye", "focus", "brain", "glasses", "search"] as const)[i % 5] : iconFor(c.title ?? "")} size={26} />
                  </span>
                  <span className="st-n">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 id={c.id}>{c.title}</h3>
                {ps.map((p, j) => (
                  <p key={j} dangerouslySetInnerHTML={{ __html: p.html }} />
                ))}
                {lists.map((l, j) => (
                  <ul key={j}>
                    {l.items.map((x, k) => (
                      <li key={k} dangerouslySetInnerHTML={{ __html: x }} />
                    ))}
                  </ul>
                ))}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Bevezető (cím nélküli) rész: az első bekezdés nagy felvezetés, a többi kártya. */
function Intro({ c, variant, first: isFirst = true }: { c: Chapter; variant: StoryVariant; first?: boolean }) {
  const out: React.ReactNode[] = [];
  const blocks = [...c.blocks];
  if (!isFirst) {
    return (
      <section className="section st-note">
        <div className="wrap">
          {blocks.map((b, i) =>
            b.t === "p" ? (
              <p key={i} className={i === 0 ? "st-note-big" : "st-note-p"} data-rv dangerouslySetInnerHTML={{ __html: b.html }} />
            ) : b.t === "sign" ? (
              <p key={i} className="st-sign" dangerouslySetInnerHTML={{ __html: b.html }} />
            ) : b.t === "cta" ? (
              <Cta key={i} b={b} />
            ) : null,
          )}
        </div>
      </section>
    );
  }
  const first = blocks[0];
  const firstLen = first?.t === "lede" ? strip(first.html).length : first?.t === "p" ? first.text.length : 0;
  if (first && (first.t === "lede" || first.t === "p") && firstLen > 220) {
    out.push(<LedeSplit key="lede" text={first.t === "p" ? first.text : strip(first.html)} />);
    blocks.shift();
  } else if (first && (first.t === "lede" || (first.t === "p" && first.text.length <= 220))) {
    out.push(<Lede key="lede" html={first.html} />);
    blocks.shift();
  } else if (first?.t === "p") {
    // hosszú nyitó bekezdés: az első mondat nagyban, a többi mellette
    const { head, rest } = firstSentence(first.text);
    out.push(
      <section key="lede" className="section st-lede-sec">
        <div className="wrap st-lede-split">
          <p className="st-quote-big" data-words>
            {head}
          </p>
          {rest && (
            <p className="st-long" data-rv>
              {rest}
            </p>
          )}
        </div>
      </section>,
    );
    blocks.shift();
  }
  let ps: Extract<Block, { t: "p" }>[] = [];
  const flush = (k: string) => {
    if (!ps.length) return;
    out.push(
      <section key={k} className="section st-intro-cards">
        <div className="wrap">
          <Cards ps={ps} />
        </div>
      </section>,
    );
    ps = [];
  };
  blocks.forEach((b, i) => {
    if (b.t === "p") return void ps.push(b);
    flush(`p${i}`);
    if (b.t === "defs")
      out.push(
        <section key={i} className={`section st-defs-sec${variant.defs ? ` v-${variant.defs}` : ""}`}>
          <div className="wrap">
            <Defs b={b} variant={variant.defs} />
          </div>
        </section>,
      );
    else if (b.t === "list")
      out.push(
        <section key={i} className="section st-list-sec">
          <div className="wrap">
            <List items={b.items} />
          </div>
        </section>,
      );
    else if (b.t === "cta")
      out.push(
        <div key={i} className="wrap">
          <Cta b={b} />
        </div>,
      );
    else if (b.t === "img")
      out.push(
        <div key={i} className="wrap">
          <figure className="st-band" data-clip>
            <Image src={b.src} alt="" fill sizes="100vw" />
          </figure>
        </div>,
      );
    else if (b.t === "sign")
      out.push(
        <div key={i} className="wrap">
          <p className="st-sign" dangerouslySetInnerHTML={{ __html: b.html }} />
        </div>,
      );
  });
  flush("end");
  return <>{out}</>;
}

/* ───────── oldalspecifikus kompozíciók ───────── */

/** Felnőtt szemvizsgálat: az eredeti szöveg életkorok szerinti idővonalként. */
function Ages({ c }: { c: Chapter }) {
  const ps = c.blocks.filter((b): b is Extract<Block, { t: "p" }> => b.t === "p");
  const cta = c.blocks.find((b): b is Extract<Block, { t: "cta" }> => b.t === "cta");
  const steps = [
    { n: "0–6", unit: "év", title: "Születéskor, majd 1, 3 és 6 évesen", p: ps[1] },
    { n: "30–35", unit: "év", title: "Funduskamerás vizsgálat", p: ps[2] },
    { n: "40+", unit: "év", title: "Legalább kétévente", p: ps[3] },
  ];
  return (
    <>
      <LedeSplit text={ps[0].text} />
      <section className="section st-ages" aria-labelledby="eletkorok">
        <div className="wrap">
          <h2 id="eletkorok" className="h2" data-rv>
            Mikor nézessük meg a szemünket?
          </h2>
          <ol className="ages-track" data-line>
            {steps.map((s) => (
              <li key={s.n} data-rv>
                <p className="ages-n">
                  <b>{s.n}</b>
                  <span>{s.unit}</span>
                </p>
                <h3>{s.title}</h3>
                <p dangerouslySetInnerHTML={{ __html: s.p?.html ?? "" }} />
              </li>
            ))}
          </ol>
          {cta && <Cta b={cta} />}
        </div>
      </section>
      <section className="section st-statement tone-ink" data-nav-dark>
        <div className="wrap">
          <p className={`st-statement-p${(ps[4]?.text.length ?? 0) > 170 ? " long" : ""}`} data-words dangerouslySetInnerHTML={{ __html: ps[4]?.html ?? "" }} />
        </div>
      </section>
      <section className="section st-split">
        <div className="wrap st-split-grid">
          <div className="st-split-aside">
            <figure className="st-fig" data-clip>
              <Image src="/img/fundus.jpg" alt="Funduskamerás felvétel a rendelőben" fill sizes="(max-width: 960px) 100vw, 38vw" />
            </figure>
          </div>
          <div className="st-split-body">{ps[5] && <CardView c={toCard(ps[5].html, ps[5].text, "search")} />}</div>
        </div>
      </section>
    </>
  );
}

/** Funkcionális optometria: élő fixáció-demó a szöveg mellett. */
function EyeSpanStory({ c }: { c: Chapter }) {
  const ps = c.blocks.filter((b): b is Extract<Block, { t: "p" }> => b.t === "p");
  const [p0, p1, ...rest] = ps;
  const { head, rest: tail } = firstSentence(p0.text);
  return (
    <>
      <section className="section st-split st-eyespan" aria-label="Hogyan olvas a szem">
        <div className="wrap st-split-grid">
          <div className="st-split-aside">
            <EyeSpan />
          </div>
          <div className="st-split-body">
            {head.length <= 180 ? (
              <>
                <p className="st-lede-s" data-rv>
                  {head}
                </p>
                <p className="st-long" data-rv>
                  {tail}
                </p>
              </>
            ) : (
              <p className="st-long big" data-rv>
                {p0.text}
              </p>
            )}
          </div>
        </div>
      </section>
      {p1 && (
        <section className="section st-statement tone-coral">
          <div className="wrap">
            <p className={`st-statement-p${p1.text.length > 170 ? " long" : ""}`} data-words dangerouslySetInnerHTML={{ __html: p1.html }} />
          </div>
        </section>
      )}
      {rest.length > 0 && (
        <section className="section st-intro-cards">
          <div className="wrap">
            <Cards ps={rest} cols={2} />
          </div>
        </section>
      )}
    </>
  );
}

/* ───────── fő komponens ───────── */

export default function Story({ slug, variant = {} }: { slug: string; variant?: StoryVariant }) {
  const { chapters, en } = story(slug);
  const groups = groupChapters(chapters);
  let tone = 0;
  let alt = 0;

  const body =
    variant.custom === "ages" && chapters[0] ? (
      <Ages c={chapters[0]} />
    ) : variant.custom === "eyespan" && chapters[0] ? (
      <EyeSpanStory c={chapters[0]} />
    ) : (
      groups.map((g, gi) => {
        if (g.kind === "intro") return <Intro key={gi} c={g.chapter} variant={variant} first={gi === 0} />;
        if (g.kind === "cards") return <CardGroup key={gi} title={g.title} chapters={g.chapters} dark={variant.tone === "night" || gi % 2 === 1} />;
        const c = g.chapter;
        if (g.shape === "statement") return <Statement key={gi} c={c} tone={TONES[tone++ % TONES.length]} />;
        const onlyText = c.blocks.every((b) => b.t === "p" || b.t === "img") && shapeOf(c) !== "statement";
        if (onlyText) return <CardsChapter key={gi} c={c} alt={alt++ % 2 === 1} />;
        return <Split key={gi} c={c} alt={alt++ % 2 === 1} variant={variant} />;
      })
    );

  return (
    <StoryMotion>
      {body}
      {en && (
        <section className="section st-en">
          <div className="wrap">
            <details className="en-block">
              <summary>
                <span>English version</span>
                <Arrow />
              </summary>
              <div className="prose" lang="en" dangerouslySetInnerHTML={{ __html: en }} />
            </details>
          </div>
        </section>
      )}
    </StoryMotion>
  );
}
