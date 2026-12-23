# Release catalog snapshots

[Developer guide](../development.md) · [Phase 0 fixtures and build measurements](../baseline/baseline.txt)

[235 elements / 311 recipes / 182 histories](catalog-235-311-182.json) is the first full comparison snapshot. It follows the 235/167 checkpoint, when 68 discoveries lacked histories. The next 15 articles reduced that count to 53 without changing any recipes.

Run `npm run report:compare` against this snapshot, or pass `-- --baseline docs/baselines/catalog-235-311-182.json`. The baseline is the old side and the working catalog is the new side. A rename means a changed name under a stable ID. ID changes appear as additions and removals. Newly terminal and newly useful refer to retained elements. Differences are informational; invalid inputs fail.

Create a candidate using `npm run snapshot:catalog -- --output reports/candidate.json`. After review, generate a **new** file here named for the approved counts. The command refuses to overwrite files. Never replace earlier snapshots, Phase 0 save fixtures or fingerprint tests.

Schema v1 keys elements, recipes, ages and sources by stable ID. The ingredient pair key sorts both IDs, including self-pairs. SHA-256 fingerprints cover the UTF-8 JSON of the validated arrays in authored order, with recipe inputs sorted. They also detect changes outside the detailed comparison fields, including collection membership, challenge definitions and edits to articles or receipts. There are no timestamps or machine paths.

## Refactoring release audit

The comparison against Phase 0 (`c672acd`) found no changes to the content JSON, challenge definitions, collection rules or historical fingerprint fixtures. The v7 save version is shared by the writer, parser and release snapshot. The release checks exercise the full campaign and both formerly enabled and disabled legacy archives.

| Production asset (decimal kB) | Phase 0 raw / gzip | Release raw / gzip |
| --- | ---: | ---: |
| Application | 324.41 / 91.02 | 328.55 / 92.48 |
| CSS | 38.79 / 8.56 | 39.26 / 8.71 |
| Vendor | 308.51 / 94.22 | 308.50 / 94.38 |
| Research | 443.77 / 111.14 | 443.77 / 111.14 |
| Craft research | 327.00 / 82.73 | 327.00 / 82.73 |
| Rolldown runtime | 0.58 / 0.36 | 0.58 / 0.36 |

Combined JS and CSS grew from 1,443,097 to 1,447,686 bytes (+4,589 bytes, 0.32%). Vite emitted no new warnings. The production module inventory contained neither maintenance scripts nor `tsx`. Vendor and both research chunks remain separate. A static import scan found no runtime cycles. The dependency review found no unused packages after accounting for type declarations, test environments and CLI tools. Locally consumed exports, public types, schema helpers and compatibility exports were retained.

`npm ci` on Windows with Node 24.15.0 and npm 11.12.1 reported the same advisory counts as Phase 0 (12 moderate, 4 high, 2 critical). These are unresolved dependency findings, not build warnings. The full-campaign Playwright test exceeded its former six-minute limit after reaching 235 discoveries. Its total budget now scales with the number of formulas; per-action limits, assertions and zero retries are unchanged.
