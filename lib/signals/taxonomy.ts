/**
 * Industry taxonomy for ViewContent parameters. `content_type` stays inside
 * Meta's enum (product/product_group); `content_category` is free-form, so this
 * is where the ventilation / home-improvement niche is expressed.
 */
export const SECTION_CATEGORIES = {
  home: "landing",
  benefits: "home_improvement",
  technology: "ventilation_services",
  services: "ventilation_services",
  "additional-services": "ventilation_services",
  about: "company",
  "why-choose-us": "company",
  reviews: "customer_reviews",
  faq: "faq",
  contacts: "contact",
  "blog-list": "education",
  "related-articles": "education",
} as const;

export type SectionCategory =
  (typeof SECTION_CATEGORIES)[keyof typeof SECTION_CATEGORIES];

/** Unknown/new sections fall back to a generic landing category. */
export function sectionCategory(key: string): SectionCategory {
  return SECTION_CATEGORIES[key as keyof typeof SECTION_CATEGORIES] ?? "landing";
}

export const ARTICLE_CATEGORIES = [
  "natural_ventilation",
  "mold_humidity",
  "ozone_treatment",
  "fresh_air",
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];
