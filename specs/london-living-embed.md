Status: approved by the owner, on merge of the pull request that carries this line (opened 5 December 2026); his answers of 2 December 2026 (#47) are in section 11

# London Living live embed

*The owner answered the four open questions on 2 December 2026 (#47); section 11 records them and no question is open. His merge of the pull request that set the status line to approved is the approval. Judged against `docs/vision.md` and `specs/information-architecture.md` (approved), sections 4, 6 and 11.*

## 1. Goal

The vision says: "**London Living embedded live** as the centrepiece demo." This spec describes how that embed works on `/projects/london-living/`, so the build issue needs no guesses. It does not change the vision or the information architecture; it fills in the "embed mechanics" that section 11 of the information-architecture spec left open.

## 2. Where it sits

The embed is the **Demo block** at the top of the London Living project page, before any prose (information architecture, sections 3 and 5). It uses the shared demo frame from section 6 of that spec: full content width, 16:10 on desktop, full-bleed 4:5 at 375 px, with the aspect ratio reserved before anything loads.

## 3. How it loads

1. **Initial state:** a poster image of the app, a one-line description, and a button labelled **"Start the demo"**. No iframe exists in the page, and no request goes to the London Living host.
2. **On activation** (click, tap, Enter or Space): the page inserts one `iframe` pointing at the London Living URL and moves focus to it. The frame keeps the reserved size, so nothing shifts (CLS ≤ 0.1). The URL opens the app on a **fixed sample buyer profile**, so results appear straight away and the visitor is not asked to fill in the quiz first (decision 2).
3. **Why:** the embed is the heaviest thing on the site. Loading it only on request keeps LCP ≤ 2.5 s and INP ≤ 200 ms for every visitor, and respects visitors who want no motion or data use.
4. The iframe has a descriptive `title`, `loading="lazy"` as a fallback, and a restrictive `sandbox` and `allow` list (only what the app needs: scripts, same-origin for its own data).
5. While it loads, a visible "Loading London Living…" status is announced to screen readers (`role="status"`). If it has not finished loading after 10 seconds, the failure state in section 5 shows.

## 4. Open full screen (keyboard and small-screen escape)

- A visible text link **"Open full screen"** sits directly under the frame, whenever the app has a public address (section 6), whether or not the demo has started. It opens the London Living URL, on the same sample buyer profile, in a new tab (`rel="noopener"`), and is reachable by keyboard. It does not use the browser's full-screen mode on the frame (decision 4).
- At 375 px the link is at least 44 px tall and is the recommended way to use the app; the inline frame is still offered.
- The frame must not trap focus: Tab leaves the iframe, and a skip link ("Skip the demo") jumps past it to the case study.

## 5. Failure state

If the iframe cannot load (host down, blocked, timeout, or the visitor's browser refuses it), the frame is replaced in place, at the same size, by:

- the **recording poster** with a "Play recording" button (the recording is the fallback demanded by the vision: "never a dead link"),
- one sentence saying the live demo is not available right now,
- the "Open full screen" link, still shown.

The recording follows section 6 of the information-architecture spec: under 60 seconds, captioned, no autoplay, a visible pause control, a collapsed transcript.

## 6. Hosting, and until London Living has a public URL

The live app is hosted on Cloudflare's free address first, and moves to a subdomain of the owner's own domain once that domain is chosen (decision 1). The move is a change to the one configured URL, and to the framing rule in section 7; nothing else in the embed changes.

London Living is not yet deployed at a public address, and the deployment is out of scope here. Until it is (decision 3):

- the page shows the recording variant only: poster, "Play recording", transcript;
- the "Start the demo" button and "Open full screen" link are **not rendered** (no dead links), and there is no "coming soon" note;
- the site config holds one value, the London Living URL. When it is set, the embed appears with no other code change.

The recording must use synthetic data and is approved by the owner before publication (vision, decision 4).

## 7. Privacy rule

- **Synthetic or public data only.** The embedded app may show only open, public London data and a sample or made-up buyer profile. It must never show or send the owner's real preferences, searches, saved places or any private detail.
- The embed sets no cookies and collects nothing from the portfolio visitor; the portfolio passes no personal data to the frame.
- Nothing in this repository describes unpublished features of the app beyond what the embed itself shows (vision, principle 5).
- The London Living host must allow framing by the portfolio's origin only (a `frame-ancestors` rule); that change belongs in the London Living repository, not this one.

## 8. Requirements the embed must meet

| Requirement | Target |
|---|---|
| LCP, INP, CLS (vision, principle 2) | ≤ 2.5 s, ≤ 200 ms, ≤ 0.1, measured with the embed not started. Starting the demo may not push the page past INP 200 ms. |
| Layout at 375 px | No horizontal overflow; frame full width; controls at least 44 px. |
| Accessibility | Zero axe violations in both states; button, link and failure message reachable and operable by keyboard; visible focus. |
| Motion | Nothing animates before the visitor asks; respects `prefers-reduced-motion` and the motion toggle. |
| No JS dependency for reading | The case study below the demo reads fully if the embed script fails. |

## 9. Acceptance for the build issue (later)

1. Initial page load makes no request to the London Living host.
2. "Start the demo" inserts the iframe, focus moves to it, layout does not shift, and the app opens on the sample buyer profile.
3. A simulated load failure shows the failure state with the recording.
4. With no URL configured, only the recording variant renders, with no "Start the demo" button and no "Open full screen" link.
5. Smoke check and axe pass at 375 px and 1280 px.

## 10. Not covered

Building the embed (a separate issue), the demo block shared by the other five projects (#27), case studies, the polish pass, deploying London Living, and the custom domain.

## 11. Owner decisions

The owner gave these answers on 2 December 2026, in the questions issue (#47). Each was the recommended option. The options not chosen are kept in one line for the record.

1. **Where the live app is hosted. Decided: on Cloudflare's free address first, moving to a subdomain of the owner's own domain once chosen.** Not chosen: waiting for the custom domain before showing any live embed; hosting somewhere else.
2. **What the visitor sees when the embed starts. Decided: the app opened on a fixed sample buyer profile, so results appear straight away.** Not chosen: the blank quiz; a choice of both.
3. **What the page shows until the app has a public address. Decided: the recording only, with no "Start the demo" button.** Not chosen: the recording plus a "Live demo coming soon" note.
4. **"Open full screen". Decided: it opens the app in a new tab.** Not chosen: the browser's full-screen mode on the frame in place.
