import type { Metadata } from "next";
import DeliveryContent, { type Product } from "../delivery/DeliveryContent";
import { getDeliveryCatalog } from "../lib/deliveryCatalog.ts";
import menu from "../delivery/delivery-menu.json";

const title = "Weed Delivery Brampton | Brampton Smoke Cannabis";
const description = "Browse the Brampton Smoke Cannabis weed delivery menu in Brampton. Compare listed flower, products, weights and prices, then confirm availability and delivery details before acceptance.";
const canonical = "https://www.bramptonsmokecannabis.com/weed-delivery-brampton";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical },
  openGraph: {
    type: "website",
    title,
    description,
    url: canonical,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default async function WeedDeliveryBramptonPage() {
  const catalog = await getDeliveryCatalog();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Weed Delivery in Brampton",
    description,
    url: canonical,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: menu.products.length,
      itemListElement: menu.products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: product.name,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <DeliveryContent initialProducts={catalog.products as Product[]} />
    </>
  );
}

