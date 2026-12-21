# Journey 2: Scan

## Who
The same visitor as in journey 1, now on the home page, at 375 px on a phone or at 1280 px on a laptop.

## Goal
See the six projects at a glance and choose one to open.

## Start
The home page (`/`), after journey 1.

## Steps
1. Scroll to the project cards, or choose "Projects" in the navigation.
2. Read each card's title, one-line promise and status.
3. Choose one card.

## Success looks like
- Six project cards, each with a one-line promise, a visual and a status (vision: "Scan").
- The cards are in this fixed order: London Living (largest, featured), The Island, Goals Assistant, Kindle Daily, Clear80, Development system (information-architecture spec, section 3; features: "project-cards").
- Each card has a title, a one-line promise, a still visual, a status chip and a last-updated date from build-time data, and the whole card is one link (information-architecture spec, section 3; features: "project-cards").
- Each card's status reads like "72% of its 2026 scope · updated 26 November", read when the site was built; if that file cannot be used, the fixed status shows instead (features: "live-project-status"; build-time-status spec).
- Each card shows a real still, not the placeholder image (features: "project-recordings").
- The landing page is, in order: an intro, the six cards, a line on how the owner works, and a way to get in touch (features: "landing").
- How the cards are laid out at 1280 px: not decided (the spec's 12-column grid with the cards two by three is part of a visual direction, not a final design: information-architecture spec, section 9).

## Must never see
- A card that leads nowhere, or to a page that does not exist (vision: "never a dead link").
- A carousel in place of the cards (information-architecture spec, sections 3 and 10).
- Sideways scrolling at 375 px (vision: "no layout overflow at 375 px").
- Private data, unpublished details of the private apps, or secrets (vision, principle 5).

## Time limit
For this step alone: not decided. Two minutes for the visit as a whole (vision: "They have two minutes").
