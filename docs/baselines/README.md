# Release catalog snapshots

[Developer guide](../development.md) · [Phase 0 fixtures and build measurements](../baseline/baseline.txt)

[235 elements / 311 recipes / 182 histories](catalog-235-311-182.json) is the first full comparison snapshot. It follows the 235/167 checkpoint, when 68 discoveries lacked histories. The next 15 articles reduced that count to 53 without changing any recipes.

Run `npm run report:compare` against this snapshot, or pass `-- --baseline docs/baselines/catalog-235-311-182.json`. The baseline is the old side and the working catalog is the new side. A rename means a changed name under a stable ID. ID changes appear as additions and removals. Newly terminal and newly useful refer to retained elements. Differences are informational; invalid inputs fail.

Create a candidate using `npm run snapshot:catalog -- --output reports/candidate.json`. After review, generate a **new** file here named for the approved counts. The command refuses to overwrite files. Never replace earlier snapshots, Phase 0 save fixtures or fingerprint tests.

Schema v1 keys elements, recipes, ages and sources by stable ID. The ingredient pair key sorts both IDs, including self-pairs. SHA-256 fingerprints cover the UTF-8 JSON of the validated arrays in authored order, with recipe inputs sorted. They also detect changes outside the detailed comparison fields, including collection membership, challenge definitions and edits to articles or receipts. There are no timestamps or machine paths.
