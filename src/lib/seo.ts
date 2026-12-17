import { SITE, contact, prices, reviews } from "./content";

export const BUSINESS_ID = `${SITE}/#rendelo`;
export const PERSON_ID = `${SITE}/#dombrady-ildiko`;

export function businessLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["Optician", "MedicalBusiness"],
    "@id": BUSINESS_ID,
    name: "Diamond Optometria",
    alternateName: "Diamond Optometria Vision Therapy Center",
    url: SITE,
    logo: `${SITE}/icon.svg`,
    image: [`${SITE}/img/reception.jpg`, `${SITE}/img/vt-gym.jpg`, `${SITE}/img/exam-room.jpg`],
    description:
      "Optometriai rendelő és Vision Therapy központ Budapesten: gyerekszemészet, funkcionális optometria, tompalátás-terápia, felnőtt szemvizsgálat, OCT szűrés, speciális szemüvegek és kontaktlencse.",
    telephone: "+36306809925",
    email: contact.email,
    priceRange: "25 000–52 000 Ft",
    currenciesAccepted: "HUF",
    paymentAccepted: "Készpénz, bankkártya",
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.street,
      addressLocality: "Budapest",
      postalCode: "1028",
      addressRegion: "Budapest",
      addressCountry: "HU",
    },
    areaServed: { "@type": "City", name: "Budapest" },
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Friday"], opens: "10:00", closes: "18:00" },
    ],
    sameAs: [contact.facebook, contact.instagram],
    employee: { "@id": PERSON_ID },
    medicalSpecialty: "Optometric",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Vizsgálatok díjai",
      itemListElement: prices.map((p) => ({
        "@type": "Offer",
        price: p.price,
        priceCurrency: "HUF",
        itemOffered: { "@type": "Service", name: p.name, description: p.desc },
      })),
    },
    review: reviews.slice(0, 5).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.name },
      reviewBody: r.quote,
    })),
  };
}

export function personLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Dombrády Ildikó",
    honorificSuffix: "OD",
    jobTitle: "Optometrista, neurooptometriai és Vision Therapy szakember",
    image: `${SITE}/img/ildiko.jpg`,
    url: `${SITE}/dombrady-ildiko-od---neurooptometria-vision-therapy`,
    worksFor: { "@id": BUSINESS_ID },
    memberOf: [
      { "@type": "Organization", name: "World Council of Optometry" },
      { "@type": "Organization", name: "Optometric Vision Development & Rehabilitation Association" },
    ],
    knowsAbout: ["Neurooptometria", "Vision Therapy", "Gyermekoptometria", "Amblyopia", "Binokuláris látás"],
  };
}

export function breadcrumbLd(items: { href: string; label: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: `${SITE}${c.href === "/" ? "" : c.href}`,
    })),
  };
}

export function serviceLd(name: string, description: string, url: string, offerIdx?: number[]) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name,
    description,
    url: `${SITE}${url}`,
    inLanguage: "hu-HU",
    about: { "@type": "MedicalProcedure", name },
    provider: { "@id": BUSINESS_ID },
    ...(offerIdx?.length
      ? {
          offers: offerIdx.map((i) => ({
            "@type": "Offer",
            name: prices[i].name,
            price: prices[i].price,
            priceCurrency: "HUF",
          })),
        }
      : {}),
  };
}

export function articleLd(title: string, description: string, url: string, image?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: `${SITE}${url}`,
    inLanguage: "hu-HU",
    image: image ? `${SITE}${image}` : undefined,
    author: { "@id": PERSON_ID },
    publisher: { "@id": BUSINESS_ID },
  };
}
