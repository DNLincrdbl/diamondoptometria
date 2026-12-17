// Bekezdésből kártya: az első mondat cím lesz, a benne lévő szám (évszám, %, életkor) nagy kiemelés,
// az ikon a szöveg kulcsszavaiból jön. Így a hosszú eredeti szövegek tagolva, olvashatóan jelennek meg.
import type { IcoName } from "@/components/Ico";

export type Card = { title?: string; body: string; stat?: { n: string; unit?: string }; icon: IcoName };

const iconRules: [RegExp, IcoName][] = [
  [/olvas/i, "read"],
  [/írás|írni/i, "write"],
  [/figyel|koncentr/i, "focus"],
  [/gyerme|gyerek|iskol|szülő/i, "kid"],
  [/idegrendszer|neuro|agy\b|központi/i, "brain"],
  [/fundus|szemfen|retina|érrendszer/i, "search"],
  [/szemüveg|lencs/i, "glasses"],
  [/nemzetközi|usa|amerikai|egyesült|world/i, "globe"],
  [/képzés|tanulmány|egyetem|továbbképz/i, "school"],
  [/terápi|fejleszt|játék/i, "game"],
  [/szemmozg|fixáci|követő/i, "track"],
  [/uv|fény|nap/i, "sun"],
  [/nyomás|glauc|zöldhályog/i, "pressure"],
  [/gyógy|készítmény|omega|zsírsav|dha/i, "drop"],
  [/idő|évente|kontroll|rendszeres/i, "follow"],
  [/vizsgál|műszer/i, "eye"],
];

export const iconOf = (text: string, fallback: IcoName = "eye"): IcoName => iconRules.find(([r]) => r.test(text))?.[1] ?? fallback;

const statRe = /(\d{1,3}\s?[–-]\s?\d{1,3}\s?%|\d{1,3}\s?%|\b(?:19|20)\d{2}(?:\s?[–-]\s?(?:19|20)\d{2})?\b|\b\d{1,2}\s?[–-]\s?\d{1,2}\s?(?=éves|évesen)|\b\d{1,2}\s?(?=éves kortól|éves korban|évesen))/;

export function toCard(html: string, text: string, fallback: IcoName = "eye"): Card {
  // első mondat leválasztása (rövidítéseknél nem vágunk)
  let title: string | undefined;
  let body = html;
  const m = html.match(/^([^<]{24,140}?(?<!\b(?:pl|dipl|stb|kb|ill|OD|Dr|u|ún|sz))[.!?])\s+(?=[A-ZÁÉÍÓÖŐÚÜŰ(„])/);
  if (m && html.length - m[0].length > 70) {
    title = m[1];
    body = html.slice(m[0].length);
  }
  const s = text.match(statRe);
  let stat: Card["stat"];
  if (s) {
    const n = s[0].replace(/\s/g, "").replace("-", "–");
    const after = text.slice((s.index ?? 0) + s[0].length, (s.index ?? 0) + s[0].length + 12);
    stat = { n: n.replace(/%$/, ""), unit: n.endsWith("%") ? "%" : /^\s?év/.test(after) ? "év" : undefined };
  }
  return { title, body, stat, icon: iconOf(text, fallback) };
}

export const firstSentence = (text: string) => {
  const m = text.match(/^(.{20,160}?(?<!\b(?:pl|dipl|stb|kb|ill|OD|Dr))[.!?])\s/);
  return m ? { head: m[1], rest: text.slice(m[0].length) } : { head: text, rest: "" };
};
