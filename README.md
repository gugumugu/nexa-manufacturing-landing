# Nexa Manufacturing Unit India — React landing page

Single-page responsive React 19 + Vite 6 landing page (Job ID `nORgNuMLgCFCzNsn34J1`).
Frontend demonstration only: the registration form sends nothing over the network and stores nothing.

> **Before pushing: copy your generated `package-lock.json` into this folder's root.**
> It was created on your Windows machine (`npm install`, 65 packages, 0 vulnerabilities) and was not part of the files
> the assistant received, so it cannot be bundled here and was deliberately not fabricated. `package.json` is unchanged
> from the version that produced it, so your lockfile matches. Verify with `npm ci`.

## Stack
React ^19.1.0 · React DOM ^19.1.0 · Vite ^6.3.5 (6.4.6 verified locally) · @vitejs/plugin-react ^4.4.1 · plain CSS
(Flexbox + Grid, mobile-first) · `Arial, sans-serif` (no external fonts) · no backend / UI framework. Node 20.19+ or 22.12+.

## Commands (PowerShell)
```powershell
npm ci             # reproducible install (needs package-lock.json)
npm run dev        # development
npm run build      # production build -> dist/
npm run preview    # http://localhost:4173
npm test           # 6 validation unit tests (node:test)
```

## Component structure
```
src/main.jsx · App.jsx · styles.css
src/data/content.js        all client copy (verbatim)
src/utils/validation.js    pure, unit-tested validation
src/components/Header · Hero · Capabilities · CapabilityCard · Registration · FormField · Footer
public/assets/logo.svg, manufacturing.svg   original client SVGs (unmodified)
public/robots.txt          Disallow: /  (preview protection)
vercel.json                Vite build, dist output, security headers, noindex
qa/                        Playwright QA, axe, perf-probe scripts (not project dependencies)
```

## Registration state & validation
`Registration.jsx` holds `values`, `errors`, `confirmed`. Submit → `preventDefault()` → `validateAll()`.
Invalid: field errors shown, values preserved, focus on first invalid field. Valid: form reset and
“Thank you for registering your interest.” appears in a mounted `role="status" aria-live="polite"` region. Rules (after trim):
all required; name/company ≥ 2 chars; email `local@domain.tld`; interest must be one of the three supplied options.
Fields use `<label for>`, `aria-required`, `aria-invalid`, `aria-describedby`; `noValidate` for consistent messages.

## Responsive approach
Fluid side padding 24px (≤390) → 120px (1440) via `clamp()`; content max 1200px; `clamp()` type sizes. Breakpoints:
600px (2-col form fields) · 768px (2-col hero, 3 cards, Capabilities link, full “Register interest”) · 900px (2-col registration).

## Colour deviation (flag for client approval)
Brand teal `#007E78` on pale green `#E8F3F0` measures 4.35:1 — below WCAG AA (4.5:1) for 13px text. Only the
“INDUSTRIAL SOLUTIONS” eyebrow and the “01/02/03” card numbers use `--teal-text: #00756F` (4.9:1). Buttons (white on `#007E78`,
5.0:1+), headings and everything else keep exact brand colours. To revert if the client insists on exact teal, change
`--teal-text` to `#007E78` in `src/styles.css` (accepting the AA shortfall).

## Security & indexing
`vercel.json` sets CSP (`default-src 'self'`, no inline scripts/styles, `frame-ancestors 'none'`), `X-Content-Type-Options`,
`X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS, COOP, `X-Robots-Tag: noindex, nofollow`; plus
`<meta name="robots" content="noindex, nofollow">` and `robots.txt` Disallow. These keep the review deployment out of search
engines; remove all three noindex measures if the page is ever launched publicly. `npm run preview` does not send the Vercel
headers; they only apply on Vercel.

## Deployment & testing
See `DEPLOYMENT.md` (GitHub, Vercel, Lighthouse, axe, Firefox) and `TEST_RESULTS.txt` / `FINAL-DELIVERY-REPORT.md`.
