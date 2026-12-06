import { devalonHumansTxtResponse } from "@devalon.dev/credits/next";
import en from "../../messages/en.json";
import { devalonCredit } from "@/lib/devalon";

/** Human-readable site credit file, generated at build time. */
export function GET() {
  return devalonHumansTxtResponse({
    ...devalonCredit,
    description: en.Seo.homeDescription,
  });
}
