# portfolio: vision

*Written from `docs/vision.json` by `renderVision` in portfolio-ops (`lib/vision.js`): change that file, never this one. A vision is changed only by Jordan, or at his word. Issues and pull requests are judged against it.*

The owner's public portfolio site, a digital gallery that the visitor walks through: six projects, each shown working, with its code and an honest case study of how it was built. One of the six is the AI development system that built the others.

## Outcomes

In Jordan's order. An outcome's state is not written here: it is worked out from the checklist, the issues and the proof.

### 1. Land: in five seconds, who the owner is and what kind of work this is

`land` · a user sees this

**Why it matters:** Who it's for, first: a hiring manager, recruiter or senior engineer deciding whether to talk to the owner. They have two minutes, often on a phone, and want proof, not adjectives. The site is also for end users who are interested in using any of the apps, so it has non-technical elements.

**The standard:** In five seconds, who the owner is and what kind of work this is (data, product and AI-assisted engineering). The opening shows the system building the apps: a dot for each pull request, the features each app builds into, and what a pull request was for when the visitor points at it. The owner's own voice goes with it. The visitor can slow it down and explore it, and is never trapped in it. In two minutes on a phone the visitor has met the owner, tried something and seen the strongest proof. Staying longer is a reward.

**Reference:** not picked yet.

**Candidates for the reference:**

1. [Brittany Chiang](https://brittanychiang.com/): Three short lines come first: a name, a job, and one sentence on the kind of work ("I build accessible, pixel-perfect experiences for the web."). Everything else comes after.
2. [Maggie Appleton](https://maggieappleton.com/): The heading is not a job title but one sentence that says what Maggie makes and what about: visual essays on programming, design and anthropology.
3. [Brian Lovin](https://brianlovin.com/): One plain sentence says the job, the city and the present work. No slogan and no list of skills.

**Delivered by:** `landing`, `own-words`, `opening`, `two-minute-visit`

**Proved by:** `docs/journeys/1-land.md`

### 2. Scan: a home screen of six pictures, five apps and the system, each with a one-line promise and a status

`scan` · a user sees this

**Why it matters:** They have two minutes, often on a phone, and want proof, not adjectives.

**The standard:** Six pictures on the home screen, one for each app and one for the system, each with a one-line promise and a status. Each is interactive, unique to its project and a way in to it. It introduces the project without giving everything away. The home screen is exciting and interactive without being overwhelming. Project status fetched at build time (for example last update, milestone progress) so the site never goes stale.

**Reference:** not picked yet.

**Candidates for the reference:**

1. [The Pudding](https://pudding.cool/): Every card has the same few parts: a picture from the story itself, a number and month, a very short title, and one line that says what you will find.
2. [Sindre Sorhus, apps](https://sindresorhus.com/apps): Dozens of apps on one page, and each promise is a handful of words ("Copy unselectable text on screen"). Small labels beside it say free or paid, and on which device.
3. [Maggie Appleton, The Garden](https://maggieappleton.com/garden): Each card says in words what kind of thing it is and how old it is ("Talk", "12 days ago"). That is enough to show that the page is kept up.

**Delivered by:** `project-cards`, `live-project-status`, `status-refresh`, `gallery-home`

**Proved by:** `docs/journeys/2-scan.md`

### 3. Try: open a project and use it straight away

`try` · a user sees this

**Why it matters:** Principle 1: Show, don't claim. Every claim has a working demo, a number or a link behind it. No skill bars, no buzzword clouds.

**The standard:** Open a project and use it straight away: an interactive part of the app, a live embed or a short recording, never a dead link. Each app has a "What it does" as part of the scroll. Six project pages, each with a live demo or recording, code links (where the repo is public) and a case study: London Living, The Island, Goals Assistant, Kindle Daily, Clear80, and the development system. London Living embedded live as the centrepiece demo.

**Reference:** not picked yet.

**Candidates for the reference:**

1. [A Neural Network Playground](https://playground.tensorflow.org/): The first screen is the tool, already set up with something to run and a play button. "You Can't Break It" invites a first press. The explanation comes below.
2. [asciinema](https://asciinema.org/): A recording near the top of the page, with a still from it as its picture. One line beside it says what you can do: skip around, or pause to copy a command.
3. [Things](https://culturedcode.com/things/): One sentence on what the app is, then "Watch Introduction Video". The film is one press away and comes before any list of features.

**Delivered by:** `project-pages`, `try-project`, `project-recordings`, `london-living-embed`, `app-rooms`

**Proved by:** `docs/journeys/3-try.md`

### 4. Understand: a case study that answers "what was hard, what did you decide, and how do you know it works?"

`understand` · a user sees this

**Why it matters:** Who it's for, second: a peer or collaborator who wants to go deeper: how the data work was done, how the agents are kept safe, what went wrong and what was learned. Principle 4: Honest case studies. Each one names the trade-offs, the dead ends and what's still missing, as well as the wins. Potential employers see that these are data-driven applications that are considered and thought out.

**The standard:** A case study that answers "what was hard, what did you decide, and how do you know it works?" in under five minutes, with links to code. Six project pages, each with a live demo or recording, code links (where the repo is public) and a case study: London Living, The Island, Goals Assistant, Kindle Daily, Clear80, and the development system. Each app also has a "How it works" as part of the scroll, where anything technical is shown rather than explained in text. A case study looks and feels like part of the gallery, with the way back in sight.

**Reference:** not picked yet.

**Candidates for the reference:**

1. [Figma, How multiplayer works](https://www.figma.com/blog/how-figmas-multiplayer-technology-works/): What did you decide: it names the two well-known methods the team looked at, says why neither was used as it stands, and what was given up. (Take the shape, not the length.)
2. [GitLab, database outage of 31 January](https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/): What went wrong, said plainly: how long the site was down, how much was lost, which backups had not worked, and a list of the fixes still to come.
3. [web.dev, Rakuten 24](https://web.dev/case-studies/rakuten): How do you know it works: the result is a number in the title, and a section on the test says how the old and new pages were compared for a month.

**Delivered by:** `case-studies`, `case-study-look`

**Proved by:** `docs/journeys/4-understand.md`

### 5. "How this was built": the agent development system, to explore from the home screen and in a case study

`how-this-was-built` · a user sees this

**Why it matters:** One of the six is the AI development system that built the others. People who only want to look at the system itself can.

**The standard:** A more comprehensive version of an app's part of the site, opened from the system's own picture on the home screen, and at least as good to explore as the best app's part. "How this was built": a case study of the agent development system, drawn from its system reviews and metrics: what it automated, where people stayed in the loop, what broke.

**Reference:** not picked yet.

**Candidates for the reference:**

1. [Stripe, Minions](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents): What it automated, and where people stayed: the second paragraph gives one number (over a thousand pull requests merged a week) and says that people review them.
2. [Sketch, first outage from AI-written code](https://blog.exe.dev/sketch/our-first-outage-from-llm-written-code): What broke: a short, dated story of one failure, the exact line of code that caused it, why the person reviewing missed it, and what the team changed.
3. [Anthropic, multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system): It says what early versions did wrong, what people testing by hand found that the automatic checks missed, and what the system costs to run beside what it gains.

**Delivered by:** `how-this-was-built`, `system-room`

**Proved by:** `docs/journeys/4-understand.md`

### 6. Reach out: a clear, low-friction way to get in touch

`reach-out` · a user sees this

**Why it matters:** Who it's for, first: a hiring manager, recruiter or senior engineer deciding whether to talk to the owner.

**The standard:** A clear, low-friction way to get in touch. The walk ends on a high point that leads there. Decision 3, contact: an email link with a LinkedIn link beside it. The email address is one on the portfolio's own domain, so until the domain exists the page carries the LinkedIn link only.

**Reference:** not picked yet.

**Candidates for the reference:**

1. [Tatiana Mac](https://www.tatianamac.com/about/): "Contact" is a short list at the foot of the page, with Email first and the other links under it. Just above it, one line says what kind of work is welcome.
2. [Derek Sivers, contact](https://sive.rs/contact): The first line promises that Derek reads and answers every email in person, which makes writing feel worth it. (The page is a form; take the promise, not the form.)
3. [Patrick McKenzie, standing invitation](https://www.kalzumeus.com/standing-invitation/): One sentence says who should write and about what ("if you want to talk software, I want to talk to you"), that email is best, and how often to expect an answer.

**Delivered by:** `contact`, `gallery-ending`

**Proved by:** `docs/journeys/5-reach-out.md`

### 7. It feels finished: an experience, like a digital gallery the visitor walks through, that is fast, accessible and inventive

`craft` · a user sees this

**Why it matters:** The site is itself the first piece of evidence. It should be fast, accessible and inventive, so a visitor has already formed a view of the owner's craft before reading a word. Principle 3: Motion with purpose. Interaction and animation explain something (how data flows, how an app reveals results); they never block reading. Everything respects `prefers-reduced-motion`, with a visible motion toggle.

**The standard:** Polish: it always opens, never loses you, and shows nothing unfinished. Design: "Painted rooms", where the wall takes a colour for each app, each room belongs to its exhibit, and the work is the biggest thing there. Animation: it carries you from room to room, and explains. Principle 2: Performance is a feature, with budgets that are requirements and checked in CI: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 on a mid-range phone; Lighthouse ≥ 90 on mobile for performance, accessibility and best practice; zero axe violations; no layout overflow at 375 px.

**Reference:** not picked yet.

**Candidates for the reference:**

1. [Bartosz Ciechanowski, Mechanical Watch](https://ciechanow.ski/mechanical-watch/): Motion that explains: each figure shows one part of the watch, and the reader turns it or moves a slider. One link near the top pauses them all.
2. [Animal Crossing: New Horizons](https://animalcrossing.nintendo.com/new-horizons/): A playful site with a switch in its header, in plain words: "Reduce motion".
3. [Lynn Fisher](https://lynnandtonic.com/): One name, one line and six links, redrawn with a new idea each year. The page itself is under 4 KB of HTML; fonts and a background picture come on top.

**Delivered by:** `rooms-of-their-own`, `design-concept`, `visual-style`, `budget-checks`, `quality-bar`, `motion-toggle`, `polish`, `first-look`, `first-look-fixes`, `walk-through`

**Proved by:** `docs/journeys/1-land.md`, `docs/journeys/2-scan.md`, `docs/journeys/3-try.md`, `docs/journeys/4-understand.md`, `docs/journeys/5-reach-out.md`

### 8. Live on a custom domain

`live` · a user sees this

**Why it matters:** The site is itself the first piece of evidence.

**The standard:** Live on a custom domain (Astro + MDX on Cloudflare), with the performance and accessibility budgets enforced in CI. Decision 1, domain: one personal domain, with apps on subdomains. The site goes live on Cloudflare's free address first and the domain is attached when the owner has chosen it; "live" in the done list still means the owner's own domain. Before the domain, a development version is online as soon as possible, for the owner to send to others for feedback.

**Reference:** not picked yet.

**Candidates for the reference:**

1. [Simon Willison](https://simonwillison.net/): The name is the address, and the side projects sit on it: tools.simonwillison.net for small apps, til.simonwillison.net for short notes.
2. [Anthony Fu, projects](https://antfu.me/projects): A short personal address, with small apps on their own names under it (handle.antfu.me, qrcode.antfu.me), all linked from one projects page.
3. [Josh W. Comeau](https://www.joshwcomeau.com/): One name for everything: the blog is at the main address, and whimsy.joshwcomeau.com is a course on it.

**Delivered by:** `try-it`, `test-version`, `live-site`

**Proved by:** no journey is named.

## Under no outcome

Text of the earlier vision that fits no outcome, word for word. It still counts.

### From: Written 1 January 2027 at his request. Polish, design and animation: the level on every screen

> These say how good the site should feel, not what to build. Hold every new or changed screen against them.
>
> **Polish: it holds up in a stranger's hands.**
>
> - **It always opens.** On a weak signal, an old phone or an odd window size, the visitor gets something finished to look at, never a half-built page.
> - **It never loses you.** You always know which room you are in, how far you have come and how to leave. Once you are walking, nothing moves you except your own hand.
> - **It respects two minutes.** Someone who leaves early has still met the owner, tried something and seen the strongest proof. Staying longer is a reward.
> - **Everything shown is true and finished.** No filler, no note to the builder, and no promise without something behind it. A placeholder for the owner's own words (decision 2) is for the time before the site is finished.
> - **The quiet version is a version, not a leftover.** With motion off, on a small phone or by keyboard, it is the same gallery.
>
> **Design: a gallery by one person, not a template.**
>
> - **Each room belongs to its exhibit.** The app's own look decides the room. Cover the name and you could still tell whose room it is.
> - **The work is the biggest thing there.** Menus and labels step back once you are in.
> - **One hand throughout.** The opening, the rooms, the system, the ending and the case studies are clearly by the same person.
> - **Shown before told.** If a sentence explains something the visitor could do or watch, it is not finished.
> - **Loud and quiet.** Some rooms are full and some are nearly empty, so the walk has a rhythm.
>
> **Animation: it carries you from one thing to the next.**
>
> - **It moves you through a place.** Things come from somewhere and go somewhere. They do not only fade over each other.
> - **It explains.** When something moves, you understand the app or the system better than before.
> - **Your hand leads.** You can stop, go back or skip at any time, and wherever you stop looks composed.
> - **Each room moves in its own way, by the same rules.** One can be slow and another crisp, and both settle alike.
> - **The big moments are few.** The opening is one and the ending is another. What lies between is calmer.
>
> **How to tell:** hand a phone to someone who knows nothing about it. After two minutes, can they say who the owner is, describe one thing they did there and point to the part they would show a friend? Then stop anywhere: a screen that could come from somebody else's portfolio, or that looks caught halfway, is not done.

### From: The core journey (what "working" means): the heading and the names of its five steps (each step is an outcome above)

> 1. **Land**
> 2. **Scan**
> 3. **Try**
> 4. **Understand**
> 5. **Reach out**

### From: Principles: 5 (1 is under Try, 2 and 3 are under It feels finished, 4 is under Understand)

> 5. **Public by design.** This repo is public: no private data, no unpublished details of the private apps, no secrets. Anything sensitive is described, not shown.

### From: Not in 2026

> A blog or CMS; comments; analytics beyond privacy-friendly page counts; a CV generator; multiple languages; showing private repositories' code.

### From: Decisions

> Answered by the owner on 26 and 27 November 2026 (#21, #30).
>
> 1. **Domain:** one personal domain, with apps on subdomains. The site goes live on Cloudflare's free address first and the domain is attached when the owner has chosen it; "live" in the done list still means the owner's own domain.
> 2. **How personal:** a short about section with no photo. A placeholder stands in until the owner supplies the text.
> 3. **Contact:** an email link with a LinkedIn link beside it. The email address is one on the portfolio's own domain, so until the domain exists the page carries the LinkedIn link only.
> 4. **Private apps:** recordings and case studies, with no code links; the owner approves each recording before it is published.
> 5. **Case studies:** an agent drafts each one from that project's decisions, reviews and numbers, and the owner edits and approves it. "How this was built" can start now; each app's study starts once the app is about 70% through its milestone.
> 6. **Project status:** read when the site builds from a small public file that holds each project's percentage and last update and nothing else (`specs/build-time-status.md`).

### From: Words that made room in the outcomes above, kept word for word

> - The title of the outcome about how the site feels: "Fast, accessible and inventive: an experience, like a digital gallery the visitor walks through"
> - Its standard: "Principle 2: Performance is a feature. Budgets are requirements and checked in CI: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, on a mid-range phone. Quality bar: Lighthouse ≥ 90 on mobile for performance, accessibility and best practice; zero axe violations; no layout overflow at 375 px. Information architecture and visual concept agreed (spec plus a design-critique pass) before the case studies are written. The look is "Painted rooms": the wall takes a colour for each app."
