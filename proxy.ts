import { withDevalonHeaders } from "@devalon.dev/credits/next";
import { with_devalon_meta_params } from "@devalon.dev/credits/next/meta-param-builder";
import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { devalonCredit } from "@/lib/devalon";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const response = intlMiddleware(request);
  const segment = request.nextUrl.pathname.split("/")[1];
  const locale =
    routing.locales.find((candidate) => candidate === segment) ??
    routing.defaultLocale;

  const withHeaders = withDevalonHeaders(response, {
    ...devalonCredit,
    locale,
  });

  // Set Meta _fbc/_fbp on the response (including locale redirects) so the
  // fbclid from ad landings is not lost before the page/Pixel loads.
  return with_devalon_meta_params(withHeaders, request, {
    domains: ["ventprime.md"],
  });
}

export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/trpc`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
