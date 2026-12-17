import type { IcoName } from "@/components/Ico";
// Minden szöveg a diamondoptometria.com jelenlegi tartalmából, tömörítve.

export const contact = {
  street: "Kertváros utca 63.",
  city: "1028 Budapest",
  district: "II. kerület",
  phone: "+36 30 680 9925",
  phoneHref: "tel:+36306809925",
  email: "diamondvtrendelo@gmail.com",
  mapsHref:
    "https://www.google.com/maps/dir/?api=1&destination=Diamond+Optometria+Kertv%C3%A1ros+utca+63+1028+Budapest",
  facebook: "https://www.facebook.com/profile.php?id=100057191361980",
  instagram: "https://www.instagram.com/visiontherapyhungary",
};

// 0 = vasárnap ... 6 = szombat (Date.getDay)
export const hours: { day: string; idx: number; time: string; note?: string }[] = [
  { day: "Hétfő", idx: 1, time: "10:00 – 18:00" },
  { day: "Kedd", idx: 2, time: "10:00 – 18:00" },
  { day: "Szerda", idx: 3, time: "10:00 – 18:00", note: "terápiás nap" },
  { day: "Csütörtök", idx: 4, time: "Zárva" },
  { day: "Péntek", idx: 5, time: "10:00 – 18:00" },
];

export const SITE = "https://diamondoptometria.com";

export type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };

/** Az eredeti oldal menüszerkezete, ugyanazokkal az URL-ekkel. */
export const nav: NavItem[] = [
  {
    href: "/felnott-szemvizsgalat",
    label: "Szolgáltatások",
    children: [
      { href: "/felnott-szemvizsgalat", label: "Felnőtt szemvizsgálat" },
      { href: "/gyerekszemeszet-budapesten", label: "Gyerekszemészet" },
      { href: "/optometriai-es-funkcionalis-optometriai-rendeles", label: "Funkcionális optometria" },
      { href: "/vision-terapia-budapesten--celzott-fejlesztes-gyermekeknek", label: "Vision Therapy" },
      { href: "/amblyoplay", label: "AmblyoPlay" },
      { href: "/diagnosztikai-szemeszet", label: "Diagnosztikai szemészet" },
      { href: "/specialis-szemuvegek-keszitese", label: "Speciális szemüvegek" },
      { href: "/kontaktlencse-illesztes", label: "Kontaktlencse-illesztés" },
    ],
  },
  { href: "/gyerekszemeszet-budapesten", label: "Gyerekeknek" },
  {
    href: "/rolunk",
    label: "Rólunk",
    children: [
      { href: "/rolunk", label: "Rólunk" },
      { href: "/dombrady-ildiko-od---neurooptometria-vision-therapy", label: "Dombrády Ildikó OD." },
      { href: "/munkatarsaink", label: "Munkatársaink" },
      { href: "/galeria", label: "Galéria" },
      { href: "/velemenyek", label: "Vélemények" },
      { href: "/informaciok", label: "Információk" },
    ],
  },
  { href: "/araink", label: "Árak" },
  { href: "/kapcsolat", label: "Kapcsolat" },
];

export type Service = {
  id: string;
  href: string;
  title: string;
  tag: string;
  icon: IcoName;
  short: string;
  img?: string;
  alt?: string;
  detail: { lead: string; groups: { title: string; items: string[] }[]; note?: string };
};

export const services: Service[] = [
  {
    id: "gyermek",
    href: "/gyerekszemeszet-budapesten",
    title: "Gyermekoptometria és Vision Therapy",
    tag: "3 éves kortól", icon: "kid",
    short: "Szemmozgás, fixáció és a két szem együttműködése. Játékos, személyre szabott terápia.",
    img: "/img/vt-gym.jpg",
    alt: "A Vision Therapy terem színes padlóval, tornaszerekkel és bójákkal",
    detail: {
      lead: "Sok gyermeknél a látásélesség 100%, mégis fennállnak tanulási nehézségek. Ilyenkor a probléma gyakran funkcionális eredetű.",
      groups: [
        {
          title: "A vizsgálat kiterjed",
          items: [
            "binokuláris együttműködésre",
            "konvergencia és divergencia működésére",
            "az akkomodáció stabilitására",
            "a szemmozgások pontosságára (szakkádok, követő mozgások)",
            "vizuális információfeldolgozásra",
          ],
        },
        {
          title: "Mikor érdemes jönni",
          items: [
            "lassú, akadozó olvasás",
            "betűtévesztés, sorugrás",
            "gyakori fejfájás",
            "közelre koncentrálási nehézség",
            "hunyorgás vagy fél szem takarása",
            "koordinációs bizonytalanság sport közben",
          ],
        },
      ],
      note: "A funkcionális optometriai vizsgálat és a Vision Therapy nem helyettesíti a szemészeti szakorvosi vizsgálatot, hanem kiegészíti azt.",
    },
  },
  {
    id: "felnott",
    href: "/felnott-szemvizsgalat",
    title: "Felnőtt szemvizsgálat",
    tag: "60–90 perc", icon: "eye",
    short: "Refrakció, binokuláris látás és funduskamerás vizsgálat, utána személyre szabott javaslat.",
    img: "/img/slitlamp.jpg",
    alt: "Szemvizsgálat réslámpával a rendelőben",
    detail: {
      lead: "Szemünk születésünktől fogva változik, ezért rendszeres, műszeres ellenőrzést igényel.",
      groups: [
        {
          title: "Mikor javasolt",
          items: [
            "1, 3 és 6 éves korban mindenképp, főleg ha a szülők szemüvegesek",
            "30–35 évesen funduskamerás vizsgálat: az érrendszer állapotáról is képet ad",
            "40 éves kortól legalább kétévente",
          ],
        },
        {
          title: "Amit vizsgálunk",
          items: [
            "látásélesség, objektív és szubjektív refrakció",
            "távoli és közeli korrekció",
            "binokuláris látás, szemállás, akkomodáció",
            "fixáció és szemmozgásfunkciók",
          ],
        },
      ],
    },
  },
  {
    id: "neuro",
    href: "/dombrady-ildiko-od---neurooptometria-vision-therapy",
    title: "Neurooptometriai rehabilitáció",
    tag: "Felnőtteknek", icon: "brain",
    short: "Stroke és szerzett agysérülés utáni látászavarok kezelése, a kezelőorvosokkal együttműködve.",
    detail: {
      lead: "Felnőtteknél és szerzett neurológiai állapotok esetén a stroke vagy más agysérülés után kialakuló vizuális funkciózavarok rehabilitációjával foglalkozunk.",
      groups: [
        {
          title: "Szemléletünk",
          items: [
            "a multidiszciplináris rehabilitáció része",
            "szükség szerint a kezelőorvosokkal és rehabilitációs szakemberekkel együtt",
            "kettőslátás, szemmozgás- és binokuláris zavarok követése",
          ],
        },
      ],
      note: "Egy ischaemiás stroke utáni, kétéves rehabilitációt feldolgozó esettanulmányunk szakmai bírálat alatt áll a Vision Development & Rehabilitation folyóiratnál.",
    },
  },
  {
    id: "amblyoplay",
    href: "/amblyoplay",
    title: "AmblyoPlay",
    tag: "Napi 30 perc", icon: "game",
    short: "Tompalátás-terápia dichoptikus játékokkal, otthon, a saját tableten.",
    img: "/img/amblyoplay-girl.jpg",
    alt: "Kislány tablettel, rajta az AmblyoPlay terápiás játék",
    detail: {
      lead: "Az amblyopia (tompalátás, lustaszem) az egyik leggyakoribb gyermekkori látászavar. Az AmblyoPlay játékosan segít a kezelésében.",
      groups: [
        {
          title: "Hogyan működik",
          items: [
            "piros-zöld szemüveggel külön ingerli a két szemet",
            "adaptív szoftver igazítja a nehézséget",
            "napi 30 perc játék otthon, a meglévő tableten vagy számítógépen",
            "jelentésekből követhető a fejlődés",
          ],
        },
      ],
    },
  },
  {
    id: "diagnosztika",
    href: "/diagnosztikai-szemeszet",
    title: "Diagnosztika: OCT és funduskamera",
    tag: "Szűrés", icon: "focus",
    short: "A glaucoma, a szürkehályog és a retinális eltérések korai jeleinek felismerése.",
    img: "/img/fundus.jpg",
    alt: "Szemfenékfotó a monitoron, a szakember a részletre mutat",
    detail: {
      lead: "Minél korábban derül ki egy eltérés, annál jobban kezelhető.",
      groups: [
        {
          title: "Amit szűrünk",
          items: [
            "glaucoma (zöldhályog): szemnyomás",
            "cataracta (szürkehályog)",
            "diabéteszes retinopátia",
            "maculadegeneráció",
          ],
        },
      ],
      note: "A műszeres szűrővizsgálat nem helyettesíti az indokolt szemész szakorvosi vizsgálatot. Eltérés vagy gyanú esetén szakorvoshoz irányítjuk.",
    },
  },
  {
    id: "szemuveg",
    href: "/specialis-szemuvegek-keszitese",
    title: "Szemüveg és kontaktlencse",
    tag: "Egyedi igényre", icon: "glasses",
    short: "Multifokális, prizmás és számítógépes szemüvegek, szilikon-hidrogél kontaktlencsék.",
    img: "/img/frames.jpg",
    alt: "Szemüvegkeretek hosszú sorban a vitrinben",
    detail: {
      lead: "Az Essilor kiemelt partnereként a legmodernebb lencsékkel dolgozunk, akár egyedi igények szerint.",
      groups: [
        {
          title: "Speciális szemüvegek",
          items: [
            "progresszív és multifokális",
            "prizmás, kettőslátásra és fókuszálási gondokra",
            "számítógépes, kékfény-szűrős",
            "sport- és munkavédelmi",
            "UV-szűrős és polarizált napszemüveg",
            "gyermekszemüveg",
          ],
        },
        {
          title: "Kontaktlencse-illesztés",
          items: [
            "előzmények és alapos szemvizsgálat",
            "lencsetípus és anyag kiválasztása",
            "illesztés, betanítás, kontrollvizsgálat",
            "CIBA, J&J és CooperVision lencsék",
          ],
        },
      ],
    },
  },
];

export const prices = [
  {
    name: "Komplex gyermekoptometriai funkcionális vizsgálat",
    time: "60–90 perc",
    price: 42000,
    desc: "Vízus, objektív és szubjektív refrakció, szemállás és binokuláris együttműködés, konvergencia és divergencia, akkomodáció, fixáció, követő és szakkádikus szemmozgások, fúziós vergenciák, sztereolátás és suppressio. Szükség szerint szakmai lelet és javaslat.",
  },
  {
    name: "Felnőtt optometriai vizsgálat",
    time: "60–90 perc",
    price: 52000,
    desc: "Vízus, objektív és szubjektív refrakció, az optimális távoli és közeli korrekció, binokuláris látás és szemállás, konvergencia, divergencia, akkomodáció, fixáció és szemmozgásfunkciók, fúziós tesztek. Szükség szerint szakmai lelet és javaslat.",
  },
  {
    name: "Komplex műszeres szűrővizsgálat (OCT)",
    time: "Szűrés",
    price: 40000,
    desc: "OCT és kiegészítő műszeres vizsgálatok a glaucoma, a retinális eltérések, a diabéteszes szemfenéki elváltozások és a cataracta korai jeleinek felismerésére. Eltérés gyanúja esetén szemész szakorvosi vizsgálat javasolt.",
  },
  {
    name: "3 hónapos optometriai kontrollvizsgálat",
    time: "40 perc",
    price: 25000,
    desc: "Az előző eredmények célzott visszaellenőrzése: látásélesség, aktuális korrekció és az eset szempontjából fontos binokuláris és funkcionális paraméterek.",
  },
  {
    name: "6 hónapos komplex kontrollvizsgálat",
    time: "40 perc",
    price: 28000,
    desc: "A korábbi eredményekhez mért változások komplex ellenőrzése: látásélesség, korrekció, binokuláris és funkcionális paraméterek ismételt mérése és értékelése.",
  },
];

export const vtPdf =
  "https://diamondoptometria.com/frontend-files/uploads/files/Diamond_Optometria_Vision_Therapy_dijak_2026.pdf";

export const reviews = [
  {
    name: "Takács-Kiss Klaudia",
    role: "Szülő",
    quote:
      "Az utóbbi hónapok fejlesztéseinek köszönhetően gyermekem finommotorikája, térérzékelése, figyelmének összpontosítása lényeges javulást eredményezett.",
  },
  {
    name: "Kiss Deziré",
    role: "Páciens",
    quote:
      "Egy 2 órás alapos kivizsgálást követően megvolt a kezelési terv, választ kaptam minden kérdésemre. Csupán pár hónap alatt látványos a javulás.",
  },
  {
    name: "Simon-Kiss Márta",
    role: "Szülő",
    quote:
      "A konvergencia problémára kapott szemüveg 1 év alatt helyrehozta ezt a gondot, már csak egy kevés dioptria maradt.",
  },
  {
    name: "Nyirán Péter",
    role: "Páciens",
    quote:
      "Az új szemüvegem használatával sokkal később fáradok el az irodai munkám alatt, ami a teljesítményemet sokszorozza.",
  },
  {
    name: "Bárány Petra",
    role: "Szülő",
    quote:
      "Maximális odafigyelés, gyerekbarát, kimagasló szakértelem. Kislányom szeme világa a legjobb kezekben.",
  },
  {
    name: "Kenez Petra",
    role: "Vision Therapy páciens",
    quote:
      "Az akkomodáció sikeres, a konvergencia gyorsan megtörténik és a fixáció október óta problémamentes.",
  },
  {
    name: "Vágó-Szincsák Sára",
    role: "Szülő",
    quote:
      "Jónak tartom, hogy a Vision Therapy Fejlesztő Központ teljes mértékben a gyereket tartja szem előtt. Sokat javult a gyermekem kézügyessége és a mozgása.",
  },
];

export const timeline = [
  { year: "2000", text: "Optometriai diploma, első saját rendelő és optika Solymáron" },
  { year: "2006", text: "Kiváló fiatal optikus elismerés az Optikus Ipartestülettől" },
  { year: "2016", text: "Fókuszban a gyermekoptometria és a Vision Therapy" },
  { year: "2020–24", text: "Posztgraduális képzés az USA-ban, OVDRA–COVD rendszerben" },
  { year: "Ma", text: "A LUMA eye-tracking bevezetése és a Hungarian Reading Analysis fejlesztése" },
];

export const gallery = [
  { src: "/img/reception.jpg", alt: "A rendelő világos recepciója fotelekkel és szőnyeggel" },
  { src: "/img/vt-gym-2.jpg", alt: "Vision Therapy terem tornaszerekkel" },
  { src: "/img/door-peek.jpg", alt: "Betekintés a gyerekszobába az ajtó mögül" },
  { src: "/img/exam-room.jpg", alt: "Vizsgálóhelyiség műszerekkel" },
  { src: "/img/room-kids.jpg", alt: "Gyermekbarát várószoba kis asztallal" },
  { src: "/img/lens-set.jpg", alt: "Próbalencse-készlet fadobozban" },
  { src: "/img/consult-room.jpg", alt: "Világos konzultációs szoba tetőablakkal" },
  { src: "/img/reception-2.jpg", alt: "A recepció a bejárat felől" },
  { src: "/img/tools.jpg", alt: "Optometriai eszközök: próbakeret, lencsék, mérőlap" },
];

