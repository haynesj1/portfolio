# Visual style: fonts and colours

*Status: draft. Not approved. Waiting for the owner's answers in the issue `Questions for Jordan: specs/visual-style.md`. Judged against `docs/vision.md` and `specs/information-architecture.md`. Checklist item: `visual-style`.*

## 1. Goal

Replace the placeholder look (system font stack, blue accent in `src/styles/global.css`) with fonts and colours the owner has chosen. This spec offers three complete options and a recommendation; it changes no file other than itself. A later build issue applies the chosen option once the owner's answers are written in here and the status line says approved.

## 2. Constraints (from the vision)

- **Performance:** LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 on a mid-range phone. Each option stays under about 100 KB of fonts in total.
- **No third-party requests at page load:** fonts are self-hosted from the site's own origin (no Google Fonts, no CDN). The three families below are all licensed under the SIL Open Font Licence, which allows self-hosting.
- **CLS:** every font uses `font-display: swap` with a size-adjusted system fallback (`size-adjust`, `ascent-override`) so the swap does not shift the layout. Only the Latin subset is shipped, as `woff2`.
- **Motion:** this spec adds no motion. Colour and font changes do not touch `prefers-reduced-motion` or the motion toggle.
- **Accessibility:** every text pair in section 5 is at least 4.5:1 in both light and dark. Dark mode still follows `prefers-color-scheme`, as now.

## 3. Font options

File sizes are the real `woff2` Latin-subset files from the Fontsource packages (version 5.3.x), measured on 15 December 2026. Variable fonts cover every weight in one file.

| Option | Headings | Body | Code and labels | Files and sizes | Total |
|---|---|---|---|---|---|
| **A. Plain and precise** | Inter Variable | Inter Variable | IBM Plex Mono 400 | Inter variable 48.4 KB; Plex Mono 400 14.6 KB | **63.0 KB** |
| **B. Editorial** | Fraunces Variable | Public Sans Variable | system monospace | Fraunces variable 36.4 KB; Public Sans variable 26.8 KB | **63.3 KB** |
| **C. Technical** | Space Grotesk Variable | IBM Plex Sans 400 and 600 | IBM Plex Mono 400 | Space Grotesk variable 22.3 KB; Plex Sans 400 22.6 KB and 600 24.3 KB; Plex Mono 400 14.6 KB | **83.8 KB** |

What each says about the owner: A is neutral and very legible, the safest. B is warmer and more personal, a serif with character over a plain sans. C reads as engineering and data work. Italics are not shipped in any option; the site uses them only for placeholders, where the browser's synthetic italic is acceptable until a build issue decides otherwise.

## 4. Colour options

Each option has a light and a dark value for every token. Token names match `src/styles/global.css`, plus one new token, `--badge` (the fill behind the status badge).

| Token | A light | A dark | B light | B dark | C light | C dark |
|---|---|---|---|---|---|---|
| `--bg` | #ffffff | #0f1720 | #faf6ef | #1a1612 | #f4f7f5 | #0c1613 |
| `--fg` | #16202b | #e8edf3 | #2a2118 | #f0e8dc | #12201b | #e4f0ea |
| `--muted` | #475467 | #aab4c0 | #5c4f42 | #c2b6a5 | #40544c | #a3b8ae |
| `--rule` | #d0d5dd | #2c3947 | #ddd2c1 | #3d352b | #c9d6cf | #26372f |
| `--accent` | #0b5cad | #8ab4f8 | #8f3a1e | #e8a27c | #0a6b57 | #5fd4b4 |
| `--badge` (new) | #e7f0fa | #1a2a3d | #f1e4d0 | #2e261d | #dcebe4 | #16302a |

Pairing: A colours with A fonts is the natural default (cool blue, close to today's accent), B with B (warm paper and terracotta), C with C (green on near-black or pale grey-green). The owner may mix a font option with another option's colours; the contrast figures do not depend on the font.

## 5. Contrast (WCAG 2.x ratios, calculated from the values above)

Required: at least 4.5:1 for every row. Body is `--fg` on `--bg`; secondary text (status line, footer, promise) is `--muted` on `--bg`; links are `--accent` on `--bg`; the status badge is `--fg` on `--badge`; the demo button is `--bg` text on an `--accent` fill.

| Option, mode | Body | Secondary text | Links | Status badge | Demo button |
|---|---|---|---|---|---|
| A light | 16.5 | 7.7 | 6.7 | 14.3 | 6.7 |
| A dark | 15.3 | 8.6 | 8.6 | 12.4 | 8.6 |
| B light | 14.7 | 7.4 | 7.0 | 12.6 | 7.0 |
| B dark | 14.8 | 9.0 | 8.5 | 12.2 | 8.5 |
| C light | 15.6 | 7.5 | 6.0 | 13.7 | 6.0 |
| C dark | 15.7 | 8.8 | 10.1 | 12.0 | 10.1 |

All 36 figures are at or above 6.0:1, so each option passes with margin. The build issue re-checks these with the repo's axe check in both colour schemes.

## 6. Where it would apply (nothing is changed now)

- **Tokens:** the `:root` block and the `prefers-color-scheme: dark` block of `src/styles/global.css` take the chosen values. `--badge` is added, and `.chip` gains `background: var(--badge)` so the status badge keeps its contrast on the card image.
- **Font stacks:** `font-family` on `:root` is replaced by custom properties `--font-body`, `--font-heading` and `--font-mono`, each ending in the existing system stack. Headings (`h1` to `h3`) and `code` use their property.
- **Font loading:** `src/layouts/Base.astro` adds a `<link rel="preload" as="font" type="font/woff2" crossorigin>` for the body font only (the one used above the fold), and the `@font-face` rules (with `font-display: swap` and the fallback adjustments) go in `global.css`. The `woff2` files live under `public/fonts/` and are served from the site's origin.
- **Dependencies:** none. The files are copied in from the Fontsource packages once; no package is added to `package.json`.
- **Not changed:** layout, spacing, motion, and the pivotal pages' structure. Because `src/layouts/Base.astro` is a pivotal path, the build pull request goes through the approved-spec check.

## 7. Recommendation

**Option A fonts with option A colours.** It has the smallest font cost with the widest legibility, the accent stays close to today's blue so nothing already approved looks arbitrary, and a hiring manager on a phone gets the fastest first paint. Option B is the best choice if the owner wants the site to feel more personal; option C if the owner wants it to lean on the data and engineering side.

## 8. Open questions

All questions are in the issue `Questions for Jordan: specs/visual-style.md`, answerable in one line (for example `1a 2a 3a`). Once answered, a follow-up issue records the answers here and marks this spec approved; the build comes after that.

1. Which font option? (a) A, (b) B, (c) C. Recommended: a.
2. Which colour option? (a) A, (b) B, (c) C. Recommended: a.
3. Should the dark scheme stay automatic (follows the device)? (a) yes, as now, (b) add a visible light/dark switch next to the motion toggle. Recommended: a.
