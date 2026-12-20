# Ristorante Mariotti — sito campagna

Rebuilt from scratch 2026-12-20 in campaign/poster style after Marco rejected the
cream/Fraunces version ("looks like every other website"). Poster first, restaurant second.

## Mini brand guidelines (defined before building, per reel method)

- **Idea:** a seafood campaign poster you can book a table from. Each menu course is a
  colour chapter with one enormous word (CRUDO / PASTA / GRIGLIA / PRENOTA).
- **Colours (flat, saturated, no gradients):**
  Sea `#003E5C`, Deep `#022B3D`, Coral `#FF4D24`, Sun `#FFC400`, Aqua `#007A6E`, Ink `#0B1F2A`.
  Contrast pairs used: white/sea 11.4:1, sun/sea 7.1:1, ink/coral 5.1:1, ink/sun 10.6:1,
  white/aqua 5.2:1, white/deep 14.8:1. Giant display type only where pairs are lower
  (white on coral, large-text threshold).
- **Type:** Anton (poster display, uppercase, screen-width) + Space Grotesk (text/UI).
  Not Fraunces/Archivo (rejected version), not Inter/Geist/Plus Jakarta/DM Sans (banned).
- **Voice:** sparse Italian, short confident lines, zero source-attribution language,
  no invented prices or facts. Verified dishes only (see RESEARCH.md).
- **Photos:** real photos only, all landscape 3:2, treated as product shots with flat
  offset shadows and slight rotation. No tall verticals.
- **Motion:** GSAP + Lenis, lazy-loaded chunk, transform/opacity only, fully off under
  `prefers-reduced-motion`. Hero letters slam up, chapter words drift sideways on scroll,
  dish photos parallax, rating counts up, footer wordmark rises. Frequent actions instant.
- **Shape language:** square corners, 3px rules, dashed ticket stub for the booking preview.
  No pills, glass, gradients, blobs, decorative icons, card grids.

## Structure

Hero poster (MARIOTTI / PESCE. + hero dish + live open/closed + rating + CTAs) →
01 CRUDO (coral, antipasti) → 02 PASTA (sun, primi) → 03 GRIGLIA (deep, secondi) →
04 VIENI A TROVARCI (white, sala photo, hours table with today highlighted, address,
maps, giant 4,5 rating) → 05 PRENOTA (aqua, form + live ticket preview, inline fix-it
errors, thank-you state, WhatsApp compose + tel: primary alternative) → footer with
cropped giant wordmark. Full-screen coral mobile menu, sticky Chiama/Prenota/Indicazioni
bar on phones. Booking date/time/people sync to URL query params.

## Facts & uncertainties (owner to confirm before real launch/sale)

All facts from RESEARCH.md. No prices anywhere (none verified).
- WhatsApp on +39 320 049 9740 is **assumed** (mobile number); tel: is offered everywhere
  as the primary path. Confirm WhatsApp availability and which directory numbers are live.
- Hours used exactly as researched, including Sat 11:07 and Sun 12:07 (likely listing
  artifacts) for both display and the live open/closed logic (Europe/Rome). Confirm.
- Menu prices, allergens, cover charge, pizza availability: not shown, not verified.
- Email, P.IVA/legal details: not shown (privacy note describes only what this static
  site actually does; no invented legal text).
- Photo rights to confirm with owner.
- OG/canonical/sitemap URLs point at themike12lol.github.io/ristorante-mariotti-website/;
  update if a custom domain is bought. 404.html links to that subpath.

## Build

React + Vite, `base: './'` so assets work under the GitHub Pages subpath.
`npm run build` → `dist/`, copied to `docs/` (GitHub Pages source).
Initial JS ~65 kB gzip; GSAP/Lenis motion chunk ~50 kB gzip, lazy-loaded and skipped
entirely for reduced-motion visitors.
