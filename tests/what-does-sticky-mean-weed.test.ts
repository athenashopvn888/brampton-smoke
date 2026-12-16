import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { ARTICLE_MARKDOWN, ARTICLE_PATH, CANONICAL_URL, metaDescription } from "../app/resources/what-does-sticky-mean-weed/article.ts";
import { articleHeading, firstUsefulParagraph, parseArticle, plainText } from "../app/resources/what-does-sticky-mean-weed/renderArticle.ts";

const blocks = parseArticle(ARTICLE_MARKDOWN);
const heading = articleHeading(blocks);
const description = metaDescription(firstUsefulParagraph(blocks));

test("sticky weed article publishes the approved body at the exact resource path", () => {
  assert.equal(ARTICLE_PATH, "/resources/what-does-sticky-mean-weed");
  assert.equal(CANONICAL_URL, "https://www.bramptonsmokecannabis.com/resources/what-does-sticky-mean-weed");
  assert.equal(heading, "Sticky Weed Meaning: It's a Texture, Not a Score");
  assert.equal(description, "You pick up a bud and it grabs back.");
  assert.ok(description.length <= 155);
  assert.equal(description.includes("Last checked:"), false);

  const checked = blocks.find((block) => block.type === "p" && plainText(block.inlines).startsWith("Last checked:"));
  assert.ok(checked && checked.type === "p");
  assert.equal(plainText(checked.inlines), "Last checked: 2026-12-09");

  assert.equal(blocks.filter((block) => block.type === "h2").length, 8);
  assert.equal(blocks.filter((block) => block.type === "h3").length, 4);
  const tables = blocks.filter((block) => block.type === "table");
  assert.equal(tables.length, 2);
  assert.ok(tables[0].type === "table" && tables[1].type === "table");
  assert.deepEqual(tables[0].headers.map(plainText), ["Cause", "What it is", "How it usually feels"]);
  assert.equal(tables[0].rows.length, 3);
  assert.deepEqual(tables[0].rows[0].map(plainText), ["Resin", "The tacky substance the plant makes on its buds", "Tacky, clings to fingers"]);
  assert.deepEqual(tables[1].headers.map(plainText), ["Word", "What you notice", "What it's describing"]);
  assert.equal(tables[1].rows.length, 4);

  const links = blocks.flatMap((block) => {
    if (block.type === "table") return [...block.headers.flat(), ...block.rows.flat(2)];
    if (block.type === "ul" || block.type === "ol") return block.items.flat();
    return block.inlines;
  }).filter((node) => node.kind === "link");
  assert.equal(links.length, 3);
  assert.equal(links[0].kind === "link" && links[0].href, "/resources/what-does-terpy-mean");
  assert.equal(links[0].kind === "link" && links[0].text, "what \"terpy\" means");
  assert.equal(links[1].kind === "link" && links[1].href, "/resources/nug-run-vs-trim-run");
  assert.equal(links[1].kind === "link" && links[1].text, "nug run vs trim run");
  assert.equal(links[2].kind === "link" && links[2].href, "/visit");
  assert.equal(links[2].kind === "link" && links[2].text, "Find us here");
  assert.ok(links.every((node) => node.kind === "link" && node.href.startsWith("/")));

  assert.equal(ARTICLE_MARKDOWN.includes("3" + ".5"), false);
  assert.equal(description.includes("3" + ".5"), false);
  assert.match(ARTICLE_MARKDOWN, /Bring government-issued photo ID\./);
  assert.doesNotMatch(ARTICLE_MARKDOWN, /\/flower\/|\/items\//);
  assert.doesNotMatch(ARTICLE_MARKDOWN, /https?:\/\//);
  assert.doesNotMatch(ARTICLE_MARKDOWN, /Farmers Link|coupon|SOD|Telnyx/i);
});

test("sitemap gains the sticky weed resource path and the page carries article schema", () => {
  const sitemap = fs.readFileSync("app/sitemap.ts", "utf8");
  const page = fs.readFileSync("app/resources/what-does-sticky-mean-weed/page.tsx", "utf8");
  const redirects = fs.readFileSync("next.config.ts", "utf8");
  assert.match(sitemap, /url: page\.slug \? `\$\{BASE\}\/resources\/\$\{page\.slug\}`/);
  assert.match(sitemap, /\$\{BASE\}\/resources\/cannabis-at-work-ontario-rules/);
  assert.match(sitemap, /\$\{BASE\}\/resources\/indica-sativa-hybrid-label-terms/);
  assert.match(sitemap, /\$\{BASE\}\/resources\/nug-run-vs-trim-run/);
  assert.match(sitemap, /\$\{BASE\}\/resources\/what-does-terpy-mean/);
  assert.match(sitemap, /\$\{BASE\}\/resources\/why-is-weed-called-pot/);
  assert.match(sitemap, /\$\{BASE\}\/resources\/what-does-sticky-mean-weed/);
  assert.doesNotMatch(redirects, /what-does-sticky-mean-weed/);
  assert.match(page, /canonical: CANONICAL_URL/);
  assert.match(page, /title: \{ absolute: heading \}/);
  assert.match(page, /"@type": "Article"/);
  assert.match(page, /datePublished: "2026-12-16"/);
  assert.match(page, /dateModified: "2026-12-16"/);
  assert.match(page, /headline: heading/);
  assert.match(page, /name: "Brampton Smoke Cannabis"/);
  assert.doesNotMatch(page, /aggregateRating|Review|Product|Offer|BreadcrumbList/);
  assert.match(page, /index: true/);
  assert.match(page, /follow: true/);
  assert.equal(page.includes("3" + ".5"), false);
});
