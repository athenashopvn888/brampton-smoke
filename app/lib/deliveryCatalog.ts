import menu from "../delivery/delivery-menu.json" with { type: "json" };
import { DELIVERY_STORE_ID, pricedDeliveryProducts, resolveDeliveryCatalog, type DeliveryMenu } from "./deliveryCatalogParse.ts";

const CATALOG_URL = `https://milestone-1-demo.vercel.app/api/catalog?store=${encodeURIComponent(DELIVERY_STORE_ID)}`;

const memory = globalThis as typeof globalThis & { __bscDeliveryLastGood?: DeliveryMenu };

export function resetDeliveryCatalogCache(): void {
  memory.__bscDeliveryLastGood = undefined;
}

function shippedSnapshot(): DeliveryMenu {
  return {
    products: pricedDeliveryProducts(menu.products),
    importedAt: String(menu.importedAt || ""),
  };
}

/**
 * Server menu for /delivery. A non-empty priced BSC catalog is live.
 * If this fetch fails or the payload cannot be used, serve the last good
 * menu from this process, otherwise the shipped snapshot.
 */
export async function getDeliveryCatalog(): Promise<DeliveryMenu> {
  const saved = memory.__bscDeliveryLastGood ?? null;
  const snapshot = shippedSnapshot();
  try {
    const res = await fetch(CATALOG_URL, { next: { revalidate: 300 }, signal: AbortSignal.timeout(15000) });
    const text = await res.text();
    let data: unknown = null;
    try { data = JSON.parse(text) as unknown; } catch { data = null; }
    const decided = resolveDeliveryCatalog({ status: res.status, data, storeId: DELIVERY_STORE_ID, saved, snapshot });
    if (decided.source === "live") {
      const live = { products: decided.products, importedAt: decided.importedAt };
      memory.__bscDeliveryLastGood = live;
      return live;
    }
    return { products: decided.products, importedAt: decided.importedAt };
  } catch {
    if (saved && saved.products.length > 0) return saved;
    return snapshot;
  }
}
