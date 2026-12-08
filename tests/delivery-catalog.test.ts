import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import snapshot from "../app/delivery/delivery-menu.json" with { type: "json" };
import { getDeliveryCatalog, resetDeliveryCatalogCache } from "../app/lib/deliveryCatalog.ts";
import { acceptLiveCatalog } from "../app/lib/deliveryCatalogParse.ts";

const root = process.cwd();
const read = (file: string) => readFileSync(`${root}/${file}`, "utf8");

function product(id: string) {
  return {
    publicProductId: id,
    name: `Strain ${id}`,
    tier: "Exotics",
    category: "Indica",
    strain: "Indica",
    thc: "20%",
    effects: ["Relaxed"],
    description: null,
    images: ["https://example.test/strain.webp"],
    priceOptions: [{ key: "weight_28g", label: "28g", price: 100 }],
  };
}

function catalog(count: number, extra: Record<string, unknown> = {}) {
  return {
    ok: true,
    storeId: "BSC",
    importedAt: "2026-11-25T00:00:13.239Z",
    versionId: "fl-20261125000032-203af103",
    products: Array.from({ length: count }, (_, index) => product(`prd_${index + 1}`)),
    ...extra,
  };
}

function mockFetch(body: unknown, status = 200) {
  return async () => new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

test("delivery loader no longer requires 50 products", () => {
  const content = read("app/delivery/DeliveryContent.tsx");
  const loader = read("app/lib/deliveryCatalog.ts");
  const parser = read("app/lib/deliveryCatalogParse.ts");
  assert.match(content, /acceptLiveCatalog/);
  assert.doesNotMatch(content, /length >= 50/);
  assert.doesNotMatch(`${loader}\n${parser}`, /MIN_PRODUCTS|length >= 50/);
  assert.match(loader, /__bscDeliveryLastGood/);
  assert.match(loader, /delivery-menu\.json/);
});

test("a 49-product catalog is live, and a failed fetch keeps the last menu", { concurrency: false }, async () => {
  resetDeliveryCatalogCache();
  const original = globalThis.fetch;
  try {
    const accepted = acceptLiveCatalog(200, catalog(49));
    assert.ok(accepted);
    assert.equal(accepted.length, 49);
    assert.equal(acceptLiveCatalog(500, catalog(49)), null);
    assert.equal(acceptLiveCatalog(200, catalog(49, { storeId: "OTHER" })), null);
    assert.equal(acceptLiveCatalog(200, catalog(49, { products: [] })), null);

    globalThis.fetch = mockFetch(catalog(49)) as typeof fetch;
    const live = await getDeliveryCatalog();
    assert.equal(live.products.length, 49);
    assert.equal(live.products[0]?.publicProductId, "prd_1");
    assert.equal(live.importedAt, "2026-11-25T00:00:13.239Z");

    globalThis.fetch = (async () => { throw new Error("network down"); }) as typeof fetch;
    const kept = await getDeliveryCatalog();
    assert.equal(kept.products.length, 49);
    assert.equal(kept.products[0]?.publicProductId, "prd_1");
    assert.equal(kept.importedAt, live.importedAt);

    globalThis.fetch = mockFetch(catalog(1, { storeId: "ZZZ99", importedAt: "2099-01-01T00:00:00.000Z" })) as typeof fetch;
    const wrongStore = await getDeliveryCatalog();
    assert.equal(wrongStore.products.length, 49);
    assert.equal(wrongStore.products[0]?.publicProductId, "prd_1");

    resetDeliveryCatalogCache();
    globalThis.fetch = (async () => { throw new Error("network down"); }) as typeof fetch;
    const shipped = await getDeliveryCatalog();
    assert.equal(shipped.products.length, snapshot.products.length);
    assert.equal(shipped.products[0]?.publicProductId, snapshot.products[0]?.publicProductId);
    assert.equal(shipped.importedAt, snapshot.importedAt);
    assert.ok(shipped.products.length > 49);
  } finally {
    globalThis.fetch = original;
    resetDeliveryCatalogCache();
  }
});
