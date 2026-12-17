import raw from "./pages.json";
import { prices } from "./content";

export type RawPage = { title: string; metaTitle: string; description: string; html: string; images: string[] };
const data = raw as Record<string, RawPage>;

export type PageKind = "service" | "about" | "article" | "legal" | "special";
export type Extra = "reading" | "amblyoplay" | "pricing" | "contact" | "reviews" | "gallery" | "team" | "specialist" | "place";

export type PageConf = {
  slug: string;
  kind: PageKind;
  section?: "Szolgáltatások" | "Rólunk";
  hero?: { src: string; alt: string; pos?: string };
  extras?: Extra[];
  prices?: number[]; // a prices tömb indexei
  related?: string[];
  description?: string; // ha az eredeti meta leírás gyenge
  h1?: string;
  intro?: "wide" | "split" | "overlay" | "type";
  story?: { defs?: "explorer" | "steps" | "index"; custom?: "ages" | "eyespan"; tone?: "warm" | "night" };
};

const svc = ["felnott-szemvizsgalat", "gyerekszemeszet-budapesten", "amblyoplay", "diagnosztikai-szemeszet", "specialis-szemuvegek-keszitese"];

export const pageConf: PageConf[] = [
  {
    slug: "felnott-szemvizsgalat", intro: "split", story: { custom: "ages" },
    kind: "service",
    section: "Szolgáltatások",
    hero: { src: "/img/slitlamp.jpg", alt: "Felnőtt szemvizsgálat réslámpával" },
    prices: [1, 2, 4],
    related: ["diagnosztikai-szemeszet", "specialis-szemuvegek-keszitese", "kontaktlencse-illesztes"],
    description:
      "Felnőtt szemvizsgálat Budapesten, a II. kerületben: 60–90 perces optometriai vizsgálat, funduskamera és személyre szabott terápiás javaslat a Diamond Optometrián.",
  },
  {
    slug: "gyerekszemeszet-budapesten", intro: "overlay",
    kind: "service",
    section: "Szolgáltatások",
    hero: { src: "/img/hero-occluder.jpg", alt: "Kislány takarólapáttal látásvizsgálat közben", pos: "35% 40%" },
    extras: ["reading"],
    prices: [0, 3, 4],
    related: ["vision-terapia-budapesten--celzott-fejlesztes-gyermekeknek", "amblyoplay", "az-iras-es-olvasas-tanulasa-a-latassal-kezdodik"],
    description:
      "Gyerekszemészet és gyermek optometria Budapesten: fénytörési hibák, kancsalság, tompalátás és a látásfunkciók komplex vizsgálata, gyermekbarát környezetben.",
  },
  {
    slug: "optometriai-es-funkcionalis-optometriai-rendeles", intro: "split", story: { custom: "eyespan" },
    kind: "service",
    section: "Szolgáltatások",
    hero: { src: "/img/exam-boy.jpg", alt: "Kisfiú próbakeretben a vizsgálószéken" },
    extras: ["reading"],
    prices: [0, 1],
    related: ["gyerekszemeszet-budapesten", "vision-terapia-budapesten--celzott-fejlesztes-gyermekeknek", "amblyoplay"],
    description:
      "Funkcionális optometriai rendelés Budapesten: konvergencia, akkomodáció és fixáció vizsgálata, megfelelő szemüveg és Vision Therapy olvasási, írási nehézségek esetén.",
  },
  {
    slug: "vision-terapia-budapesten--celzott-fejlesztes-gyermekeknek", intro: "overlay",
    kind: "service",
    section: "Szolgáltatások",
    hero: { src: "/img/vt-gym.jpg", alt: "A Vision Therapy terem tornaszerekkel és színes padlóval" },
    prices: [0, 3, 4],
    related: ["gyerekszemeszet-budapesten", "amblyoplay", "optometriai-es-funkcionalis-optometriai-rendeles"],
    description:
      "Vision terápia Budapesten: célzott, amerikai módszertanú látásfejlesztés gyermekeknek olvasási, írási és figyelmi nehézségek, kancsalság és tompalátás esetén.",
  },
  {
    slug: "amblyoplay", intro: "type",
    kind: "service",
    section: "Szolgáltatások",
    extras: ["amblyoplay"],
    prices: [0, 3],
    related: ["vision-terapia-budapesten--celzott-fejlesztes-gyermekeknek", "gyerekszemeszet-budapesten", "optometriai-es-funkcionalis-optometriai-rendeles"],
    description:
      "AmblyoPlay tompalátás-kezelés Budapesten: dichoptikus terápiás játékok piros-zöld szemüveggel, napi 30 perc otthon, követhető fejlődéssel.",
  },
  {
    slug: "diagnosztikai-szemeszet", intro: "wide", story: { defs: "index", tone: "night" },
    kind: "service",
    section: "Szolgáltatások",
    hero: { src: "/img/exam-autoref.jpg", alt: "Műszeres szemvizsgálat a rendelőben" },
    prices: [2, 1],
    related: ["felnott-szemvizsgalat", "specialis-szemuvegek-keszitese", "kontaktlencse-illesztes"],
    description:
      "Diagnosztikai szemészet Budapesten: OCT és funduskamerás szűrés glaucoma, szürkehályog, diabéteszes retinopátia és maculadegeneráció korai felismerésére.",
  },
  {
    slug: "specialis-szemuvegek-keszitese", intro: "wide", story: { defs: "explorer" },
    kind: "service",
    section: "Szolgáltatások",
    hero: { src: "/img/frames.jpg", alt: "Szemüvegkeretek sorban a vitrinben" },
    prices: [1],
    related: ["kontaktlencse-illesztes", "felnott-szemvizsgalat", "diagnosztikai-szemeszet"],
  },
  {
    slug: "kontaktlencse-illesztes", intro: "split", story: { defs: "steps" },
    kind: "service",
    section: "Szolgáltatások",
    hero: { src: "/img/lens-set.jpg", alt: "Próbalencse-készlet fadobozban" },
    prices: [1, 3],
    related: ["specialis-szemuvegek-keszitese", "felnott-szemvizsgalat", "diagnosztikai-szemeszet"],
  },
  {
    slug: "az-iras-es-olvasas-tanulasa-a-latassal-kezdodik", intro: "overlay",
    kind: "article",
    section: "Szolgáltatások",
    hero: { src: "/img/trial-frame-boy.jpg", alt: "A szakember próbakeretet illeszt egy kisfiúra" },
    extras: ["reading"],
    prices: [0],
    related: ["gyerekszemeszet-budapesten", "vision-terapia-budapesten--celzott-fejlesztes-gyermekeknek", "amblyoplay"],
    description:
      "Az iskolai beválás egyik alapfeltétele a jól működő binokuláris látás. Iskola előtti prevenciós szűrés és Vision Therapy 3 éves kortól, Budapesten.",
  },
  {
    slug: "dombrady-ildiko-od---neurooptometria-vision-therapy",
    kind: "about",
    section: "Rólunk",
    extras: ["specialist"],
    related: ["rolunk", "vision-terapia-budapesten--celzott-fejlesztes-gyermekeknek", "amblyoplay"],
    description:
      "Dombrády Ildikó OD. optometrista, neurooptometriai és Vision Therapy szakember: gyermekoptometria, tompalátás-rehabilitáció, binokuláris látás, neurooptometriai rehabilitáció.",
  },
  {
    slug: "rolunk", intro: "wide",
    kind: "about",
    section: "Rólunk",
    hero: { src: "/img/reception.jpg", alt: "A Diamond Optometria világos recepciója" },
    extras: ["place"],
    related: ["dombrady-ildiko-od---neurooptometria-vision-therapy", "galeria", "velemenyek"],
    description:
      "A Diamond Optometria 2000 óta foglalkozik optometriával. Klinikai szemészeti és optometriai rendelés felnőtteknek és gyermekeknek Budapesten, az Essilor kiemelt partnereként.",
  },
  { slug: "munkatarsaink", kind: "special", section: "Rólunk", extras: ["team"], related: ["rolunk", "galeria", "velemenyek"], description: "Ismerje meg a Diamond Optometria szakembereit." },
  { slug: "galeria", kind: "special", section: "Rólunk", extras: ["gallery"], related: ["rolunk", "munkatarsaink", "velemenyek"], description: "Fotók a Diamond Optometria budapesti rendelőjéről, a Vision Therapy teremről és a vizsgálatokról." },
  {
    slug: "velemenyek",
    kind: "special",
    section: "Rólunk",
    extras: ["reviews"],
    related: ["rolunk", "galeria", "gyerekszemeszet-budapesten"],
    description: "Szülők és páciensek véleményei a Diamond Optometria vizsgálatairól, Vision Therapy-járól és szemüvegeiről.",
  },
  {
    slug: "araink",
    kind: "special",
    extras: ["pricing"],
    related: ["felnott-szemvizsgalat", "gyerekszemeszet-budapesten", "diagnosztikai-szemeszet"],
    h1: "Áraink",
    description:
      "A Diamond Optometria vizsgálati díjai: komplex gyermekoptometriai vizsgálat, felnőtt optometriai vizsgálat, OCT szűrés, 3 és 6 hónapos kontrollvizsgálatok.",
  },
  {
    slug: "kapcsolat",
    kind: "special",
    extras: ["contact"],
    h1: "Kapcsolat",
    description: "Diamond Optometria, 1028 Budapest, Kertváros utca 63. Bejelentkezés: +36 30 680 9925. Nyitvatartás és időpontkérés.",
  },
  {
    slug: "miert-fontos-az-omega-3", intro: "type",
    kind: "article",
    hero: { src: "/img/iris-macro.jpg", alt: "Barna írisz és pupilla közelről" },
    related: ["informaciok", "diagnosztikai-szemeszet", "felnott-szemvizsgalat"],
    description: "Miért fontos az Omega-3 a szem és az idegrendszer működésében? A retina, a DHA és a zsírsav-egyensúly szerepe.",
  },
  {
    slug: "informaciok",
    kind: "legal",
    section: "Rólunk",
    related: ["gyerekszemeszet-budapesten", "vision-terapia-budapesten--celzott-fejlesztes-gyermekeknek", "miert-fontos-az-omega-3"],
    description: "Hasznos információk a gyerekszemészetről és a Vision Therapy-ról a Diamond Optometriától.",
  },
  { slug: "jotallas-aszf", kind: "legal", description: "A Diamond Optometria Vision Therapy Center általános szerződési feltételei és adatkezelési tájékoztatója." },
  { slug: "impresszum", kind: "legal", description: "A Diamond Optometria üzemeltetőjének adatai." },
];

export const confBySlug = (slug: string) => pageConf.find((p) => p.slug === slug);
export const rawPage = (slug: string) => data[slug];
export const pageTitle = (slug: string) => confBySlug(slug)?.h1 ?? data[slug]?.title ?? slug;
export const pricesFor = (idx?: number[]) => (idx ?? []).map((i) => prices[i]);
export const serviceSlugs = svc;

/** Fejléc-azonosítók a tartalomjegyzékhez + képhelyőrzők cseréje. */
export function prepareHtml(slug: string) {
  const p = data[slug];
  if (!p) return { html: "", toc: [] as { id: string; text: string; level: number }[] };
  const toc: { id: string; text: string; level: number }[] = [];
  const used = new Set<string>();
  const slugify = (t: string) =>
    t
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);
  let html = p.html.replace(/<(h2|h3)>(.*?)<\/\1>/g, (_, tag: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").trim();
    let id = slugify(text) || "resz";
    while (used.has(id)) id += "-2";
    used.add(id);
    if (tag === "h2" || toc.length < 14) toc.push({ id, text, level: tag === "h2" ? 2 : 3 });
    return `<${tag} id="${id}">${inner}</${tag}>`;
  });
  html = html.replace(/§IMG(\d+)§/g, (_, n: string) => {
    const f = p.images[Number(n)];
    return f ? `<figure><img src="/img/orig/${f}" alt="" loading="lazy" decoding="async"></figure>` : "";
  });
  // az angol nyelvű rész jelölése (Ildikó oldala)
  html = html.replace(/<hr>(.*)$/s, '<hr><div lang="en">$1</div>');
  return { html, toc: toc.filter((t) => t.text.length < 90) };
}
