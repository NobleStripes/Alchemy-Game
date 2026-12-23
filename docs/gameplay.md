# Gameplay and Atlas

[Back to the project overview](../README.md)

The game has 250 elements and 341 recipes across five gameplay ages in a persistent historical Atlas. The simple two-slot workspace, inspectable Guide, local progress, and pointer, touch, and keyboard controls remain available across every unlocked age.

The [250/341 expansion](catalog-plan.md#milestone-250-workshops-measurement-and-records) preserves the fingerprinted 235/311 baseline and all five age definitions, landmarks and discovery goals. A completed version 7 campaign keeps its recorded formulas, rewards and preferences while acquiring the 15 latest optional discoveries. A performed alternate is recorded separately, never substituted for an earlier formula. Favorites and Hide Mastered remain saved preferences; Recently Used remains session-local. New content is not required to re-complete an already completed age; no next age or DLC is added.

For an overview of implemented branches, landmark objectives and learning labs, see the [optional content guide](optional-content.md). The detailed rules and recipe tables remain below.

Desktop keeps Elements, Combine, and Guide visible together. Mobile uses a fixed three-tab navigator; choosing an element returns directly to Combine, while the Elements list marks occupied slots. Search matches names and categories, and the Guide separates collections from optional element research with native disclosure controls.

## Main navigation

The persistent **The Unwritten Atlas** header offers **Play**, **Atlas**, and **Challenges**. Play is the default on load. The keyboard-accessible buttons identify the active section and the section they control; inactive sections are hidden from display, keyboard navigation, and assistive technology.

**Play** contains the existing Elements, Combine, and Guide layout, including its age switcher and exactly three mobile gameplay tabs. **Atlas** opens the Historical Encyclopedia directly and can browse all discovered entries regardless of the selected gameplay age. **Challenges** contains Rainmaker and all eleven Learning Labs, available from any campaign age, and hosts the isolated challenge runner. Neither section adds a mobile gameplay tab. The separate Rainmaker header shortcut is removed to avoid duplicate navigation.

**Settings** remains separate from these three sections and provides sound preferences, manual save backup and validated restore. DLC is deferred; no activation controls or pilot lab are shipped. Existing DLC archives play base-only while retaining inactive records. See [saves and settings](saves.md#regional-modules-and-durable-archives) before importing or resetting a save.

Atlas has its own page heading and introduction. Desktop uses the full application-shell width, with a viewport-sized, independently scrollable discovery index beside an article capped at a readable 80-character measure. Mobile stacks browsing above reading and scrolls the full page without fixed gameplay tabs covering its bibliography. Long references wrap, and reduced-motion preferences suppress transitions and animations. Research explanations, citations, and explicit **Mark as Read / Mark as Unread** controls remain available without Insight.

### Browsing and reading the Atlas

**Encyclopedia** combines the existing search with filters for gameplay age, category, region, evidence, chronology, reading, research and bookmarks. An article can match several evidence classifications and regions. **Clear all filters** keeps the search and sort. Sort alphabetically in either direction, by age, category, reading status, recent views or earliest sortable evidence.

Regions come only from discovered articles. Of 89 distinct authored labels, three site pairs use a shared filter: Athens / Athens, Greece; Malqata, Egypt / Malqata, Thebes, Egypt; and Sion, Switzerland / Sion, Valais, Switzerland. The articles retain their original wording. Qualified, composite and historical labels remain separate: Mesopotamia does not imply a modern country, and Han China is not a synonym for China.

**Back** and **Forward** revisit articles with their search, filters, sort and scroll position. **Previous entry** and **Next unread entry** use the filtered list and skip entries without research. Next unread wraps around, excluding the current entry. Only explicit reading markers are saved. Bookmarks are separate from ingredient favorites. Filters, bookmarks, navigation and the 20 most recently viewed distinct entries last until reset or reload. Clearing recent views does not change read markers.

**Chronology** groups evidence by the start of its reviewed calendar range, oldest or newest first. Overlapping ranges remain separate. Filter by gameplay age, the date's region, article evidence or date type. Expand Sources for references and consultation limits. Dates without reviewed bounds appear under **Awaiting structured dating**, separately from **Undated**. The encyclopedia's earliest-evidence sort also uses only reviewed bounds. An article with both dated and undated evidence counts as dated; no chronology means there are no date records. **Connections** distinguishes documented links from gameplay associations.

**Bibliography** lists verified references from discovered articles and performed recipes. Search by title, author or institution, then narrow by type, publication date or access. Inspect the consulted passage and access limitations before citing. Copy a URL, formatted citation, Markdown link or multiple selected citations. Missing publication dates use “n.d.”; verification dates are not publication dates.

In **Connections**, choose a discovery and explore incoming and outgoing links. Subject categories describe what a link concerns; documented relationships and gameplay associations remain distinct. Following a link backwards does not imply the reverse claim. Filters and expansion show only discoveries, not untried formulas.

**Reading preferences** adjusts text size, spacing and width for the session. Jump to chronology, evidence or references and return to the article heading. Expand **How to read uncertainty** for guidance on preservation, competing dates and the limits of surviving evidence. Research methods are optional reading, not new elements or goals.

**Export Markdown** downloads the current researched article locally, including its stable ID, export date, numbered citations, access limitations and only visible related entries. **Print / Save PDF** opens the browser print dialog. The print layout expands the article's disclosures and hides game controls; closing the dialog restores the previous disclosure states. Neither operation changes read markers, progress or Insight.

Each article keeps the general chronology caveat in a collapsed **About gameplay ages** disclosure. Expand it for the distinction between symbolic Origins, regional archaeological periods and overlapping Classical Antiquity; entry-specific evidence and cautions remain in the article.

Ordinary section switches focus the Atlas or Challenges heading or the remembered Play panel heading; returning to an active run in Challenges focuses its **Return to Challenges** control. Initial load and mobile-tab selection do not steal focus. Choosing a historical entry focuses its heading, and citation anchors lead to focusable bibliography entries below the persistent header. The Guide's **View History** shortcut still returns focus to its originating control when returning to Play, even after visiting Challenges.

The Guide keeps the Insight wallet and hints, Open Leads, Recorded Formulas, Recent Experiments, recipe-related Element research, campaign age challenges and landmarks, collections and rewards. The isolated Learning Challenges listing has moved out of the Guide into Challenges. Historical reading remains in Atlas.

Switching sections does not spend Insight, perform experiments, change the selected age, or write a save. The prepared slots, last result, element filters, Guide selection, mobile tab, and Atlas search/entry remain in memory while switching. Explicit reading markers still use shared saved progress. The chosen top-level section and reading selection are not saved; a reload begins on Play.

The header remains available during isolated challenges. Visiting Play or Atlas hides rather than abandons the run; Play remains usable with its remembered mobile tab and slots. Returning to Challenges resumes the same run, including discoveries, attempts, occupied slots, result and save state. **Return to Challenges** explicitly exits using the existing discard-confirmation rules and restores focus to the originating card's Play button. The hub is hidden during a run, so another challenge cannot replace it accidentally. Campaign reset remains disabled until the run is left. Unfinished runs and unsaved results are not persisted across reloads.

Challenge cards show **Not completed** or **Completed** and the best saved attempt count from existing challenge records. Completing a run alone does not update a card or award Insight; explicit **Save result** retains the existing confirmed-write behavior and one-time reward, capped at three credits. Replaying may improve the saved best without granting another reward. No new save fields or migrations are required.

## Finding ingredients

The Element shelf defaults to **All Ages**, because earlier ingredients remain useful for cross-age combinations. Filter by age without changing the playable age. Combine search, category, Starred and status filters to find new or remaining uses, terminal or temporarily exhausted ingredients, and available or unread histories. The counter shows matching discoveries and the number of active filters. **Reset filters** clears these filters and turns off Hide Mastered while retaining sort, layout and drawer preferences.

When an age opens, **New Uses** marks previously discovered ingredients with unperformed formulas in that age, including ingredients previously hidden as mastered. Inspect them in the Guide without changing the table, choose or drop one to acknowledge it, or dismiss all badges on the shelf. Badges and unlock counts are session-only. Expand the Guide's age summaries to revisit discovery, formula, collection and reading progress. They never interrupt play, award Insight or require reading.

The catalog is base-only; no Region filter or enabled packs are present.
The header tracks discoveries out of 250, independently of the selected age's
original Catalogue target and landmarks. Increasing the exploration denominator
does not replace or increase an age-completion requirement.

Search and filter controls remain visible while the results scroll separately. **Compact layout** replaces illustrated tiles with denser rows; selection, favorites, occupied-slot markers, and dragging still work. Focus an ingredient and press Enter to select it; the existing Space-based keyboard dragging remains available.

To drag with the keyboard, focus an ingredient, press Space, move it with the arrow keys, and press Space again to drop it into a vessel; Escape cancels. A separate drag preview follows the ingredient outside the scrolling shelf, while its source stays in place. Pointer dragging uses the same preview. Touch users can tap ingredients, including across mobile panels, without disabling shelf scrolling.

Reduced-motion preferences also disable discovery confetti, not only CSS transitions and animations.

Category filters stay in a single horizontal row with a visible scrollbar rather than shrinking or hiding overflow. The row is keyboard-focusable for native scrolling; Tab moves into its filter buttons. Scrollbar visibility can still follow the operating system's overlay-scrollbar preferences.

On mobile viewports no taller than 650 pixels, the whole Element shelf scrolls so the toolbar cannot crowd out the ingredient list. Taller mobile and desktop layouts keep the controls stationary while the ingredient list scrolls independently. Horizontal category and Recently Used scrolling remain available in either layout.

**Recently used** offers the last eight distinct ingredients selected in this campaign session, newest first. Selecting again moves an ingredient to the front. Drops, repeated inputs, prepared formulas, and immediate combinations also update this list. Its shortcuts span all shelf filters and return mobile players to Combine as usual. Sort by most recently used, recorded discovery order (newest first), gameplay age, category, A-Z or Z-A. Clearing slots or visiting Atlas does not clear the shortcuts; reload or campaign reset does.

## Repeating experiments

Lock either occupied slot to keep it after mixing. Taps and drops cannot overwrite a lock. Unlocking leaves the ingredient in place; removing it or clearing the table removes its lock. Success clears unlocked ingredients. A failed or age-locked mix still keeps the first ingredient. Preparing a formula keeps matching locks, even in reverse order, and drops incompatible locks. Locks are never saved.

**Show previous attempts** labels pairs you have tried, including reversed pairs. Known formulas, unsuccessful experiments and previously unavailable pairs have distinct labels. **Ready to retry** means the required age is open. Untested combinations get no label, even when a hint exists. Feedback never disables mixing.

In **Recent Experiments**, filter by outcome or ingredient, search ingredient and discovered result names, change chronological order or group repeated pairs. These views leave the original records intact. Inspect an ingredient or result, open its Atlas entry, or prepare a pair without spending Insight.

In **Element research**, expand **How I Discovered This** to follow performed formulas, inspect prerequisites, return to previous selections or open the Atlas. Routes describe gameplay, not a first discovery, historical chronology or cultural transmission. Only explicit preparation changes the table.

## Five gameplay pages

The Play age selector always lists all five pages; locked pages are disabled. Keyboard users can focus an unlocked age and press Enter or Space. The selected page is marked as current, and the age row scrolls horizontally when needed without clipping its first button. Selecting a page changes the Guide's discoveries, performed formulas, category totals, landmarks and collections, but the header counter measures all 250 base discoveries. Alternate recipes count as separate recorded formulas only after each is performed; they never count as extra discovered elements.

Origins is an undated, symbolic gameplay prologue, not an archaeological period or a scientific account of creation. Its four starting essences draw on documented Greek natural philosophy, not modern chemical elements or a universal ancient belief; their free Atlas histories explain the distinction. The historical pages draw on several traditions; their approximate dates are explained in the [chronology guide](historical-interpretation.md), not a single worldwide timeline.

Origins uses this documented philosophical framework through fictionalized gameplay. Its position before Stone Age is a gameplay structure, not evidence that Empedocles or Aristotle preceded prehistoric humanity. The starter histories label the ancient ideas as **historical models**, distinguish philosophical texts from modern scholarly interpretation and scientific explanation, and remain searchable without spending Insight. Read/unread markers are personal records, not discovery requirements.

**Origins** is the symbolic natural-world prologue, with fictional life-making and simplified transformations. Discovering Life, Land, Tree, Rock, and Animal unlocks **Stone Age** (c. 3.3 million years ago–c. 3300 BCE), grants Human as that page's starting element, and keeps all earlier matter available. Stone Age landmarks are Stone Tool, Hearth, Art, and Village; optional discoveries remain open after its challenge is complete.

Origins has 43 elements, with optional waterways, aquatic life, and marine minerals: River, Lake, Algae, Fish, Salt, and Limestone deepen the natural world. Volcanic Ash adds existing eruptive material, not a human invention. Bird is another optional symbolic discovery: Animal + Air is a gameplay clue, not how birds evolved. Birds are living avian dinosaurs descended from theropods; non-avian dinosaurs went extinct around 66 million years ago while avian dinosaurs survived. Flight is not universal among living birds.

Stone Age spreads across hunting, cooking, shelter, art, fibres, clothing, pottery, farming, bread, and settlement. Stone Tool opens Field and Quarry without metal. Generic Metal Tool requires Stone Tool + Metal, so pre-metal human craft has its own foundation. Spear, Hearth, Shelter, Basket, Pottery, and Art now lead into Hunt, Home, Storage, Meal, and Cave Painting.

Stone Age has 60 elements, including optional Plaster, Counting Token, Grinding Stone, Yarn, Axe, Adze, Wedge, Fishhook, Fishing Weir, Resin, Adhesive, Dugout Canoe and Paddle. Bone, Needle, Leather, Tent, Flute, and Net broaden portable shelter, fine craft, and music. Fossil and Quicklime are optional additions: Bone + Rock symbolizes discovering pre-existing fossils, not forming them; limestone calcination takes sustained high heat and kiln control, so Limestone + Heat is not a complete production method. Slaked Lime and Lime Mortar extend that optional branch. Evidence for Natufian lime plaster around 12,000 years ago supports an earlier lime-calcination precedent, not a global first for isolated quicklime or masonry-joint mortar. Wayfinding means reading landmarks and the sky, not using a magnetic navigation compass.

**Bronze Age** (c. 3300 BCE–c. 1200 BCE) unlocks after Village, Pottery, Metal, and Quarry, then grants Copper Ore. Its page branches through Copper and Tin into Bronze and Bronze Tool; through Metal Tool into Wheel and Cart; through Trade into Town and City; and through Papyrus into Writing and Scribe. Metalworking, records, and maritime trade extend through Forge, Anvil, Law, Harbor, and Voyage. Its seven landmarks are Bronze, Wheel, Writing, City, Forge, Law, and Voyage; completing its age challenge requires all seven and 23 Bronze Age discoveries.

Bronze Age has 64 elements, including optional Dye, Dyeing, Measuring Rod, Surveying, Calendar, Water Clock, Spindle, Kiln, Fired Brick, Tin Ore, Smelting Furnace, Clay Tablet, Sealed Tablet, Standardized Weights, Pottery Wheel, Crucible, Annealing and Plumb Line. Irrigation, Canal, Granary, Loom, Textile, and Balance extend water management, shared harvests, weaving, and measured exchange. Amphora is an optional ceramic transport vessel associated with ancient Mediterranean commerce; amphora traditions predate Classical Antiquity, and the cited Cypriot Bronze Age example does not establish a universal origin. Polity covers political communities without implying modern nations; Writing Reed covers early reed brushes and clay styluses rather than feather quills.

The [production-foundation chains](catalog-plan.md#implemented-recipes-and-intermediate-chains) add eleven formulas while retaining every earlier route. Fibre + Human makes Yarn without a later Spindle; Loom + Yarn provides an alternate Textile route. Grinding Stone + Crop makes Flour without a metal tool or rotary mill. Kiln + suitable Mud Brick evokes firing, distinct from drying; Tin Ore + Charcoal evokes reduction, not cold mixing or a practical smelting procedure. These discoveries introduce no new completion requirement, collection, challenge or save field.

**Iron Age** (from c. 1200 BCE, with regional end dates) spans 32 elements and 35 recipes with Iron Age results, including Lens as an optional later discovery rather than a Stone Age glass technology. Discovering Bronze, Forge, Law, and City unlocks it and grants Iron Ore. Ironworking, roads, markets, Steel, Coin, Aqueduct, Empire, and Manuscript are joined by Blacksmith, Nail, Saw, Timber, Bridge, and Wagon for specialized workshops and heavier construction. Optional Joinery, Oil Press, Olive Oil, Stylus, Rotary Quern, Lathe, Alphabet, Iron Chisel, Gouge and Wax Tablet branches add researched grinding, woodworking, and writing themes; their notes distinguish earlier precedents from regional evidence rather than dating inventions to this page. The age challenge still requires Iron, Iron Tool, Road, and Market plus six Iron Age discoveries, including the granted ore. All earlier matter remains available.

**Classical Antiquity (Age V)** is an optional regional chapter with 51 elements and 64 recipes yielding Age V results. It unlocks after the four Iron Age landmarks—Iron, Iron Tool, Road, and Market—without granting an element. Its five landmarks remain Agora, Academy, Lyceum, Natural Philosophy, and Fossil Inquiry; the challenge asks for those five plus one other Classical Antiquity discovery. Observation still supplies that sixth discovery without requiring any expansion branch. The chapter compares civic spaces, institutions, architecture, commerce, scholarship, administration and natural history; Gear, Pulley, Water Screw, Vault, Waterwheel and Watermill extend optional engineering; Tessera and Mosaic explore decoration. Its displayed **c. 800 BCE–c. 500 CE** range is an approximate Mediterranean gameplay frame spanning Archaic, Classical, Hellenistic and Roman contexts, not the narrower Greek Classical period or a universal successor to the Iron Age. Regional histories overlap, and Persian, Indian and Chinese comparisons do not imply simultaneous Classical ages. Open **About Classical Antiquity** in the Guide for the introduction and educational caveats. The Mycenae fossil example predates this frame and keeps its own date; the Protoceratops–griffin proposal remains a disputed modern hypothesis.

The [craft, records and engineering guide](optional-content.md#craft-records-and-engineering) summarizes the discoveries without revealing the 27 formulas. Older copper/tin, food, shelter, timber and construction routes remain valid. Timber's Iron Age placement is retained for compatibility, not a date for the beginning of worked wood. Sealed documents distinguish direct impressions from envelopes; weight standards are regional conventions. All additions are optional for unchanged progression targets.

The [specialized production and water-power guide](optional-content.md#specialized-production-and-water-power) introduces the branch without listing its eleven routes. Wheel-assisted pottery supplements hand-building; crucibles, molds and annealing retain distinct metalworking roles. Plumb Line represents a vertical reference rather than all surveying. Waterwheel and Watermill remain Age V results even when earlier inputs are discovered, and neither changes Age V unlocks or completion. Powered grain milling is later than hand grinding, not its replacement or invention.

### Optional regional connections

Empire, Scribe, Polity and the other earlier ingredients keep their existing ages and formulas. Five optional Age V routes add:

| Pair | Discovery |
| --- | --- |
| Empire + Scribe | Imperial Bureaucracy |
| Imperial Bureaucracy + City | Provincial Government |
| Polity + Rhetoric | Diplomatic Mission |
| Merchant + Land | Caravan Route |
| Diplomatic Mission + Knowledge | Cultural Exchange |

Each unlocks a full Atlas article and a separate performed-formula caution. Persian satrapies and travel provisioning, Mauryan officials and pillar inscriptions, Qin centralization, Han court scholarship and Mediterranean political contexts remain historically distinct. These symbolic dependencies are not universal requirements: exchange can happen without diplomacy, and overland routes need neither coins nor one imperial road system. Gates, collection memberships, earned rewards, Rainmaker and version 7 saves remain unchanged. Empire now has an outgoing recipe, so its shelf status is derived from the expanded graph rather than permanently marked Terminal.

The earlier four page gates, landmarks, discovery goals, grants, and Rainmaker rules are unchanged. The initial seven Age V routes remain available; the expansion adds 16 elements and 18 symbolic recipes, including alternate Agora and Natural Philosophy routes and optional Citizenship. All branches are reachable, with no duplicate ingredient pairs. Existing version 7 saves unlock Age V once its Iron landmarks are present and retain discoveries, recorded formulas, starred elements, reading markers, and rewards. The six collections include the unchanged optional Mediterranean Inquiry set; its reward does not require reading the Atlas. Page assignments organize gameplay rather than claim exact invention dates.

### Optional Age V branches

<details>
<summary>Optional Age V branches (recipe spoilers)</summary>

| Theme | Recipes |
| --- | --- |
| Inquiry | Archive + Human → Knowledge; Observation + Knowledge → Natural Inquiry; Natural Inquiry + Human → Natural Philosophy; Bird + Natural Inquiry → Bird Inquiry. Fossil + Observation → Fossil Inquiry remains available. |
| Civic life | Trade + City → Agora (alternate); Agora + Law → Forum; Forum + Law → Senate; Senate + City → Republic; Human + Agora → Rhetoric; Human + Law → Citizenship. These are analogies, not automatic institutional transformations, grants of rights, or universal democracy. |
| Architecture | Masonry + Aqueduct → Arch; Agora + Masonry → Stoa; Arch + City → Amphitheater. Aqueduct keeps its Iron Age recipe; not all aqueducts use arches, and a stoa is not automatically a philosophical school. |
| Commerce | Coin + Law → Coinage; Coin + Forge → Mint; Amphora + Voyage → Maritime Trade. Earlier Coin and Trade routes remain intact. |
| Scholarship | Archive + City → Library; Map + Observation → Geometry; Scribe + Knowledge → Historical Writing; Map + Geometry → Cartography; Scroll + Logic → Commentary. Scroll remains in Bronze Age with its existing recipe; these discoveries do not date the origins of texts or mathematics. |
| Intellectual practices | Geometry + Observation → Mathematical Astronomy; Human + Observation → Clinical Observation; Rhetoric + Knowledge → Logic; Bird + Observation → Natural Classification. These symbolic routes do not create modern science, diagnose patients, validate premises or grant ancient thinkers evolutionary knowledge. |
| Water power | River + Wheel → Waterwheel; Waterwheel + Rotary Quern → Watermill; Watermill + Crop → Flour. Power conversion, mill installation and output remain distinct; hand milling predates these optional routes. |

Every expansion route is optional for age unlocks, core landmarks, age completion, and the six existing collections. Four additional optional collections use expansion discoveries without changing earlier collection memberships or rewards. Every Age V discovery now has a sourced Atlas record; the earlier Aqueduct, Scroll, and Coin have supplemental records too.

Citizenship does not change any of the ten collection memberships. City, Trade, Law and Polity supply existing prerequisites and the broad political-community concept. Senate represents a Roman elite council, not every council; Greek and Roman assemblies are discussed as distinct bodies in the Atlas rather than added as generic elements. Rhetoric supplies the civic-debate practice without promising truth or equal participation. Agora remains a multifunctional Greek civic space, while Forum is a distinct Roman institution and space.

Observation, Knowledge, Natural Inquiry, Natural Philosophy and Geometry retain their existing IDs and recipes. Rhetoric and Logic cover persuasion and inference without separate Reason, Argument or generic Philosophy elements. Fossil Inquiry supplies the ancient fossil-interpretation branch, not modern paleontology; Natural Classification is distinct from broader Bird Inquiry. All four newest discoveries remain outside every collection requirement. The Edwin Smith Papyrus predates Age V; Babylonian calculations, Alexandrian models, Aryabhata's 499 CE text and Chinese Mohist distinctions retain their own regional evidence and limitations.

</details>

## Gameplay Guide features

### Optional engineering materials and infrastructure

Arch, Aqueduct and Amphitheater retain their original recipes and ages. The six additional discoveries have no role in age gates, required landmarks, collection membership or challenge rewards. One Lime Mortar tile represents the mortar branch; there is no duplicate generic Mortar tile.

| Recipe | Gameplay age | Meaning and limits |
| --- | --- | --- |
| Quicklime + Water → Slaked Lime | Stone Age | Exothermic hydration of calcium oxide; not a safe handling procedure. |
| Slaked Lime + Sand → Lime Mortar | Stone Age | Omits mixing water and curing. Prehistoric lime-plaster evidence is not proof of the first masonry mortar. |
| Rock + Heat → Volcanic Ash | Origins | Symbolizes encountering volcanic deposits; heating loose rock does not create eruptive ash. Wood Ash is a different ingredient. |
| Lime Mortar + Volcanic Ash → Concrete | Classical Antiquity | Roman lime-pozzolan concrete; omits coarse aggregate, additional water, placement and curing. Not Portland-cement concrete or every Roman mixing method. |
| Road + Map → Road Network | Classical Antiquity | Connected, surveyed and maintained routes, not the first roads or a universal requirement for drawn maps. |
| Aqueduct + Heat → Public Bath | Classical Antiquity | Evokes water supply and heating; baths also used other supplies, and heated bathing predates Roman examples. |

The expanded Aqueduct history explains gravity, gradients, settling and distribution, leak repairs and cleaning, rather than treating arches as pumps. The Atlas distinguishes historical evidence from modern explanations of lime chemistry, hydraulic reactions and possible hot-mixing mechanisms. Quicklime now has an outgoing recipe, so its graph-derived Terminal badge disappears automatically; earlier recorded formulas and stars remain valid.

### Optional commerce and fiscal connections

| Recipe | Status | Historical limit |
| --- | --- | --- |
| Coin + Law → Coinage | Reused | Standards and authority, not a literal monetary-system production process. |
| Coin + Forge → Mint | Reused | Metalworking matters, but blanks, dies, weight control and issuing decisions are omitted. |
| Amphora + Voyage → Maritime Trade | Reused | Mediterranean transport vessels evoke older sea exchange, not its invention. |
| Merchant + Road Network → Merchant Network | New, optional Age V | Networks also used sea routes and predated Roman roads and coins. |
| Maritime Trade + Law → Customs Duty | New, optional Age V | Customs also applied at inland stations; no universal rate or modern national border is implied. |

All five formulas remain symbolic associations with sourced cautions. The two new discoveries are outside all age gates, landmarks, collections and lab objectives. Trade, Merchant Network, Maritime Trade and Customs Duty are reachable without discovering Coin, Coinage or Mint. Existing recorded formulas, favorites and reading markers remain valid in version 7 saves. Road Network and Maritime Trade now have outgoing uses, so their graph-derived Terminal labels disappear; temporary exhaustion still depends on performed formulas.

### Optional scholarship and textual traditions

Library and Rhetoric already exist and retain their routes. Writing, Scroll, Scribe, Archive and Map remain earlier Bronze Age discoveries; Iron Age Alphabet and Manuscript also keep their definitions. Geometry and Map cover mathematical and geographic foundations without new Mathematics or Geography tiles.

| New optional Age V recipe | Historical limit |
| --- | --- |
| Scribe + Knowledge → Historical Writing | Written accounts select and interpret the past; neither a historian profession nor accurate testimony appears automatically. |
| Map + Geometry → Cartography | Evokes mathematical geography, not every mapping tradition or a modern precision survey. |
| Scroll + Logic → Commentary | Textual explanation can criticize and extend arguments; neither papyrus nor Greek formal logic is universally required. |

All three routes are symbolic, reachable and outside age gates, collection memberships and lab objectives. New Atlas histories compare Herodotus's narrative, Darius's Behistun inscription, a Babylonian clay world map, Ptolemy's coordinate geography, Liu Hui's mathematical commentary and earlier Egyptian explanations. Library history expands copying, material formats and colophons; Rhetoric's existing history distinguishes persuasive theory from transcripts or guaranteed truth. Preservation and surviving evidence are selective.

Logic now has an outgoing recipe and loses its global Terminal status automatically. Version 7 saves retain earlier formulas, favorites and reading markers alongside the additions; Atlas entries appear only after their discoveries.

### Era drawers and ingredient status

The element shelf groups discovered elements by gameplay age in chronological order. Each drawer has an expand/collapse button, era icon and discovered/total count. A complete count says **Collected**: it does not mean every formula has been performed or every history read. Counts ignore search, collapse and hiding. Sorting applies within drawers; compact layout and horizontal category scrolling remain available.

- **Terminal:** the element is a recipe result but never an ingredient anywhere in the authored graph.
- **Exhausted for now:** at least one outgoing formula belongs to an unlocked age and every such formula has actually been performed. Alternate routes count separately. Merely discovering a result or revealing an Insight lead does not count. An ingredient with only locked uses is not marked exhausted; unlocking another age can reactivate an exhausted ingredient.
- **Unstudied** in the Guide retains its separate meaning: an ingredient with outgoing recipes, none of which has been performed. It is not the inverse of either status.

**Hide Mastered** is off by default and hides Terminal and Exhausted for now elements. Their worktable selection, dragging, formula-origin preparation and Atlas histories remain available; the Guide's discovery record is not filtered by this toggle. Recently Used remains available across filters. These badges describe authored routes, not the usefulness of a real-world material, historical expertise or whether an article has been read.

Typing a search temporarily bypasses age, category, Starred and Hide Mastered filters and opens matching drawers across all discovered elements. It does not reveal undiscovered names. Clearing search restores the prior filters and saved drawer state; search never rewrites those preferences. Header buttons expose expanded state to assistive technology, and focus moves to a surviving header or the shelf heading when a focused item is removed. An active drag source stays available until the drag finishes.

Hide Mastered and collapsed drawers persist across Play/Atlas switches and reloads in version 7 saves. All drawers start expanded; completed ages do not collapse automatically. Search, ordinary filters, sorting, compact layout and Recently Used remain session-only.

Society, Knowledge, and Transport join the original categories. Village and City are Society; Papyrus, Map, Writing, and Scribe are Knowledge; Wheel and Cart are Transport. Legacy saves containing reclassified Metal Tool, Glass, Papyrus, Map, or City unlock Bronze Age automatically.

The Guide includes active-era category completion, **Unstudied** markers for elements with unresolved outgoing uses, and a three-credit **Insight** wallet. Insights unlock after Origins or three distinct failures. Five new unique failures earn one credit, new discoveries reset the visible `0/5` stall meter, repeats do nothing, and a full wallet pauses at `4/5`. Unlocking an age and completing an age challenge each award one credit up to the cap.

Spending Insight reveals one lead without automatically performing it. Selection prioritizes unknown results from the active age, then cross-age formulas using active-age elements, then other unlocked discoveries. Every revealed but unperformed formula remains under **Open leads** regardless of the selected page.

Recorded formulas, eligible Open Leads, and Recent Experiments have prepare-only actions: they fill both slots without combining, spending Insight, or recording an attempt. Locked leads keep their result hidden and their prepare action disabled until the required age unlocks. The Guide retains the latest 50 complete experiments, including repeated pairs, with discovery, known-result, no-reaction, or locked outcomes. Empty-slot submissions and hint requests are excluded; locked outcomes do not reveal the result.

The searchable **Recorded Formulas** archive lists every performed formula whose result belongs to the active age, including alternate routes. Formula records remain available after their attempts leave Recent Experiments. Older saves with performed recipe IDs populate the archive without inventing experiment history; element-only saves do not imply that a formula was performed.

Ten themed collections appear separately from category completion. The original six remain unchanged: **Stormwatch** (Mist, Cloud, Rain, Storm, Lightning), **Harvest Table** (Field, Crop, Flour, Dough, Bread), **Ironworkers** (Iron Ore, Bellows, Bloomery, Iron, Iron Tool), **Bronze Workshop**, **Marks and Materials**, and **Mediterranean Inquiry** (Observation, Natural Philosophy, Fossil, Fossil Collection, Fossil Inquiry). Four optional Age V collections are listed below. Each first completion awards +1 Insight, capped at three. Completing a collection with a full wallet still consumes its one-time reward; overflow is not banked. Loading a save does not award collection rewards.

<details>
<summary>Food-processing recipe example (spoilers)</summary>

Agriculture branches from Field into Crop. Crop + Heat creates broad Food, while Bread has one authored route: Crop + Tool → Flour, Flour + Water → Dough, and Dough + Heat → Bread.

</details>

## Rainmaker

Rainmaker is an isolated replay challenge targeting Rain, starting with only Fire, Water, Earth, and Air and allowing only recipes with Origins results, including the expanded Origins content. The existing four-attempt winning route is unchanged; the run still ends when Rain is discovered. Each complete combination counts as an attempt, including repeats and failures; empty submissions do not count. It has no campaign age unlocks or hints.

Challenge discoveries, formulas, experiments, and occupied slots do not change the campaign. A completed run changes campaign metadata only through explicit **Save result**: the first saved completion awards +1 Insight up to the three-credit cap and records the best attempt count. The reward is consumed even at a full wallet; later saved wins can improve the best score but never award another Insight. Returning, abandoning, or retrying does not copy challenge discoveries into the Atlas. Runs are transient: reloading abandons the run and returns to the campaign, with no active-run resume.

Save result waits for confirmed storage before acknowledging completion or granting its reward. Saving, Return, and Retry are disabled while confirmation is pending; a failed write leaves records and rewards untouched and permits retry unless save protection is latched.

## Historical Encyclopedia

Select **Atlas** in the application header to search and revisit discovered elements from any age in the **Historical Encyclopedia**. This optional section is independent of recipe research, formulas and hints. Undiscovered entries and their related-discovery links stay hidden. Following a related discovery changes only the local reading selection, not the active gameplay age or worktable.

Alternatively, inspect a discovered element in the Guide's **Element research** and choose **View History**. This opens that entry directly, clears any old historical search filter, and focuses its heading. Returning to Play restores the Guide selection, its View History control, and both worktable slots. The shortcut works with zero Insight and does not mark the entry as read; unresearched discoveries show the same honest missing-history message.

The total discovered encyclopedia count is independent of search results and the researched-entry reading counter. Desktop keeps the browsing index in a separate panel beside a wider historical article; mobile stacks the panels. Age/category labels, dated evidence, uncertainty, abstraction disclosures, and supporting sources remain distinct from gameplay formulas.

Search covers names, historical topics, regions, dates, and cited source titles, institutions, and authors. Matching is case-insensitive and every search word must match. Only discovered entries and their visible research are indexed: undiscovered related context, references used only by those hidden links, and pending further-research leads are excluded. Search and reading do not perform formulas or alter progression. Keyboard users can switch sections, search, select entries, and follow references; selection focuses the entry heading, search results are announced politely, and citation targets support focus. The layout wraps long research text and source titles on mobile.

The 197 researched entries show regional dates and their meaning, geographical associations, manufacture/use, significance, evidence, comparative developments, historical uncertainty and numbered references. Natural resources and phenomena distinguish formation from human processing; geological and biological origins are not assigned human invention years. All five catalog batches cover every addition and an equal number of original research gaps. Water retains its modern water cycle and historical philosophical account. Related context remains hidden until its discovery is unlocked. Citations link each supported passage to source titles, authors/institutions, publication dates when known, and original URLs. Verification disclosures distinguish catalog metadata, selected passages, summary/preprint limits and abstract-only access; pending sources do not support displayed references. Historical vocabulary and source titles can mention materials, but no unperformed formula pairs or preparation controls appear in this section.

Indicators distinguish documented evidence, hypotheses, contested interpretations, documented topic relationships and gameplay associations. Symbolic combinations are explicitly gameplay abstractions; age-placement notes identify earlier precedents or regional simplifications rather than imposing a worldwide timeline. Origins remains an undated symbolic gameplay prologue; the starter histories date Greek philosophy, not the prologue or the appearance of natural phenomena.

The remaining 53 discoveries show an honest **historical notes not yet researched** state, not invented dates or citations. Their existing description is labeled as gameplay text, not verified history. Reading costs no Insight and changes no discoveries or rewards. Opening a note never automatically records reading; the optional explicit marker described below is saved separately. Newly researched existing discoveries become readable on old saves without repeating their recipes, changing collection totals or granting rewards. Rainmaker remains a symbolic puzzle, not a physical rainmaking process. Discovered notes remain available after reloading existing saves; resetting discoveries hides the corresponding entries immediately. Rainmaker remains separate from the campaign Guide.

## Educational gameplay

The top-level **Challenges** hub offers eleven optional, isolated Learning Labs from any age: **Harvest Lab**, **Bronze Lab**, **Records Lab**, **Civic Lab**, **Engineering Lab**, **Commerce Lab**, **Inquiry Lab**, **Civic Foundations**, **Organization of Knowledge**, **Engineering the City**, and **Economic Networks**, alongside Rainmaker. They reuse existing combinations and supplied discoveries without quizzes or memorized historical facts. Alternate routes remain valid, including a shorter records route and a longer writing-focused route. Supplied materials and earlier gameplay pages are puzzle foundations, not universal historical prerequisites.

### Optional Age V objectives

The unchanged chapter target is **six Age V discoveries including Agora, Academy, Lyceum, Natural Philosophy, and Fossil Inquiry**. Agora remains the core civic landmark because it anchors the existing Greek civic and inquiry context; it is multifunctional, not merely a market. The Guide separately displays four **optional landmark objectives**, implemented as additional collections, not additions to `landmarkIds`. Library supplies a knowledge landmark, Aqueduct an engineering landmark, and Mint an independent optional economic landmark. Arch supports the aqueduct objective; Stoa stays in the existing civic collection. No new element, recipe or age requirement is needed.

| Optional landmark | Discover every required/supporting member | Completion |
| --- | --- | --- |
| Agora: Civic Landmark | Trade, City, Agora | Both existing Agora recipe routes count |
| Library: Knowledge Landmark | Archive, City, Library | Any existing Archive recipe route counts |
| Aqueduct: Engineering Landmark | Masonry, Aqueduct, Arch | Aqueduct stays Iron Age; Arch connects the objective to Age V |
| Mint: Optional Economic Landmark | Coin, Forge, Mint | Independent of every other objective |

All listed members must be discovered; discovering the landmark alone is not enough. Neither a particular performed formula nor historical reading is required. Each objective awards the existing capped, one-time +1 Insight collection reward on the next successful campaign combination, including a repeated recipe. Loading, viewing, preparation and failed combinations never award it. Already-rewarded IDs do not pay again; rewards over the three-credit cap are consumed, not banked. All four are independent: Mint is not needed for any other landmark or challenge. Arch is a supporting gameplay discovery, not a claim that real aqueducts required arches or that arches preceded all conduits.

The four existing Age V collections retain their exact membership:

| Optional collection | Discover every member |
| --- | --- |
| Classical Civic Life | Agora, Forum, Senate, Republic, Rhetoric, Stoa |
| Classical Engineering | Masonry, Aqueduct, Arch, Amphitheater |
| Classical Commerce | Amphora, Coin, Coinage, Mint, Maritime Trade |
| Classical Scholarship | Scroll, Archive, Knowledge, Library, Geometry, Natural Inquiry, Bird, Bird Inquiry |

<details>
<summary>Objective prerequisites and challenge routes (spoilers)</summary>

Existing routes remain: City + Market or Trade + City creates Agora; Archive + City creates Library; Earth + City creates Aqueduct. Masonry + Aqueduct creates Arch, and Agora + Masonry creates Stoa. These clues are symbolic, not historical prerequisites. Campaign discoveries still require their normal age unlock; isolated labs supply their own starters.

| Lab | Supplied starters | Target and shortest route | Minimum attempts |
| --- | --- | --- | ---: |
| Civic | Trade, City, Law | Agora, then Forum, Senate, Republic | 4 |
| Engineering | Masonry, Aqueduct, City | Arch, then Amphitheater | 2 |
| Commerce | Bronze, Market, Forge | Coin, then Mint | 2 |
| Inquiry | Archive, Human, Observation, Bird | Knowledge, then Natural Inquiry, Bird Inquiry | 3 |
| Civic Foundations | Masonry, Village, Trade | City, then Agora | 2 |
| Organization of Knowledge | Papyrus, Cordage, City | Scroll, then Archive, Library | 3 |
| Engineering the City | Masonry, Village, Earth | City, then Aqueduct | 2 |
| Economic Networks | Bronze, Road, Town, Forge | Market, then Coin, Mint | 3 |

The original Civic, Engineering, and Inquiry labs permit only Age V results; Commerce also permits Iron Age results for Coin. Civic Foundations and Organization of Knowledge allow Bronze Age and Age V results; Engineering the City additionally permits Iron Age Aqueduct. Economic Networks permits Iron Age and Age V results. Every shortest route is checked against all permitted alternate recipes, not merely counted from this table. Coin + Forge remains the Mint recipe.

</details>

All ten pre-existing collections, seven labs, Rainmaker, and earned age rewards retain their IDs and requirements. The catalog now has fourteen collections and eleven learning labs. Earlier saves gain access without losing completed records or receiving load-time rewards. The four new lab IDs have independent first-completion rewards; no old scores are renamed or invalidated.

Each lab has optional, free theme notes with existing verified references and their access limits. A successful combination unlocks that route's historical-context disclosure within the run. These notes distinguish documented background from simplified or symbolic combinations; they are not manufacturing instructions. Lab discoveries, attempts, and formulas never enter the campaign or unlock its encyclopedia entries. Rainmaker remains the same gameplay-only challenge and four-attempt route.

Saving a first completion earns the existing **one-time +1 Insight**, subject to the three-credit cap; later completions update the best attempt count without another reward. Reading is never required. Failed saves do not commit a completion or reward. In-flight runs are still unsaved.

Harvest Table gains educational context; Bronze Workshop and Marks and Materials connect later discoveries to earlier gameplay foundations. Undiscovered members remain anonymous, and only discovered members show their earlier page. Collection completion still means discovering every member, with the existing one-time capped +1 Insight reward, not reading notes.

In the Historical Encyclopedia, explicitly choose **Mark as read** or **Mark as unread** on a researched, discovered entry. The optional counter includes only discovered entries with researched notes, not unresearched gameplay descriptions. Opening entries, navigating related topics, and following references never automatically mark reading. Successfully saved markers survive reload and clear on reset; they cost no Insight and earn no reward. A failed marker write leaves the error visible in both Play and Atlas, and an in-memory reading marker is not a guarantee that it will survive reload. Historical explanations are available to everyone with the corresponding discovery; **Insight purchases recipe leads, never factual information**.

See [historical research](research.md) for evidence standards, [recipe review](recipe-review.md) for combination classifications, and [saves and settings](saves.md) for persistence behavior.
