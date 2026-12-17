import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageConf, confBySlug, rawPage, pageTitle, prepareHtml } from "@/lib/pages";
import { SITE } from "@/lib/content";
import { breadcrumbLd, serviceLd, articleLd, personLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import PageIntro from "@/components/page/PageIntro";
import Toc from "@/components/page/Toc";
import Gallery from "@/components/page/Gallery";
import { ReviewsWall, Team, PriceStrip, Related } from "@/components/page/Blocks";
import Story from "@/components/page/Story";
import { story } from "@/lib/story";
import Reading from "@/components/Reading";
import AmblyoPlay from "@/components/AmblyoPlay";
import Pricing from "@/components/Pricing";
import Contact from "@/components/Contact";
import Specialist from "@/components/Specialist";
import Place from "@/components/Place";

export const dynamicParams = false;

export function generateStaticParams() {
  return pageConf.map((p) => ({ slug: p.slug }));
}

const stripTags = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

function firstParagraph(html: string) {
  const m = html.match(/<p(?: class="lead")?>(.*?)<\/p>/s);
  return m ? stripTags(m[1]) : "";
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const conf = confBySlug(slug);
  const raw = rawPage(slug);
  if (!conf || !raw) return {};
  const title = raw.metaTitle.replace(/\s*\|\s*Optometria\s*$/, "");
  const description = (conf.description ?? (raw.description.length > 60 ? raw.description : firstParagraph(raw.html))).slice(0, 165);
  const image = conf.hero?.src ?? "/og.jpg";
  return {
    title,
    description,
    alternates: { canonical: `/${slug}` },
    openGraph: {
      title: `${title} | Diamond Optometria`,
      description,
      url: `${SITE}/${slug}`,
      type: conf.kind === "article" ? "article" : "website",
      images: [{ url: image }],
    },
  };
}

export default async function Page({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const conf = confBySlug(slug);
  const raw = rawPage(slug);
  if (!conf || !raw) notFound();

  const title = pageTitle(slug);
  const { html, toc } = prepareHtml(slug);
  const crumbs = [
    { href: "/", label: "Főoldal" },
    ...(conf.section && slug !== "rolunk" ? [{ href: conf.section === "Rólunk" ? "/rolunk" : "/#szolgaltatasok", label: conf.section }] : []),
    { href: `/${slug}`, label: title },
  ];
  const isPerson = slug === "dombrady-ildiko-od---neurooptometria-vision-therapy";
  const extras = conf.extras ?? [];
  const hasProse = html.length > 0 && !["araink", "velemenyek", "kapcsolat"].includes(slug);
  const legal = conf.kind === "legal";
  const storyLead = story(slug).lead;
  const lead =
    !hasProse && slug === "araink"
      ? stripTags(html.match(/<p>(.*?)<\/p>/s)?.[1] ?? "")
      : storyLead
        ? storyLead.charAt(0).toUpperCase() + storyLead.slice(1)
        : undefined;
  const description = conf.description ?? raw.description;

  const ld: unknown[] = [breadcrumbLd(crumbs)];
  if (conf.kind === "service") ld.push(serviceLd(title, description, `/${slug}`, conf.prices));
  if (conf.kind === "article") ld.push(articleLd(title, description, `/${slug}`, conf.hero?.src));
  if (isPerson) ld.push(personLd());

  return (
    <>
      <JsonLd data={ld} />
      <PageIntro
        title={title}
        lead={lead}
        crumbs={crumbs}
        hero={isPerson ? { src: "/img/ildiko.jpg", alt: "Dombrády Ildikó optometrista portréja" } : conf.hero}
        portrait={isPerson}
        variant={isPerson ? "split" : (conf.intro ?? (conf.hero ? "wide" : "type"))}
      />

      {extras.includes("amblyoplay") && <AmblyoPlay />}

      {hasProse && !legal && <Story slug={slug} variant={conf.story} />}

      {hasProse && legal && (
        <section className="section content legal">
          <div className="wrap content-grid">
            <aside className="content-aside">
              <Toc items={toc} />
            </aside>
            <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        </section>
      )}

      {extras.includes("reading") && <Reading id="szemmozgas" />}
      {extras.includes("specialist") && <Specialist compact={false} />}
      {extras.includes("pricing") && <Pricing headless />}
      {extras.includes("contact") && <Contact headless />}
      {extras.includes("reviews") && <ReviewsWall />}
      {extras.includes("gallery") && <Gallery />}
      {extras.includes("team") && <Team />}
      {extras.includes("place") && <Place />}

      {conf.kind !== "legal" && <PriceStrip idx={conf.prices} />}
      <Related slugs={conf.related} />
    </>
  );
}
