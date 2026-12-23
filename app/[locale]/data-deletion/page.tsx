import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LegalPage } from "@/components/legal/legal-page";
import { routing } from "@/i18n/routing";
import { dataDeletionContent } from "@/lib/data-deletion-content";
import { pageMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const content = dataDeletionContent[locale as keyof typeof dataDeletionContent];

  return pageMetadata({
    locale: locale as (typeof routing.locales)[number],
    path: "/data-deletion",
    title: `${content.title} | VentPrime`,
    description: content.intro,
  });
}

export default async function DataDeletionPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const typedLocale = locale as (typeof routing.locales)[number];
  const content = dataDeletionContent[typedLocale];

  return <LegalPage locale={typedLocale} path="/data-deletion" content={content} />;
}
