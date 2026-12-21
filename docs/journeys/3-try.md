# Journey 3: Try

## Who
The same visitor, who has chosen a project; or a peer who wants to see the work itself.

## Goal
Open a project and use it straight away: a live embed or a short recording, never a dead link.

## Start
The home page (`/`). Choose the London Living card (the centrepiece), then another card.

## Steps
1. Choose a card on the home page.
2. On the project page, find the demo before any prose.
3. Press the demo's button ("Start the demo" or "Play recording"), if there is one.
4. If the live demo does not load, use what shows in its place.
5. Go back to the home page and try another project.

## Success looks like
- Each project page opens with the demo before any prose: a live embed or a short recording (vision: "Try"; information-architecture spec, sections 3 and 5).
- The demo shows a poster first, with an obvious button; nothing loads or plays until the visitor asks (information-architecture spec, section 6; features: "try-project").
- The space for the demo is reserved up front, so the swap from poster to demo does not shift the page (information-architecture spec, section 6).
- London Living: the live app loads in a frame only when the visitor presses "Start the demo", with an "Open full screen" link beside it. If the frame fails to load, the recording shows in its place, and the first page load makes no request to the London Living host (features: "london-living-embed"; london-living-embed spec).
- Recordings: under 60 seconds, captioned, no autoplay, a pause control, and a collapsed transcript beneath (information-architecture spec, section 6; features: "project-recordings").
- If a live embed cannot load, the recording poster and a text description show instead (information-architecture spec, section 3).

## Must never see
- A dead link (vision: "never a dead link").
- A demo that loads or plays before it is asked for (information-architecture spec, section 6).
- Real personal data in a recording of a private app: those recordings use synthetic data (information-architecture spec, section 8, choice C; features: "project-recordings").
- Sideways scrolling at 375 px (vision: "no layout overflow at 375 px").

## Time limit
"Straight away" (vision); a number of seconds is not decided. The page itself is within the vision's budgets on a mid-range phone: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (vision, principle 2).
