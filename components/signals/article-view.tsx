"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { useSignals } from "@/lib/signals/events";
import type { ArticleCategory } from "@/lib/signals/taxonomy";

type ArticleViewProps = {
  path: string;
  title: string;
  category: ArticleCategory;
};

/** Fires one ViewContent per article page load; Strict Mode safe. */
function ArticleView({ path, title, category }: ArticleViewProps) {
  const { viewContent, googleViewContent } = useSignals();
  const locale = useLocale();
  const sentRef = useRef<string | null>(null);

  useEffect(() => {
    const key = `${locale}:${path}`;
    if (sentRef.current === key) return;
    sentRef.current = key;
    viewContent(path, title, category);
    googleViewContent(path, title, category);
  }, [locale, path, title, category, viewContent, googleViewContent]);

  return null;
}

export { ArticleView };
