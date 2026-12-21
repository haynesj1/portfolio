# Journey 4: Understand

## Who
The hiring manager or senior engineer from journey 1, and the peer or collaborator who wants to go deeper: how the data work was done, how the agents are kept safe, what went wrong and what was learned.

## Goal
Find out what was hard, what was decided, and how the owner knows it works, with links to the code.

## Start
A project page, below its demo. Or "How this was built" in the navigation, which opens `/projects/development-system/`.

## Steps
1. Open the contents list at the top of the case study.
2. Read the sections in order.
3. Use "Code and links" in the contents list to reach the code.
4. Repeat on "How this was built".

## Success looks like
- A case study sits directly below the demo, with an in-page contents list at the top that collapses to a single line on a phone (information-architecture spec, sections 3 and 7).
- Six sections, in this fixed order: What it is and who it's for; What was hard; What I decided and why; How I know it works; What went wrong or is still missing; Code and links (information-architecture spec, section 7).
- It answers "what was hard, what did you decide, and how do you know it works?" in under five minutes, with links to code (vision: "Understand"; features: "case-studies").
- Every claim has a number, a test result, a screenshot or a link behind it (vision, principle 1; information-architecture spec, section 7).
- It names the trade-offs, the dead ends and what is still missing, as well as the wins (vision, principle 4).
- Code links appear only where the repository is public; Goals Assistant and Clear80 have none (vision, decision 4; information-architecture spec, section 4).
- "How this was built" covers what the system automated, where people stayed in the loop and what broke, with a number or named mechanism behind each claim (vision; features: "how-this-was-built").
- Reading width about 65 characters, and base text 18 px at 375 px (information-architecture spec, section 7).

## Must never see
- A code link to a private repository (vision, decision 4).
- Private data, unpublished details of the private apps, or secrets (vision, principle 5).
- Long code or addresses that push the page sideways at 375 px (information-architecture spec, section 10).

## Time limit
Under five minutes to read one case study (vision: "in under five minutes").
