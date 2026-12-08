export const DELIVERY_STORE_ID = "BSC";

export type DeliveryPriceOption = { key: string; label: string; price: number };

export type DeliveryMenuProduct = {
  publicProductId: string;
  name: string;
  tier: string;
  category: string;
  strain: string;
  thc: string;
  effects: string[];
  description: string | null;
  images: string[];
  priceOptions: DeliveryPriceOption[];
  offers?: unknown[];
};

export type DeliveryMenu = {
  products: DeliveryMenuProduct[];
  importedAt: string;
};

export type ResolvedDeliveryMenu = DeliveryMenu & { source: "live" | "saved" | "snapshot" };

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function isPricedProduct(entry: unknown): entry is DeliveryMenuProduct {
  const product = asRecord(entry);
  if (!product) return false;
  const priceOptions = product.priceOptions;
  return typeof product.publicProductId === "string"
    && product.publicProductId.length > 0
    && typeof product.name === "string"
    && product.name.trim().length > 0
    && typeof product.tier === "string"
    && product.tier.length > 0
    && typeof product.category === "string"
    && typeof product.strain === "string"
    && typeof product.thc === "string"
    && Array.isArray(product.effects)
    && Array.isArray(product.images)
    && Array.isArray(priceOptions)
    && priceOptions.length > 0
    && priceOptions.every((option) => {
      const price = asRecord(option)?.price;
      return typeof price === "number" && Number.isFinite(price);
    });
}

/** Priced rows for this menu. Unpriced or incomplete rows are dropped. */
export function pricedDeliveryProducts(raw: unknown): DeliveryMenuProduct[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isPricedProduct);
}

function fallbackMenu(saved: DeliveryMenu | null, snapshot: DeliveryMenu): ResolvedDeliveryMenu {
  if (saved && saved.products.length > 0) return { ...saved, source: "saved" };
  return { ...snapshot, source: "snapshot" };
}

/**
 * A same-store catalog with at least one priced product is the menu.
 * Version and import time are not store signals. A count floor of 50 was
 * rejecting the live menu. A payload this store cannot use keeps the previous
 * menu, then the shipped snapshot.
 */
export function resolveDeliveryCatalog(input: {
  status: number;
  data: unknown;
  storeId: string;
  saved: DeliveryMenu | null;
  snapshot: DeliveryMenu;
}): ResolvedDeliveryMenu {
  const data = asRecord(input.data);
  if (!data || input.status < 200 || input.status >= 300 || data.ok === false || data.code === "STORE_NOT_FOUND") {
    return fallbackMenu(input.saved, input.snapshot);
  }
  if (data.storeId !== input.storeId) return fallbackMenu(input.saved, input.snapshot);
  const products = pricedDeliveryProducts(data.products);
  if (products.length === 0) return fallbackMenu(input.saved, input.snapshot);
  return { products, importedAt: String(data.importedAt || ""), source: "live" };
}

/** Live rows only. A failed or unusable payload returns null so the caller keeps the menu it already has. */
export function acceptLiveCatalog(status: number, data: unknown, storeId = DELIVERY_STORE_ID): DeliveryMenuProduct[] | null {
  const decided = resolveDeliveryCatalog({
    status,
    data,
    storeId,
    saved: null,
    snapshot: { products: [], importedAt: "" },
  });
  return decided.source === "live" ? decided.products : null;
}
