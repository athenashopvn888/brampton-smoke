import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const layout = fs.readFileSync("app/layout.tsx", "utf8");
const navbar = fs.readFileSync("app/components/Navbar.tsx", "utf8");
const banner = fs.readFileSync("app/components/SixRedLeafTopBanner.tsx", "utf8");
const bannerConfig = fs.readFileSync("app/components/useSixRedLeafBannerConfig.ts", "utf8");
const css = fs.readFileSync("app/components/SixRedLeafTopBanner.module.css", "utf8");
const globals = fs.readFileSync("app/globals.css", "utf8");
const sitemap = fs.readFileSync("app/sitemap.ts", "utf8");

test("sponsored banner sits below the store navigator and leaves the announcement bar in layout", () => {
  assert.match(layout, /className="deliveryAnnouncement"/);
  assert.match(layout, /NEW WEED DELIVERY MENU IS HERE/);
  assert.doesNotMatch(layout, /SixRedLeafTopBanner/);
  assert.match(navbar, /import SixRedLeafTopBanner from "\.\/SixRedLeafTopBanner"/);
  const navClose = navbar.lastIndexOf("</nav>");
  const bannerAt = navbar.indexOf("<SixRedLeafTopBanner />");
  assert.ok(navClose > 0 && bannerAt > navClose);
  assert.match(globals, /\.deliveryAnnouncement \{\n  position: fixed;/);
  assert.match(globals, /padding-top: var\(--delivery-announcement-height\);/);
});

test("banner is a client component that skips TV boards and keeps sponsored link attributes", () => {
  assert.match(banner, /"use client"/);
  assert.match(banner, /usePathname/);
  assert.match(banner, /pathname === "\/tv"/);
  assert.match(banner, /pathname === "\/tv2"/);
  assert.match(banner, /pathname\.startsWith\("\/tv\/"\)/);
  assert.match(banner, /pathname\.startsWith\("\/tv2\/"\)/);
  assert.match(banner, /return null/);
  assert.match(banner, /href=\{srl\.href\}/);
  assert.match(bannerConfig, /https:\/\/sixredleaf.com\/delivery/);
  assert.match(banner, /useSixRedLeafBannerConfig/);
  assert.match(banner, /!srl\.visible/);
  assert.match(banner, /rel="sponsored noopener noreferrer"/);
  assert.match(banner, /aria-label="SixRedLeaf Smoke Shop - Native Smoke Delivery \(Sponsored\)"/);
  assert.match(banner, /alt="Native cigarette carton delivery Toronto - Six Red Leaf \(Sponsored\)"/);
  assert.match(banner, /sixredleaf-delivery-desktop\.webp/);
  assert.match(banner, /sixredleaf-delivery-mobile\.webp/);
  assert.match(banner, /width=\{1440\}/);
  assert.match(banner, /height=\{480\}/);
  assert.match(banner, /width=\{800\}/);
  assert.match(banner, /height=\{800\}/);
  assert.equal(fs.existsSync("public/images/sixredleaf-delivery-desktop.webp"), true);
  assert.equal(fs.existsSync("public/images/sixredleaf-delivery-mobile.webp"), true);
});

test("banner is a contained rounded content card and does not drop sitemap routes", () => {
  assert.match(css, /min\(100%, 1152px\)/);
  assert.match(css, /border-radius:\s*18px/);
  assert.match(banner, /paddingTop >= 72/);
  assert.match(banner, /marginTop >= 72/);
  assert.match(css, /@media \(min-width:\s*768px\)/);
  assert.match(css, /aspect-ratio:\s*3\s*\/\s*1/);
  assert.match(css, /aspect-ratio:\s*1\s*\/\s*1/);
  assert.equal(fs.existsSync("app/tv/page.tsx"), true);
  assert.equal(fs.existsSync("app/tv2/page.tsx"), true);
  assert.equal(fs.existsSync("app/page.tsx"), true);
  assert.match(sitemap, /weed-delivery-brampton/);
});
