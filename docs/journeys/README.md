# Journey files

A journey file describes one step of the core journey in `docs/vision.md` (Land, Scan, Try, Understand, Reach out), in plain English, so a person or an AI user-tester can follow it in a browser with no other instructions.

Each file has these headings, in order: Who, Goal, Start, Steps, Success looks like, Must never see, Time limit.

Success lines come only from the vision, `docs/features.json` or an approved spec (`specs/information-architecture.md`, `specs/london-living-embed.md`, `specs/build-time-status.md`), and each names its source. Where they are silent, the file says "not decided".

| File | Step of the core journey |
|---|---|
| [1-land.md](1-land.md) | Land |
| [2-scan.md](2-scan.md) | Scan |
| [3-try.md](3-try.md) | Try |
| [4-understand.md](4-understand.md) | Understand |
| [5-reach-out.md](5-reach-out.md) | Reach out |

## The pictures run

`scripts/journeys.mjs` follows the parts of these journeys that a script can check on the built site, and photographs every page the journey reaches (portfolio-ops decision 0027). Run it after a build:

```sh
npm run build
CHROME_PATH="<path to Chrome>" node scripts/journeys.mjs
```

- It serves `dist/` with `astro preview` on 127.0.0.1, on a free port, and stops it afterwards. It uses the installed Chrome (`CHROME_PATH`, or Google Chrome where it is normally installed), never a downloaded browser.
- It blocks every request to a host other than 127.0.0.1, so a run shows only the branch's own build. A picture shows the page as it looks without other sites: a live embed or an outside image is missing from it.
- It writes `test-results/screens/<screen>-<width>.png` at 375 and 1280 px for `home`, each `project-<slug>`, `about` and `contact`, and `test-results/screens-results.json` with every step, picture and blocked request.
- It fails (exit 1) when a journey step fails, a page throws an error, one of the site's own files does not load, or a limit is broken: at most 40 pictures, each at most 2 MB.
- `.github/workflows/screens.yml` runs it on a branch when started by hand (or by the portfolio-ops dispatcher) and keeps the pictures and the results file as one artifact for 14 days.

What it checks, step by step:

1. **Land:** the home page answers, its heading and intro are on the first screen, and at 375 px the first card starts on the first screen. A request to another host is blocked.
2. **Scan:** six cards in the agreed order, each one link to a project page that exists, with a title, a status and a sized picture.
3. **Try:** each card opens its project page; the page's heading is the card's title; the demo comes before the case study; no embed, video or audio loads or plays before the visitor asks. It does not press a demo's button: a live embed would only show its failure state, since its host is blocked.
4. **Understand:** each project page has the six case-study sections in order, and its contents list reaches "Code and links". A private project shows no code link.
5. **Reach out:** a project page's "Get in touch" block opens the contact page, which offers an email or LinkedIn link; the navigation opens about, which has no photo and links to contact.

On every page it photographs: no sideways scroll, a visible heading, and a footer link to the contact page.

What it cannot check is left to the person or the check that looks at the pictures: whether the wording says who the owner is, whether a case study reads in five minutes, and how the page looks.
