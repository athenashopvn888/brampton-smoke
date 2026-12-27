"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import styles from "./SixRedLeafTopBanner.module.css";
import { useSixRedLeafBannerConfig } from "./useSixRedLeafBannerConfig";

/**
 * Sponsored SixRedLeaf delivery banner.
 * Rendered under the store header and menu navigator as the first content banner.
 * Hidden on in-store TV boards so /tv and /tv2 stay fullscreen menus.
 */
function isSkippable(el: HTMLElement) {
  const tag = el.tagName;
  return tag === "SCRIPT" || tag === "STYLE" || tag === "LINK" || el.getBoundingClientRect().height < 1;
}

function firstContentAfterBanner(banner: HTMLElement): HTMLElement | null {
  let el = banner.nextElementSibling as HTMLElement | null;
  while (el && isSkippable(el)) el = el.nextElementSibling as HTMLElement | null;
  if (el?.tagName === "MAIN") {
    let child = el.firstElementChild as HTMLElement | null;
    while (child && (isSkippable(child) || child.id === "main-nav" || child.hasAttribute("data-sixredleaf-top-banner"))) {
      child = child.nextElementSibling as HTMLElement | null;
    }
    return child;
  }
  return el;
}

export default function SixRedLeafTopBanner() {
  const pathname = usePathname() || "";
  const bannerRef = useRef<HTMLElement>(null);
  const srl = useSixRedLeafBannerConfig();
  const hidden =
    pathname === "/tv" ||
    pathname === "/tv2" ||
    pathname.startsWith("/tv/") ||
    pathname.startsWith("/tv2/");

  useEffect(() => {
    if (hidden || !srl.visible) return;
    const banner = bannerRef.current;
    if (!banner) return;
    let target = firstContentAfterBanner(banner);
    for (let hops = 0; target && hops < 4; hops += 1) {
      const cs = window.getComputedStyle(target);
      const marginTop = Number.parseFloat(cs.marginTop) || 0;
      const paddingTop = Number.parseFloat(cs.paddingTop) || 0;
      if (marginTop >= 72 || paddingTop >= 72) break;
      target = target.nextElementSibling as HTMLElement | null;
    }
    if (!target) return;
    const cs = window.getComputedStyle(target);
    const marginTop = Number.parseFloat(cs.marginTop) || 0;
    const paddingTop = Number.parseFloat(cs.paddingTop) || 0;
    if (marginTop < 72 && paddingTop < 72) return;
    const prevMargin = target.style.marginTop;
    const prevPadding = target.style.paddingTop;
    if (marginTop >= 72) target.style.setProperty("margin-top", "8px", "important");
    if (paddingTop >= 72) target.style.setProperty("padding-top", "16px", "important");
    return () => {
      target.style.marginTop = prevMargin;
      target.style.paddingTop = prevPadding;
    };
  }, [hidden, pathname, srl.visible]);

  if (hidden || !srl.visible) return null;

  return (
    <aside ref={bannerRef} className={styles.banner} data-sixredleaf-top-banner="" aria-label="Sponsored SixRedLeaf delivery">
      <a
        className={styles.link}
        href={srl.href}
        target="_blank"
        rel="sponsored noopener noreferrer"
        aria-label="SixRedLeaf Smoke Shop - Native Smoke Delivery (Sponsored)"
      >
        <picture>
          <source
            media="(min-width: 768px)"
            srcSet={srl.desktopImage ?? "/images/sixredleaf-delivery-desktop.webp"}
            width={1440}
            height={480}
          />
          <img
            className={styles.image}
            src={srl.mobileImage ?? "/images/sixredleaf-delivery-mobile.webp"}
            alt="Native cigarette carton delivery Toronto - Six Red Leaf (Sponsored)"
            width={800}
            height={800}
            decoding="async"
            fetchPriority="high"
            loading="eager"
          />
        </picture>
      </a>
    </aside>
  );
}
