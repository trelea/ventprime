"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "@/i18n/navigation";
import { useSignals } from "@/lib/signals/events";
import { sectionCategory } from "@/lib/signals/taxonomy";

/**
 * Fires one ViewContent (and its Google counterpart) per marked section when
 * 50% of it enters the viewport. Mark sections with `data-section-view` and an
 * optional `data-section-title` (localized heading). Safe under Strict Mode and
 * across client-side navigation.
 */
function SectionView() {
  const pathname = usePathname();
  const { viewSection, googleViewSection } = useSignals();
  const sentRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-section-view]"),
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;

          const section = entry.target as HTMLElement;
          const key = section.dataset.sectionView;
          if (!key) continue;

          const id = `${pathname}:${key}`;
          if (sentRef.current.has(id)) continue;
          sentRef.current.add(id);

          const title = section.dataset.sectionTitle || key;
          const category = sectionCategory(key);
          viewSection(pathname, key, title, category);
          googleViewSection(pathname, key, title, category);
          observer.unobserve(section);
        }
      },
      { threshold: 0.5 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname, viewSection, googleViewSection]);

  return null;
}

export { SectionView };
