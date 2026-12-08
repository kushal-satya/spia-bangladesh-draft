<!--
The ten things a newcomer is most likely to misread on the SPIA Bangladesh homepage draft, ranked by how likely and how
damaging the misreading is. Each item gives the misreading, why it is wrong, and the fix in copy (a block id in
content/text.md or content/story.md) and in design (for the builder). Numbers are {{placeholders}} from
evidence/headline_numbers.csv, as in text.md. Teacher role, 8 December 2026.
-->

# Ten likely misreadings, and how the pages prevent them

## 1. "SPIA found {{HOME_SPIA_ITEMS}} innovations but the stocktake found {{HOME_N_INNOVATIONS}}, so SPIA missed most of them"

Why it is wrong: SPIA counts {{HOME_SPIA_ITEMS}} CGIAR-related items, mostly groups of varieties sharing a trait; the stocktake counts {{HOME_N_INNOVATIONS}} single varieties and technologies from every developer. The units differ, so the difference means nothing.

Fix in copy: `home-reconcile` (the two sentences) sits directly under the universe graphic, and `evidence-reconcile` adds the item-by-item concordance.
Fix in design: the two counts never appear on one scale, bar or axis. SPIA's count is shown as text only, never as marks beside the {{HOME_N_INNOVATIONS}}.

## 2. "{{HOME_PCT_ANY_ROLE}} percent of Bangladesh's innovations are CGIAR's"

Why it is wrong: {{HOME_PCT_ANY_ROLE}} percent counts every role, and {{HOME_N_PROPOSED}} of the {{HOME_N_ANY_ROLE}} roles are proposed and not yet checked. Counting only team-classified roles gives {{HOME_PCT_TEAM_OF_ALL}} percent. And a role is a documented link, not ownership or cause.

Fix in copy: `home-finding-1` always prints both shares with their denominators; `def-cgiar-link` and `def-proposed` at first use.
Fix in design: proposed marks are outlined, classified marks solid, on every page; a share is never printed in a chart title without its twin.

## 3. "No CGIAR link identified" read as "no CGIAR involvement"

Why it is wrong: "None identified" ({{HOME_N_NONE}} rows) means nobody found a link. In the register, the pedigree of {{RICE_REG_PCT_CODE5}} percent of approved rice varieties is unknown, mostly company hybrids that do not publish parents.

Fix in copy: `def-none-identified`, `home-universe-caption-link`, `rice-link-register` ("Unknown is shown as unknown, never as no link").
Fix in design: unknown and none identified use the empty outline with a dashed edge, never a grey fill that reads as zero, and are never stacked into a "no" bar.

## 4. Area share read as the share of farmers who adopted

Why it is wrong: BRRI's tables give a variety's share of a season's rice area. That mixes how many farmers grow it with how much land each gives it. BRRI dhan29 held {{RICE_BR29_BORO_LAST}} percent of Boro area in {{RICE_BR29_BORO_LAST.year}} while DNA found it on {{RICE_DNA_BR29}} percent of sampled households' plots: different measures, which can both be right.

Fix in copy: `def-area-share`, `rice-areashare-caption`, `story-code-text` ("they are not compared").
Fix in design: area share and household share never share an axis; axis labels say "percent of Boro rice area" or "percent of households", never "adoption".

## 5. The BRRI series read as all rice

Why it is wrong: the tables list BRRI varieties only. {{RICE_BRRI_NOT_IN_SERIES}} of the register's {{RICE_REG_N}} varieties never appear, including all {{RICE_REG_PRIVATE_HYBRIDS}} private hybrids. Shares therefore do not sum to all rice, and summing CGIAR-coded shares would not give CGIAR's share of rice area.

Fix in copy: `rice-areashare-caption`, `home-unknown` (private hybrids), `rice-gaps`.
Fix in design: the chart subtitle says "BRRI varieties only"; no total or "rest of rice" band is drawn.

## 6. Seasonal hectares added up as land

Why it is wrong: a field planted in Aman and again in Boro counts in both seasons. BINA's {{RICE_BINA_TOP_HA}} hectares for {{RICE_BINA_TOP_HA.note}} are hectares in one season.

Fix in copy: `def-seasonal-hectares`, `rice-bina-caption`.
Fix in design: one panel per season; no all-season total anywhere; the unit reads "hectares in the season".

## 7. A falling or missing line read as abandonment

Why it is wrong: a variety can leave BRRI's table because BRRI printed fewer varieties, and a gap can be a year with no table ({{RICE_BRRI_SEASON_YEARS_MISSING}} season-years). Falling share can mean newer varieties grew faster, not that farmers dropped this one.

Fix in copy: `rice-areashare-caption` ("A falling share does not mean a variety disappeared"), `rice-turnover-caption`.
Fix in design: gaps are drawn as breaks, never zero, never bridged; "not listed" is labelled at the break on hover.

## 8. The latest Boro year taken at face value

Why it is wrong: BRRI's printed Boro header may shift years by one after {{RICE_BORO_SHIFT_AFTER}}; {{RICE_BRRI_BORO_FLAGGED}} Boro rows carry the flag. The latest value may belong to the previous year.

Fix in copy: `rice-areashare-flag`, `rice-turnover-caption`, `story-unknown-text`, `story-end` question 3.
Fix in design: every flagged point has a visible marker (not colour alone) and the flag text in its tooltip and in the table alternative.

## 9. Dissemination, proposals or claims read as adoption or verified fact

Why it is wrong: {{MECH_AWD_PIPES_DIST}} AWD pipes were distributed, yet in SPIA's words "{{MECH_AWD_PIPE_WORDS}}" ({{MECH_AWD_PIPE_WORDS.note}}; SPIA calls the CGIAR link for AWD weak or contested). Seed handed out, farmers trained and districts targeted are dissemination. Likewise a "proposed" CGIAR role is unchecked, and a policy's CGIAR influence is "claimed" ({{POL_WITH_INFLUENCE}} rows state one).

Fix in copy: `def-adoption`, `def-stages`, `mech-awd-caveat`, `mech-dissemination-note`, `pol-claimed`.
Fix in design: dissemination rows sit only in the disseminated column of the evidence map and carry grade D with its label; policy influence is always prefixed "claimed".

## 10. DNA and self-report treated as the same thing, or the gap as proof of misreporting

Why it is wrong: DNA reads the variety from the plant (grade A); a farmer's answer can be wrong because seed is renamed. On the same Boro plots the two give {{RICE_DNA_CG_LOWER}} and {{RICE_SELF_CG_LOWER}} percent CGIAR-related, a gap of {{RICE_DNA_SELF_GAP}} points that is not large against the DNA estimate's own standard error ({{RICE_DNA_CG_LOWER_SE}}). It shows neither that farmers overstate nor that they understate.

Fix in copy: `def-dna`, `rice-dna`, `rice-dna-caption`.
Fix in design: two separate dots per measure, labelled by method and grade, never joined by a line; the Aman Table 18 pairs are a table marked "not comparable".

## Also watched, not in the ten

- "None identified" and "no estimate found" on the evidence map read as failure: `home-map-caption` says an empty cell is a gap in evidence, not a failed innovation.
- Reach and impact confused: SPIA's household counts are reach. Only the causal studies (`*-difference` blocks) speak to impact, and none of their findings is reported until read.
- CGIAR verbs: no copy says CGIAR "delivered", "drove" or "caused"; the `def-cgiar-link` sentence is repeated wherever a share is printed.
