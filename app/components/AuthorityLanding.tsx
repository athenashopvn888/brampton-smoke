import CigaretteSeasonalNotice from "./CigaretteSeasonalNotice";
import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";
import SafeImage from "./SafeImage";
import VapeConversionBlock from "./VapeConversionBlock";
import { STORE, mapsPlaceUrl } from "../lib/storeSeo";
import { getItemPriceDisplay } from "../lib/itemPricing";
import type { ItemProduct } from "../lib/products";
import styles from "./AuthorityLanding.module.css";

export type AuthorityPage = {
  path: string;
  eyebrow: string;
  title: string;
  summary: string;
  body: string;
  menuHref: string;
  menuLabel: string;
  faqs: { q: string; a: string }[];
};

const json = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

function numericPrice(value: string) {
  const match = String(value || "").match(/\d+(?:\.\d{1,2})?/);
  return match ? Number(match[0]) : null;
}

export default function AuthorityLanding({
  page,
  cigaretteItems,
}: {
  page: AuthorityPage;
  cigaretteItems?: ItemProduct[];
}) {
  const url = `${STORE.origin}${page.path}`;
  const isCigarettePage = page.path === "/native-cigarettes-falby-road";
  const liveCigarettes = isCigarettePage ? cigaretteItems ?? [] : [];
  const schemaGraph: Record<string, unknown>[] = [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: page.title,
      description: page.summary,
      isPartOf: { "@id": `${STORE.origin}/#website` },
      about: { "@id": STORE.id },
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: page.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  if (isCigarettePage && liveCigarettes.length > 0) {
    schemaGraph.push({
      "@type": "ItemList",
      "@id": `${url}#live-cigarettes`,
      numberOfItems: liveCigarettes.length,
      itemListElement: liveCigarettes.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${STORE.origin}/item/${item.slug}`,
        name: item.name,
      })),
    });
    for (const item of liveCigarettes) {
      const price = numericPrice(item.price);
      schemaGraph.push({
        "@type": "Product",
        "@id": `${STORE.origin}/item/${item.slug}#product`,
        name: item.name,
        sku: item.sku,
        image: item.image || undefined,
        url: `${STORE.origin}/item/${item.slug}`,
        offers: price
          ? {
              "@type": "Offer",
              price,
              priceCurrency: "CAD",
              availability: "https://schema.org/InStock",
              url: `${STORE.origin}/item/${item.slug}`,
              seller: { "@id": STORE.id },
            }
          : undefined,
      });
    }
  }

  const schema = { "@context": "https://schema.org", "@graph": schemaGraph };
  const isVapePage = page.path === "/nicotine-vape-falby-road";

  return (
    <main className={styles.main}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(schema) }} />
      <Navbar />
      {page.path.includes("native-cigarettes") && <CigaretteSeasonalNotice sticky />}
      <section className={styles.hero}>
        <div className={styles.wrap}>
          <span>{page.eyebrow}</span>
          <h1>{page.title}</h1>
          <p>{page.summary}</p>
          <div className={styles.actions}>
            <Link href={page.menuHref}>{page.menuLabel}</Link>
            <a href={mapsPlaceUrl}>Open Google Maps</a>
          </div>
        </div>
      </section>
      {isVapePage ? <VapeConversionBlock compact /> : null}
      <section className={styles.content}>
        <div className={styles.wrap}>
          <article>
            <h2>At the Falby Road Unit B counter</h2>
            <p>{page.body}</p>
            {isVapePage ? (
              <p>
                <Link href="/vape-shop-brampton">Open the complete Brampton nicotine vape guide</Link>
              </p>
            ) : null}
          </article>
          <aside>
            <h2>Plan your visit</h2>
            <p>
              <strong>{STORE.name}</strong>
              <br />
              {STORE.address}
              <br />
              <a href={`tel:${STORE.phoneIntl}`}>{STORE.phoneDisplay}</a>
              <br />
              Open 24 hours, seven days a week
            </p>
            <p>Adults 19+ with government photo ID.</p>
            <Link href="/visit">Parking and arrival details</Link>
          </aside>
          {isCigarettePage ? (
            <>
              <section className={styles.availability} aria-labelledby="packs-cartons-heading">
                <h2 id="packs-cartons-heading">Packs & Cartons Only</h2>
                <p>
                  Cigarette sales at 132 Falby Rd Unit B in East Brampton are packs and cartons only.
                  Loose cigarettes are not sold. Adults 19+ need valid photo ID. Live stock and pricing
                  on this page update from the store menu.
                </p>
              </section>
              <section className={styles.liveMenu} aria-labelledby="live-cigarette-grid-heading">
                <h2 id="live-cigarette-grid-heading">Live cigarette product cards</h2>
                <p>
                  These cards load the current CIGARETTE listings from the same store menu feed used by
                  the cigarette category. Open a card for the item page, or use the full menu if you
                  want every current listing.
                </p>
                {liveCigarettes.length > 0 ? (
                  <div className={styles.productGrid}>
                    {liveCigarettes.map((item) => {
                      const price = getItemPriceDisplay(item.price, item.sku);
                      return (
                        <Link
                          key={`${item.sku}-${item.slug}`}
                          href={`/item/${item.slug}`}
                          className={styles.productCard}
                        >
                          <span className={styles.productImage}>
                            {item.image ? (
                              <SafeImage src={item.image} alt={item.name} loading="lazy" />
                            ) : (
                              <span>{item.name.charAt(0)}</span>
                            )}
                          </span>
                          <span className={styles.productCopy}>
                            <strong>{item.name}</strong>
                            {price.display ? <em>{price.display}</em> : <em>See menu</em>}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <p className={styles.feedNotice}>
                    The live cigarette menu did not return listings right now.{" "}
                    <Link href="/items/cigarettes">Open the cigarette category</Link> for current packs
                    and cartons.
                  </p>
                )}
                <p className={styles.menuLink}>
                  <Link href="/items/cigarettes">Browse the full cigarette menu</Link>
                </p>
              </section>
            </>
          ) : null}
          <section className={styles.faq}>
            <h2>Frequently asked questions</h2>
            {page.faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </section>
        </div>
      </section>
      <Footer />
    </main>
  );
}
