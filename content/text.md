<!--
All words on the SPIA Bangladesh homepage draft live in this file. Edit freely; the builder reads it, it does not write it.

Blocks. Each block starts with a marker line  <!-- @block-id -->  and runs to the next marker. Block ids are
prefixed by tab: site-, notice-, def-, home-, rice-, fish-, other-, mech-, pol-, explore-, evidence-.

Bangla. Every block has a twin marker  <!-- @block-id:bn -->  directly below it, left empty. Write the Bangla text
there by hand. An empty twin means the English block is shown. No machine translation is published.

Formatting. **bold**, *italic*, `code`, [link text](https://...) or [link text](#view), lists starting with "- ",
headings "### ".

Numbers. Every number about the data is a placeholder, never typed: {{ID}} prints the value column of the row with that
id in evidence/headline_numbers.csv (built by analysis/06_site_data.R, which records the script line for each).
{{ID.year}}, {{ID.unit}}, {{ID.denominator}} and {{ID.note}} print that column of the same row. To add a number, add an
H(...) row to analysis/06_site_data.R and rerun it; never type the value here.
Not placeholders, because they are names or locators rather than values: variety and strain names (BRRI dhan29),
record ids (RICE-BRRI_DHAN89, SPIA-0028, stocktake 799), dataset names (BIHS 2024, MIXTAPE 2026), survey question ids
(G1_02, I5_06), page locators (PDF p.59), and the two fixed notices, whose wording the PI set.
Run analysis/08_check_content.R after editing: it fails if a placeholder has no row, and lists every other token that
contains a digit, for a person to check.

Style. Plain sentences, British spelling, no em dashes, no middle dots, no causal verbs about CGIAR. A CGIAR link is a
documented connection, never evidence that CGIAR caused a release, adoption or gain.
-->

<!-- ============================== site-wide ============================== -->

<!-- @site-title -->
Agricultural innovations in Bangladesh

<!-- @site-title:bn -->

<!-- @notice-draft -->
Working draft, not an official SPIA or CGIAR page.

<!-- @notice-draft:bn -->

<!-- @notice-stocktake -->
From the MIXTAPE stocktake, the MIXTAPE list of innovations (BAU, Cornell, SPIA; draft of 20 September 2026), not yet validated.

<!-- @notice-stocktake:bn -->

<!-- @notice-stocktake-placement -->
The stocktake notice above appears on every view, chart, table and record that shows stocktake data: the Home universe and its regroupings, the CGIAR-link charts, the stocktake rows on every sector page, Policies, and Explore all. It does not appear on views built only from SPIA's report, the rice register or BRRI and BINA tables.

<!-- @notice-stocktake-placement:bn -->

<!-- @site-tabs -->
- Home
- Rice
- Fish
- Other crops
- Mechanization and practices
- Policies
- Explore all
- Evidence

<!-- @site-tabs:bn -->

<!-- @site-five-questions -->
This page answers five separate questions, in order. What agricultural innovations exist in Bangladesh? Which have a CGIAR link, and how sure are we? How far did each reach, how deeply, and for how long? What difference did it make? What do we still not know? An answer to one question is never evidence for the next.

<!-- @site-five-questions:bn -->

<!-- @site-legend-link -->
Solid marks are links the stocktake team has classified. Outlined marks are links proposed and not yet checked. A pale grey mark means no link has been identified, which is not the same as no link.

<!-- @site-legend-link:bn -->

<!-- @site-footer -->
Sources: SPIA, Bangladesh Study 2025: Updating the Green Revolution (Singla et al. 2025); the Bangladesh Rice Variety Register; the MIXTAPE stocktake, the MIXTAPE list of innovations (BAU, Cornell, SPIA; draft, unpublished); BRRI and BINA area tables. Every number on this site has a row in the evidence ledger or comes from a counted list; select a number to see its source. Stocktake data are excluded from every download unless the stocktake authors give written permission.

<!-- @site-footer:bn -->

<!-- ============================== definitions (one sentence each, shown at first use and in Evidence) ============================== -->

<!-- @def-innovation -->
An innovation is one thing a farmer or fish farmer can take up: a crop variety, a fish strain, a machine, a farming practice or a decision tool.

<!-- @def-innovation:bn -->

<!-- @def-inbred -->
An inbred variety breeds true, so a farmer can save its grain as seed and grow the same variety next season.

<!-- @def-inbred:bn -->

<!-- @def-hybrid -->
A hybrid is the first-generation offspring of two parent lines; its saved grain does not breed true, so farmers buy new seed each season.

<!-- @def-hybrid:bn -->

<!-- @def-pedigree -->
A pedigree is the published record of a variety's parents and of the crosses and selections that produced it.

<!-- @def-pedigree:bn -->

<!-- @def-breeding-line -->
A breeding line is the code a breeder gives a candidate before it is approved and named, such as {{STORY_BREEDING_LINE}} for the line that became BRRI dhan89.

<!-- @def-breeding-line:bn -->

<!-- @def-release -->
A release is the National Seed Board's approval of a variety for cultivation after multi-location trials; most hybrids are instead registered by the Board after trials against a check variety.

<!-- @def-release:bn -->

<!-- @def-adoption -->
Adoption means a household grows the variety or uses the practice in a stated season and year; buying seed, being trained or living in a targeted district is not adoption.

<!-- @def-adoption:bn -->

<!-- @def-cgiar -->
CGIAR is a global partnership of publicly funded agricultural research centres, among them IRRI for rice, CIMMYT for maize and wheat, and WorldFish.

<!-- @def-cgiar:bn -->

<!-- @def-cgiar-link -->
A CGIAR link is a documented connection between an innovation and CGIAR work, such as a CGIAR parent line, a genebank accession, joint development or help with dissemination; it does not show that CGIAR caused the release, the adoption or any gain.

<!-- @def-cgiar-link:bn -->

<!-- @defs-top-summary -->
What release, adoption and a CGIAR link mean on this site

<!-- @defs-top-summary:bn -->

<!-- @def-reach -->
Reach is how many households or how much land use an innovation at a stated time, measured in a stated way.

<!-- @def-reach:bn -->

<!-- @def-breadth -->
Breadth is how widely an innovation spread: the number or share of households using it, or the districts where it is found.

<!-- @def-breadth:bn -->

<!-- @def-depth -->
Depth is how intensively adopters use it: the share of an adopter's land or production, the years of continued use, or the share of users who still use it at the next survey.

<!-- @def-depth:bn -->

<!-- @def-area-share -->
Area share is a variety's share of all land planted to the crop in one season; it mixes breadth and depth, because many small adopters and a few large ones can give the same share, so this site calls it area share and never breadth or depth.

<!-- @def-area-share:bn -->

<!-- @def-seasonal-hectares -->
Seasonal hectares count land once for each season it is planted, so a field grown in Aman and again in Boro counts twice, and seasons are never added together.

<!-- @def-seasonal-hectares:bn -->

<!-- @def-partial-adoption -->
Partial adoption means a household uses an innovation on some of its plots or in some seasons but not all. Alternate wetting and drying (AWD) is the clearest case: SPIA counts a household as practising AWD if it let at least one irrigated Boro plot dry for {{MECH_AWD_DAYS}} days or more. In {{MECH_YEAR}}, {{MECH_AWD_ONE}} percent of rice-growing households that irrigated in Boro did so on at least one plot, and {{MECH_AWD_ALL}} percent on all their plots. The difference between the two numbers is partial adoption.

<!-- @def-partial-adoption:bn -->

<!-- @def-dna -->
DNA fingerprinting identifies the variety growing on a plot from a sample of the plant itself, so it does not depend on the farmer knowing the variety's name.

<!-- @def-dna:bn -->

<!-- @def-proposed -->
"Proposed (to verify)" is the stocktake's own label for a CGIAR role that its authors have suggested but not yet checked; "Team classification" means the stocktake team coded the role itself, which is not independent verification.

<!-- @def-proposed:bn -->

<!-- @def-none-identified -->
"None identified" means the stocktake found no CGIAR link, not that none exists; company hybrids, for example, rarely publish their parents.

<!-- @def-none-identified:bn -->

<!-- @def-grades-title -->
How sure is a reach number? Grades A to D

<!-- @def-grades-title:bn -->

<!-- @def-grades -->
Every reach estimate on this site carries a grade for how it was measured. The grade describes the measurement, not whether the innovation is good.
- **A.** The plant or animal was tested directly, for example by DNA, in a sample that represents the population.
- **B.** A household survey that represents the population, with the farmer saying what they grow or use.
- **C.** An estimate made by a government office or research institute, such as area tables compiled from district reports.
- **D.** An expert's judgement or a project's own report, such as seed distributed or farmers trained.
- **Unknown.** The source does not say how the number was measured, or the original study is not named.

Studies of what difference an innovation made are rated separately, with SPIA's own rating (strong, average or suggestive) where SPIA publishes one. A study whose result we have not read is shown as "impact: unrated".

<!-- @def-grades:bn -->

<!-- @def-grade-short-A -->
A: measured directly (DNA), representative sample

<!-- @def-grade-short-A:bn -->

<!-- @def-grade-short-B -->
B: household survey, farmer's own report

<!-- @def-grade-short-B:bn -->

<!-- @def-grade-short-C -->
C: institute or administrative estimate

<!-- @def-grade-short-C:bn -->

<!-- @def-grade-short-D -->
D: expert judgement or project report

<!-- @def-grade-short-D:bn -->

<!-- @def-grade-short-Unknown -->
Unknown: method not stated

<!-- @def-grade-short-Unknown:bn -->

<!-- @def-stages -->
Stages of reach, used on the evidence map and in the ledger. **Released**: approved or introduced. **Available**: on sale or supplied by hatcheries or dealers. **Disseminated**: promoted, distributed or taught, for example seed handed out or farmers trained. **Adopted**: used by households at one point in time. **Sustained**: still used later, measured on the same households. **Impact**: a causal study of what difference it made. Dissemination is never counted as adoption.

<!-- @def-stages:bn -->

<!-- ============================== HOME ============================== -->

<!-- @home-opening -->
We collected the {{HOME_N_INNOVATIONS}} farming innovations developed or promoted in Bangladesh and looked for evidence that farmers use them; reach has been measured for few: only {{HOME_N_DATED_SURVEY}} have a dated household survey or DNA estimate of their own.

<!-- @home-opening:bn -->

<!-- @home-dek -->
Which farming innovations exist in Bangladesh, which have a documented link to CGIAR (the international agricultural research centres whose impact SPIA, CGIAR's Standing Panel on Impact Assessment, evaluates), and what evidence shows how far each reached.

<!-- @home-dek:bn -->

<!-- @home-universe-title -->
{{HOME_N_INNOVATIONS}} innovations, one mark each

<!-- @home-universe-title:bn -->

<!-- @home-universe-sub -->
Each mark is one variety, fish strain, machine or practice on our list, from any developer: public institutes, companies, NGOs and CGIAR. Regroup the same marks to see how the number shrinks from "exists" to "measured". No mark is added or removed when you regroup.

<!-- @home-universe-sub:bn -->

<!-- @home-universe-group-sector -->
By sector

<!-- @home-universe-group-sector:bn -->

<!-- @home-universe-group-link -->
By CGIAR link

<!-- @home-universe-group-link:bn -->

<!-- @home-universe-group-decade -->
By decade

<!-- @home-universe-group-decade:bn -->

<!-- @home-universe-group-reach -->
By evidence of reach

<!-- @home-universe-group-reach:bn -->

<!-- @home-universe-caption-sector -->
{{HOME_GROUP_Rice}} of the {{HOME_N_INNOVATIONS}} are rice varieties. {{HOME_N_VARIETIES}} are varieties or strains and {{HOME_N_TECHNOLOGIES}} are technologies or practices. A sector with more marks has more listed innovations; that says nothing about their importance or their reach.

<!-- @home-universe-caption-sector:bn -->

<!-- @home-universe-caption-link -->
{{HOME_N_ANY_ROLE}} innovations carry a CGIAR role on our list, but {{HOME_N_PROPOSED}} of those roles are proposed and not yet checked; {{HOME_N_TEAM}} are classified by the stocktake team. {{HOME_N_NONE}} have no link identified, which does not mean none exists.

<!-- @home-universe-caption-link:bn -->

<!-- @home-universe-caption-decade -->
{{HOME_DECADE_2010s}} listed innovations date from the 2010s; {{HOME_N_YEAR_UNKNOWN}} have no year and sit in their own group. The year is our list's year field, which is a release year for most rows but a first-adoption year for some. Recent decades are better documented, so more marks in a decade does not mean faster innovation.

<!-- @home-universe-caption-decade:bn -->

<!-- @home-universe-caption-reach -->
{{HOME_REACH_CLASS_7}} of the {{HOME_N_INNOVATIONS}} innovations have no reach estimate of their own. {{HOME_REACH_CLASS_1}} have a dated survey or DNA estimate (for {{HOME_N_DATED_SURVEY_XW_ONLY}} of them only an unweighted share of plot reports in a BIHS round, not a population estimate), {{HOME_REACH_CLASS_2}} a dated institute area series, {{HOME_REACH_CLASS_3}} only hectares with no year, {{HOME_REACH_CLASS_4}} only an expert or project estimate, {{HOME_REACH_CLASS_5}} only a number whose method is not stated, and {{HOME_REACH_CLASS_6}} only evidence of dissemination. Having no estimate does not mean an innovation reached no one.

<!-- @home-universe-caption-reach:bn -->

<!-- @home-reach-class-1 -->
Representative household survey or DNA, with a year (grade A or B)

<!-- @home-reach-class-1:bn -->

<!-- @home-reach-class-2 -->
Institute area series, with a year (grade C)

<!-- @home-reach-class-2:bn -->

<!-- @home-reach-class-3 -->
Unweighted survey tabulation only (plot reports, not a population estimate)

<!-- @home-reach-class-3:bn -->

<!-- @home-reach-class-4 -->
Hectares with no year (grade C, not used over time)

<!-- @home-reach-class-4:bn -->

<!-- @home-reach-class-5 -->
Expert or project estimate only (grade D)

<!-- @home-reach-class-5:bn -->

<!-- @home-reach-class-6 -->
Method or source not established (grade Unknown)

<!-- @home-reach-class-6:bn -->

<!-- @home-reach-class-7 -->
Dissemination or availability only (not reach)

<!-- @home-reach-class-7:bn -->

<!-- @home-reach-class-8 -->
No estimate found

<!-- @home-reach-class-8:bn -->

<!-- @home-universe-cluster-note -->
{{HOME_N_SPIA_CLUSTER_ONLY}} of the innovations without an estimate of their own belong to a group that SPIA did measure, such as all salt-tolerant rice. A group estimate is shown on the group, not on each member, because it is not the reach of any single variety.

<!-- @home-universe-cluster-note:bn -->

<!-- @home-policies-beside -->
{{HOME_N_POLICIES}} policy rows sit beside the innovations and are counted separately. They are never added to the {{HOME_N_INNOVATIONS}}.

<!-- @home-policies-beside:bn -->

<!-- @home-reconcile-title -->
Why SPIA counts {{HOME_SPIA_ITEMS}} innovations and we count {{HOME_N_INNOVATIONS}}

<!-- @home-reconcile-title:bn -->

<!-- @home-reconcile -->
SPIA's 2025 study lists {{HOME_SPIA_ITEMS}} innovations linked to CGIAR research in Bangladesh in {{HOME_SPIA_ITEMS.year}}, mostly groups of varieties that share a trait, and surveyed {{HOME_SPIA_PRIORITISED_PRINTED}} of them. Our list has {{HOME_N_INNOVATIONS}} varieties and technologies one by one, from every developer and not only CGIAR, so the two counts measure different things and are never compared as totals.

<!-- @home-reconcile:bn -->

<!-- @home-reconcile-more -->
[How the two lists line up, item by item](#evidence-reconcile)

<!-- @home-reconcile-more:bn -->

<!-- @home-whatcounts-title -->
What counts?

<!-- @home-whatcounts-title:bn -->

<!-- @home-whatcounts-innovation -->
**An innovation** is one thing a farmer can take up: a variety, a fish strain, a machine or a practice. Example: alternate wetting and drying, a way of irrigating rice in which the field is left to dry between waterings, is one innovation (row 799 of our list; SPIA item 54).

<!-- @home-whatcounts-innovation:bn -->

<!-- @home-whatcounts-link -->
**A CGIAR link** is a documented connection to CGIAR work, never proof that CGIAR caused anything. Example: one parent of the rice variety BRRI dhan89 is a wild rice accession, IRGC {{STORY_IRGC}}, from the genebank of IRRI, a CGIAR centre; the register therefore codes BRRI dhan89 as having a CGIAR parent ([register record](https://kushal-satya.github.io/bgd-rice-variety-register/#RICE-BRRI_DHAN89); minutes of National Seed Board meeting {{STORY_NSB_MEETING}}, p.2).

<!-- @home-whatcounts-link:bn -->

<!-- @home-whatcounts-reach -->
**Reach** is how many households use an innovation, at a stated time, measured in a stated way. Example: in {{FISH_YEAR}}, {{FISH_G3_PCT}} percent of households farming rohu said they had bought fry of the improved G3 rohu strain in the past year (SPIA 2025, Table 22, PDF p.71; ledger row SPIA-0192). That is a lower bound, because the strain is asked only of households that bought fry that year.

<!-- @home-whatcounts-reach:bn -->

<!-- @home-map-title -->
Reach is measured mostly as adoption at one point in time; {{HOME_MAP_CELLS_EMPTY}} of the {{HOME_MAP_CELLS}} sector-by-stage cells have no estimate

<!-- @home-map-title:bn -->

<!-- @home-map-sub -->
Sectors down the side, stages of reach across (the released column is a list, not reach, and is not counted). Each cell counts the innovations on our list in that sector with an estimate of their own at that stage, and how many of them rest on a representative survey or DNA. For rice the register's varieties are counted apart, and estimates for groups of innovations are counted apart again: the three counts are never added. Select a cell to see the estimates.

<!-- @home-map-sub:bn -->

<!-- @home-map-empty -->
no estimate found

<!-- @home-map-empty:bn -->

<!-- @home-map-caption -->
Each count stays within one list. Innovations on our list are counted with the same rule as the stage layout above; rice register varieties are counted by their register id; SPIA estimates that name a group of varieties, such as all salt-tolerant rice, are counted as group estimates, not as innovations. The best grade is the strongest single estimate in the cell, not the typical one; where it comes from a regional study, the best grade in national samples is given too. An empty cell means we found no published estimate, not that the innovation failed. A causal study that SPIA lists but whose result we have not transcribed is not counted as an estimate. Impact studies are rated separately, with SPIA's own rating where we have read the result.

<!-- @home-map-caption:bn -->

<!-- @home-map-use -->
Read the empty cells as a list of what to measure next.

<!-- @home-map-use:bn -->

<!-- @home-findings-title -->
Three things the evidence shows

<!-- @home-findings-title:bn -->

<!-- @home-finding-1 -->
**Most CGIAR links on our list are still proposed, not yet checked.** Of the {{HOME_N_ANY_ROLE}} innovations with a CGIAR role, {{HOME_N_PROPOSED}} ({{HOME_PCT_PROPOSED_OF_ROLES}} percent) are marked "Proposed (to verify)". The CGIAR share of the {{HOME_N_INNOVATIONS}} is therefore {{HOME_PCT_ANY_ROLE}} percent counting every role, and {{HOME_PCT_TEAM_OF_ALL}} percent counting only team-classified roles; with the proposed rows removed from both sides it is {{HOME_PCT_TEAM_OF_NONPROPOSED}} percent.

<!-- @home-finding-1:bn -->

<!-- @home-finding-1-caveat -->
Caveat: proposed does not mean wrong. For {{RICE_XT_PROPOSED_WITH_REG_LINK}} of the {{RICE_XT_PROPOSED}} proposed rice roles, the rice register independently documents a CGIAR link. The finding is about how much of the share has been checked, not about whether it is right.

<!-- @home-finding-1-caveat:bn -->

<!-- @home-finding-1-source -->
Source: stocktake fields cgRole and roleBasis, counted ([Evidence](#evidence-headline)). From the MIXTAPE stocktake, the MIXTAPE list of innovations (BAU, Cornell, SPIA; draft of 20 September 2026), not yet validated.

<!-- @home-finding-1-source:bn -->

<!-- @home-finding-2 -->
**By DNA, about half of Boro rice households grew a CGIAR-related variety in {{RICE_DNA_YEAR}}.** On {{RICE_DNA_CG_LOWER}} percent of rural households' DNA-sampled Boro plots, the variety had an IRRI parent or grandparent (SPIA's lower bound). Counting only {{RICE_DNA_CG2000_LOWER.note}}, the share is {{RICE_DNA_CG2000_LOWER}} percent.

<!-- @home-finding-2:bn -->

<!-- @home-finding-2-caveat -->
Caveat: this is a share of households, one sampled plot each, in the Boro season only; it is not a share of rice area, and Aman and Aus have no DNA estimate. "CGIAR-related" includes grandparents, so varieties bred in Bangladesh decades ago from IRRI lines count. We reproduced the figure from SPIA's data and estimate its standard error at {{RICE_DNA_CG_LOWER_SE}} percentage points, which SPIA does not publish.

<!-- @home-finding-2-caveat:bn -->

<!-- @home-finding-2-source -->
Source: SPIA 2025, Table 15 (ledger SPIA-0001, SPIA-0016); our reproduction, RPR-0001.

<!-- @home-finding-2-source:bn -->

<!-- @home-finding-3 -->
**Reach has been measured for few listed innovations, mostly rice, at one point in time.** {{HOME_REACH_CLASS_7}} of the {{HOME_N_INNOVATIONS}} innovations ({{HOME_PCT_NO_ESTIMATE}} percent) have no reach estimate of their own, and {{HOME_N_DATED_SURVEY}} have a dated household survey or DNA estimate. Only {{HOME_N_DATED_SURVEY_WEIGHTED}} of those have a weighted, population-level estimate; for the other {{HOME_N_DATED_SURVEY_XW_ONLY}} the only survey number is an unweighted share of plot reports from one BIHS round. No policy has a reach estimate.

<!-- @home-finding-3:bn -->

<!-- @home-finding-3-caveat -->
Caveat: part of the gap is ours. Numbers written in our list's free-text adoption fields have not yet been read and graded, and {{HOME_N_SPIA_CLUSTER_ONLY}} innovations belong to a group SPIA measured as a whole. The finding describes the evidence ledger as built ({{HOME_REACH_CLASS_7.year}}).

<!-- @home-finding-3-caveat:bn -->

<!-- @home-finding-3-source -->
Source: evidence ledger, rows matched to each innovation ([Evidence](#evidence-ledger)). From the MIXTAPE stocktake, the MIXTAPE list of innovations (BAU, Cornell, SPIA; draft of 20 September 2026), not yet validated.

<!-- @home-finding-3-source:bn -->

<!-- @home-unknown-title -->
What we do not know

<!-- @home-unknown-title:bn -->

<!-- @home-unknown -->
- **Depth and persistence.** For almost every innovation we know, at best, how many households used it in one year. We do not know what share of their land adopters give it, or whether they keep it. The only retention estimate in the ledger is for small indigenous fish species such as mola: of households raising them at one survey, {{FISH_SIS_RETAIN}} percent were still raising them at the next ({{FISH_SIS_RETAIN.year}}).
- **Rice outside Boro.** DNA results exist for Boro only. Aman and Aus rest on farmers' own reports.
- **Private hybrids.** The BRRI area tables list BRRI varieties only, and {{RICE_N_PRIVATE_HYBRID_NOT_IN_SERIES}} of the {{RICE_REG_PRIVATE_HYBRIDS}} private hybrids in the register do not appear in them.
- **What difference it made.** SPIA lists {{EV_IMPACT_STUDIES}} causal studies for Bangladesh. We have read results for {{EV_IMPACT_READ_STUDIES}} of them (wheat and lentil, on the Other crops page); the rice and tilapia studies are not yet read.
- **Policies.** No source measures how far any of the {{HOME_N_POLICIES}} policy rows reached households.
- **Whether the proposed CGIAR links hold.** {{HOME_N_PROPOSED}} roles await checking by the team that compiled our list.

<!-- @home-unknown:bn -->

<!-- @home-plans-title -->
What SPIA says it plans

<!-- @home-plans-title:bn -->

<!-- @home-plans -->
These are SPIA's plans as its 2025 report states them, not ours.
- SPIA writes that upcoming work, including DNA fingerprinting in aquaculture, will allow more precise measurement (SPIA 2025, PDF p.16, printed p.4). For GIFT tilapia, SPIA's table of innovations names DNA fingerprinting "for future rounds" as the way to identify the strain (PDF p.35, Table 3). This would address the fish strain gap above.
- SPIA writes that it will keep using the BIHS household panel through the rest of this decade to study the reach and impact of CGIAR innovations (PDF p.16). Repeat visits to the same households are what depth and persistence need.

SPIA also suggests, without stating a plan: that tracking G3 rohu adoption over time is a high-value opportunity (PDF p.97); that administrative records of where and when AWD was promoted would help (PDF p.97); and that household surveys may need to be complemented by work on commercial farms and on effects through consumption and employment (PDF p.99).

<!-- @home-plans:bn -->

<!-- ============================== HOME, revision of 9 December 2026 (stage-by-stage lead, findings) ============================== -->
<!-- Tokens in braces, such as {n_any}, are counted by the page at run time from site/data/universe.json and
     site/data/reach.csv; double-brace placeholders come from evidence/headline_numbers.csv as everywhere else. -->

<!-- @home-headline -->
{n_rep} of the {n} farming innovations listed in Bangladesh have a dated estimate of how far they reached from a representative household survey or DNA

<!-- @home-headline:bn -->

<!-- @home-headline-later-none -->
{n_weak} more have only weaker evidence. None has its own estimate of sustained use or impact.

<!-- @home-headline-later-none:bn -->

<!-- @home-headline-later-some -->
{n_weak} more have only weaker evidence. Only {sus} has an estimate of sustained use, and only {imp} a causal-study result{imp_note}.

<!-- @home-headline-later-some:bn -->

<!-- @home-headline-imp-free -->
, of free seed distribution rather than of the variety itself

<!-- @home-headline-imp-free:bn -->

<!-- @home-q -->
Which farming innovations reached Bangladesh's farmers, and how do we know?

<!-- @home-q:bn -->

<!-- @home-a -->
We collected the {n} crop varieties, fish strains, machines and farming practices developed or promoted in Bangladesh, and looked for any measure of how many farmers use them. For {n_none} we found none; only {n_rep} have been measured by a representative household survey or by DNA.

<!-- @home-a:bn -->

<!-- @home-op-key -->
A filled dot means at least one innovation has something recorded at that stage, and the bar shows how many of all of them; a dotted line means fewer than half do. Working draft, not an official SPIA or CGIAR page.

<!-- @home-op-key:bn -->

<!-- @home-op-cap -->
Seven stages from developer to farm, with how many of the innovations have anything recorded at each

<!-- @home-op-cap:bn -->

<!-- @home-lead-dek -->
We followed every variety, fish strain, machine and practice on our list from its developer to the farm, and asked at which stage anyone has measured it. "Weaker evidence" means institute area tables, unweighted counts of survey plot reports, hectares with no year, expert or project estimates, or a method not stated; {n_dis} more have only a dissemination count, which is not reach.

<!-- @home-lead-dek:bn -->

<!-- @home-lead-dek-grid -->
Each column below holds the same {n} innovations, one position each, always in the same place.

<!-- @home-lead-dek-grid:bn -->

<!-- @home-stage-key-link -->
Developed: CGIAR link as our list records it

<!-- @home-stage-key-link:bn -->

<!-- @home-stage-key-grade -->
Later stages: best estimate found

<!-- @home-stage-key-grade:bn -->

<!-- @home-stage-ring -->
{name}, ringed in every column

<!-- @home-stage-ring:bn -->

<!-- @home-stage-strict -->
{n_ab} from a representative survey or DNA

<!-- @home-stage-strict:bn -->

<!-- @home-stage-caveat -->
An empty position means no estimate was found, not that nobody uses the innovation.

<!-- @home-stage-caveat:bn -->

<!-- @home-stage-policies -->
We also collected {{HOME_N_POLICIES}} policies. They are a separate list and are never counted among the {{HOME_N_INNOVATIONS}} innovations. [See the policies](#policies).

<!-- @home-stage-policies:bn -->

<!-- @home-stage-other-lists -->
{k} more ledger rows at these stages describe a group of innovations, or list a study whose result is not yet read, so they are not placed on any single innovation; the evidence map below counts them.

<!-- @home-stage-other-lists:bn -->

<!-- @home-stage-source -->
Source: this project's evidence ledger (SPIA 2025; BRRI and BINA area tables; BIHS rounds; the Bangladesh Rice Variety Register), matched to each innovation's own record.

<!-- @home-stage-source:bn -->

<!-- @home-stage-methods -->
Innovations, sectors and CGIAR links come from the stocktake snapshot (the MIXTAPE list of innovations: BAU, Cornell, SPIA; draft of 20 September 2026); estimates are rows of this project's evidence ledger. An innovation's position is filled at a stage when one of its own ledger rows sits there: rows with its stocktake id, rows for its matched register variety, and SPIA rows that name it alone (a SPIA item that maps to this one innovation, a row whose own label names it among several, or a named-variety row with the same name). Estimates for a SPIA group of varieties, such as all salt-tolerant rice, are not placed on any member. Workshop values that copy a BRRI table value are not counted as separate evidence, and unweighted counts of survey plot reports are not treated as representative. Files: site/data/universe.json (analysis/06_site_data.R), site/data/reach.csv (analysis/02_build_reach.R), evidence/spia_rows_attached.csv.

<!-- @home-stage-methods:bn -->

<!-- @home-phone-stage -->
{count} of {n} {what}

<!-- @home-phone-stage:bn -->

<!-- @home-start -->
Start here: [follow {name} from the cross to the farm](#rice-pedigree), read [rice](#rice), open [the evidence ledger](#evidence), or [browse all {n}](#explore).

<!-- @home-start:bn -->

<!-- @home-found-title -->
What we found

<!-- @home-found-title:bn -->

<!-- @home-found-1-why -->
Why it matters: a new variety usually reaches farmers by displacing one they already grow, and in Boro the varieties to displace have held on for decades.

<!-- @home-found-1-why:bn -->

<!-- @home-found-1-caveat -->
BRRI's tables list BRRI varieties only, so the lines are not all of Boro rice, and a share of area is not a share of farmers.

<!-- @home-found-1-caveat:bn -->

<!-- @home-found-1-link -->
[The rice page](#rice) shows Aman as well, every variety's lifecycle and the ledger rows behind each value.

<!-- @home-found-1-link:bn -->

<!-- @home-found-2-title -->
On the same Boro plots, DNA found a CGIAR-related variety for {{RICE_DNA_CG_LOWER}} percent of households and farmers' own reports gave {{RICE_SELF_CG_LOWER}} percent

<!-- @home-found-2-title:bn -->

<!-- @home-found-2-denominator -->
Share of {{RICE_DNA_CG_LOWER.denominator}}, {{RICE_DNA_CG_LOWER.year}}; SPIA's lower bound.

<!-- @home-found-2-denominator:bn -->

<!-- @home-found-2-why -->
Why it matters: almost every reach figure on this site rests on what farmers say they grow. DNA is the check, and so far it exists for Boro rice only.

<!-- @home-found-2-why:bn -->

<!-- @home-found-2-caveat -->
On the same plots, farmers' reports exceed DNA by {{RICE_DNA_SELF_PAIRED_DIFF}} points (95 percent confidence interval {{RICE_DNA_SELF_PAIRED_LO}} to {{RICE_DNA_SELF_PAIRED_HI}}; design-based and paired within households, our reproduction from SPIA's 2024 microdata). {{RICE_DNA_NO_SELF_YES}} percent of households reported a CGIAR-related variety that DNA did not find, and {{RICE_DNA_YES_SELF_NO}} percent grew one without reporting it.

<!-- @home-found-2-caveat:bn -->

<!-- @home-found-2-link -->
[The rice page](#rice-breadth) has the named varieties and the pairs SPIA prints for Aman; the ledger rows are SPIA-0001 (DNA), SPIA-0031 (farmers' reports), RPR-0001 and RPR-0002 (our reproduction and the paired difference), all in [the evidence ledger](#evidence:RPR-0002).

<!-- @home-found-2-link:bn -->

<!-- @home-map-source -->
Source: this project's evidence ledger, counted by sector and stage; each cell opens its rows.

<!-- @home-map-source:bn -->

<!-- @home-map-policies -->
A separate list, never counted among the innovations: policies

<!-- @home-map-policies:bn -->

<!-- @home-map-caveat -->
Counts in one cell are never added: innovations on our list, register varieties and group estimates are different lists.

<!-- @home-map-caveat:bn -->

<!-- @home-defs-title -->
Definitions used on this site

<!-- @home-defs-title:bn -->

<!-- ============================== RICE, revision of 9 December 2026 ============================== -->

<!-- @rice-question -->
How fast does Bangladesh replace a rice variety that has taken over a whole season?

<!-- @rice-question:bn -->

<!-- @rice-answer-timeline -->
Slowly. BRRI's area tables show that {a} and {b}, approved in {ya}, still held {la} and {lb} percent of national Boro rice area in {ly}{shift}, after peaks of {pa} and {pb} percent; the largest newer variety, {lead} ({yl}), had {ll} percent.

<!-- @rice-answer-timeline:bn -->

<!-- @rice-lead-title -->
Share of national Boro rice area held by {a} and {b} (approved {ya}) and by the largest newer variety, {lead} ({yl})

<!-- @rice-lead-title:bn -->

<!-- @rice-lead-note -->
BRRI's area tables, BRRI varieties only, grade C. A gap is a year with no table, never a zero. Values after {shift} are dashed: BRRI's printed Boro year may be shifted by one. The full timeline, with every variety and the approvals above it, follows below.

<!-- @rice-lead-note:bn -->

<!-- @rice-timeline-title -->
Every variety in BRRI's area tables, with the register's approvals above them

<!-- @rice-timeline-title:bn -->

<!-- @rice-lifecycles-title -->
Every leading variety, rise to fall

<!-- @rice-lifecycles-title:bn -->

<!-- @rice-concentration-title -->
How much of a season the largest BRRI-listed varieties hold

<!-- @rice-concentration-title:bn -->

<!-- @rice-pedigree-title -->
Where a variety comes from, and what came after it

<!-- @rice-pedigree-title:bn -->

<!-- @rice-pedigree-intro -->
Bangladesh's modern rice varieties descend from a small set of older lines. Pick a variety to trace its documented ancestors, or an ancestor to see every approved variety that descends from it. All links come from the published pedigrees collected in the rice register; teal marks CGIAR germplasm as the register codes it, and a dotted link is one the register infers from a sister line.

<!-- @rice-pedigree-intro:bn -->

<!-- @rice-other-area-title -->
Area from other sources, kept apart

<!-- @rice-other-area-title:bn -->


<!-- ============================== RICE ============================== -->

<!-- @rice-title -->
Rice

<!-- @rice-title:bn -->

<!-- @rice-answer -->
By DNA, {{RICE_DNA_CG_LOWER}} percent of Boro rice households grew a variety with an IRRI parent or grandparent in {{RICE_DNA_YEAR}}; for the other seasons only farmers' own reports exist.

<!-- @rice-answer:bn -->

<!-- @rice-sources-note -->
Rice has four kinds of evidence, kept apart on this page and never joined on one line or axis: DNA results and farmers' reports from SPIA's {{RICE_DNA_YEAR}} survey (shares of households), BRRI's area tables (shares of each season's rice area, BRRI varieties only), BINA's area figures for its own varieties (seasonal hectares), and the hectares on our list, which have no year.

<!-- @rice-sources-note:bn -->

<!-- @rice-share-title -->
What share of rice has a CGIAR link? It depends on what is counted

<!-- @rice-share-title:bn -->

<!-- @rice-share -->
- **Approved varieties (rice register):** {{RICE_REG_PCT_CODE12}} percent of all {{RICE_REG_N}} have a documented CGIAR line or ancestor, but {{RICE_REG_PCT_CODE12_KNOWN124}} percent, {{RICE_REG_N_CODE12}} of the {{RICE_REG_N_KNOWN124}} whose pedigree is known (register code 1, code 2 or code 4), and {{RICE_REG_PCT_CODE12_INBRED}} percent of the {{RICE_REG_N_INBRED}} inbred varieties. The pedigrees of the private hybrids are not published, so their link is unknown, not absent.
- **Rice rows on our list:** {{RICE_ST_PCT_ANY_ROLE}} percent carry a CGIAR role, all of them proposed and not yet checked; {{RICE_ST_PCT_TEAM}} percent counting only checked roles.
- **Households growing it:** by DNA, {{RICE_DNA_CG_LOWER}} percent of Boro rice households grew a variety with an IRRI parent or grandparent in {{RICE_DNA_YEAR}}. Aman and Aus have farmers' own reports only.
- **Rice area:** no source gives the CGIAR share of all rice area; BRRI's area tables cover BRRI varieties only.

These four numbers measure different things and are never averaged or compared as if they were one share. A CGIAR link is a documented connection, not proof that CGIAR caused the variety's release or use.

<!-- @rice-share:bn -->

<!-- @rice-released-title -->
What was released: {{RICE_REG_N}} approved varieties

<!-- @rice-released-title:bn -->

<!-- @rice-released -->
The rice register lists every variety the Government of Bangladesh approved for cultivation, with the Board decision, pedigree and sources for each. {{RICE_REG_PRIVATE_HYBRIDS}} of the {{RICE_REG_N}} are private hybrids. Our list has {{RICE_ST_ROWS}} rice rows on a different definition; the two lists are matched variety by variety and never added together. [Open the register](https://kushal-satya.github.io/bgd-rice-variety-register/)

<!-- @rice-released:bn -->

<!-- @rice-link-title -->
CGIAR link: two coding systems, kept apart

<!-- @rice-link-title:bn -->

<!-- @rice-link-register -->
The register documents a CGIAR line or ancestor for {{RICE_REG_PCT_CODE12}} percent of the {{RICE_REG_N}} approved varieties ({{RICE_REG_CODE_1}} CGIAR lines released directly, {{RICE_REG_CODE_2}} with a CGIAR parent or earlier ancestor). For {{RICE_REG_PCT_CODE5}} percent the pedigree is unknown, mostly because companies do not publish the parents of hybrids ({{RICE_REG_PRIVATE_HYBRID_CODE5}} of {{RICE_REG_PRIVATE_HYBRIDS}} private hybrids). Unknown is shown as unknown, never as no link.

<!-- @rice-link-register:bn -->

<!-- @rice-link-stocktake -->
On our list, {{RICE_ST_ANY_ROLE}} of {{RICE_ST_ROWS}} rice rows carry a CGIAR role. All {{RICE_ST_PROPOSED}} are proposed and not yet checked; {{RICE_ST_TEAM}} are team-classified. So our list's CGIAR share of rice is {{RICE_ST_PCT_ANY_ROLE}} percent counting every role and {{RICE_ST_PCT_TEAM}} percent counting only checked roles.

<!-- @rice-link-stocktake:bn -->

<!-- @rice-link-compare -->
For the {{RICE_XT_ROWS}} rows of our list matched to a register variety, the two codings agree in kind on {{RICE_XT_SAME}}, but {{RICE_XT_SAME_NEITHER}} of those agree only because neither documents a link. They differ on {{RICE_XT_DIFFER}}, most often because the register codes a variety bred in Bangladesh from an IRRI parent as "CGIAR parent" while our list calls it direct development ({{RICE_XT_REG2_ST_DIRECT}} rows). Neither source is called wrong; a CGIAR share must always say which coding it uses.

<!-- @rice-link-compare:bn -->

<!-- @rice-breadth-title -->
Breadth: how many households grow each variety

<!-- @rice-breadth-title:bn -->

<!-- @rice-breadth -->
There is one dated, representative breadth estimate by DNA: SPIA's Boro survey of {{RICE_DNA_YEAR}}, with {{RICE_DNA_N_HH}} households. BRRI dhan29, approved in {{RICE_BR29_APPROVAL_YEAR}}, was on {{RICE_DNA_BR29}} percent of DNA-sampled Boro households' plots, {{RICE_BR29_AGE_2023}} years after approval (age reference: {{RICE_BR29_AGE_2023.year}}). BRRI dhan28 was on {{RICE_DNA_BR28}} percent.

<!-- @rice-breadth:bn -->

<!-- @rice-breadth-overtime -->
Breadth over time cannot be drawn yet. Earlier BIHS rounds asked farmers to name their rice variety, but the question, the plots covered and the code lists changed between rounds, so we mark the rounds "not comparable" and do not join them. A comparable series needs the same variety question asked of the same households in each round: BIHS module C2 (main variety of each sampled plot) repeated with an unchanged code list, or MIXTAPE 2026 section G1 (variety code for every plot), with DNA samples on a subset to check the names. One warning on G1: in the CAPI printable of 14 October 2026 most rice codes in the G1 variety list had been overwritten by other crops, so BRRI dhan28 and dhan29 could not be recorded there (the register's validation report and the CAPI review record it; see Files and methods at the foot of this page). Check the fielded version before relying on it.

<!-- @rice-breadth-overtime:bn -->

<!-- @rice-compare-title -->
Can BIHS 2015 and SPIA 2024 variety adoption be compared? Not directly

<!-- @rice-compare-title:bn -->

<!-- @rice-compare -->
The table lists, for each survey round, what the register's crosswalk reads from the farmer's variety answer. Three things change between rounds. The question: the BIHS rounds ask the variety of every rice plot in every season (module H1), while the SPIA 2024 shares in the ledger come from module C2, the main variety of the one plot sampled for DNA, with no season (SPIA 2024 also has a plot variety field, b2paddy_variety, which the ledger does not use). The code list: the same code number means different varieties in different rounds; code 28 is BRRI dhan29 in BIHS 2011-12, BIHS 2015 and SPIA 2024 but BRRI dhan28 in BIHS 2018-19, and SPIA 2024 inserted new codes, so codes must be matched by label, never by number. The weights: the shares in this ledger are unweighted shares of plot reports, not population estimates; SPIA's own published shares are weighted. So the rounds are marked "not comparable" and never joined by a line. A careful comparison would match varieties by label through the register crosswalk, restrict BIHS 2015 to Boro plots, apply each round's household weights and state that one round counts plots and the other households; that has not been done here.

<!-- @rice-compare:bn -->

<!-- @rice-areashare-title -->
BRRI dhan29 covered {{RICE_BR29_BORO_PEAK}} percent of Boro rice area at its peak in {{RICE_BR29_BORO_PEAK.year}}, by BRRI's survey

<!-- @rice-areashare-title:bn -->

<!-- @rice-areashare-sub -->
Area share by variety and season, {{RICE_BRRI_FIRST_YEAR}} to {{RICE_BRRI_LAST_YEAR}}. Search any variety; the chart opens on the few largest. Each season is a separate panel because the same field can be planted in more than one season.

<!-- @rice-areashare-sub:bn -->

<!-- @rice-areashare-caption -->
Area share is not breadth: it mixes how many farmers grow a variety with how much of their land they give it. The tables cover BRRI varieties only, so private hybrids and other developers' varieties are missing and the shares do not describe all rice; {{RICE_BRRI_NOT_IN_SERIES}} of the register's varieties never appear. A gap means no table was published for that season and year ({{RICE_BRRI_SEASON_YEARS_MISSING}} season-years) or the variety was not listed; it is never drawn as zero and never filled in. A falling share does not mean a variety disappeared. Every Boro value after {{RICE_BORO_SHIFT_AFTER}} carries a warning: the printed year headers may be shifted by one year. Grade C.

<!-- @rice-areashare-caption:bn -->

<!-- @rice-areashare-flag -->
Year may be shifted by one: BRRI's printed Boro header

<!-- @rice-areashare-flag:bn -->

<!-- @rice-areashare-source -->
Source: BRRI Agricultural Economics Division, adoption rate of BRRI varieties, via the rice register's area file; ledger rows BRRI-0001 to BRRI-{{RICE_BRRI_ROWS}}.

<!-- @rice-areashare-source:bn -->

<!-- @rice-turnover-title -->
BRRI dhan29 and dhan28 peaked at {{RICE_BR29_BORO_PEAK}} and {{RICE_BR28_BORO_PEAK}} percent of Boro area and still held {{RICE_BR29_BORO_LAST}} and {{RICE_BR28_BORO_LAST}} percent in {{RICE_BR29_BORO_LAST.year}} (a Boro year that may be shifted by one)

<!-- @rice-turnover-title:bn -->

<!-- @rice-turnover-sub -->
For each variety in the BRRI tables: the first year listed, the peak and the latest value. Markers only; no curve is fitted.

<!-- @rice-turnover-sub:bn -->

<!-- @rice-turnover-caption -->
"First listed" depends on which varieties BRRI chose to print, and the latest tables list many more varieties than earlier ones, so it is not the year farmers started. Not listed in the latest table is not the same as no longer grown. A variety's age depends on the reference year, which is stated beside each age. The {{RICE_BR29_BORO_LAST.year}} Boro values carry the year-shift warning.

<!-- @rice-turnover-caption:bn -->

<!-- @rice-bina-title -->
The most widely grown BINA variety in {{RICE_BINA_TOP_HA.year}} ({{RICE_BINA_TOP_HA.note}}) covered {{RICE_BINA_TOP_HA}} hectares in one season

<!-- @rice-bina-title:bn -->

<!-- @rice-bina-caption -->
BINA's figures, compiled from district extension offices, cover BINA's own varieties for {{RICE_BINA_RECORDS.year}} only ({{RICE_BINA_RECORDS}} variety-season records). They are a separate series and never share an axis with BRRI's. Hectares are seasonal hectares, not land area. In share terms the same variety covered {{RICE_BINA_TOP_SHARE}} percent of that season's national rice area. Grade C.

<!-- @rice-bina-caption:bn -->

<!-- @rice-stocktake-ha-title -->
The hectares on our list have no year, so we list them rather than plot them over time

<!-- @rice-stocktake-ha-title:bn -->

<!-- @rice-stocktake-ha -->
Our list records hectares for many rice varieties, by season, without saying which year they describe. They are shown as a table and never placed on a time axis or beside the BRRI and BINA series. From the MIXTAPE stocktake, the MIXTAPE list of innovations (BAU, Cornell, SPIA; draft of 20 September 2026), not yet validated.

<!-- @rice-stocktake-ha:bn -->

<!-- @rice-dna-title -->
On the same Boro plots, farmers' reports ({{RICE_SELF_CG_LOWER}} percent CGIAR-related) and DNA ({{RICE_DNA_CG_LOWER}} percent) are close: the report lies inside our 95 percent interval for the DNA figure

<!-- @rice-dna-title:bn -->

<!-- @rice-dna -->
Farmers may not know which variety they grow. Seed is saved, swapped and sold under familiar names, so a field called "BRRI dhan28" may hold something else. DNA fingerprinting reads the variety from the plant. SPIA did both on the same Boro plots in {{RICE_DNA_YEAR}}, which lets us compare them fairly.

<!-- @rice-dna:bn -->

<!-- @rice-dna-caption -->
The two shares differ by {{RICE_DNA_SELF_GAP}} percentage points. That gap is not large compared with the sampling error of the DNA estimate alone ({{RICE_DNA_CG_LOWER_SE}} points), and SPIA publishes no error for the difference, so we draw no conclusion about whether farmers over- or under-report. SPIA itself finds farmers fairly well informed overall, with some reporting newer varieties under the older, familiar names (PDF p.96). SPIA's Table 18 also prints self-reports and DNA results for some Aman varieties, but from different years and samples; those pairs are shown as a table and marked "not comparable".

<!-- @rice-dna-caption:bn -->

<!-- @rice-depth-title -->
Not yet measured: how much of their land households give a variety, how long they keep it, and what it changed

<!-- @rice-depth-title:bn -->

<!-- @rice-depth-empty -->
SPIA's DNA survey samples one plot per household, so it shows whether a household grows a variety on that plot, not how much of its land the variety covers, and no source follows a household's varieties from one year to the next. MIXTAPE 2026 asks both, the variety and planted area of every rice plot by season (section G1) and the first and last year a household grew each listed BRRI variety (module I5), but no results exist yet. Nor is there a DNA estimate for Aman or Aus, an area source that covers private hybrids, or a year on the hectares in our list. On what the varieties changed for farmers, SPIA lists one causal study for rice in Bangladesh, on stress-tolerant varieties, mainly Swarna-Sub1 (Michler et al., 2024); we have not yet read its findings or SPIA's rating from the study itself, so we report neither. Adoption numbers are not evidence of impact.

<!-- @rice-depth-empty:bn -->

<!-- @rice-files -->
- The rice causal study: ledger row SPIA-0266 (Michler et al., 2024, arXiv 2409.02201).
- The G1 code-list warning: register file 06_validation/crosswalk_report.md; CAPI review issue MX-123.
- MIXTAPE 2026 questions: G1_02 (area planted) with the variety code from code list 2, by plot and season; I5_06 (first year used), I5_07 (year stopped) and I5_08 (gaps in use).
- Survey rounds table: ledger rows from XW-0001 onward, read from the register's plot crosswalk.
- BRRI area tables: ledger rows starting BRRI-; BINA figures: rows starting BINA-.
- The guided story's text: content/story.md.

<!-- @rice-files:bn -->

<!-- @rice-story-title -->
How a rice variety reaches a farmer

<!-- @rice-story-title:bn -->

<!-- @rice-story-intro -->
One variety, BRRI dhan89, followed from the cross that made it to the code a survey uses for it.

<!-- @rice-story-intro:bn -->

<!-- @rice-list-title -->
All rice varieties

<!-- @rice-list-title:bn -->

<!-- @rice-list-sub -->
Every variety links to its record in the rice register, where each value opens its source document.

<!-- @rice-list-sub:bn -->

<!-- ============================== FISH ============================== -->

<!-- @fish-title -->
Fish

<!-- @fish-title:bn -->

<!-- @fish-question -->
Did fish farmers take up the improved strains from WorldFish and its partners?

<!-- @fish-question:bn -->

<!-- @fish-answer -->
Only a small share say they did: in SPIA's {{FISH_YEAR}} survey, {{FISH_G3_PCT}} percent of rohu-farming households bought G3 rohu fry and {{FISH_GIFT_PCT}} percent of tilapia-farming households bought GIFT tilapia fry, by their own report, and both are lower bounds.

<!-- @fish-answer:bn -->

<!-- @fish-op-chart-title -->
Households that bought the improved strain's fry, {{FISH_YEAR}}, by their own report

<!-- @fish-op-chart-title:bn -->

<!-- @fish-lead-note -->
Each bar is a share of the households farming that species (Table 22 base); the pale bar behind it is all of them. Self-reported, grade B; SPIA calls both lower bounds. The same purchases on a second base follow below.

<!-- @fish-lead-note:bn -->

<!-- @fish-twobases-title -->
The same purchases on two bases: all households farming the species (Table 22) and households that bought fingerlings (Table 26)

<!-- @fish-twobases-title:bn -->

<!-- @fish-levels -->
Fish evidence comes at three levels, shown separately and never added: hatcheries (which strains they hold and sell), fry and fingerlings (how many were produced or handed out), and households (who stocked the strain). Only the household level is adoption.

<!-- @fish-levels:bn -->

<!-- @fish-released-title -->
What was released or introduced

<!-- @fish-released-title:bn -->

<!-- @fish-released -->
The rice register's fish section lists {{FISH_REG_STRAINS}} improved strains with the government act or institute release behind each, including WorldFish's G3 rohu and BFRI's GIFT-derived tilapia. Our list has {{HOME_GROUP_Fish}} fish rows, some of them species rather than improved strains.

<!-- @fish-released:bn -->

<!-- @fish-link -->
CGIAR link: G3 rohu is a WorldFish strain, and GIFT tilapia comes from a WorldFish breeding programme run with BFRI (SPIA 2025, Table 3, PDF p.35). The register and our list each record the link in their own terms; both are shown side by side.

<!-- @fish-link:bn -->

<!-- @fish-hatchery-title -->
Hatcheries

<!-- @fish-hatchery-title:bn -->

<!-- @fish-hatchery -->
SPIA cites a study finding that tilapia multiplier hatcheries using elite germplasm rose from {{FISH_GIFT_HATCH_EARLY}} percent in {{FISH_GIFT_HATCH_EARLY.year}} to {{FISH_GIFT_HATCH_LATE}} percent in {{FISH_GIFT_HATCH_LATE.year}} (Rossignoli et al. 2021, cited at PDF p.42). These describe supply, not households, and the original method is not stated in SPIA's text, so they are grade Unknown.

<!-- @fish-hatchery:bn -->

<!-- @fish-breadth-title -->
Breadth: households that stocked the strain

<!-- @fish-breadth-title:bn -->

<!-- @fish-breadth -->
SPIA's {{FISH_YEAR}} survey gives {{FISH_G3_PCT}} percent of rohu-farming households buying G3 rohu, about {{FISH_G3_THOUSAND}} thousand households, and {{FISH_GIFT_PCT}} percent of tilapia-farming households buying GIFT, about {{FISH_GIFT_THOUSAND}} thousand (Table 22, PDF p.71). On a narrower base, households that bought any fingerlings, the shares are {{FISH_G3_PCT_T26}} and {{FISH_GIFT_PCT_T26}} percent (Table 26, PDF p.98). The executive summary gives G3 rohu "{{FISH_G3_EXEC}}" households (PDF p.14), which does not match Table 22. All three are shown with their pages; none is preferred silently.

<!-- @fish-breadth:bn -->

<!-- @fish-breadth-caveat -->
SPIA expects these numbers to undercount both strains: households are asked about the strain only if they bought fingerlings that year, and a strain's name does not always travel with the fish (PDF p.96). No DNA test of the fish was made.

<!-- @fish-breadth-caveat:bn -->

<!-- @fish-breadth-overtime -->
Breadth over time cannot be drawn for G3 rohu or GIFT: {{FISH_YEAR}} is the only survey round that asks about the strains. A series needs the strain question repeated: MIXTAPE 2026 asks the strain stocked in each pond and, in its aquaculture experience module, when the household first and last used it.

<!-- @fish-breadth-overtime:bn -->

<!-- @fish-depth-title -->
Not yet measured for G3 rohu and GIFT: how much of their stocking adopters give the strain, for how long, and what it changed

<!-- @fish-depth-title:bn -->

<!-- @fish-depth -->
The only depth estimate in the ledger is for small indigenous species raised with carp: of households raising them at one survey, {{FISH_SIS_RETAIN}} percent were still raising them at the next, on the same panel households ({{FISH_SIS_RETAIN.year}}, PDF p.72). For G3 rohu and GIFT there is one survey round that asks the strain, no DNA test of the fish and no measure of depth. Measuring it needs the quantity of each strain stocked per pond and the years of use, both in the MIXTAPE 2026 pond and aquaculture experience modules. SPIA lists one causal study of GIFT tilapia; we have not yet read its findings or rating, so we report neither. SPIA states that DNA fingerprinting in aquaculture is planned (PDF p.16).

<!-- @fish-depth:bn -->

<!-- @fish-files -->
Ledger rows: the small indigenous species retention is SPIA-0207 and the causal study of GIFT tilapia is SPIA-0269. In the MIXTAPE 2026 CAPI form the strain stocked in each pond is question l1_15n; the aquaculture experience module asks the years of experience with GIFT and G3 rohu. Pond shares come from the verified survey aggregates; the national values reproduce SPIA Figure 10.

<!-- @fish-files:bn -->

<!-- @fish-acts -->
Government acts on fish species and strains are listed in the rice register's fish section, with the quoted text of each act.

<!-- @fish-acts:bn -->

<!-- ============================== OTHER CROPS ============================== -->

<!-- @other-title -->
Other crops

<!-- @other-title:bn -->

<!-- @other-question -->
Do farmers growing wheat, lentil and other crops use CGIAR-related varieties?

<!-- @other-question:bn -->

<!-- @other-lead-title -->
Share of each crop's growers who reported a CGIAR-related variety, {year}

<!-- @other-lead-title:bn -->

<!-- @other-lead-note -->
Each bar has its own crop's growers as denominator, so bars are not shares of all farmers and cannot be added. Self-reported, grade B.

<!-- @other-lead-note:bn -->

<!-- @other-lead-withheld -->
withheld: fewer than ten households grew a CGIAR-related variety

<!-- @other-lead-withheld:bn -->

<!-- @other-scope -->
Wheat, maize, potato and sweet potato, lentil, chickpea and groundnut: {{OTH_ST_ROWS}} rows on our list.

<!-- @other-scope:bn -->

<!-- @other-answer -->
It depends on the crop. In SPIA's {{OTH_YEAR}} survey, by farmers' own reports, the share of growers using a CGIAR-related variety was {{OTH_WHEAT}} percent for wheat, {{OTH_LENTIL}} for lentil, {{OTH_GROUNDNUT}} for groundnut, {{OTH_POTATO}} for potato and {{OTH_MAIZE}} for maize; each share has its own crop's growers as denominator.

<!-- @other-answer:bn -->

<!-- @other-chart-caption -->
Each row has its own denominator: wheat growers are not maize growers, and a high share of a crop that few households grow is not a large number of households (SPIA prints the household counts beside the shares in Table 21). Self-reported (grade B), one survey round (SPIA 2025, Table 21, PDF p.70). Sweet potato and chickpea are not shown: fewer than ten households grew a CGIAR-related variety, and cells that small are withheld.

<!-- @other-chart-caption:bn -->

<!-- @other-wheat-dna -->
For wheat, SPIA also cites a DNA study of {{OTH_WHEAT_DNA.year}} that found {{OTH_WHEAT_DNA}} percent of samples CGIAR-related (Gade et al. 2021, cited at PDF p.68). It keeps grade A for its method, with the flag "{{OTH_WHEAT_DNA.note}}" printed beside the number wherever it appears. Its base is {{OTH_WHEAT_DNA.denominator}}, not a national sample, and SPIA did not collect it, so it sits in its own panel and is never on the same axis as the household shares.

<!-- @other-wheat-dna:bn -->

<!-- @other-breadth-overtime -->
Breadth over time cannot be drawn: {{OTH_YEAR}} is the only round with these variety questions in comparable form. MIXTAPE 2026 asks the variety of every plot for wheat, maize, potato, sweet potato, lentil, chickpea and groundnut.

<!-- @other-breadth-overtime:bn -->

<!-- @other-depth-title -->
Not yet measured for any of these crops: how much land a variety gets, how long households keep it, and, beyond one wheat trial, what it changed

<!-- @other-depth-title:bn -->

<!-- @other-depth -->
Every household figure on this page comes from one self-reported round. No national sample has a DNA estimate for these crops, and for sweet potato and chickpea too few households grew a CGIAR-related variety to show. Depth needs the planted area by variety on every plot and the years of use for named varieties, both asked in the MIXTAPE 2026 survey. Of SPIA's causal studies, the wheat trial is drawn in the wheat section above; the lentil study publishes no estimate, sample or design, and we have not found the underlying study, so no number is shown.

<!-- @other-depth:bn -->

<!-- @other-files -->
MIXTAPE 2026 section G1 asks the variety of every plot (code lists 3 to 9) and the planted area (G1_02 with the variety code); years of use for named varieties are in module I5. Ledger rows: SPIA lists causal studies of blast-resistant wheat, BARI Gom 33 (SPIA-0268), and of early-maturing lentil varieties (SPIA-0267); the impact rows are IMP-0001 to IMP-0004, in the table under the wheat chart and on the Evidence page.

<!-- @other-files:bn -->

<!-- @other-wheat-trial-title-sig -->
Free seed of blast-resistant wheat raised its adoption; the author reports plot revenue about {rp} percent lower, significant at the {lvl} percent level in one specification ({spec}: {est}, standard error {se}), while the estimates drawn for profit and revenue are within two standard errors of zero

<!-- @other-wheat-trial-title-sig:bn -->


<!-- ============================== MECHANIZATION AND PRACTICES ============================== -->

<!-- @mech-title -->
Mechanization and practices

<!-- @mech-title:bn -->

<!-- @mech-question -->
Do Bangladesh's farmers use machines, and do they own them?

<!-- @mech-question:bn -->

<!-- @mech-lead-title -->
Two-wheel power tiller: share of households that used one and share that owned one, by survey round

<!-- @mech-lead-title:bn -->

<!-- @mech-lead-note -->
Use is a share of crop households, and in {last} of households in the SPIA round linked to the {panel} panel; ownership is a share of all agricultural households. Different questions and bases, so the gap is not the share that hire one. The other machines follow below.

<!-- @mech-lead-note:bn -->

<!-- @mech-scope -->
Machines, natural resource management practices and cross-cutting programmes: {{MECH_ST_ROWS}} rows on our list.

<!-- @mech-scope:bn -->

<!-- @mech-answer -->
Most use one and almost none own one: in {year}, {use} percent of crop-growing households in the SPIA round linked to the earlier panel used a two-wheel power tiller, while {own} percent of all agricultural households owned one.

<!-- @mech-answer:bn -->

<!-- @mech-answer-more -->
SPIA does not count tillers as CGIAR reach. Of the practices SPIA does count, {{MECH_AWD_ONE}} percent of irrigating rice households dried at least one Boro plot in the way SPIA counts as AWD, and SPIA itself calls that link to CGIAR weak or contested.

<!-- @mech-answer-more:bn -->

<!-- @mech-partial-title -->
Partial adoption, with AWD as the example

<!-- @mech-partial-title:bn -->

<!-- @mech-partial -->
Many practices are used on some plots and not others. SPIA counts a household as practising AWD if it let at least one irrigated Boro plot dry for {{MECH_AWD_DAYS}} days or more: {{MECH_AWD_ONE}} percent did so on at least one plot and {{MECH_AWD_ALL}} percent on all their plots (Table 24, PDF p.78). Both numbers are shown, labelled; the gap between them is partial adoption.

<!-- @mech-partial:bn -->

<!-- @mech-awd-caveat -->
SPIA's definition is not IRRI's. IRRI's method uses a perforated pipe to watch the water level. In SPIA's words, at {{MECH_AWD_PIPE_WORDS.note}}: "{{MECH_AWD_PIPE_WORDS}}" Elsewhere SPIA writes that "farmers who use the pipe represent a small subset of those who report drying their plots" (PDF p.77), so we print SPIA's sentences rather than a count. {{MECH_AWD_PIPES_DIST}} pipes were distributed in {{MECH_AWD_PIPES_DIST.year}} (PDF p.43, grade D, dissemination). Fields also dry for reasons unrelated to AWD, such as pump failure, and SPIA writes that the link back to CGIAR's promotion of AWD is not clear (PDF p.97), so every AWD number here carries the flag "weak or contested CGIAR link".

<!-- @mech-awd-caveat:bn -->

<!-- @mech-afp -->
The two denominators are worded differently and we have not checked the question wording across rounds, so the rise in the chart is SPIA's comparison, not ours (PDF p.80 and Table 25, PDF p.85).

<!-- @mech-afp:bn -->

<!-- @mech-other-machines -->
Two-wheeled mechanical reapers were used by {{MECH_REAPER}} percent of rice, wheat or jute households in {{MECH_REAPER.year}} (SPIA counts them in its upper bound only). Decision-support apps such as Rice Crop Manager were used by almost no sampled households (PDF p.78).

<!-- @mech-other-machines:bn -->

<!-- @mech-dissemination-note -->
Project counts of pumps sold, service providers set up or farmers trained are dissemination. They are shown under the dissemination stage with grade D and never as adoption.

<!-- @mech-dissemination-note:bn -->

<!-- @mech-depth-title -->
Not yet measured: how long households keep a machine or practice, on how much of their land, and what it changed

<!-- @mech-depth-title:bn -->

<!-- @mech-depth -->
Beyond the AWD plot shares, no source we hold measures depth or persistence for any machine or practice, and no causal study of these practices in Bangladesh is in the ledger. Machine ownership in the latest round comes from a new equipment roster, and the cross-cutting programmes have no reach estimate at all. The MIXTAPE 2026 survey asks, for AWD, axial flow pumps and reapers among others, whether the household uses it now, the year it first used it and the year it stopped, and records the irrigation method on each plot; the questionnaire items are listed under Files and methods.

<!-- @mech-depth:bn -->

<!-- @mech-files -->
MIXTAPE 2026 module I5 covers AWD (item 62), axial flow pumps (item 28) and reapers (item 32); the questions are I5_03, I5_06 and I5_07. Section G1 records the irrigation method for each plot (G1_15). Machine values come from the verified survey aggregates; AWD and pump rows from SPIA's tables, each listed with its ledger row in the tables on this page. In the dissemination table, a count that SPIA prints and the stocktake also records is shown once with both ledger rows. Two of the stocktake's counts (ledger rows STA-0221 and STA-0222) are stored in a field the stocktake labels hectares, under the Aus season; the values are counts of farmers and of service providers, and are shown here as such.

<!-- @mech-files:bn -->

<!-- @mech-crosscutting -->
Cross-cutting programmes (nutrition, gender, social protection) have no reach estimate in any source we hold.

<!-- @mech-crosscutting:bn -->

<!-- ============================== revision of 9 December 2026: Fish, Mechanization, Other crops, impact, home measurement ============================== -->
<!-- Words in {braces} are filled by the page code from the data files at run time (SB.tpl); they are never typed. -->

<!-- @fish-tl-title -->
The register dates {dated} of {n} fish strain entries, and {wf} of the dated ones are WorldFish lines or germplasm events

<!-- @fish-tl-title:bn -->

<!-- @fish-tl-caveat -->
A date here is the register's release or event date, sometimes year-only or from one source; it is not the year farmers first stocked the strain.

<!-- @fish-tl-caveat:bn -->

<!-- @fish-lv-title -->
Improved fish germplasm is documented at three levels that cannot be added up: hatcheries, project fry and households, and the household level rests on the {year} round alone

<!-- @fish-lv-title:bn -->

<!-- @fish-lv-caveat -->
Each row answers a different question about a different population, so the values keep their own unit, year and grade and are never compared; only the household rows are adoption.

<!-- @fish-lv-caveat:bn -->

<!-- @fish-lv-expert -->
Expert estimate from the stakeholder workshop recorded in our list, kept apart and never plotted with survey values:

<!-- @fish-lv-expert:bn -->

<!-- @fish-map-title -->
Pond farming fell from {pf} to {pl} percent of agricultural households between {first} and {last}, a fall of {zr} standard errors; it was lower in {lowtxt} divisions, {divtxt}

<!-- @fish-map-title:bn -->

<!-- @fish-map-div-within -->
but within sampling error in each

<!-- @fish-map-div-within:bn -->

<!-- @fish-map-div-some -->
but distinguishable from no change in at most {nsig} of them

<!-- @fish-map-div-some:bn -->

<!-- @fish-g3-title -->
SPIA's report gives the households G3 rohu reached in {year} as {tbl_a} thousand (Table 22), {tbl_b} thousand (Table 26){same} and {exec} thousand (executive summary)

<!-- @fish-g3-title:bn -->

<!-- @fish-g3-same -->
, the Table 22 figure rounded to millions

<!-- @fish-g3-same:bn -->

<!-- @fish-map-sub -->
Share of agricultural households operating at least one pond, by division, in each survey round. One shared set of colour classes for every round; hatched cells have no estimate. Districts are available for reference only.

<!-- @fish-map-sub:bn -->

<!-- @fish-map-caveat -->
Rounds are separate samples, each with its own weights, so no line joins them; the latest round asks about ponds in SPIA's water-body roster rather than the BIHS pond roster, so part of any step into it may be the questionnaire.

<!-- @fish-map-caveat:bn -->

<!-- @fish-map-source -->
Source: BIHS household surveys and the SPIA-BIHS round, weighted shares on SPIA's agricultural frame (crop or pond households); the national values reproduce SPIA Figure 10.

<!-- @fish-map-source:bn -->

<!-- @fish-sp-title -->
Tilapia stayed between {tlo} and {thi} percent of agricultural households in every round

<!-- @fish-sp-title:bn -->

<!-- @fish-sp-caveat -->
Tilapia here is the species, never GIFT: no survey round before {last} asks which strain a pond was stocked with.

<!-- @fish-sp-caveat:bn -->

<!-- @fish-transitions-title -->
Who started, kept or stopped fish farming is not drawn

<!-- @fish-transitions-title:bn -->

<!-- @fish-transitions -->
The same households were visited in several rounds, so a chart of who started, kept or stopped pond farming is tempting. It is not shown. Raw counts of panel households are not weighted for the households that left the panel, so a flow chart of them would read as national movement when it is not. It needs weighted, attrition-adjusted aggregates, which have not been built.

<!-- @fish-transitions:bn -->

<!-- @mech-own-title -->
No machine was owned by more than {omax} percent of agricultural households in any round, while at least {umin} percent of crop households used a two-wheel tiller in {cmprounds}

<!-- @mech-own-title:bn -->

<!-- @mech-own-sub -->
Each machine and round has two labelled lanes: use (dot) above, ownership (square) below. Use is a share of crop households in {userounds}, and in {last} of households in the SPIA round linked to the {panel} panel; ownership is a share of all agricultural households.

<!-- @mech-own-sub:bn -->

<!-- @mech-own-caveat -->
Use and ownership come from different questions with different denominators, so the gap between them is not the share of households that hire a machine. In {year} the tiller use item is "{item}", which SPIA recodes to a two-wheel power tiller.

<!-- @mech-own-caveat:bn -->

<!-- @mech-awd-title -->
{one} percent of irrigating rice households dried at least one Boro plot in {year}, {all} percent dried all of them, and no household reported the IRRI pipe

<!-- @mech-awd-title:bn -->

<!-- @other-crops-intro -->
Each crop is shown with the evidence that exists for it. Where a household survey measured use, that comes first. Where none did, the crop shows only its history on our list, a separate list of what was released, not what farmers grew.

<!-- @other-crops-intro:bn -->

<!-- @other-kinds -->
Four kinds of evidence are kept apart on this page: what breeders aimed for (the traits a release description states), what trials measured, what farmers grew (household surveys) and what it changed on their farms (causal studies). A stated trait is not a trial result, and a trial result is not a farm outcome.

<!-- @other-kinds:bn -->

<!-- @other-hist-title -->
{n} rows on our list, {dated} of them with a year; the decades below count releases listed, not adoption

<!-- @other-hist-title:bn -->

<!-- @other-noadopt -->
No household survey we hold measures use of improved {crop} varieties, so no adoption is shown for it.

<!-- @other-noadopt:bn -->

<!-- @other-traits -->
Stated traits, from the release descriptions in our list (what breeders aimed for, not what farmers got):

<!-- @other-traits:bn -->

<!-- @other-wheat-trial-title -->
Free seed of blast-resistant wheat raised its adoption, but the trial's estimates for plot profit ({p}) and revenue ({r}) are both within two standard errors of zero

<!-- @other-wheat-trial-title:bn -->

<!-- @other-wheat-trial-caveat -->
A randomized trial reported in a working paper that has not been peer reviewed; it measures free distribution in study villages in years without a blast outbreak, not the variety's value everywhere.

<!-- @other-wheat-trial-caveat:bn -->

<!-- @evidence-impact-title -->
What difference it made: the causal studies, one row per study and outcome

<!-- @evidence-impact-title:bn -->

<!-- @evidence-impact-intro -->
Causal estimates only, each with its design, its interval where the study reports a standard error, and SPIA's rating where SPIA publishes one. Null and harmful results are shown like any other. Estimates are never pooled: each study measures a different outcome of a different innovation in a different place. Descriptive results, such as the share of farmers using a variety, are on the sector pages and in the ledger, never in this table.

<!-- @evidence-impact-intro:bn -->

<!-- @evidence-impact-chart-title -->
Both wheat trial estimates drawn here include zero within two standard errors: plot profit {p} and revenue {r} log points; in another specification the author reports the revenue decrease as significant

<!-- @evidence-impact-chart-title:bn -->

<!-- @evidence-impact-caveat -->
Bars are the estimate plus and minus two standard errors, drawn only where the study reports a standard error; outcomes in other units, or with no estimate, are in the table and never on this axis.

<!-- @evidence-impact-caveat:bn -->

<!-- @evidence-impact-listed -->
SPIA also lists {k} causal studies whose findings we have not read; they are named here with no result, because none has been transcribed.

<!-- @evidence-impact-listed:bn -->

<!-- @home-found-3-title -->
In {year}, {conflict} percent of rice-growing households called a plot hybrid whose variety code names a non-hybrid variety

<!-- @home-found-3-title:bn -->

<!-- @home-found-3-denominator -->
Share of households in SPIA's agricultural frame with a rice plot in any season, SPIA-BIHS survey, {year} ({n} households); the same households answering two questions about the same plots.

<!-- @home-found-3-denominator:bn -->

<!-- @home-found-3-why -->
Why it matters: an adoption figure depends on the question that produced it. By the farmers' own answer {self} percent grew a hybrid; read through the variety codes the share lies between {lo} and {hi} percent, because the codes of many plots cannot be resolved. The clash on the plots whose code is known is the part the data identify.

<!-- @home-found-3-why:bn -->

<!-- @home-found-3-caveat -->
The code-based share is a range, not a point: its lower end counts only codes that name a hybrid, its upper end adds every plot whose variety could not be identified ({unres} percent of households had one). The farmers' {self} percent lies inside that range. Paired on the same households, the answer exceeds the lower end by {diff} points (standard error {dse}).

<!-- @home-found-3-caveat:bn -->

<!-- @home-found-3-link -->
How each measure is built is under Files and methods. Machines show the same lesson from another side: [use against ownership, round by round](#mech-machines).

<!-- @home-found-3-link:bn -->


<!-- ============================== POLICIES ============================== -->

<!-- @pol-title -->
Policies

<!-- @pol-title:bn -->

<!-- @pol-question -->
How far did policies reach households, and did CGIAR shape them?

<!-- @pol-question:bn -->

<!-- @pol-lead-title -->
What we can say about the {n} policy rows we collected

<!-- @pol-lead-title:bn -->

<!-- @pol-lead-note -->
One scale for every bar: policy rows on our list. A dashed outline means nothing found yet, not a measured zero. Influence is the list's claim, not checked.

<!-- @pol-lead-note:bn -->

<!-- @pol-answer -->
We cannot measure this yet: no source measures how far any policy reached households.

<!-- @pol-answer:bn -->

<!-- @pol-intro -->
We collected {{HOME_N_POLICIES}} policy rows ({{POL_DISTINCT_TITLES}} distinct titles), counted separately from innovations. SPIA's workbook lists {{POL_SPIA_ROWS}} policy rows; {{POL_SPIA_TITLE_MATCHED}} of them have an identically titled row on our list. SPIA's report gives two different totals, which we have not reconciled.

<!-- @pol-intro:bn -->

<!-- @pol-claimed -->
Each row says which CGIAR research is claimed to have influenced the policy. On this site that influence is always written "claimed" until a source we have read supports it. {{POL_WITH_INFLUENCE}} rows state a claimed influence; {{POL_WITH_LINK}} cite a web source in their impact field, which we have not yet read. A claim of influence is not evidence that CGIAR caused the policy.

<!-- @pol-claimed:bn -->

<!-- @pol-status -->
Status as our list records it: implemented or in effect {{POL_STATUS_Implemented_in_effect}}, ongoing {{POL_STATUS_Ongoing}}, pilot or planned {{POL_STATUS_Pilot_planned}}, other {{POL_STATUS_Other}}, not stated {{POL_STATUS_Not_stated}}.

<!-- @pol-status:bn -->

<!-- @pol-columns -->
Columns: title; body that adopted it; status; CGIAR centres named; CGIAR influence (claimed); evidence for the claim (source, or "not yet read").

<!-- @pol-columns:bn -->

<!-- @pol-breadth -->
Breadth and depth: we have not found a household survey question that would measure the reach of a policy. Administrative records of each policy's implementation, such as programme rolls by district and year, would be the place to start.

<!-- @pol-breadth:bn -->

<!-- @bothways-title -->
Could this overstate or understate CGIAR's reach?

<!-- @bothways-title:bn -->

<!-- @rice-bothways -->
- **The case that it overstates.** SPIA's methods chapter says that, because IRRI and BRRI have worked together for decades, every BRRI variety it lists counts as CGIAR-related (PDF p.27); its lower bound for Boro instead uses parentage (PDF p.32). The register codes each BRRI variety from its pedigree: of {{RICE_REG_N_BRRI}} BRRI varieties, {{RICE_REG_N_BRRI_CODE12}} have a CGIAR line or ancestor and {{RICE_REG_N_BRRI_CODE4}} have a known pedigree with no CGIAR element. None of those is among the varieties SPIA names in its Aman table, but whether any sits inside SPIA's aggregate self-reported shares cannot be told from the report, and we have not recomputed them. The register's code 2 also counts a distant ancestor the same as a parent, and the BIHS plot shares are unweighted.
- **The case that it understates.** Varieties whose pedigree is unknown ({{RICE_REG_PCT_CODE5}} percent of the register, most of them private hybrids) are never counted as linked, although some may have CGIAR parents. SPIA puts lines taken from the INGER evaluation network only in its upper bound (PDF p.58). The DNA test covers Boro alone, and BRRI's area tables leave out every private hybrid.
- **What the page can and cannot say.** Both cases change who is counted, not SPIA's DNA lower bound for the Boro plots tested, which rests on parentage. Neither case can be sized from the sources we hold.

<!-- @rice-bothways:bn -->

<!-- @fish-bothways -->
- **The case that it overstates.** The household names the strain it bought; no DNA test checks that the fish were G3 rohu or GIFT. SPIA's executive summary gives a higher G3 rohu figure than its Tables 22 and 26, so the higher one should not be quoted alone.
- **The case that it understates.** SPIA calls its household figures a conservative lower bound: only households that bought fingerlings that year are asked, and the strain's name does not always travel with the fish (PDF p.70 and p.96). Hatchery figures describe supply and are not counted as households at all.
- **What the page can and cannot say.** The two pulls go in opposite directions and neither is sized. The shares are best read as SPIA's count of households that bought and named the strain in one year.

<!-- @fish-bothways:bn -->

<!-- @other-bothways -->
- **The case that it overstates.** The wheat DNA figure comes from a regional study, not a national sample, and SPIA did not collect it. Each crop share has its own growers as denominator, and SPIA notes that each of these crops is grown by a small fraction of agricultural households, far fewer than grow rice (PDF p.27): a high share is not a large number of households.
- **The case that it understates.** Sweet potato and chickpea are withheld because too few households grew a CGIAR-related variety to show, and no national DNA check exists for any of these crops. We found no stronger case: SPIA cites evidence that lentil self-reports are accurate (PDF p.27).
- **What the page can and cannot say.** One self-reported round, with a fair case that the headline crop shares are read too large if quoted without their denominators.

<!-- @other-bothways:bn -->

<!-- @mech-bothways -->
- **The case that it overstates.** SPIA's AWD counts any irrigated Boro plot left dry for {{MECH_AWD_DAYS}} days or more, not IRRI's pipe method; fields also dry when pumps fail; and SPIA writes that the link to CGIAR is not clear (PDF p.97). Pump and reaper use is national use, not CGIAR's share of it.
- **The case that it understates.** SPIA keeps pumps and reapers out of its lower bound because CGIAR was one of several actors promoting them, even where it acknowledges a CGIAR role in their design or dissemination (PDF p.32). The lower bound therefore gives CGIAR none of that credit.
- **What the page can and cannot say.** Use levels are measured; CGIAR's share of them is not, in either direction.

<!-- @mech-bothways:bn -->

<!-- @pol-bothways -->
- **The case that it overstates.** Every influence on this page is claimed in our list and has not been checked against a source we have read.
- **The case that it understates.** Neither list is complete: SPIA's workbook has {{POL_SPIA_ROWS}} policy rows and only {{POL_SPIA_TITLE_MATCHED}} have an identically titled row on our list. No policy's reach to households is measured, so none is counted at all.
- **What the page can and cannot say.** The number of rows is a count of claims, not of policies CGIAR shaped.

<!-- @pol-bothways:bn -->

<!-- ============================== EXPLORE ALL ============================== -->

<!-- @explore-title -->
Explore all

<!-- @explore-title:bn -->

<!-- @explore-question -->
What did we collect?

<!-- @explore-question:bn -->

<!-- @explore-answer -->
Every innovation and policy we collected, with every field as recorded: search and filter them below, or select a sector in the chart to list its rows.

<!-- @explore-answer:bn -->

<!-- @explore-lead-title -->
{top} has the most innovations on our list, {topn} of {n}; select a sector to list its rows

<!-- @explore-lead-title:bn -->

<!-- @explore-lead-note -->
Rows on our list by sector. A count of listed innovations, not of their importance or their reach. Policies are a separate list and are not among these bars.

<!-- @explore-lead-note:bn -->

<!-- @explore-intro -->
Every record we collected, {{HOME_N_INNOVATIONS}} innovations and {{HOME_N_POLICIES}} policies, with every field as our list holds it. Values are shown exactly as recorded, including the list's own flags and uncertainty labels. Where a rice row is matched to the register, the register's values appear beside it; where they disagree, both are shown and neither is called wrong.

<!-- @explore-intro:bn -->

<!-- @explore-search -->
Search names, developers, breeding lines and traits

<!-- @explore-search:bn -->

<!-- @explore-more-filters -->
More filters

<!-- @explore-more-filters:bn -->

<!-- @explore-empty -->
No record matches these filters.

<!-- @explore-empty:bn -->

<!-- @explore-field-blank -->
not recorded

<!-- @explore-field-blank:bn -->

<!-- ============================== EVIDENCE ============================== -->

<!-- @evidence-title -->
Evidence

<!-- @evidence-title:bn -->

<!-- @evidence-question -->
Where does each number come from, and how sure is it?

<!-- @evidence-question:bn -->

<!-- @evidence-lead-title -->
Most of the {{EV_LEDGER_ROWS}} estimates in our ledger are institute area figures (grade C); {{EV_GRADE_A}} are DNA or direct measurements (grade A)

<!-- @evidence-lead-title:bn -->

<!-- @evidence-intro -->
Every number on this site traces to a row of our evidence ledger. It holds {{EV_LEDGER_ROWS}} reach estimates, one row each, with the source, page, exact quotation, method, denominator, year and grade.

<!-- @evidence-intro:bn -->

<!-- @evidence-ledger -->
By grade: A {{EV_GRADE_A}}, B {{EV_GRADE_B}}, C {{EV_GRADE_C}}, D {{EV_GRADE_D}}, Unknown {{EV_GRADE_Unknown}}, plus {{EV_IMPACT_STUDIES}} SPIA-listed impact studies (unrated listing rows) and {{EV_IMPACT_READ_ROWS}} impact results read from {{EV_IMPACT_READ_STUDIES}} of them, each graded with SPIA's own rating. Most grade C rows are BRRI's area tables, one row per variety, season and year. Estimates made by different methods are never averaged or joined by a line, and households are never added across innovations or seasons, because the same household appears more than once.

<!-- @evidence-ledger:bn -->

<!-- @evidence-headline -->
Every number printed on the pages is listed in the table below, each with the script line that computes it and the ledger rows or counted list behind it. None is typed by hand.

<!-- @evidence-headline:bn -->

<!-- @evidence-reproduction -->
Before publishing any estimate of our own from the survey data, we reproduced one of SPIA's: the share of DNA-sampled Boro households growing a CGIAR-related variety, {{RICE_DNA_CG_LOWER}} percent, reproduced from the microdata with a design-based standard error of {{RICE_DNA_CG_LOWER_SE}} points (the reproduction row is listed under Files and methods).

<!-- @evidence-reproduction:bn -->

<!-- @evidence-reconcile -->
SPIA's 2025 study lists {{HOME_SPIA_ITEMS}} innovations linked to CGIAR research in Bangladesh in {{HOME_SPIA_ITEMS.year}}, mostly groups of varieties that share a trait, and surveyed {{HOME_SPIA_PRIORITISED_PRINTED}} of them. Our list has {{HOME_N_INNOVATIONS}} varieties and technologies one by one, from every developer and not only CGIAR, so the two counts measure different things and are never compared as totals. Matching names exactly links {{HOME_SPIA_LINKED_STOCKTAKE_ROWS}} rows of our list to SPIA's items; these cannot be summed back to SPIA's count, because SPIA's groups overlap. Two of SPIA's own counts do not add up in its workbook, and we report them rather than resolve them.

<!-- @evidence-reconcile:bn -->

<!-- @evidence-methods -->
Rules this site follows: no interpolation, so gaps stay gaps; no percentage without a denominator and a year; no comparison between survey rounds until question, sample and codes are checked, otherwise "not comparable"; no cell under ten households published; no household rows or locations published; dissemination never shown as adoption; grade C and D always labelled.

<!-- @evidence-methods:bn -->

<!-- @evidence-downloads -->
Downloads of SPIA-derived and register data are listed here. Stocktake data are not included in any download: the stocktake is an unpublished draft without a licence, and it will be added only with its authors' written permission.

<!-- @evidence-downloads:bn -->

<!-- @evidence-grades-link -->
[What the grades mean](#def-grades)

<!-- @evidence-grades-link:bn -->
