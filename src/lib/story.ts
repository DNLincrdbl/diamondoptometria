// Az eredeti oldalak HTML-jéből típusos blokkok és fejezetek: ebből rakja össze a Story komponens
// a tartalom alakjához illő kompozíciókat (nem egy sablon minden oldalra).
import { rawPage } from "./pages";

export type Def = { title: string; html: string };
export type Block =
  | { t: "p"; html: string; text: string }
  | { t: "lede"; html: string }
  | { t: "defs"; label?: string; items: Def[] }
  | { t: "list"; items: string[] }
  | { t: "img"; src: string }
  | { t: "sub"; text: string }
  | { t: "cta"; href: string; text: string }
  | { t: "sign"; html: string };

export type Chapter = { id: string; title?: string; level: 2 | 3; blocks: Block[] };
export type Shape = "statement" | "compact" | "split";

const strip = (h: string) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const slugify = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "resz";

type Tok = { tag: "p" | "h2" | "h3" | "ul" | "hr" | "img" | "lead"; inner: string };

function tokens(slug: string): Tok[] {
  const p = rawPage(slug);
  if (!p) return [];
  const out: Tok[] = [];
  const re = /<(p|h2|h3|ul)(\s[^>]*)?>([\s\S]*?)<\/\1>|<hr\s*\/?>|§IMG(\d+)§/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(p.html))) {
    if (m[0].startsWith("<hr")) out.push({ tag: "hr", inner: "" });
    else if (m[4] !== undefined) {
      const f = p.images[Number(m[4])];
      if (f) out.push({ tag: "img", inner: `/img/orig/${f}` });
    } else {
      const tag = m[1] as Tok["tag"];
      out.push({ tag: tag === "p" && /class="lead"/.test(m[2] ?? "") ? "lead" : tag, inner: m[3].trim() });
    }
  }
  return out;
}

/** Egy oldal szétbontva: bevezető mondat (ha az eredetiben volt), fejezetek, angol rész. */
export function story(slug: string) {
  const toks = tokens(slug);
  let lead: string | undefined;
  const main: Block[] = [];
  const heads: { at: number; level: 2 | 3; text: string }[] = [];
  let en: string | undefined;

  for (let i = 0; i < toks.length; i++) {
    const { tag, inner } = toks[i];
    if (tag === "hr") {
      // az angol nyelvű rész (Ildikó oldala) egyben, lenyitható blokkban
      en = toks
        .slice(i + 1)
        .map((t) => (t.tag === "img" ? "" : `<${t.tag === "lead" ? "p" : t.tag}>${t.inner}</${t.tag === "lead" ? "p" : t.tag}>`))
        .join("");
      break;
    }
    if (tag === "lead") {
      lead = strip(inner);
      continue;
    }
    if (tag === "img") {
      main.push({ t: "img", src: inner });
      continue;
    }
    if (tag === "h2" || tag === "h3") {
      let text = strip(inner);
      if (text.length > 3 && text === text.toUpperCase()) text = text.charAt(0) + text.slice(1).toLowerCase();
      if (text) heads.push({ at: main.length, level: tag === "h2" ? 2 : 3, text });
      main.push({ t: "sub", text });
      continue;
    }
    if (tag === "ul") {
      const items = [...inner.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((x) => x[1].trim()).filter(Boolean);
      if (items.length) main.push({ t: "list", items });
      continue;
    }
    // bekezdés
    const text = strip(inner);
    const link = inner.match(/^<a href="([^"]+)">([\s\S]*?)<\/a>$/);
    if (link) {
      if (strip(link[2])) main.push({ t: "cta", href: link[1], text: strip(link[2]) });
      continue;
    }
    if (!text) continue;
    if (/^<em>/.test(inner) && text.length < 80) {
      main.push({ t: "sign", html: inner });
      continue;
    }
    const def = inner.match(/^<strong>([^<]{2,80}?)\s*<\/strong>\s*([\s\S]+)$/);
    if (def && /:\s*$/.test(def[1])) {
      const item = { title: strip(def[1]).replace(/:$/, ""), html: def[2].trim() };
      const prev = main[main.length - 1];
      if (prev?.t === "defs") prev.items.push(item);
      else {
        // az előtte álló "...a következők:" mondat lesz a csoport felirata
        let label: string | undefined;
        if (prev?.t === "p" && /:\s*$/.test(prev.text)) {
          const sentences = prev.text.split(/(?<=[.!?])\s+/);
          label = sentences.pop()!.replace(/:\s*$/, "");
          if (sentences.length) {
            prev.text = sentences.join(" ");
            prev.html = prev.text;
          } else main.pop();
        }
        main.push({ t: "defs", label, items: [item] });
      }
      continue;
    }
    const strongOnly = inner.match(/^<strong>([\s\S]+?)<\/strong>$/);
    if (strongOnly && /[?:]$|^[^.]+$/.test(text)) {
      heads.push({ at: main.length, level: 3, text });
      main.push({ t: "sub", text });
      continue;
    }
    if (/^<strong>[^<]+\.<\/strong>/.test(inner) && main.length === 0) {
      main.push({ t: "lede", html: inner });
      continue;
    }
    main.push({ t: "p", html: inner.replace(/^\((.*)\)$/s, "$1"), text });
  }

  // fejezethatár: h2, ha legalább kettő van belőle, különben minden címsor
  const h2s = heads.filter((h) => h.level === 2).length;
  const cutLevel: 2 | 3 = h2s >= 2 ? 2 : 3;
  const chapters: Chapter[] = [];
  const used = new Set<string>();
  let cur: Chapter = { id: "bevezeto", level: 2, blocks: [] };
  for (const b of main) {
    if (b.t === "sub") {
      const h = heads.find((x) => x.text === b.text);
      const isCut = h && (cutLevel === 3 || h.level === 2);
      if (isCut) {
        if (cur.blocks.length || cur.title) chapters.push(cur);
        let id = slugify(b.text);
        while (used.has(id)) id += "-2";
        used.add(id);
        cur = { id, title: b.text, level: h!.level, blocks: [] };
        continue;
      }
    }
    cur.blocks.push(b);
  }
  if (cur.blocks.length || cur.title) chapters.push(cur);
  return { lead, chapters, en };
}

const textLen = (bs: Block[]) => bs.reduce((n, b) => n + (b.t === "p" ? b.text.length : 0), 0);

/** A fejezet alakja dönti el a kompozíciót. */
export function shapeOf(c: Chapter): Shape {
  const has = (t: Block["t"]) => c.blocks.some((b) => b.t === t);
  const lists = c.blocks.filter((b) => b.t === "list").length;
  if (c.title && !has("list") && !has("defs") && !has("img") && textLen(c.blocks) <= 260 && c.blocks.length > 0) return "statement";
  if (c.title && lists <= 1 && !has("defs") && !has("img") && textLen(c.blocks) <= 760 && !c.blocks.some((b) => b.t === "sub")) return "compact";
  return "split";
}

export type Group =
  | { kind: "intro"; chapter: Chapter }
  | { kind: "single"; chapter: Chapter; shape: Shape; index: number }
  | { kind: "cards"; title?: string; chapters: Chapter[] };

/** Egymás utáni rövid fejezetek kártyaráccsá állnak össze; az üres címsor a rács címe lesz. */
export function groupChapters(chapters: Chapter[]): Group[] {
  const out: Group[] = [];
  let i = 0;
  let n = 0;
  while (i < chapters.length) {
    const c = chapters[i];
    if (!c.title) {
      out.push({ kind: "intro", chapter: c });
      i++;
      continue;
    }
    const emptyParent = c.blocks.length === 0;
    const start = emptyParent ? i + 1 : i;
    let j = start;
    const compactish = (x: Chapter) => {
      const s = shapeOf(x);
      return (s === "compact" || s === "statement") && !/\?$/.test(x.title ?? "");
    };
    while (j < chapters.length && compactish(chapters[j])) j++;
    // az utolsó kártya lista utáni bekezdései kikerülnek a rács után
    if (j - start >= 2 || (emptyParent && j - start >= 1)) {
      const run = chapters.slice(start, j).map((x) => ({ ...x, blocks: [...x.blocks] }));
      const last = run[run.length - 1];
      const li = last.blocks.findIndex((b) => b.t === "list");
      let tail: Block[] = [];
      if (li >= 0 && li < last.blocks.length - 1) {
        tail = last.blocks.slice(li + 1);
        last.blocks = last.blocks.slice(0, li + 1);
      }
      if (run.length >= 3 || emptyParent || run.every((x) => x.blocks.some((b) => b.t === "list"))) {
        out.push({ kind: "cards", title: emptyParent ? c.title : undefined, chapters: run });
        if (tail.length) out.push({ kind: "intro", chapter: { id: `${last.id}-tovabb`, level: 3, blocks: tail } });
        i = j;
        continue;
      }
    }
    if (emptyParent && start < chapters.length) {
      // üres h2 + egyetlen alfejezet: összevonva, az alcím alcímként marad
      const child = chapters[start];
      const merged: Chapter = { ...child, title: c.title, blocks: [{ t: "sub", text: child.title ?? "" }, ...child.blocks] };
      out.push({ kind: "single", chapter: merged, shape: "split", index: n++ });
      i = start + 1;
      continue;
    }
    out.push({ kind: "single", chapter: c, shape: shapeOf(c), index: n++ });
    i++;
  }
  return out;
}
