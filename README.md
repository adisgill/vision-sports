# Vision Sports

**Work in progress · Independent project by Adi Gill**

Four sports operations tools for NBA basketball and football. A journalist can check the same number in two different sentences, trace each one to a public record and correct just the disputed occurrence. A reviewer can see the evidence before accepting an agent’s suggestion.

[Open Vision Sports](https://adisgill.github.io/vision-sports/) · [Skip to case studies](https://adisgill.github.io/vision-sports/#/products) · [Beginner’s guide](https://adisgill.github.io/vision-sports/#/guide) · [Watch the 46-second demo](https://adisgill.github.io/vision-sports/#/article-demo) · [Explore test results](https://adisgill.github.io/vision-sports/#/results)

[![Editorial playground comparing a deliberately incorrect 99 with the published 40 and offering to replace a single occurrence](workspace-editorial.webp)](https://adisgill.github.io/vision-sports/#/article-demo)

## Start in a browser

No account or install required. A **playground** opens published data and supports edits. A **guided example** is a fixed practice case with recorded playback. Pick **How to use** inside an app for help.

| Playground | First task | Guide and case study |
| --- | --- | --- |
| [Campaigns](https://adisgill.github.io/vision-sports/campaigns/#/playground) | Select a game and a featured player. Check dated availability before reviewing copy for a promised appearance. | [Review a promotion](https://adisgill.github.io/vision-sports/#/guide/campaigns) · [Holds and false alarms](https://adisgill.github.io/vision-sports/#/cases/campaigns) |
| [Editorial](https://adisgill.github.io/vision-sports/editorial/#/playground) | Paste an English article. Select a highlighted number to see the source, date, unit and proposed correction. | [Check an article](https://adisgill.github.io/vision-sports/#/guide/editorial) · [Edited citations](https://adisgill.github.io/vision-sports/#/cases/editorial) |
| [Venues](https://adisgill.github.io/vision-sports/venues/#/playground) | Pick a fixture. Enter bookings, arrivals and staffing. Find the half hours when service or seats fall short. | [Plan a shift](https://adisgill.github.io/vision-sports/#/guide/venues) · [Peak coverage](https://adisgill.github.io/vision-sports/#/cases/venues) |
| [Recruitment](https://adisgill.github.io/vision-sports/recruitment/#/playground) | Pick a season, team and players. Apply minutes and budget constraints before changing the ranking weights. | [Build a shortlist](https://adisgill.github.io/vision-sports/#/guide/recruitment) · [Player evidence](https://adisgill.github.io/vision-sports/#/cases/recruitment) |

**Try the fact checker.** Open Editorial, paste this intentionally incorrect sentence and select the highlighted 99.

> Luka Dončić scored 99 points, 3 rebounds and 10 assists on December 29, 2026.

In the tested edition the box score has **40** points. Open **Source details**, replace just that figure, then use **Undo edit** to see the conflict return. A matching number only covers that claim. The editor still needs to check quotations, context and anything left unmarked.

**Try a live review.** Choose **Run agent** or **Review this claim with agent**. Inspect the request before **Send and run**. The activity bar shows progress, queue position when relevant and shared GPU load when available. Inspect the evidence and approve, decline or cancel. Export your project before closing the tab. For a no-server walkthrough of all four tools, use the [captioned two-minute tour](https://adisgill.github.io/vision-sports/#/walkthrough).

<details>
<summary>See Campaigns, Venues and Recruitment</summary>

[![Campaigns showing a scheduled fixture and the selected player’s availability](workspace-campaigns.webp)](https://adisgill.github.io/vision-sports/campaigns/#/playground)

[![Venues showing a fixture, bookings and staffing assumptions](workspace-venues.webp)](https://adisgill.github.io/vision-sports/venues/#/playground)

[![Recruitment showing the public player picker, status and criteria](workspace-recruitment.webp)](https://adisgill.github.io/vision-sports/recruitment/#/playground)

</details>

## See what the agents actually returned

These screenshots come from controlled live checks on 31 December 2026. The original project stayed editable, and each run ended with a verified receipt and a cleared session.

- [Campaigns response](review-campaigns.png) proposed a fixture headline when a player appearance could not be guaranteed.
- [Editorial response](review-editorial.png) held an altered citation even though the edited claim and reference both said 999.
- [Venues response](review-venues.png) covered the staffing gap and kept the three-seat shortage visible.
- [Recruitment response](review-recruitment.png) flagged the minutes behind the highest score in a 16-profile review of a published football roster.

## Architecture and deployment

```mermaid
flowchart TD
    Pages["GitHub Pages · stadium and four React apps"] --> Tab["TypeScript workspace in the browser"]
    Public["Published NBA and football tables"] --> Reader["Browser worker · search and article scan"]
    Reader --> Tab
    Tab -->|Preview, then Send and run| API["FastAPI · limited temporary session"]
    API --> Flow["LangGraph · task tools and allowed edits"]
    Public --> Lookup["Independent edition and record lookup"]
    Lookup --> Flow
    Flow --> Model["Self-hosted Qwen3 8B · specialist and reviewer"]
    Model --> Rules["Verify evidence and enforce constraints"]
    Rules -->|Hold or return a proposed edit| Tab
    Tab -->|Human decision| Export["Apply locally, decline or export"]
```

- **Delivery.** This repository is the public Pages build. The five static entry points share components and open directly from links. The stadium runs WebGL in a worker when supported. Stills and keyboard navigation are available. The demo API and inference run separately on Linux with a 16 GB AMD GPU.
- **Source of truth.** [CourtVision](https://adisgill.github.io/courtvision/) and [PitchVision](https://adisgill.github.io/pitchvision/) publish the data read by each playground. At the 31 December 2026 check, 212 tables contained 10,118,015 rows. The 2026 player tables held 674 NBA and 4,830 football rows. Nine football competitions had 2026 records and five more appeared in the archive. These counts describe a snapshot and include repeat entities. **Data sources** shows versions and cutoffs.
- **Trust boundary.** Article scanning and project editing happen in the browser. A live task includes the confirmed selection. For a published claim, the service reopens the edition, resolves the source and checks the occurrence independently. Editing both a citation and the draft to 999 was blocked. A stale edition or ambiguous match requires review.
- **Human control.** Tools determine valid edits. The specialist chooses a proposal and the reviewer identifies a follow-up. A stale project cannot receive an old edit. The demo cannot publish ads, schedule staff or contact players. A review expires after ten minutes or when its 30-minute session ends, whichever comes first. Use **Clear server session** to end early.

[Inspect recorded evidence](https://adisgill.github.io/vision-sports/#/case-study) · [Release manifest](manifest.json) · [Short video file](article-demo.mp4) · [Captions](article-demo.vtt)

## How the agents were evaluated

**31 December 2026 · service build `1fafa4c` · internal checks.** The same labeled cases went through a rules-only baseline and a constrained model with tool output. Exact agreement requires the right action and label. The retest reused 48 cases after input changes. The next 16 used the frozen prompts on different cases. They are reported separately.

| Tool | Rules, retest | Model, retest | Rules, new | Model, new |
| --- | ---: | ---: | ---: | ---: |
| Campaigns | 12/12 | 7/12 | 4/4 | 4/4 |
| Editorial | 12/12 | 11/12 | 4/4 | 2/4 |
| Venues | 12/12 | 12/12 | 4/4 | 4/4 |
| Recruitment | 12/12 | 12/12 | 4/4 | 3/4 |
| **All** | **48/48** | **42/48 (87.5%)** | **16/16** | **13/16 (81.25%)** |

**The baseline won both comparisons.** The model is used to assist with drafts and follow-up questions. Deterministic checks retain authority over evidence and admissible actions.

- **False positives and misses.** Of seven campaign posts needing a hold, the model caught seven. It also held two of five safe posts. Precision was 7/9 and recall was 7/7. Three other decisions had an incorrect label despite the right hold decision.
- **Incorrect approvals.** On the new cases the model wrongly supported an out-of-period claim, misread a negative and reversed a close ranking. The verifier withheld all nine disagreements across both groups. Zero incorrect model answers passed that check in these runs. Human approval error rates remain unmeasured.
- **Latency.** In a separate set of 16 warm browser submissions, the combined specialist and reviewer calls took a median **923.5 ms** and p95 **975 ms**. Submission to visible review took a median **2.615 s** and p95 **3.161 s**, including queueing, tools and polling. Nearest-rank p95 here is the slowest run. Earlier cold guided runs took about 39–47 seconds.

### Check the numbers locally

Download [evaluation.json](evaluation.json) and [verify.mjs](verify.mjs) into the same folder, or clone this repository. With Node.js 22 or later, run

```sh
node --test verify.mjs
```

Six offline tests check the score totals, error counts, paired timing samples, data coverage and two small working examples. The examples show the half-hour staffing calculation and a guard against trusting two editable fields. These checks audit the published measurements. Reproducing the original model inference requires the private service and evaluation fixtures.

## Limits and next trial

These are small, hand-authored tests. Sports publications can lag, missing status reports mean availability is unknown, and predictions can be wrong. The article checker covers supported English patterns, not every statement. A busy or unavailable server can delay live reviews. Keep private information out of demo submissions.

The case studies document **project-owner feedback and engineering tests**. Customer pilots and demonstrated time savings are pending. Use the [local trial worksheet](https://adisgill.github.io/vision-sports/#/pilot) to compare two similar tasks. Record time, missed errors and false alarms. Alternate which workflow goes first. The worksheet exports a private note for review and does not submit it automatically.
