import { Container } from "@/components/layout/container";
import { DevalonCredit } from "@/components/seo/devalon-credit";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/blogs";
import type { LocalizedPath } from "@/i18n/routing";
import type { LegalPageContent } from "@/lib/legal-types";

type Props = {
  locale: Locale;
  path: LocalizedPath;
  content: LegalPageContent;
};

export async function LegalPage({ locale, path, content }: Props) {
  const t = await getTranslations({ locale, namespace: "Blogs" });
  return (
    <>
      <DevalonCredit locale={locale} path={path} />
      <Container bgColor="white" height="auto">
        <div className="pt-[calc(var(--navbar-height,70px)_+_20px)] pb-[20px] sm:pt-[calc(var(--navbar-height,70px)_+_24px)] sm:pb-[24px] md:pt-[calc(var(--navbar-height,70px)_+_28px)] md:pb-[30px] lg:pt-[calc(var(--navbar-height,70px)_+_30px)] max-[390px]:pt-[84px] max-[390px]:pb-4">
          <div className="flex items-center gap-[8px] max-[390px]:gap-1.5">
            <Link
              href="/"
              className="font-gilroy text-[13px] leading-[120%] tracking-[0.02em] text-black/60 hover:text-black sm:text-[14px] md:text-[15px] lg:text-[16px]"
            >
              {t("home")}
            </Link>
            <span className="font-gilroy text-[13px] text-black/40 sm:text-[14px] md:text-[15px] lg:text-[16px]">
              /
            </span>
            <span className="font-gilroy text-[13px] font-bold leading-[120%] tracking-[0.02em] text-black sm:text-[14px] md:text-[15px] lg:text-[16px]">
              {content.title}
            </span>
          </div>
        </div>
      </Container>

      <div className="mx-auto w-full max-w-[var(--container-max)] px-[var(--container-gutter)] pb-[64px] sm:pb-[80px] md:pb-[100px] lg:pb-[140px] xl:pb-[180px]">
        <article className="prose prose-neutral max-w-none">
          <h1 className="font-gilroy text-[28px] font-bold leading-[120%] tracking-[-0.02em] text-black sm:text-[34px] md:text-[40px]">
            {content.title}
          </h1>
          <p className="mt-[8px] font-gilroy text-[14px] text-black/60">
            {content.lastUpdated}
          </p>
          <p className="mt-[20px] font-gilroy text-[16px] leading-[160%] text-black/80">
            {content.intro}
          </p>

          {content.sections.map((section) => (
            <section key={section.heading} className="mt-[32px]">
              <h2 className="font-gilroy text-[20px] font-bold leading-[130%] tracking-[-0.01em] text-black sm:text-[24px]">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="mt-[12px] font-gilroy text-[16px] leading-[160%] text-black/80"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-[12px] list-disc space-y-[6px] pl-[22px] font-gilroy text-[16px] leading-[160%] text-black/80">
                  {section.bullets.map((bullet, index) => (
                    <li key={index}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
      </div>
    </>
  );
}
