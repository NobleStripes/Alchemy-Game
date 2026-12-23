# The Unwritten Atlas

An original combination-discovery game with **250 elements and 341 recipes across five gameplay ages**, a two-slot worktable, an inspectable Guide, and locally saved progress.

<!-- catalog-stats:start -->

| Metric | Count |
|---|---:|
| Elements | 250 |
| Recipes | 341 |
| Historical entries | 197 |
| Missing histories | 53 |

<!-- catalog-stats:end -->

Development is focused on the **base game**. DLC and the Achaemenid pilot are
deferred: no packs, activation controls or DLC assets are shipped. Existing
DLC archives load as base-only campaigns while retaining inactive records for
backup and ordinary saves. See [save compatibility and backups](docs/saves.md#regional-modules-and-durable-archives).

The persistent header switches between **Play** (the default), **Atlas** (Historical Encyclopedia), and **Challenges**. Play keeps Elements, Combine, and Guide together on desktop and in exactly three mobile tabs; Atlas and Challenges are separate top-level sections, not extra gameplay tabs. Challenges lists Rainmaker and eleven Learning Labs, with saved completion status and best attempts. Switching sections preserves gameplay, reading context and unfinished challenge runs. Pointer, touch, and keyboard controls are supported.

The element shelf groups discoveries into collapsible era drawers with discovered/total counts. **Terminal** means no authored recipe uses the element as an ingredient; **Exhausted for now** means all its outgoing formulas in unlocked ages have been performed. New ages can expose new uses. Optional **Hide Mastered** hides both without disabling selection or history. Search temporarily reveals matches across all discovered elements and filters. The game remembers your shelf preferences.

Origins is an undated, symbolic gameplay prologue. Its four starting essences draw on documented Greek elemental philosophy, not modern chemistry; the combination mechanics are symbolic. Stone, Bronze, and Iron Age pages organize gameplay, not a universal historical timeline. Classical Antiquity is Age V, a regional chapter that unlocks after all four Iron Age landmarks. Its approximate **800 BCE–500 CE** gameplay frame covers overlapping Mediterranean histories, not a universal period or a necessary stage in every society's history; earlier precedents keep their own dates. Its 51 discoveries explore civic spaces, philosophical schools, architecture, commerce, scholarship, administration, water power and natural-history inquiry, with regional comparisons. The Guide's **About Classical Antiquity** disclosure introduces this scope and its limitations. All 56 expansion discoveries are optional even for the unchanged Age V completion target. Existing Scroll, Coin, and Aqueduct discoveries keep their earlier ages and recipes.

Empedocles' fifth-century BCE roots and Aristotle's fourth-century BCE elemental qualities provide the [historical foundation](docs/historical-interpretation.md#classical-elements-historical-theory-symbolic-gameplay). This inspiration does not place Greek philosophy before prehistoric humanity. All four starting elements have immediately accessible, sourced Atlas histories.

Historical explanations are free; **Insight reveals recipe leads, never factual information**. The core Atlas has **197 researched entries** and **207 verified sources plus two pending leads**. The latest 15 discoveries each have a dedicated Knowledge Card, bringing the total to 36. Natural-history coverage includes Clay, Rock, Sand, Limestone, ores, Salt, Bone, Tree, Timber, Soil, Mud, Sea and five water/weather phenomena. Water's philosophical history also distinguishes the modern water cycle. Natural formation is distinguished from human manufacture; flint and obsidian remain examples under Rock, not new elements. Citizenship distinguishes political membership from residence and equal participation, without treating Greek and Roman institutions as interchangeable. Intellectual histories compare Greek, Mesopotamian, Egyptian, Indian and Chinese examples without equating ancient inquiry with modern science. Fossil and Bird link to optional historical inquiry; the disputed griffin proposal is not established history. Four optional core Age V collections and four isolated labs cover civic life, engineering, commerce, and inquiry.

Optional production foundations, engineering, commerce, scholarship and regional branches, plus the landmark track and eleven learning labs, are covered in the [optional content guide](docs/optional-content.md). They extend exploration without increasing existing age-completion requirements; detailed recipes are kept out of this overview.

Inspect a discovered element in the Guide and choose **View History** to open its Atlas entry directly; returning to Play restores focus to that shortcut. Ordinary section switches focus the destination heading or the active run's **Return to Challenges** control. Leaving a run uses the existing discard confirmation and restores focus to its originating challenge card. Runs survive section switches, not reloads. Switching sections alone does not change your save.

## Run locally

Use Node.js 24.15 or later on the 24.x line. See the [developer guide](docs/development.md) for setup, tests and release checks.

```powershell
npm ci
npm run dev
```

## Documentation

| Guide | Contents |
| --- | --- |
| [Gameplay and Atlas](docs/gameplay.md) | Five gameplay ages, progression, Insights, collections, Rainmaker, historical entries, and learning labs. |
| [Optional content](docs/optional-content.md) | Implemented optional branches, production foundations, landmark objectives, learning labs, general hints, and historical limits. |
| [Chronology and historical interpretation](docs/historical-interpretation.md) | Regional dates, fictional gates, element corrections, and historical references. |
| [Historical research](docs/research.md) | Research coverage, record fields, source verification, authoring standards, and optional future directions. |
| [Recipe review](docs/recipe-review.md) | Recipe classifications, historical-context disclosures, and citation limits. |
| [Educational QA](docs/educational-qa.md) | Source-review findings, coverage gaps, and the pending human-playtest protocol. |
| [Saves and settings](docs/saves.md) | Local storage, reading markers, migration, cross-tab synchronization, failures, and reset. |
| [Developer guide](docs/development.md) | Setup, validation, catalog reports, responsive checks and build details. |

## A Note from the Developer

The Unwritten Atlas is a personal, open-source side project by a solo developer who loves history, philosophy, and puzzle design.

It is completely free, has no ads or tracking, requires no account, and is supported by a day job.

Every recipe is personally curated, and historical entries are researched and checked against documented sources, with uncertainties acknowledged where appropriate.

I hope you enjoy discovering it as much as I enjoyed researching it.
