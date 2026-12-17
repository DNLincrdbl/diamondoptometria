import type { Metadata, Viewport } from "next";
import { Google_Sans_Flex } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/content";
import { businessLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Loader from "@/components/Loader";
import SmoothScroll from "@/components/SmoothScroll";
import Nav from "@/components/Nav";
import Closing from "@/components/Closing";

const flex = Google_Sans_Flex({
  subsets: ["latin", "latin-ext"],
  axes: ["ROND", "opsz"],
  variable: "--font-flex",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["ui-rounded", "system-ui", "sans-serif"],
});

const description =
  "Optometria, gyerekszemészet és Vision Therapy Budapesten, a II. kerületben. Funkcionális optometriai vizsgálat, tompalátás-terápia (AmblyoPlay), felnőtt szemvizsgálat, OCT szűrés, speciális szemüvegek és kontaktlencse.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Diamond Optometria | Gyerekszemészet, felnőtt szemészet, Vision Therapy Budapest",
    template: "%s | Diamond Optometria",
  },
  description,
  applicationName: "Diamond Optometria",
  keywords: [
    "optometria",
    "gyerekszemészet Budapest",
    "funkcionális gyermekoptometria",
    "Vision Therapy Budapest",
    "tompalátás kezelés",
    "AmblyoPlay",
    "szemvizsgálat Budapest",
    "speciális szemüveg",
    "kontaktlencse illesztés",
    "neurooptometria",
  ],
  authors: [{ name: "Diamond Optometria" }],
  formatDetection: { telephone: true, address: true, email: true },
  openGraph: {
    type: "website",
    locale: "hu_HU",
    siteName: "Diamond Optometria",
    title: "Diamond Optometria · Tisztán látni, könnyebben tanulni",
    description,
    url: SITE,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Diamond Optometria" }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#f5f1ea",
  colorScheme: "light",
};

// Festés előtt fut: ha ebben a munkamenetben már lement az intro, nem mutatjuk újra.
const introScript = `try{if(sessionStorage.getItem('do-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro-done')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="hu" className={flex.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <noscript>
          <style>{`.loader{display:none!important}.hero-title,.pi-title,[data-fade],.iris-card{visibility:visible!important;opacity:1!important}`}</style>
        </noscript>
      </head>
      <body>
        <a href="#main" className="skip">
          Ugrás a tartalomra
        </a>
        <JsonLd data={businessLd()} />
        <Loader />
        <SmoothScroll />
        <Nav />
        <main id="main">{children}</main>
        <Closing />
      </body>
    </html>
  );
}
