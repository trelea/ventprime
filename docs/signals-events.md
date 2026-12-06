# Signals event map

Meta tracking goes through `signal.meta.emit()` and Google tracking through
`signal.google.emit()` from `@devalon.dev/credits/signals`
(`@devalon.dev/credits@2.1.0`). `signal` is a namespace object; the two emitters
are independent and names/params are never translated between them. There is no
Graph API code in this repository: the package forwards every Meta event to
`signal.devalon.dev/{pixel_id}/signals` via `fetch(..., keepalive: true)`, with
the JWT sent as an `Authorization: Bearer …` request credential (since 1.1.3,
not in the event body), using the same `event_id` for the browser Pixel and the
server-side (CAPI) copy. Google emits go only to the GTM container's private
layer — no collector, no `event_id`, no `user_data`.

Since 1.1.4 the SDK also reads `fbclid` from the URL, validates it, persists it
in a first-party `_fbc` cookie (90 days, `SameSite=Lax`, `Secure` on HTTPS) and
adds `fbc` to every payload. An existing cookie is reused and is not rewritten
unless the click ID actually changes; no application code is involved. Since
2.0.1 the inline Pixel bootstrap captures the click ID on a hard load even when
no event fires on the landing page, so a later click on an ad still attributes
correctly. Since 2.1.0 the browser SDK also auto-loads Meta's official
`meta-capi-param-builder-clientjs` to capture/write `_fbc` and `_fbp` (with
Meta's appendix) and `proxy.ts` applies `with_devalon_meta_params`
(`@devalon.dev/credits/next/meta-param-builder`, Node runtime) to locale
redirect responses for `ventprime.md`, so ad click IDs survive next-intl
redirects before the page/Pixel loads.

Since 2.0.1 `meta` also accepts `auto_view_content` (`true` by default, an object
sent verbatim, or `false` to disable). The default fires one page-level
`ViewContent` on a hard load, deriving `content_name` from `document.title` and
`content_ids` from the last path segment; client-side navigations do not re-fire
it. It is intentionally left enabled here alongside our explicit article/section
events — the SDK gives every emit its own `event_id`, so they are reported as
separate conversions. Note that the automatic event's CAPI copy is a best-effort
`keepalive` POST made by the inline script with the JWT from the SSR bridge and
has no retry queue; on statically rendered hard loads the browser Pixel still
fires, while the CAPI copy may be absent until a token is available.

Since 2.0.2 the SDK also remembers hashed matching fields in a host-only
`_dv_ud` cookie (`Path=/`, 90 days, `SameSite=Lax`, `Secure` on HTTPS). Only
64-character SHA-256 values are stored — raw email, phone and names never are;
`leadId` is raw per Meta's requirement and is not persisted. Corrupt or non-hex
values are ignored. Our forms hash email/phone/name in the browser before
passing `userData` to `Lead`, so a successful submit seeds the cookie and later
automatic, section and article `ViewContent` events reuse those fields in both
the CAPI `user_data` envelope and Pixel Advanced Matching. This raises Event
Match Quality on anonymous traffic without any extra event payload code. A
per-call `userData` always wins over remembered fields, and an in-memory copy
keeps the current page matching even if the cookie is blocked. Opt out with
`remember_user_data: false`; `clear_remembered_user_data()` clears both cookie
and memory on logout or consent withdrawal. The SDK also exports
`remember_user_data()`, `read_remembered_user_data()` and `MATCH_DATA_COOKIE`
for apps that want to seed or inspect the cookie themselves — we do not use
them; matching data is captured only on a successful form submit.

Since 2.0.3 the SDK also generates a raw visitor `external_id` on the first
visit and stores it in a host-only `_dv_eid` cookie (`Path=/`, 1 year,
`SameSite=Lax`, `Secure` on HTTPS). Unlike `_dv_ud`, this cookie holds a
non-PII UUID verbatim — Meta accepts `external_id` unhashed and hashes it
itself, and both the Pixel and CAPI copies carry the exact same string. The
automatic value is sent on every event, including the inline SSR bootstrap's
best-effort `ViewContent`. A caller-supplied `externalId` always wins and is
persisted in its place; `hash_meta_user_data()` now passes `externalId`
through unchanged instead of hashing it. Opt out with
`auto_external_id: false` in `meta` config (default `true` here); clear both
cookie and memory with `clear_external_id()` on logout or consent withdrawal.
The SDK also exports `get_or_create_external_id()`, `read_external_id()`,
`remember_external_id()` and `EXTERNAL_ID_COOKIE` for apps that want to seed or
inspect the id themselves — we do not use them; the visitor id is generated
automatically. The Meta bridge publishes the flag as `__DS_M_AEID`.

Since 1.1.6 the same `<DevalonSignal>` loader also injects Google Tag Manager
(`google={devalonSignalGoogle}`, container `GTM-WLJ5FB72` in `lib/devalon.ts`).
Since 1.1.7 the container is bound to a private, read-only layer; in 2.0.0 it
is `__DS_G_DL` (exported as `DEVALON_GOOGLE_DATA_LAYER`,
`gtm.js?id=…&l=__DS_G_DL`). It does
not declare `gtag` and does not touch `window.dataLayer`. `signal.google.emit()`
pushes `{ ...params, event }` there, with the event name used verbatim as the
GTM Custom Event trigger. A CSP `nonce` applies to both script tags. The SDK's
older long globals (`__DEVALON_GTM_DATA_LAYER`, `__DEVALON_SIGNAL_*`) are gone
in 2.0.0; config now uses opaque read-only `__DS_M_*` / `__DS_G_*` keys. Since
2.0.1 the Meta bridge also publishes `__DS_M_AVC` (the serialized
`auto_view_content`) and a writable `__DS_M_AVC_STATE` guard that stops the
automatic event from firing twice on one hard load; 2.0.2 adds `__DS_M_RUD`
for the `remember_user_data` flag and 2.0.3 adds `__DS_M_AEID` for the
`auto_external_id` flag. Only this Devalon container
is configured through `devalonSignalGoogle`; the customer container below is
left untouched.

The pre-existing `GTM-5T8B6F5N` snippet in `<head>` is kept alongside it and
still uses `window.dataLayer`, so `phone_click` and `lead_form_submit` from
`lib/analytics/gtm.ts` reach only that container. The two layers are isolated —
configure triggers separately in each container's GTM workspace.

 Loader: `<DevalonSignal meta={devalonSignalMeta} google={devalonSignalGoogle} />`
 in `app/[locale]/layout.tsx`.
 Config: `lib/devalon.ts` — pixel ID, `autoConfig: false`,
 `auto_view_content: true`, `remember_user_data: true`,
`auto_external_id: true`, Devalon GTM ID, and
 `logs: devalonLogs`. Since 2.0.0
 `logs` replaces `debug`; it is `true` only when
 `NODE_ENV === "development"` (via the shared `devalonLogs` flag) and `false`
 in production and every other environment.
 Helpers: `lib/signals/events.ts` (`useSignals()` adds the active `locale` to
 every Meta and Google payload; `locale` is UI-only and is not forwarded to Meta),
 `lib/signals/user-data.ts` (E.164 phone normalization for matching), and
 `components/signals/jwt-provider.tsx` (token refresh).

## Events

| Meta event | Google event | Type | Trigger | Payload (beyond `locale`) |
| --- | --- | --- | --- | --- |
| `Lead` | `generate_lead` | standard | After a 2xx response from `/api/contact-footer` or `/api/contact-page` | `content_name: "footer-form" \| "contacts-page"`, `content_category: "contact-form"`; Meta only: `options.userData` with browser-hashed `email`, `phone` (E.164) and `name` (→ Meta `fn`/`ln`, split when multi-token) |
| `Contact` | `phone_click` / `email_click` | standard (Meta), custom (Google) | Click on any phone (`tel:`) or email (`mailto:`) CTA | `content_name: <surface>`; Meta only: `contact_method: "phone" \| "email"` |
| `ViewContent` | `article_view` | standard (Meta), custom (Google) | Once per blog article page load | `content_ids: [post.path]`, `content_name: <localized title>`, `content_type: "article"`, `content_category: <article topic>` |
| `ViewContent` | `section_view` | standard (Meta), custom (Google) | Once per section when 50% of it is visible | `content_ids: ["<path>#<section>"]`, `content_name: <localized heading>`, `content_type: "product_group"`, `content_category: <section bucket>` |
| `HeroCtaClick` | `hero_cta_click` | custom | Hero "consultation" button | `button_id: "hero-consultation"`, `section: "hero"` |
| `NavClick` | `nav_click` | custom | Header, footer or mobile nav link | `nav_location: "header" \| "footer" \| "mobile"`, `item: <nav key>` |

### Content taxonomy (ventilation / home-improvement niche)

`content_type` is kept inside Meta's documented enum (`product` /
`product_group`): a section is a group of service blocks → `product_group`, a
blog article → `article` (descriptive, harmless without a catalog; `product`
would be the enum-safe alternative). `content_category` is free-form, so the
industry semantics live there. Definitions: `lib/signals/taxonomy.ts`.

| `content_category` | Sections |
| --- | --- |
| `landing` | `home` |
| `home_improvement` | `benefits` |
| `ventilation_services` | `technology`, `services`, `additional-services` |
| `company` | `about`, `why-choose-us` |
| `customer_reviews` | `reviews` |
| `faq` | `faq` |
| `contact` | `contacts` |
| `education` | `blog-list`, `related-articles` |

Unknown/new `[data-section-view]` keys fall back to `landing`.

| `content_category` | Article (`post.category`) |
| --- | --- |
| `natural_ventilation` | Natural ventilation vs. heat recovery |
| `mold_humidity` | Fogged-up windows / condensation |
| `ozone_treatment` | Ozone treatment |
| `fresh_air` | Fresh air with closed windows |

Both values are sent to Meta and mirrored into the Google payload for filtering
in GTM/GA4.

`Contact` sources: `hero-phone`, `navbar-phone`, `mobile-phone`, `mobile-email`,
`footer-phone`, `footer-email`, `main-services-phone`, `technology-phone`,
`service-<key>` (green service card).

`Content` events are fired from `components/signals/article-view.tsx`, a small
client component; a ref guard prevents double-fire under React Strict Mode and
on re-renders. Section views come from `components/signals/section-view.tsx`,
mounted once in the locale layout: it observes every `[data-section-view]`
element with a single `IntersectionObserver` (threshold `0.5`), reads the
localized heading from `data-section-title`, resolves `content_category` from
`SECTION_CATEGORIES`, and fires both helpers once per `pathname:section` key.
Sections opt in with those two data attributes on their
`Container`; the observer re-scans on client-side navigation. A GTM **Custom
Event** trigger named `section_view` must exist in the Devalon container
`GTM-WLJ5FB72` (reading `__DS_G_DL`) or the Google copy never reaches GA4. This
trigger is only for the Devalon container; the customer GTM container keeps its
own triggers. The other click
events come from `components/signals/tracked-link.tsx` and
`components/signals/contact-link.tsx`, both client components.

Every helper has a `google*` counterpart called from the same place, so both
platforms see the same user action. `GOOGLE_EVENT_ALIASES` maps our two Meta
custom names to their snake_case GTM counterparts; unknown names are skipped
rather than sent under a trigger name that does not exist.

## Rules applied

- No artificial `value`/`currency` on engagement events; only real conversions
  use standard events.
- `Lead` fires after a successful API response, never on button click or error.
- Email, phone and name are hashed in the browser with `hash_meta_user_data()`
  (Web Crypto); raw PII never leaves the browser. If hashing fails, the
  conversion is still sent without matching data. Since 2.0.2 those values are
  also persisted in `_dv_ud` as hashes and reused on later events; the stored
  cookie never contains raw PII.
- Local Moldovan numbers (`07x…`) are converted to `+373…` before hashing —
  Devalon strips leading zeros, so without the country code Meta could not match
  them. The raw number in our own API payload is unchanged.
- `ct` / `st` / `zp` / `country` matching fields are auto-filled by Devalon's
  worker from IP geo on every forwarded event; no application code is needed.
- `autoConfig: false` stops Meta's automatic button/metadata collection. The
  2.0.1 page-level `ViewContent` on hard load is intentionally left enabled, so
  a hard load can emit that automatic event in addition to the explicit ones.
- Section views reuse Meta's standard `ViewContent`, so a single page can emit
  several of them with distinct `content_ids` (`<path>#<section>`) and
  industry-specific `content_category` values from `lib/signals/taxonomy.ts`.
  `content_type` stays `product_group` (a section is a group of service blocks);
  custom keys, if ever needed, belong in `custom_properties`. Every emit gets
  its own `event_id` — no manual id is created. This means `ViewContent` no
  longer represents one canonical content item per page — account for it when
  optimizing conversions in Meta Events Manager.
- `logs` in `lib/devalon.ts` is `true` only for `NODE_ENV === "development"`.
  With it on, every Meta and Google emit writes one console line; production
  stays quiet. A per-call `{ logs: true | false }` overrides the global flag.
  JWT log lines contain only metadata (`jti`, `exp`, …), never the token value.
- Google emits carry only `{ ...params, event }`: no `user_data`, no hashed PII,
  no `event_id`, and no request to `signal.devalon.dev`. Names follow Google's
  catalogs (`GOOGLE_STANDARD_EVENT_NAMES` / `GOOGLE_CUSTOM_EVENT_NAMES`, snake_case).
- No `capi_test_event_code` in production payloads.
- Custom event names stay well under Meta's 50-character limit.

## JWT endpoint protection

`app/api/signal-tkn/route.ts` mints a short-lived HMAC-SHA256 token with
`createDevalonSignalJwt()`. `DEVALON_SIGNING_SECRET` is server-only (≥16 chars,
never `NEXT_PUBLIC_`/`VITE_`) and must match the secret registered with Devalon
for this pixel and origin (`siteUrl`, i.e. `https://ventprime.md`). Missing
secret or a mint failure returns a generic `500` and issues no token. The
same-origin check rejects foreign origins (403) and a best-effort per-IP limit
returns 429 after 10 requests/minute; for real abuse control add a rate-limit
rule for this path at the edge. Local testing from `localhost`/LAN needs a
Devalon administrator to enable development origins for the pixel and a local
`origin` claim; production keeps `https://ventprime.md`. The generator uses the
same `devalonLogs` flag from `lib/devalon.ts`, so its `[Devalon JWT] generated`
metadata lines appear only in development.

`components/signals/jwt-provider.tsx` registers `set_signal_jwt_provider()` once
on mount. There is deliberately **no `meta.jwt`** and no `force-dynamic`: pages
stay static, the SDK fetches a token on the first event, refreshes within
30 seconds of expiry, and retries once on a `403 jwt_*` rejection.

A JWT is a bearer credential: any visitor can call the public mint endpoint and
get a token valid for at most 300 seconds. This blocks anonymous/invalid
requests, but it is abuse reduction, **not** authentication of individual events.

## Verify

1. `npm run build` and `npm run lint` pass.
2. Meta Events Manager → Test Events shows `PageView`, the automatic hard-load
   `ViewContent`, `Contact`, `Lead`, and the explicit article/section `ViewContent`
   events, each with its own `event_id` and matching browser/CAPI copies.
3. Submit both forms with valid data: confirmation appears and one `Lead` fires.
4. In the HAR, the `signal.devalon.dev` POST must show `user_data` with 64-hex
   `email`, `phone` (hash of the `+373…` number) and `firstName` (hash of the
   submitted name, plus `lastName` when the name has multiple tokens) — never
   raw values. It may also carry a raw `externalId` from the `_dv_eid` cookie.
5. `GET /api/signal-tkn` returns a three-part token for same-origin calls,
   403 for a foreign origin, and a generic 500 when the signing secret is absent.
6. Click a phone/email CTA and a nav link: one `Contact` / `NavClick` fires.
7. Scroll through the home page, the blog index and an article: each marked
   section fires one `ViewContent` with `content_ids: ["<path>#<section>"]`,
   `content_type: "product_group"` and the bucket from `SECTION_CATEGORIES`,
   distinct from the automatic hard-load event,
   and GTM Preview shows the matching `section_view` event in the Devalon
   container's `__DS_G_DL`.
8. In the HAR, the `signal.devalon.dev` POST carries `Authorization: Bearer …`
   with **no `jwt` field in the body** and no `403 jwt_*` response. Under
   `npm run dev`, the console shows `meta.emit(<name>) → Pixel <id> ✓` and
   `google.emit(<name>) → GTM ✓` for both providers, plus JWT refresh metadata;
   production and other environments stay console-quiet.
9. A rendered page's HTML contains the Devalon tag
   `gtm.js?id=GTM-WLJ5FB72&l=__DS_G_DL` and the read-only `__DS_G_DL` bootstrap;
   the Devalon snippet declares no `gtag`. The customer container
   (`GTM-5T8B6F5N`) remains on `window.dataLayer` and is unchanged.
10. A form submit / CTA click pushes `generate_lead` / `phone_click` into
   `__DS_G_DL` (no `user_data`, no `event_id`), while the legacy container still
   receives `lead_form_submit` / `phone_click` via `dataLayer`.
11. After a successful form submit, the `_dv_ud` cookie contains only 64-hex
    hashes (no raw email/phone/name and no `externalId`), `_dv_eid` holds a
    raw visitor id, and a later section `ViewContent` POST carries the same
    `user_data` (including `externalId`) as the `Lead` event.
