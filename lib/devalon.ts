import type {
  devalon_signal_google,
  devalon_signal_meta,
} from "@devalon.dev/credits/signals";
import { businessEntityId, site, siteUrl } from "@/lib/site";

/** Per-event console logs are a development aid only; production stays quiet. */
export const devalonLogs = process.env.NODE_ENV === "development";

/**
 * Devalon's client-side tracking config. These values are public by design —
 * the loader renders them into HTML; they are not secrets.
 */
export const devalonSignalMeta = {
  pixel_id: "1683475309995701",
  logs: devalonLogs,
  // Explicit signal.meta.emit() calls are the source of truth; avoid Meta's automatic
  // button/metadata collection so events are not counted twice.
  autoConfig: false,
  // 2.0.1: keep the SDK's page-level ViewContent on hard load. It is separate
  // from the article/section ViewContent events we emit explicitly — the SDK
  // assigns each emit its own event_id, so they are reported independently.
  auto_view_content: true,
  // 2.0.2: hashed fields from a successful Lead are reused on later
  // ViewContent events via the host-only `_dv_ud` cookie, improving Event
  // Match Quality without sending raw PII or changing our event payloads.
  remember_user_data: true,
  // 2.0.3: generate and reuse a raw visitor `external_id` in the host-only
  // `_dv_eid` cookie (1 year) and send it on every event. Improves Event
  // Match Quality further; Meta hashes it itself. Opt out with `false`.
  auto_external_id: true,
} satisfies devalon_signal_meta;

/**
 * GTM container injected by the same DevalonSignal loader. The SDK binds it to
 * the private `__DS_G_DL` layer (`DEVALON_GOOGLE_DATA_LAYER`); `signal.google.emit()`
 * pushes there, while the legacy container keeps using `window.dataLayer`.
 */
export const devalonSignalGoogle = {
  gtm_id: "GTM-WLJ5FB72",
  logs: devalonLogs,
} satisfies devalon_signal_google;

/**
 * Single source of truth for the Devalon technology-partner credit.
 * Used by the JSON-LD component, response headers and the agent files.
 *
 * Declare only work that was actually delivered for this project.
 */
export const devalonCredit = {
  site_url: siteUrl,
  site_name: site.name,
  // Point Devalon at our existing LocalBusiness so it does not emit a second
  // Organization stub for the same company (1.1.5 metadata overlap contract).
  client_entity_id: businessEntityId,
  services: [
    "web_development",
    "frontend_engineering",
    "backend_engineering",
    "api_integration",
    "ui_design",
    "ux_design",
    "technical_seo",
    "structured_data",
    "performance_optimization",
    "deployment",
    "maintenance",
  ],
  contributions: [
    "developing",
    "designing",
    "maintaining",
    "optimizing",
    "deploying",
  ],
} as const;
