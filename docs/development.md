# Developer guide

[Back to the project overview](../README.md)

## Setup

Use Node.js 24.15+ on the 24.x line (tested with npm 11). The installed jsdom also supports Node 22.22.2+ on 22.x and Node 26+. Run `npm ci` for a clean checkout. The maintenance scripts use the development-only `tsx` runner for the project's extensionless TypeScript and JSON imports. Start the local server with `npm run dev`.

## Validate

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

The test suite covers combination rules, gated reachability, rendered controls, experimentation, collection and challenge rewards, reading markers, persistence, and save migration/reset.

The [campaign characterization tests](../src/game/state/useGameStore.test.ts) distinguish slot actions from immediate combinations. Selection, placement and preparation reject undiscovered ingredients. The existing `transmuteWith` action checks catalog membership but not discovery. It can record a formula using a hidden ingredient in memory, but loading the save drops that formula. This is a known pre-refactoring discrepancy, not a gameplay requirement.

For real-browser regression checks, install Chromium with `npx playwright install chromium`, then run `npm run test:e2e`. The suite builds a production preview with isolated browser storage. It plays all 311 formulas from a fresh campaign, checks all five age and collection receipts, completes all twelve isolated challenges, exercises pointer/keyboard dragging and touch selection, and checks desktop/short-mobile layouts, reduced motion, cross-tab updates, save-error recovery and actual backup restoration. It does not use a player profile or a deployed save. Chromium touch emulation is not physical-device or cross-browser verification.

The original Age V compatibility tests also verify the fifth-age selector, keyboard activation, per-age discovery/category/formula counters, optional collection views, and Age V gate reconciliation for saves from versions 1 through 7. The age row scrolls without clipping its first button when all five ages exceed the available width.

Production builds separate dependencies and static Atlas research into vendor, research-content and craft-research-content chunks using Vite's Rolldown configuration. The research appendix preserves complete articles while keeping individual chunks below the unchanged 500 kB warning threshold. These payloads remain independently cacheable and eagerly available, not fetched on demand or loaded as optional packs.

## Catalog maintenance

`npm run check` runs the type checker, ESLint and Vitest with two workers. `npm run check:release` additionally runs both validators, documentation checks, the production build and Playwright (install Chromium first). For narrower suites use `npm run test:content` or `npm run test:persistence`.

| npm run | Purpose |
| --- | --- |
| `validate:content` | Check content schemas, references, pair uniqueness and gated reachability. |
| `validate:research` | Validate combined Atlas data, source references and recipe reviews. |
| `validate:cards` | Check card records, citations, editorial budgets and article review fingerprints. |
| `report:cards` | List dedicated and fallback coverage, templates, missing summaries, editorial warnings and article changes. |
| `docs:check` | Read-only check of the generated README table and current claims in seven documents. |
| `report:catalog` | Show graph counts and per-age statistics. JSON includes sorted IDs, ingredient usage, alternate routes and cross-age formulas. |
| `report:research` | Audit historical coverage, changes since release, claims, source receipts and recipe reviews. |
| `report:recipes` | Show review classifications, self-pairs and results with multiple routes. |
| `report:graph` | Analyze discovery depth, shared prerequisites, alternative routes and simulated removals. |
| `report:compare` | Compare the working catalog with the [release snapshot](baselines/README.md). Older catalog reports support ID membership only. |

All reporting and validation commands default to terminal text. Use `--format text`, `json` or `markdown` after npm's `--`. Schema v1 separates `summary`, `lists`, `warnings` and `errors`. Validation errors exit nonzero; pending sources and incomplete coverage are warnings. `--output` creates parent directories and refuses to overwrite existing files. Use `--silent` for clean JSON on stdout:

```sh
npm run --silent report:catalog -- --format json
npm run report:compare -- --baseline docs/baselines/catalog-235-311-182.json
npm run report:research -- --format markdown
npm run report:cards -- --format markdown
```

`npm run docs:update` updates only the README table between the `catalog-stats` markers. Both commands reject missing, duplicate or reversed markers. Review the prose separately and run `npm run docs:check` before release. `npm run snapshot:catalog` emits deterministic release JSON; use `-- --output reports/candidate.json` to save a new candidate.

Run `npm run report:catalog -- --output-dir reports` for both catalog summaries plus Markdown tables for ingredient usage, terminal elements, single-use ingredients, alternate recipes and cross-age recipes. Use a fresh directory for each run; existing files are protected. Routine reports are ignored by Git. Keep any deliberately selected release snapshots in separate commits.

The inventory includes every element, including those with no outgoing recipes. A self-pair counts once per ingredient. Recipe counts use the result's age; cross-age uses count each distinct ingredient used outside its own age once per recipe. Alternate routes count formulas beyond the first per result, while the alternate table lists **all** routes for those results. Coverage is the share of elements with Atlas records.

An individually optional discovery is a non-starter, non-grant result whose removal still allows all ages, landmarks and discovery goals to be reached. This tests each omission independently, not which discoveries can be skipped together. Collections and isolated challenges are not age requirements.

### Historical research audit

```sh
npm run report:research -- --output-dir reports/research
npm run report:research -- --baseline 5d1776c --format json --output reports/research-audit.json
```

The eight Markdown reports cover coverage and release changes, missing histories, pending leads, limited access, bibliography review, uncited recipes, chronology and the editorial backlog. Use a fresh output directory. Comparison defaults to the 167-history checkpoint `5d1776c`. Pass a local Git commit SHA with `--baseline` to compare another release containing both historical datasets. The commit must be available locally; the audit never fetches history or visits URLs. `npm run validate:research` needs no Git history.

The runtime schemas validate the combined database and recipe reviews first. Unknown or duplicate IDs, orphan histories, invalid evidence classifications, missing required citations, invalid related discoveries and misplaced pending sources block reporting. The audit compares parsed record fields, including chronology sources, regional qualifiers, placement explanations, disputed evidence and uncertainty text. A difference prompts review; it is not a judgment about accuracy.

Claim counts exclude further-research leads. A source is unused only if no claim, lead or recipe cites it. Potential duplicate URLs ignore protocol, fragments and trailing slashes; distinct passages can legitimately share a page. A record with one claim source or any abstract-only citation merits review. Missing authors and publication dates are metadata prompts, not validation failures.

Uncited recipes are grouped by result age and classification. Material processes without citations or supported only by abstracts are flagged. A symbolic caution under eight words or without a recognizable abstraction or contrast cue is flagged for a human reader. Uncited symbolic recipes remain valid. The generated backlog starts at Pending; it does not store review decisions. Humans remain responsible for reading sources, judging credibility, dating, interpreting causality and historical context, assessing recipe plausibility and approving changes.

### Recipe graph analysis

```sh
npm run report:graph -- --format markdown --output reports/recipe-graph.md
npm run report:graph -- --format json --output reports/recipe-graph.json
```

These development-only simulations never change a save or run during a production build. The [validator and report share the same gated reachability rules](../src/game/engine/analyzeReachability.ts).

- **Depth** measures the longest dependency chain along a shallowest route, not the number of experiments. Ungated starters and grants have depth zero. In gated mode an age opens at the maximum depth of its required discoveries; its grants arrive immediately. A recipe costs one level beyond the maximum of both inputs and the result's gate. Improvements propagate through alternate routes and seeded cycles. Unreachable depths are `null` and excluded from averages. Rankings show ten positive depths at each end. Shortcuts compare viable first-discovery routes with the target itself unavailable.
- **Dependencies** follow recipe edges, not gates. Transitive counts exclude the starting node and deduplicate paths. Multi-age means results in at least three ages. A single result category is a thematic proxy, not a claim of historical connection. `singleCollectionIngredients` lists ingredients whose direct results all fit exactly one common authored collection.
- **Alternatives** exclude recipes that cannot produce the first copy under gates. For these eligible final pairs, `shared` lists unavoidable ingredients in the recipe-only graph. `independentPairs` requires disjoint ingredient trees, including roots; `distinctCraftChains` allows shared starters and grants. These tests ignore gate dependencies inside the trees. `gatedPrerequisites` separately lists all removals that make the result unreachable in actual gated progression.
- **Removal** suppresses one ID everywhere, including starters, grants and recipe results. Losses are relative to the unmodified catalog and include the removed discovery itself. A blocked age cannot unlock; a lost completion can also mean a goal or landmark is no longer attainable. Explicit gate and landmark IDs are distinguished from automatic resources and indirect crafted bottlenecks. Review these before changing recipes; critical does not mean unintended.
- **Severity:** validation errors block success. Unused nodes are warnings unless already prohibited by validation. Terminal and single-use lists are brainstorming prompts, not defects. Editorial flags use 10 or more outgoing recipes, shortcuts of at least five levels, or individually optional chains at gated depth 22 or more. These are review heuristics, not release gates.

## Styles and responsive checks

[The stylesheet entry point](../src/styles/index.css) loads tokens and base rules first, shared layout and controls before feature rules, and accessibility and responsive overrides last. Keep shared colors, borders, control sizes and stacking levels in [tokens.css](../src/styles/tokens.css). The hover layer sits below the sticky header and fixed mobile navigation; Settings uses the browser's modal dialog layer.

Run `npm run test:e2e -- --grep "layout and navigation"` to check the shelf, worktable, Atlas, challenges, Settings and focus indicators. Chromium covers 320x568, 360x800, 390x844, 430x932, 768x800, 768x1024, 1024x768, 1366x768, 1440x900 and 1920x1080. The [full v7 baseline](baseline/fixtures/v7-full.json) exercises long names in expanded shelves. Horizontal scrolling is intentional inside the category and age strips, not on the page or inside the dialog.

## Content

Game definitions live in [`src/game/content`](../src/game/content). Every recipe is an unordered pair with one deterministic result. Eras define unlock requirements, granted elements, and optional challenge landmarks.

[`validateContent`](../src/game/engine/validateContent.ts) checks references, duplicate pairs, and era contracts, then simulates actual gated play: resolve recipes in unlocked eras, check landmarks, grant newly unlocked elements, and repeat. Circular gates and unreachable page content fail validation before build.

Production builds also enforce outgoing-use safeguards for starters and foundational tools, and print graph-derived core counts: **193 crafting ingredients, 42 terminal elements and zero unused nodes**. Shelf status uses the base recipe graph; no manual `isFinal` metadata is needed. These are authored gameplay statuses, not claims about real-world usefulness or historical mastery.

## Catalog milestones

The [catalog plan toward 250](catalog-plan.md#milestone-235-everyday-crafts-and-practical-engineering) pairs element milestones with research milestones and separates core, regional and research-only proposals. The latest batch adds **Sewing, Salted Meat, Loom Weight, Sailcloth, Wick, Lamp, Lever, Winch, Sundial and Dome**, with twenty optional recipes using underused ingredients such as Needle, Salt and Textile. Ten existing discoveries also gain histories. **53 catalog elements** still lack a full history; 19 active candidates and four displaced proposals remain deferred, with room for at most fifteen toward 250. Source receipts disclose access limits, and automated checks are not historical peer review.

The earlier [additional-connections audit](catalog-plan.md#additional-recipe-connections-and-research-sign-off) added three optional routes without overwriting existing results. All previous recipes and histories remain intact; new equipment never becomes a prerequisite for the older clothing, textile, sailing, quarrying or bathing routes.

The [225/291 release baseline](catalog-plan.md#release-baseline-225-discoveries-and-291-formulas) remains fingerprinted, with explicit exceptions for six Atlas description corrections. The **235-discovery / 167-history checkpoint preceded the 15-entry Atlas batch**, retaining all five age requirements and version 7 saves. Further expansion toward 250/197 remains evidence-gated; no next age or DLC is introduced. [Release QA](educational-qa.md#everyday-crafts-and-practical-engineering) records the current compatibility checks.

## Development Methodology & Tooling

*The Unwritten Atlas* is authored and architected by NobleStripes, with AI assistance (GitHub Copilot and Codex) used for implementation velocity, refactoring, and test scaffolding.

- **Human Curation:** Historical interpretations, era gating, research citations, and recipe design remain under human editorial responsibility. Research coverage, claim-specific source verification, access limitations, and outstanding review needs are documented in [historical interpretation](historical-interpretation.md) and [historical research](research.md); this does not imply that every gameplay description has been independently verified.
- **Engineered Rigor:** Automated graph reachability checks in [`validateContent.ts`](../src/game/engine/validateContent.ts) verify recipe references, duplicate combinations, era gates, and attainable discovery targets. Gated-play simulation detects unreachable content and progression-blocking circular dependencies; it is not a guarantee against every possible broken runtime state.
