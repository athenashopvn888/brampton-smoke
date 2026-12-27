import { SHOW_CIGARETTES, filterCigaretteItems, isCigaretteCategory } from "./siteConfig";
/* -- Product & Item Types -- */
export interface FlowerProduct {
  sku: string;
  name: string;
  slug: string;
  tier: string;
  type: "indica" | "sativa" | "hybrid";
  isHot: boolean;
  isSale: boolean;
  thc: string;
  price3g: PricePoint | null;
  price5g: PricePoint | null;
  price14g: PricePoint | null;
  price28g: PricePoint | null;
  image: string;
}

export interface PricePoint {
  regular: number;
  sale: number | null;
}

export interface ItemProduct {
  sku: string;
  name: string;
  slug: string;
  category: string;
  type: string;
  thc: string;
  mg: string;
  price: string;
  image: string;
  promoImage: string | null;
}

/* ── Data imports (static fallback) ── */
import flowersJson from "./flowers.json";
import itemsJson from "./items.json";
import type { BoardDeal } from "./flowerDeals";
import { getTvData } from "./fullPos";

export const allFlowers: FlowerProduct[] = flowersJson as FlowerProduct[];
/** Full shelf, including cigarettes. TV boards use this. The website uses allItems. */
export const catalogItems: ItemProduct[] = itemsJson as ItemProduct[];
export const allItems: ItemProduct[] = filterCigaretteItems(catalogItems);

/* ── Live stock fetch from Apps Script ── */
// Shared fleet menu feed (no Gmail on requests). Read ONLY from MENU_FEED_URL; the legacy
// APPS_SCRIPT_URL env is ignored on purpose (it pointed at old Gmail-per-request scripts).
const APPS_SCRIPT_URL =
  (process.env.MENU_FEED_URL || "").trim() ||
  "https://script.google.com/macros/s/AKfycbx09_sDal1eMVF1r-hUck4e7oq_XBHEWhGvA79JuhZNQ6P4CdhCas0xE3FfexWQ3hq4/exec";

/**
 * Fetch live stock-filtered products from Apps Script endpoint.
 * Used at build time (getStaticProps / generateStaticParams).
 * Falls back to static JSON if endpoint not configured.
 */
export async function fetchLiveProducts(): Promise<{
  flowers: FlowerProduct[];
  items: ItemProduct[];
  isLive: boolean;
  stockDate: string | null;
}> {
  try {
    const [flowerResult, itemResult] = await Promise.all([
      getTvData({ type: "flowers", appsScriptUrl: APPS_SCRIPT_URL, staticFlowers: allFlowers, staticItems: allItems }),
      getTvData({ type: "items", appsScriptUrl: APPS_SCRIPT_URL, staticFlowers: allFlowers, staticItems: allItems }),
    ]);
    return {
      flowers: flowerResult.body as unknown as FlowerProduct[],
      items: filterCigaretteItems(itemResult.body as unknown as ItemProduct[]),
      isLive: flowerResult.headers["x-tv-data-source"] === "full-pos",
      stockDate: flowerResult.headers["x-tv-data-as-of"] || null,
    };
  } catch (err) {
    console.warn("[products] Live fetch failed, using static data:", err);
    return { flowers: [], items: [], isLive: false, stockDate: null };
  }
}

export const TIER_CONFIG: Record<
  string,
  {
    name: string; slug: string; color: string; icon: string; tagline: string; banner: string;
    unitPrice: number; /* $/g */
    deal3g: BoardDeal | null;
    deal6g: BoardDeal | null;
  }
> = {
  EXOTIC: {
    name: "Exotic Weed",
    slug: "exotic-weed",
    color: "#f59e0b",
    icon: "\uD83D\uDD25",
    tagline: "Browse the Exotic flower section",
    banner: "/banners/bsc-real/tier-exotic.webp",
    unitPrice: 20,
    deal3g: { label: "Buy 2g Get 1g FREE", total: "3G", price: 40, grams: 3, equals: "2g=3g" },
    deal6g: { label: "Buy 3g Get 3g FREE", total: "6G", price: 60, grams: 6, equals: "3g=6g" },
  },
  PREMIUM: {
    name: "Premium Weed",
    slug: "premium-weed",
    color: "#a78bfa",
    icon: "\uD83D\uDC8E",
    tagline: "Hand-picked connoisseur grade \u00B7 THC 32-34%",
    banner: "/banners/bsc-real/tier-premium.webp",
    unitPrice: 15,
    deal3g: { label: "Buy 2g Get 1g FREE", total: "3G", price: 30, grams: 3, equals: "2g=3g" },
    deal6g: { label: "Buy 3g Get 3g FREE", total: "6G", price: 45, grams: 6, equals: "3g=6g" },
  },
  "AAA+": {
    name: "AAA+ Weed",
    slug: "aaa-weed",
    color: "#22d3ee",
    icon: "\u26A1",
    tagline: "Heavy hitters, proven strains \u00B7 THC 30-32%",
    banner: "/banners/bsc-real/tier-aaa.webp",
    unitPrice: 10,
    deal3g: { label: "Buy 2g Get 1g FREE", total: "3G", price: 20, grams: 3, equals: "2g=3g" },
    deal6g: { label: "Buy 3g Get 3g FREE", total: "6G", price: 30, grams: 6, equals: "3g=6g" },
  },
  AA: {
    name: "AA Weed",
    slug: "aa-weed",
    color: "#34d399",
    icon: "\u2726",
    tagline: "Quality daily drivers \u00B7 THC 27-29%",
    banner: "/banners/bsc-real/tier-aa.webp",
    unitPrice: 4,
    deal3g: null,
    deal6g: null,
  },
  BUDGET: {
    name: "Budget Weed",
    slug: "budget-weed",
    color: "#94a3b8",
    icon: "\uD83D\uDCB0",
    tagline: "Shreds & value OZs \u00B7 From $40/oz",
    banner: "/banners/bsc-real/tier-budget.webp",
    unitPrice: 3,
    deal3g: { label: "$10 / 3g Special", total: "3G", price: 10, grams: 3 },
    deal6g: null,
  },
};

/* ── Item category config ── */
export interface CategoryInfo {
  name: string; slug: string; color: string; icon: string; banner?: string;
  seoTitle: string; seoIntro: string; seoDescription: string;
  faqs: { q: string; a: string }[];
}

export const CATEGORY_CONFIG: Record<string, CategoryInfo> = {
  EDIBLES: {
    banner: "/banners/bsc-real/category-edibles.webp",
    name: "Edibles", slug: "edibles", color: "#f97316", icon: "ED",
    seoTitle: "Cannabis Edibles Brampton | Brampton Smoke Cannabis",
    seoIntro: "Browse edible options at Brampton Smoke Cannabis. Compare product names, package details, posted notes, and current menu information before choosing.",
    seoDescription: "Edibles shop best when you compare the exact listing instead of guessing from an old example. Use the current menu at Brampton Smoke Cannabis for names, package details, posted prices, and staff help when needed.",
    faqs: [
      { q: "What edibles are listed at Brampton Smoke Cannabis?", a: "Use the current menu to compare edible names, package details, prices, and item notes." },
      { q: "Should shoppers ask staff about edibles?", a: "Yes. If a package detail or menu note is unclear, ask staff before choosing." },
    ],
  },
  "VAPE PENS": {
    banner: "/banners/bsc-real/category-nic-vape.webp",
    name: "Nicotine Vape",
    slug: "vapes",
    color: "#8b5cf6",
    icon: "NV",
    seoTitle: "Nicotine Vape Menu Brampton",
    seoIntro: "Browse nicotine vape devices, formats, flavours, puff counts and listed prices at Brampton Smoke Cannabis.",
    seoDescription: "Compare nicotine vape devices, formats, flavours, puff counts and listed prices at Brampton Smoke Cannabis, 132 Falby Rd Unit B.",
    faqs: [
      { q: "What nicotine vape details are available?", a: "Compare listed device formats, flavours, puff counts and prices before visiting Brampton Smoke Cannabis." },
      { q: "Can I compare nicotine vape prices online?", a: "Yes. Current listings show available product details and posted prices for Brampton shoppers." },
    ],
  },
  "VAPE DISPOSABLE": {
    banner: "/banners/bsc-real/category-thc-vape.webp",
    name: "THC Vape",
    slug: "vape-disposables",
    color: "#a78bfa",
    icon: "V",
    seoTitle: "THC Vape Menu Brampton",
    seoIntro: "Browse THC vape products and listed prices at Brampton Smoke Cannabis.",
    seoDescription: "Compare listed THC vape products, formats and prices at Brampton Smoke Cannabis, 132 Falby Rd Unit B in Brampton.",
    faqs: [
      { q: "What THC vape details are available?", a: "Compare listed product names, formats and prices before visiting Brampton Smoke Cannabis." },
      { q: "Can I compare THC vape prices online?", a: "Yes. Current listings show available product details and posted prices for Brampton shoppers." },
    ],
  },
  CONCENTRATES: {
    banner: "/banners/bsc-real/category-concentrates.webp",
    name: "Concentrates", slug: "concentrates", color: "#f59e0b", icon: "CN",
    seoTitle: "Concentrates Brampton | Brampton Smoke Cannabis",
    seoIntro: "Compare concentrates at Brampton Smoke Cannabis by product type, name, posted notes, and current menu details.",
    seoDescription: "Concentrate shoppers should stay inside the concentrate category first, then compare the current listing details and ask staff when a format question needs a current answer.",
    faqs: [
      { q: "How should shoppers compare concentrates?", a: "Use the concentrate category, compare current product details, and ask staff when a format note is unclear." },
      { q: "Are concentrate options always the same?", a: "No. Check the current menu before visiting." },
    ],
  },
  PREROLLS: {
    banner: "/banners/bsc-real/category-prerolls.webp", name: "Pre-Rolls", slug: "prerolls", color: "#22c55e", icon: "PR",
    seoTitle: "Pre-Rolls Brampton | Brampton Smoke Cannabis",
    seoIntro: "Shop pre-rolls at Brampton Smoke Cannabis by comparing the current product name, format, package details, and posted notes.",
    seoDescription: "Pre-rolls should be compared inside the pre-roll category instead of mixed into flower, edibles, vapes, or concentrates. Use the current menu for details that change.",
    faqs: [
      { q: "Where should pre-roll shoppers start?", a: "Open the pre-roll category and compare the current listing details." },
      { q: "Should pre-rolls be compared with flower?", a: "Keep them separate first. Pre-roll format and package details matter." },
    ],
  },
  "ADD ONS": {
    banner: "/banners/bsc-real/category-accessories.webp",
    name: "Accessories", slug: "add-ons", color: "#34d399", icon: "+",
    seoTitle: "Cannabis Accessories Brampton | Brampton Smoke Cannabis",
    seoIntro: "Browse accessories at Brampton Smoke Cannabis and compare the current menu notes before visiting.",
    seoDescription: "Accessory listings are practical add-ons for the visit. Check the current menu for what is listed and ask staff when a specific item matters.",
    faqs: [
      { q: "What accessories are listed?", a: "Use the current menu to compare accessories and item notes." },
    ],
  },
  "MAGIC & OTHERS": {
    banner: "/banners/bsc-real/category-magic.webp",
    name: "Magic Stuff", slug: "magic", color: "#64748b", icon: "*",
    seoTitle: "Specialty Items | Brampton Smoke Cannabis",
    seoIntro: "Browse specialty items only where they are listed on the current Brampton Smoke Cannabis menu.",
    seoDescription: "Specialty listings can vary. Use the current menu for what is shown at this store and ask staff before choosing.",
    faqs: [
      { q: "What specialty items are available?", a: "Selection can change. Check the current menu for this location." },
      { q: "Where can I check current details?", a: "Use the current menu or ask staff for currently listed details." },
    ],
  },
  CIGARETTES: {
    banner: "/banners/native-cigarette-offer-20260822.webp",
    name: "Cigarettes",
    slug: "cigarettes",
    color: "#78716c",
    icon: "CG",
    seoTitle: "Native Cigarette Menu Brampton",
    seoIntro: "Browse Native cigarette brands, pack styles and listed prices at Brampton Smoke Cannabis.",
    seoDescription: "The cigarette menu at Brampton Smoke Cannabis lists cigarette brands, styles and prices for Brampton shoppers. Visit 132 Falby Rd Unit B. Open 24 Hours.",
    faqs: [
      { q: "Does Brampton Smoke Cannabis list Native cigarettes?", a: "Yes. Compare listed Native cigarette brands, styles and prices from Brampton Smoke Cannabis." },
      { q: "What cigarette styles are listed?", a: "The selection includes full, light and menthol styles across several listed brands." },
      { q: "Where is Brampton Smoke Cannabis?", a: "Brampton Smoke Cannabis is at 132 Falby Rd Unit B." },
    ],
  },
};

/* ── Helper functions ── */
export function getFlowersByTier(tier: string): FlowerProduct[] {
  return allFlowers.filter(
    (f) => f.tier.toUpperCase() === tier.toUpperCase()
  );
}

export function getFlowerBySlug(slug: string): FlowerProduct | undefined {
  return allFlowers.find((f) => f.slug === slug);
}

export function getItemsByCategory(category: string): ItemProduct[] {
  return allItems.filter(
    (i) => i.category.toUpperCase() === category.toUpperCase()
  );
}

export function getTierFromSlug(
  slug: string
): { key: string; config: (typeof TIER_CONFIG)[string] } | undefined {
  const entry = Object.entries(TIER_CONFIG).find(
    ([, v]) => v.slug === slug
  );
  if (!entry) return undefined;
  return { key: entry[0], config: entry[1] };
}

export function getCategoryFromSlug(
  slug: string
): { key: string; config: (typeof CATEGORY_CONFIG)[string] } | undefined {
  if (!SHOW_CIGARETTES && isCigaretteCategory(slug)) return undefined;
  const entry = Object.entries(CATEGORY_CONFIG).find(
    ([, v]) => v.slug === slug
  );
  if (!entry) return undefined;
  return { key: entry[0], config: entry[1] };
}

export function getLowestPrice(flower: FlowerProduct): number | null {
  const prices = [flower.price3g, flower.price5g, flower.price14g, flower.price28g]
    .filter((p): p is PricePoint => p !== null)
    .map((p) => p.sale ?? p.regular);
  return prices.length ? Math.min(...prices) : null;
}

export function formatPrice(p: PricePoint | null): string {
  if (!p) return "—";
  if (p.sale !== null) return `$${p.sale}`;
  return `$${p.regular}`;
}
