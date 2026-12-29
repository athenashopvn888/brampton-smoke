export const SRL_STORE_IDS: string[] = ["BSC", "BSC01", "brampton-smoke"];

export const DEFAULT_SRL_HREF = "https://sixredleaf.com/delivery";

export type SixRedLeafBannerConfig = {
  visible: boolean;
  href: string;
  desktopImage: string | null;
  mobileImage: string | null;
};

/** Hidden until the central switch loads and explicitly enables this store. */
export const HIDDEN_SRL_BANNER_CONFIG: SixRedLeafBannerConfig = {
  visible: false,
  href: DEFAULT_SRL_HREF,
  desktopImage: null,
  mobileImage: null,
};

function nonEmpty(v: unknown): string | null {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function hiddenWithOverrides(href: string, desktopImage: string | null, mobileImage: string | null): SixRedLeafBannerConfig {
  return { visible: false, href, desktopImage, mobileImage };
}

/**
 * Show the banner only when the payload is a well-formed row with enabled === true
 * and this store is not listed in disabled_stores. Missing, empty, or malformed
 * config stays hidden.
 */
export function resolveSixRedLeafBannerConfig(
  rows: unknown,
  storeIds: string[] = SRL_STORE_IDS,
): SixRedLeafBannerConfig {
  if (!Array.isArray(rows) || rows.length === 0) return HIDDEN_SRL_BANNER_CONFIG;
  const row = rows[0];
  if (!row || typeof row !== "object") return HIDDEN_SRL_BANNER_CONFIG;

  const record = row as Record<string, unknown>;
  const href = nonEmpty(record.href) ?? DEFAULT_SRL_HREF;
  const desktopImage = nonEmpty(record.desktop_image);
  const mobileImage = nonEmpty(record.mobile_image);
  const hidden = hiddenWithOverrides(href, desktopImage, mobileImage);

  if (record.enabled !== true) return hidden;
  if (record.disabled_stores != null && !Array.isArray(record.disabled_stores)) return hidden;

  const disabled = Array.isArray(record.disabled_stores)
    ? record.disabled_stores.map((s) => String(s).trim().toLowerCase())
    : [];
  const mine = new Set(storeIds.map((s) => s.trim().toLowerCase()).filter(Boolean));
  if (disabled.some((s) => mine.has(s))) return hidden;

  return { visible: true, href, desktopImage, mobileImage };
}
