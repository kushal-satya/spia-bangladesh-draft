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
From the MIXTAPE stocktake (BAU, Cornell, SPIA). Draft of 20 September 2026, not yet validated.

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
Sources: SPIA, Bangladesh Study 2025: Updating the Green Revolution (Singla et al. 2025); the Bangladesh Rice Variety Register; the MIXTAPE stocktake (draft, unpublished); BRRI and BINA area tables. Every number on this site has a row in the evidence ledger or comes from a counted list; select a number to see its source. Stocktake data are excluded from every download unless the stocktake authors give written permission.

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
The MIXTAPE stocktake lists {{HOME_N_INNOVATIONS}} agricultural innovations in Bangladesh, but reach has been measured for few of them: only {{HOME_N_DATED_SURVEY}} have a dated household survey or DNA estimate of their own.

<!-- @home-opening:bn -->

<!-- @home-dek -->
Which farming innovations exist in Bangladesh, which have a documented link to CGIAR (the international agricultural research centres whose impact SPIA, CGIAR's Standing Panel on Impact Assessment, evaluates), and what evidence shows how far each reached.

<!-- @home-dek:bn -->

<!-- @home-universe-title -->
{{HOME_N_INNOVATIONS}} innovations, one mark each

<!-- @home-universe-title:bn -->

<!-- @home-universe-sub -->
Each mark is one variety, fish strain, machine or practice in the stocktake, from any developer: public institutes, companies, NGOs and CGIAR. Regroup the same marks to see how the number shrinks from "exists" to "measured". No mark is added or removed when you regroup.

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
{{HOME_N_ANY_ROLE}} innovations carry a CGIAR role in the stocktake, but {{HOME_N_PROPOSED}} of those roles are proposed and not yet checked; {{HOME_N_TEAM}} are classified by the stocktake team. {{HOME_N_NONE}} have no link identified, which does not mean none exists.

<!-- @home-universe-caption-link:bn -->

<!-- @home-universe-caption-decade -->
{{HOME_DECADE_2010s}} listed innovations date from the 2010s; {{HOME_N_YEAR_UNKNOWN}} have no year and sit in their own group. The year is the stocktake's year field, which is a release year for most rows but a first-adoption year for some. Recent decades are better documented, so more marks in a decade does not mean faster innovation.

<!-- @home-universe-caption-decade:bn -->

<!-- @home-universe-caption-reach -->
{{HOME_REACH_CLASS_7}} of the {{HOME_N_INNOVATIONS}} innovations have no reach estimate of their own. {{HOME_REACH_CLASS_1}} have a dated survey or DNA estimate (for {{HOME_N_DATED_SURVEY_XW_ONLY}} of them only an unweighted share of plot reports in a BIHS round, not a population estimate), {{HOME_REACH_CLASS_2}} a dated institute area series, {{HOME_REACH_CLASS_3}} only hectares with no year, {{HOME_REACH_CLASS_4}} only an expert or project estimate, {{HOME_REACH_CLASS_5}} only a number whose method is not stated, and {{HOME_REACH_CLASS_6}} only evidence of dissemination. Having no estimate does not mean an innovation reached no one.

<!-- @home-universe-caption-reach:bn -->

<!-- @home-reach-class-1 -->
Household survey or DNA estimate, dated (grade A or B)

<!-- @home-reach-class-1:bn -->

<!-- @home-reach-class-2 -->
Institute area series, dated (grade C)

<!-- @home-reach-class-2:bn -->

<!-- @home-reach-class-3 -->
Hectares with no year (grade C, not used over time)

<!-- @home-reach-class-3:bn -->

<!-- @home-reach-class-4 -->
Expert or project estimate only (grade D)

<!-- @home-reach-class-4:bn -->

<!-- @home-reach-class-5 -->
Method or source not established (grade Unknown)

<!-- @home-reach-class-5:bn -->

<!-- @home-reach-class-6 -->
Dissemination or availability only

<!-- @home-reach-class-6:bn -->

<!-- @home-reach-class-7 -->
No estimate found

<!-- @home-reach-class-7:bn -->

<!-- @home-universe-cluster-note -->
{{HOME_N_SPIA_CLUSTER_ONLY}} of the innovations without an estimate of their own belong to a group that SPIA did measure, such as all salt-tolerant rice. A group estimate is shown on the group, not on each member, because it is not the reach of any single variety.

<!-- @home-universe-cluster-note:bn -->

<!-- @home-policies-beside -->
{{HOME_N_POLICIES}} policy rows sit beside the innovations and are counted separately. They are never added to the {{HOME_N_INNOVATIONS}}.

<!-- @home-policies-beside:bn -->

<!-- @home-reconcile-title -->
Why SPIA counts {{HOME_SPIA_ITEMS}} and the stocktake {{HOME_N_INNOVATIONS}}

<!-- @home-reconcile-title:bn -->

<!-- @home-reconcile -->
SPIA's 2025 study lists {{HOME_SPIA_ITEMS}} innovations linked to CGIAR research in Bangladesh in {{HOME_SPIA_ITEMS.year}}, mostly groups of varieties that share a trait, and surveyed {{HOME_SPIA_PRIORITISED_PRINTED}} of them. The stocktake lists {{HOME_N_INNOVATIONS}} varieties and technologies one by one, from every developer and not only CGIAR, so the two counts measure different things and are never compared as totals.

<!-- @home-reconcile:bn -->

<!-- @home-reconcile-more -->
[How the two lists line up, item by item](#evidence-reconcile)

<!-- @home-reconcile-more:bn -->

<!-- @home-whatcounts-title -->
What counts?

<!-- @home-whatcounts-title:bn -->

<!-- @home-whatcounts-innovation -->
**An innovation** is one thing a farmer can take up: a variety, a fish strain, a machine or a practice. Example: alternate wetting and drying, a way of irrigating rice in which the field is left to dry between waterings, is one innovation (stocktake 799; SPIA item 54).

<!-- @home-whatcounts-innovation:bn -->

<!-- @home-whatcounts-link -->
**A CGIAR link** is a documented connection to CGIAR work, never proof that CGIAR caused anything. Example: one parent of the rice variety BRRI dhan89 is a wild rice accession, IRGC {{STORY_IRGC}}, from the genebank of IRRI, a CGIAR centre; the register therefore codes BRRI dhan89 as having a CGIAR parent ([register record](https://kushal-satya.github.io/bgd-rice-variety-register/#RICE-BRRI_DHAN89); minutes of National Seed Board meeting {{STORY_NSB_MEETING}}, p.2).

<!-- @home-whatcounts-link:bn -->

<!-- @home-whatcounts-reach -->
**Reach** is how many households use an innovation, at a stated time, measured in a stated way. Example: in {{FISH_YEAR}}, {{FISH_G3_PCT}} percent of households farming rohu said they had bought fry of the improved G3 rohu strain in the past year (SPIA 2025, Table 22, PDF p.71; ledger row SPIA-0192). That is a lower bound, because the strain is asked only of households that bought fry that year.

<!-- @home-whatcounts-reach:bn -->

<!-- @home-map-title -->
Reach is measured mostly as adoption at one point in time; {{HOME_MAP_CELLS_EMPTY}} of {{HOME_MAP_CELLS}} cells have no estimate

<!-- @home-map-title:bn -->

<!-- @home-map-sub -->
Sectors down the side, stages of reach across. Each cell gives the number of innovations with at least one dated estimate at that stage, then how many more rest only on undated values, and the best grade among them. Select a cell to see the estimates.

<!-- @home-map-sub:bn -->

<!-- @home-map-empty -->
no estimate found

<!-- @home-map-empty:bn -->

<!-- @home-map-caption -->
A cell counts innovations by their id in each source, and the same variety can carry an id in SPIA's list, the register and the stocktake, so a count is an upper bound on distinct innovations, and it is never a share of the innovations listed in the first column. Values with no year, such as most stocktake hectares, are counted apart because they cannot show when anything was reached. The best grade is the strongest single estimate in the cell, not the typical one; where it comes from a regional study, the best grade in national samples is given too. The released column lists what was released; it is not a measure of reach. An empty cell means no one has published an estimate that we have found, not that the innovation failed. Impact studies are rated separately, with SPIA's own rating where we have read the result.

<!-- @home-map-caption:bn -->

<!-- @home-map-use -->
Read the empty cells as a list of what to measure next.

<!-- @home-map-use:bn -->

<!-- @home-findings-title -->
Three things the evidence shows

<!-- @home-findings-title:bn -->

<!-- @home-finding-1 -->
**Most CGIAR links in the stocktake are still proposed, not yet checked.** Of the {{HOME_N_ANY_ROLE}} innovations with a CGIAR role, {{HOME_N_PROPOSED}} ({{HOME_PCT_PROPOSED_OF_ROLES}} percent) are marked "Proposed (to verify)". The CGIAR share of the {{HOME_N_INNOVATIONS}} is therefore {{HOME_PCT_ANY_ROLE}} percent counting every role, and {{HOME_PCT_TEAM_OF_ALL}} percent counting only team-classified roles; with the proposed rows removed from both sides it is {{HOME_PCT_TEAM_OF_NONPROPOSED}} percent.

<!-- @home-finding-1:bn -->

<!-- @home-finding-1-caveat -->
Caveat: proposed does not mean wrong. For {{RICE_XT_PROPOSED_WITH_REG_LINK}} of the {{RICE_XT_PROPOSED}} proposed rice roles, the rice register independently documents a CGIAR link. The finding is about how much of the share has been checked, not about whether it is right.

<!-- @home-finding-1-caveat:bn -->

<!-- @home-finding-1-source -->
Source: stocktake fields cgRole and roleBasis, counted ([Evidence](#evidence-headline)). From the MIXTAPE stocktake (BAU, Cornell, SPIA). Draft of 20 September 2026, not yet validated.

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
Caveat: part of the gap is ours. Numbers written in the stocktake's free-text adoption fields have not yet been read and graded, and {{HOME_N_SPIA_CLUSTER_ONLY}} innovations belong to a group SPIA measured as a whole. The finding describes the evidence ledger as built ({{HOME_REACH_CLASS_7.year}}).

<!-- @home-finding-3-caveat:bn -->

<!-- @home-finding-3-source -->
Source: evidence ledger, rows matched to each innovation ([Evidence](#evidence-ledger)). From the MIXTAPE stocktake (BAU, Cornell, SPIA). Draft of 20 September 2026, not yet validated.

<!-- @home-finding-3-source:bn -->

<!-- @home-unknown-title -->
What we do not know

<!-- @home-unknown-title:bn -->

<!-- @home-unknown -->
- **Depth and persistence.** For almost every innovation we know, at best, how many households used it in one year. We do not know what share of their land adopters give it, or whether they keep it. The only retention estimate in the ledger is for small indigenous fish species: of households raising them at one survey, {{FISH_SIS_RETAIN}} percent were still raising them at the next ({{FISH_SIS_RETAIN.year}}; SPIA-0207).
- **Rice outside Boro.** DNA results exist for Boro only. Aman and Aus rest on farmers' own reports.
- **Private hybrids.** The BRRI area tables list BRRI varieties only, and {{RICE_N_PRIVATE_HYBRID_NOT_IN_SERIES}} of the {{RICE_REG_PRIVATE_HYBRIDS}} private hybrids in the register do not appear in them.
- **What difference it made.** SPIA lists {{EV_IMPACT_STUDIES}} causal studies for Bangladesh. We have read results for {{EV_IMPACT_READ_STUDIES}} of them (wheat and lentil, on the Other crops page); the rice and tilapia studies are not yet read.
- **Policies.** No source measures how far any of the {{HOME_N_POLICIES}} policy rows reached households.
- **Whether the proposed CGIAR links hold.** {{HOME_N_PROPOSED}} roles await checking by the stocktake team.

<!-- @home-unknown:bn -->

<!-- @home-plans-title -->
What SPIA says it plans

<!-- @home-plans-title:bn -->

<!-- @home-plans -->
These are SPIA's plans as its 2025 report states them, not ours.
- SPIA writes that upcoming work, including DNA fingerprinting in aquaculture, will allow more precise measurement (SPIA 2025, PDF p.16, printed p.4). For GIFT tilapia, SPIA's stocktake table names DNA fingerprinting "for future rounds" as the way to identify the strain (PDF p.35, Table 3). This would address the fish strain gap above.
- SPIA writes that it will keep using the BIHS household panel through the rest of this decade to study the reach and impact of CGIAR innovations (PDF p.16). Repeat visits to the same households are what depth and persistence need.

SPIA also suggests, without stating a plan: that tracking G3 rohu adoption over time is a high-value opportunity (PDF p.97); that administrative records of where and when AWD was promoted would help (PDF p.97); and that household surveys may need to be complemented by work on commercial farms and on effects through consumption and employment (PDF p.99).

<!-- @home-plans:bn -->

<!-- ============================== HOME, revision of 9 December 2026 (stage-by-stage lead, findings) ============================== -->
<!-- Tokens in braces, such as {n_any}, are counted by the page at run time from site/data/universe.json and
     site/data/reach.csv; {{ID}} placeholders come from evidence/headline_numbers.csv as everywhere else. -->

<!-- @home-headline -->
{n_any} of the {n} farming innovations listed in Bangladesh have any estimate of how far they reached

<!-- @home-headline:bn -->

<!-- @home-headline-later-none -->
None has its own estimate of sustained use or impact.

<!-- @home-headline-later-none:bn -->

<!-- @home-headline-later-some -->
{n_sus} have one for sustained use and {n_imp} for impact.

<!-- @home-headline-later-some:bn -->

<!-- @home-lead-dek -->
This working draft follows every variety, fish strain, machine and practice in the MIXTAPE stocktake through the stages from its developer to the farm, and asks at which stage anyone has measured it.

<!-- @home-lead-dek:bn -->

<!-- @home-lead-dek-grid -->
Each column below holds the same {n} innovations, one position each, always in the same place.

<!-- @home-lead-dek-grid:bn -->

<!-- @home-stage-key-link -->
Developed, CGIAR link in the stocktake:

<!-- @home-stage-key-link:bn -->

<!-- @home-stage-key-grade -->
Later stages, best estimate found:

<!-- @home-stage-key-grade:bn -->

<!-- @home-stage-ring -->
{name}, ringed in every column

<!-- @home-stage-ring:bn -->

<!-- @home-stage-strict -->
{n_ab} of them from a dated household survey or DNA

<!-- @home-stage-strict:bn -->

<!-- @home-stage-caveat -->
An empty position means no estimate was found, not that nobody uses the innovation.

<!-- @home-stage-caveat:bn -->

<!-- @home-stage-policies -->
The stocktake also lists {{HOME_N_POLICIES}} policies. They are a separate list and are never counted among the {{HOME_N_INNOVATIONS}} innovations. [See the policies](#policies).

<!-- @home-stage-policies:bn -->

<!-- @home-stage-other-lists -->
The ledger also holds {k} estimates of availability, sustained use or impact. They are recorded against SPIA's own list of innovations, not against stocktake records, so they are counted in the evidence map below and not here.

<!-- @home-stage-other-lists:bn -->

<!-- @home-stage-source -->
Source: this project's evidence ledger (SPIA 2025; BRRI and BINA area tables; BIHS rounds; the Bangladesh Rice Variety Register), matched to each innovation's own record.

<!-- @home-stage-source:bn -->

<!-- @home-stage-methods -->
Innovations, sectors and CGIAR links are read from `site/data/universe.json`, built by `analysis/06_site_data.R` from the stocktake snapshot. Estimates are rows of the evidence ledger `site/data/reach.csv` (`analysis/02_build_reach.R`). An innovation's position is filled at a stage only when one of its own ledger rows sits at that stage; the shade is the best grade among those rows. Estimates for a SPIA group of varieties, such as all salt-tolerant rice, are not placed on any single member. The counts in the headline and the columns are made by the page when it loads.

<!-- @home-stage-methods:bn -->

<!-- @home-phone-stage -->
{count} of {n} {what}

<!-- @home-phone-stage:bn -->

<!-- @home-start -->
Start here: [follow {name} from the cross to the farm](#rice-story), read [rice](#rice), open [the evidence ledger](#evidence), or [browse all {n}](#explore).

<!-- @home-start:bn -->

<!-- @home-found-title -->
What we found

<!-- @home-found-title:bn -->

<!-- @home-found-1-why -->
Why it matters: a new variety reaches farmers only by displacing one they already grow, and in Boro the varieties to displace have held on for decades.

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
The farmers' figure lies inside the confidence interval of our reproduction of the DNA estimate, so this page claims no direction for the gap.

<!-- @home-found-2-caveat:bn -->

<!-- @home-found-2-link -->
Ledger rows [SPIA-0001](#evidence:SPIA-0001) (DNA), [SPIA-0031](#evidence:SPIA-0031) (farmers' reports) and [RPR-0001](#evidence:RPR-0001) (our reproduction); more on [the rice page](#rice-breadth).

<!-- @home-found-2-link:bn -->

<!-- @home-map-caveat -->
A count is an upper bound on distinct innovations, because one variety can carry an id in SPIA's list, the register and the stocktake.

<!-- @home-map-caveat:bn -->

<!-- @home-defs-title -->
Definitions used on this site

<!-- @home-defs-title:bn -->

<!-- ============================== RICE, revision of 9 December 2026 ============================== -->

<!-- @rice-question -->
How fast does Bangladesh replace a rice variety that has taken over a whole season?

<!-- @rice-question:bn -->

<!-- @rice-answer-timeline -->
Slowly. {a} and {b}, approved in {ya}, peaked at {pa} and {pb} percent of national Boro rice area in BRRI's survey and still held {la} and {lb} percent in {ly}, when {lead}, approved in {yl}, was the largest listed at {ll} percent.

<!-- @rice-answer-timeline:bn -->

<!-- @rice-lifecycles-title -->
Every leading variety, rise to fall

<!-- @rice-lifecycles-title:bn -->

<!-- @rice-concentration-title -->
How much of a season the largest varieties hold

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
Rice has four kinds of evidence, kept apart on this page and never joined on one line or axis: DNA results and farmers' reports from SPIA's {{RICE_DNA_YEAR}} survey (shares of households), BRRI's area tables (shares of each season's rice area, BRRI varieties only), BINA's area figures for its own varieties (seasonal hectares), and the stocktake's hectares, which have no year.

<!-- @rice-sources-note:bn -->

<!-- @rice-share-title -->
What share of rice has a CGIAR link? It depends on what is counted

<!-- @rice-share-title:bn -->

<!-- @rice-share -->
- **Approved varieties (rice register):** {{RICE_REG_PCT_CODE12}} percent of all {{RICE_REG_N}} have a documented CGIAR line or ancestor, but {{RICE_REG_PCT_CODE12_KNOWN}} percent of the {{RICE_REG_N_KNOWN}} whose pedigree is known, and {{RICE_REG_PCT_CODE12_INBRED}} percent of the {{RICE_REG_N_INBRED}} inbred varieties. The pedigrees of the private hybrids are not published, so their link is unknown, not absent.
- **Stocktake rice rows:** {{RICE_ST_PCT_ANY_ROLE}} percent carry a CGIAR role, all of them proposed and not yet checked; {{RICE_ST_PCT_TEAM}} percent counting only checked roles.
- **Households growing it:** by DNA, {{RICE_DNA_CG_LOWER}} percent of Boro rice households grew a variety with an IRRI parent or grandparent in {{RICE_DNA_YEAR}}. Aman and Aus have farmers' own reports only.
- **Rice area:** no source gives the CGIAR share of all rice area; BRRI's area tables cover BRRI varieties only.

These four numbers measure different things and are never averaged or compared as if they were one share. A CGIAR link is a documented connection, not proof that CGIAR caused the variety's release or use.

<!-- @rice-share:bn -->

<!-- @rice-released-title -->
What was released: {{RICE_REG_N}} approved varieties

<!-- @rice-released-title:bn -->

<!-- @rice-released -->
The rice register lists every variety the Government of Bangladesh approved for cultivation, with the Board decision, pedigree and sources for each. {{RICE_REG_PRIVATE_HYBRIDS}} of the {{RICE_REG_N}} are private hybrids. The stocktake lists {{RICE_ST_ROWS}} rice rows on a different definition; the two lists are matched variety by variety and never added together. [Open the register](https://kushal-satya.github.io/bgd-rice-variety-register/)

<!-- @rice-released:bn -->

<!-- @rice-link-title -->
CGIAR link: two coding systems, kept apart

<!-- @rice-link-title:bn -->

<!-- @rice-link-register -->
The register documents a CGIAR line or ancestor for {{RICE_REG_PCT_CODE12}} percent of the {{RICE_REG_N}} approved varieties ({{RICE_REG_CODE_1}} CGIAR lines released directly, {{RICE_REG_CODE_2}} with a CGIAR parent or earlier ancestor). For {{RICE_REG_PCT_CODE5}} percent the pedigree is unknown, mostly because companies do not publish the parents of hybrids ({{RICE_REG_PRIVATE_HYBRID_CODE5}} of {{RICE_REG_PRIVATE_HYBRIDS}} private hybrids). Unknown is shown as unknown, never as no link.

<!-- @rice-link-register:bn -->

<!-- @rice-link-stocktake -->
In the stocktake, {{RICE_ST_ANY_ROLE}} of {{RICE_ST_ROWS}} rice rows carry a CGIAR role. All {{RICE_ST_PROPOSED}} are proposed and not yet checked; {{RICE_ST_TEAM}} are team-classified. So the stocktake's CGIAR share of rice is {{RICE_ST_PCT_ANY_ROLE}} percent counting every role and {{RICE_ST_PCT_TEAM}} percent counting only checked roles.

<!-- @rice-link-stocktake:bn -->

<!-- @rice-link-compare -->
For the {{RICE_XT_ROWS}} stocktake rows matched to a register variety, the two codings agree in kind on {{RICE_XT_SAME}}, but {{RICE_XT_SAME_NEITHER}} of those agree only because neither documents a link. They differ on {{RICE_XT_DIFFER}}, most often because the register codes a variety bred in Bangladesh from an IRRI parent as "CGIAR parent" while the stocktake calls it direct development ({{RICE_XT_REG2_ST_DIRECT}} rows). Neither source is called wrong; a CGIAR share must always say which coding it uses.

<!-- @rice-link-compare:bn -->

<!-- @rice-breadth-title -->
Breadth: how many households grow each variety

<!-- @rice-breadth-title:bn -->

<!-- @rice-breadth -->
There is one dated, representative breadth estimate by DNA: SPIA's Boro survey of {{RICE_DNA_YEAR}}, with {{RICE_DNA_N_HH}} households. BRRI dhan29, approved in {{RICE_BR29_APPROVAL_YEAR}}, was on {{RICE_DNA_BR29}} percent of DNA-sampled Boro households' plots, {{RICE_BR29_AGE_2023}} years after approval (age reference: {{RICE_BR29_AGE_2023.year}}). BRRI dhan28 was on {{RICE_DNA_BR28}} percent.

<!-- @rice-breadth:bn -->

<!-- @rice-breadth-overtime -->
Breadth over time cannot be drawn yet. Earlier BIHS rounds asked farmers to name their rice variety, but the question, the plots covered and the code lists changed between rounds, so we mark the rounds "not comparable" and do not join them. A comparable series needs the same variety question asked of the same households in each round: BIHS module C2 (main variety of each sampled plot) repeated with an unchanged code list, or MIXTAPE 2026 section G1 (variety code for every plot), with DNA samples on a subset to check the names. One warning on G1: in the CAPI printable of 14 October 2026 most rice codes in the G1 variety list had been overwritten by other crops, so BRRI dhan28 and dhan29 could not be recorded there (register 06_validation/crosswalk_report.md; CAPI review issue MX-123). Check the fielded version before relying on it.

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
BRRI dhan29 and dhan28 peaked at {{RICE_BR29_BORO_PEAK}} and {{RICE_BR28_BORO_PEAK}} percent of Boro area and still held {{RICE_BR29_BORO_LAST}} and {{RICE_BR28_BORO_LAST}} percent in {{RICE_BR29_BORO_LAST.year}}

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
Stocktake hectares have no year, so they are listed, not plotted over time

<!-- @rice-stocktake-ha-title:bn -->

<!-- @rice-stocktake-ha -->
The stocktake records hectares for many rice varieties, by season, without saying which year they describe. They are shown as a table and never placed on a time axis or beside the BRRI and BINA series. From the MIXTAPE stocktake (BAU, Cornell, SPIA). Draft of 20 September 2026, not yet validated.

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
Depth: how much of their rice land adopters give a variety

<!-- @rice-depth-title:bn -->

<!-- @rice-depth-empty -->
We cannot measure this yet. SPIA's DNA survey samples one plot per household, so it shows whether a household grows a variety on that plot, not how much of its land the variety covers. Depth needs the variety and the planted area of every rice plot: MIXTAPE 2026 section G1 asks both (G1_02 area planted, and the variety code from code list 2, by plot and season). Continued use needs the first and last year a household grew the variety: MIXTAPE 2026 module I5 asks this for listed BRRI varieties (I5_06 first year used, I5_07 year stopped, I5_08 gaps in use). No results from MIXTAPE 2026 exist yet.

<!-- @rice-depth-empty:bn -->

<!-- @rice-difference-title -->
What difference it made

<!-- @rice-difference-title:bn -->

<!-- @rice-difference -->
SPIA lists one causal study for rice in Bangladesh, on stress-tolerant varieties, mainly Swarna-Sub1 (Michler et al., 2024, arXiv 2409.02201; ledger SPIA-0266). We have not yet read its findings or SPIA's rating from the study itself, so we report neither. Only causal studies appear here, including any with null or harmful results; adoption numbers are not evidence of impact.

<!-- @rice-difference:bn -->

<!-- @rice-story-title -->
How a rice variety reaches a farmer

<!-- @rice-story-title:bn -->

<!-- @rice-story-intro -->
One variety, BRRI dhan89, followed from the cross that made it to the code a survey uses for it. The text is in content/story.md.

<!-- @rice-story-intro:bn -->

<!-- @rice-gaps-title -->
Gaps

<!-- @rice-gaps-title:bn -->

<!-- @rice-gaps -->
- No DNA estimate for Aman or Aus.
- No depth or persistence estimate for any variety.
- No area source covers all varieties: private hybrids are absent from the BRRI tables.
- Stocktake hectares have no year.
- The rice impact study's findings have not been read into this site.

<!-- @rice-gaps:bn -->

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

<!-- @fish-answer -->
In {{FISH_YEAR}}, by their own report, {{FISH_G3_PCT}} percent of rohu-farming households bought G3 rohu fry and {{FISH_GIFT_PCT}} percent of tilapia-farming households bought GIFT tilapia fry; both are lower bounds.

<!-- @fish-answer:bn -->

<!-- @fish-levels -->
Fish evidence comes at three levels, shown separately and never added: hatcheries (which strains they hold and sell), fry and fingerlings (how many were produced or handed out), and households (who stocked the strain). Only the household level is adoption.

<!-- @fish-levels:bn -->

<!-- @fish-released-title -->
What was released or introduced

<!-- @fish-released-title:bn -->

<!-- @fish-released -->
The rice register's fish section lists {{FISH_REG_STRAINS}} improved strains with the government act or institute release behind each, including WorldFish's G3 rohu and BFRI's GIFT-derived tilapia. The stocktake lists {{HOME_GROUP_Fish}} fish rows, some of them species rather than improved strains.

<!-- @fish-released:bn -->

<!-- @fish-link -->
CGIAR link: G3 rohu is a WorldFish strain, and GIFT tilapia comes from a WorldFish breeding programme run with BFRI (SPIA 2025, Table 3, PDF p.35). The register and the stocktake each record the link in their own terms; both are shown side by side.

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
Breadth over time cannot be drawn for G3 rohu or GIFT: {{FISH_YEAR}} is the only survey round that asks about the strains. A series needs the strain question repeated: MIXTAPE 2026 asks the strain stocked in each pond (question l1_15n in the CAPI form) and, in its aquaculture experience module, when the household first and last used it.

<!-- @fish-breadth-overtime:bn -->

<!-- @fish-depth-title -->
Depth: how much of their stocking adopters give the strain, and for how long

<!-- @fish-depth-title:bn -->

<!-- @fish-depth -->
The only depth estimate in the ledger is for small indigenous species raised with carp: of households raising them at one survey, {{FISH_SIS_RETAIN}} percent were still raising them at the next, on the same panel households ({{FISH_SIS_RETAIN.year}}; SPIA-0207, PDF p.72). For G3 rohu and GIFT we cannot measure depth yet. It needs the quantity of each strain stocked per pond (the MIXTAPE 2026 pond module, with the strain question l1_15n) and the years of use (the module's questions on years of experience with GIFT and G3 rohu). SPIA states that DNA fingerprinting in aquaculture is planned (PDF p.16).

<!-- @fish-depth:bn -->

<!-- @fish-difference -->
What difference it made: SPIA lists one causal study of GIFT tilapia (ledger SPIA-0269). We have not yet read its findings or rating, so we report neither.

<!-- @fish-difference:bn -->

<!-- @fish-acts -->
Government acts on fish species and strains are listed in the rice register's fish section, with the quoted text of each act.

<!-- @fish-acts:bn -->

<!-- @fish-gaps -->
Gaps: no DNA test of fish; one survey round for the strains; no depth for G3 rohu or GIFT; SPIA's own G3 rohu figures disagree with each other.

<!-- @fish-gaps:bn -->

<!-- ============================== OTHER CROPS ============================== -->

<!-- @other-title -->
Other crops

<!-- @other-title:bn -->

<!-- @other-scope -->
Wheat, maize, potato and sweet potato, lentil, chickpea and groundnut: {{OTH_ST_ROWS}} rows in the stocktake.

<!-- @other-scope:bn -->

<!-- @other-answer -->
In {{OTH_YEAR}}, by farmers' own reports, the share of growers using a CGIAR-related variety was {{OTH_WHEAT}} percent for wheat, {{OTH_LENTIL}} for lentil, {{OTH_GROUNDNUT}} for groundnut, {{OTH_POTATO}} for potato and {{OTH_MAIZE}} for maize; each share has its own crop's growers as denominator.

<!-- @other-answer:bn -->

<!-- @other-chart-caption -->
Each row has its own denominator: wheat growers are not maize growers, and a high share of a crop that few households grow is not a large number of households (SPIA prints the household counts beside the shares in Table 21). Self-reported (grade B), one survey round (SPIA 2025, Table 21, PDF p.70). Sweet potato and chickpea are not shown: fewer than ten households grew a CGIAR-related variety, and cells that small are withheld.

<!-- @other-chart-caption:bn -->

<!-- @other-wheat-dna -->
For wheat, SPIA also cites a DNA study of {{OTH_WHEAT_DNA.year}} that found {{OTH_WHEAT_DNA}} percent of samples CGIAR-related (Gade et al. 2021, cited at PDF p.68). It keeps grade A for its method, with the flag "{{OTH_WHEAT_DNA.note}}" printed beside the number wherever it appears. Its base is {{OTH_WHEAT_DNA.denominator}}, not a national sample, and SPIA did not collect it, so it sits in its own panel and is never on the same axis as the household shares.

<!-- @other-wheat-dna:bn -->

<!-- @other-breadth-overtime -->
Breadth over time cannot be drawn: {{OTH_YEAR}} is the only round with these variety questions in comparable form. MIXTAPE 2026 section G1 asks the variety of every plot for wheat, maize, potato, sweet potato, lentil, chickpea and groundnut (code lists 3 to 9).

<!-- @other-breadth-overtime:bn -->

<!-- @other-depth -->
Depth: we cannot measure this yet. It needs the planted area by variety on every plot (MIXTAPE 2026, G1_02 with the variety code) and years of use for named varieties (module I5).

<!-- @other-depth:bn -->

<!-- @other-difference -->
What difference it made: SPIA lists causal studies of blast-resistant wheat, BARI Gom 33 (SPIA-0268), and of early-maturing lentil varieties (SPIA-0267).

- **Wheat, a randomized trial (SPIA rating: Strong; a working paper, not yet peer reviewed).** Giving the seed away free raised its adoption by {{OTH_WHEAT_ADOPT_PP}} percentage points, but changed plot profit by {{OTH_WHEAT_PROFIT}} log points (standard error {{OTH_WHEAT_PROFIT_SE}}), which is not distinguishable from no change, and revenue by {{OTH_WHEAT_REVENUE}} (standard error {{OTH_WHEAT_REVENUE_SE}}). The author notes there was no blast outbreak in the study years and that wheat replaced more profitable dry-season crops. This measures free distribution in study villages, not the variety's value everywhere (Mahmoud 2025; ledger IMP-0002 to IMP-0004).
- **Lentil and groundwater (SPIA rating: Average).** SPIA states that the shift of Boro-season land from rice to lentil and garlic "led to an unintended even faster depletion of ground water". SPIA publishes no estimate, sample or design, and we have not found the underlying study, so no number is shown (ledger IMP-0001).

<!-- @other-difference:bn -->

<!-- @other-gaps -->
Gaps: one self-reported round; no DNA estimate from a national sample; sweet potato and chickpea too few to show; no depth.

<!-- @other-gaps:bn -->

<!-- ============================== MECHANIZATION AND PRACTICES ============================== -->

<!-- @mech-title -->
Mechanization and practices

<!-- @mech-title:bn -->

<!-- @mech-scope -->
Machines, natural resource management practices and cross-cutting programmes: {{MECH_ST_ROWS}} rows in the stocktake.

<!-- @mech-scope:bn -->

<!-- @mech-answer -->
In {{MECH_YEAR}}, {{MECH_AWD_ONE}} percent of irrigating rice households dried at least one Boro plot in the way SPIA counts as AWD, and {{MECH_AFP_LATE}} percent of irrigating households used an axial flow pump, but SPIA itself calls the link of both to CGIAR weak or contested.

<!-- @mech-answer:bn -->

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
Axial flow pumps: SPIA reports use rising from {{MECH_AFP_EARLY}} percent of households in {{MECH_AFP_EARLY.year}} to {{MECH_AFP_LATE}} percent in {{MECH_AFP_LATE.year}} (PDF p.80 and Table 25, PDF p.85). The denominators are worded differently in the two years and we have not checked the question wording across rounds, so the comparison is SPIA's, not ours. SPIA counts the pumps only in the upper bound of CGIAR reach and writes that their spread cannot be attributed to CGIAR alone (PDF p.85, p.97).

<!-- @mech-afp:bn -->

<!-- @mech-other-machines -->
Two-wheeled mechanical reapers were used by {{MECH_REAPER}} percent of rice, wheat or jute households in {{MECH_REAPER.year}} (SPIA counts them in its upper bound only). Two-wheeled power tillers were used by {{MECH_TILLER}} percent of agricultural households, but SPIA does not count them as CGIAR reach. Decision-support apps such as Rice Crop Manager were used by almost no sampled households (PDF p.78).

<!-- @mech-other-machines:bn -->

<!-- @mech-dissemination-note -->
Project counts of pumps sold, service providers set up or farmers trained are dissemination. They are shown under the dissemination stage with grade D and never as adoption.

<!-- @mech-dissemination-note:bn -->

<!-- @mech-depth -->
Depth beyond the AWD plot shares, and persistence for any machine or practice: we cannot measure this yet. MIXTAPE 2026 module I5 asks, for AWD (item 62), axial flow pumps (item 28) and reapers (item 32) among others, whether the household uses it now, the year it first used it and the year it stopped (I5_03, I5_06, I5_07). Section G1 records the irrigation method for each plot (G1_15).

<!-- @mech-depth:bn -->

<!-- @mech-difference -->
What difference it made: no causal study of these practices in Bangladesh is in the ledger.

<!-- @mech-difference:bn -->

<!-- @mech-crosscutting -->
Cross-cutting programmes (nutrition, gender, social protection) have no reach estimate in any source we hold.

<!-- @mech-crosscutting:bn -->

<!-- ============================== POLICIES ============================== -->

<!-- @pol-title -->
Policies

<!-- @pol-title:bn -->

<!-- @pol-answer -->
We cannot measure this yet: no source measures how far any policy reached households.

<!-- @pol-answer:bn -->

<!-- @pol-intro -->
The stocktake lists {{HOME_N_POLICIES}} policy rows ({{POL_DISTINCT_TITLES}} distinct titles), counted separately from innovations. SPIA's workbook lists {{POL_SPIA_ROWS}} policy rows; {{POL_SPIA_TITLE_MATCHED}} of them have an identically titled row in the stocktake. SPIA's report gives two different totals, which we have not reconciled.

<!-- @pol-intro:bn -->

<!-- @pol-claimed -->
Each row says which CGIAR research is claimed to have influenced the policy. On this site that influence is always written "claimed" until a source we have read supports it. {{POL_WITH_INFLUENCE}} rows state a claimed influence; {{POL_WITH_LINK}} cite a web source in their impact field, which we have not yet read. A claim of influence is not evidence that CGIAR caused the policy.

<!-- @pol-claimed:bn -->

<!-- @pol-status -->
Status as the stocktake records it: implemented or in effect {{POL_STATUS_Implemented_in_effect}}, ongoing {{POL_STATUS_Ongoing}}, pilot or planned {{POL_STATUS_Pilot_planned}}, other {{POL_STATUS_Other}}, not stated {{POL_STATUS_Not_stated}}.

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
- **The case that it overstates.** The household names the strain it bought; no DNA test checks that the fish were G3 rohu or GIFT. SPIA's own G3 rohu figures disagree with each other (Table 22, Table 26 and the executive summary), so the higher one should not be quoted alone.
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
- **The case that it overstates.** Every influence on this page is claimed by the stocktake and has not been checked against a source we have read.
- **The case that it understates.** Neither list is complete: SPIA's workbook has {{POL_SPIA_ROWS}} policy rows and only {{POL_SPIA_TITLE_MATCHED}} have an identically titled row in the stocktake. No policy's reach to households is measured, so none is counted at all.
- **What the page can and cannot say.** The number of rows is a count of claims, not of policies CGIAR shaped.

<!-- @pol-bothways:bn -->

<!-- ============================== EXPLORE ALL ============================== -->

<!-- @explore-title -->
Explore all

<!-- @explore-title:bn -->

<!-- @explore-intro -->
Every stocktake record, {{HOME_N_INNOVATIONS}} innovations and {{HOME_N_POLICIES}} policies, with every field as the stocktake holds it. Values are shown exactly as recorded, including the stocktake's own flags and uncertainty labels. Where a rice row is matched to the register, the register's values appear beside it; where they disagree, both are shown and neither is called wrong.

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

<!-- @evidence-intro -->
Every number on this site traces to a row here. The ledger holds {{EV_LEDGER_ROWS}} reach estimates, one row each, with the source, page, exact quotation, method, denominator, year and grade.

<!-- @evidence-intro:bn -->

<!-- @evidence-ledger -->
By grade: A {{EV_GRADE_A}}, B {{EV_GRADE_B}}, C {{EV_GRADE_C}}, D {{EV_GRADE_D}}, Unknown {{EV_GRADE_Unknown}}, plus {{EV_IMPACT_STUDIES}} SPIA-listed impact studies (unrated listing rows) and {{EV_IMPACT_READ_ROWS}} impact results read from {{EV_IMPACT_READ_STUDIES}} of them, each graded with SPIA's own rating. Most grade C rows are BRRI's area tables, one row per variety, season and year. Estimates made by different methods are never averaged or joined by a line, and households are never added across innovations or seasons, because the same household appears more than once.

<!-- @evidence-ledger:bn -->

<!-- @evidence-headline -->
The numbers printed on the pages are listed in evidence/headline_numbers.csv, each with the script line that computes it and the ledger rows or counted list behind it. None is typed by hand.

<!-- @evidence-headline:bn -->

<!-- @evidence-reproduction -->
Before publishing any estimate of our own from the survey data, we reproduced one of SPIA's: the share of DNA-sampled Boro households growing a CGIAR-related variety, {{RICE_DNA_CG_LOWER}} percent, reproduced from the microdata with a design-based standard error of {{RICE_DNA_CG_LOWER_SE}} points (row RPR-0001).

<!-- @evidence-reproduction:bn -->

<!-- @evidence-reconcile -->
SPIA's 2025 study lists {{HOME_SPIA_ITEMS}} innovations linked to CGIAR research in Bangladesh in {{HOME_SPIA_ITEMS.year}}, mostly groups of varieties that share a trait, and surveyed {{HOME_SPIA_PRIORITISED_PRINTED}} of them. The stocktake lists {{HOME_N_INNOVATIONS}} varieties and technologies one by one, from every developer and not only CGIAR, so the two counts measure different things and are never compared as totals. Matching names exactly links {{HOME_SPIA_LINKED_STOCKTAKE_ROWS}} stocktake rows to SPIA's items; these cannot be summed back to SPIA's count, because SPIA's groups overlap. Two of SPIA's own counts do not add up in its workbook, and we report them rather than resolve them.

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
