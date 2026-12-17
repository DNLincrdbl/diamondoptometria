# Diamond Optometria

A [diamondoptometria.com](https://diamondoptometria.com) új weboldala: optometria, gyerekszemészet és Vision Therapy, Budapest II. kerület.

Next.js 16 (App Router), React 19, GSAP + ScrollTrigger, Lenis, three.js (WebGL hero), Phosphor ikonok.

## Futtatás

```bash
npm install
npm run dev      # fejlesztés: http://localhost:3000
npm run build && npm start
```

## Felépítés

- `src/app` – oldalak; az aloldalak az eredeti URL-eken (`src/app/[slug]`), sitemap, robots, ikonok
- `src/lib/pages.json` – az eredeti oldal szövegei; `src/lib/pages.ts` – oldalankénti beállítás (intró, kompozíció, árak)
- `src/lib/story.ts`, `src/components/page/Story.tsx` – a szövegből fejezetek, kártyák és oldalanként eltérő kompozíciók
- `src/components/hero/eyeGL.ts` – a hero szeme WebGL-ben (natív textúrából mintavételezett zoom, két fotó lánca)
- `scripts/` – képelőkészítés, megosztási kép, pupillamérés

## Képek

Az ügyfél saját fotói mellett: szem-fotó Venti Views (Unsplash), makró írisz Cristian Ibarra Santillan (CC BY 2.0, vágva).
