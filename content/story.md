<!--
Guided story for the Rice page: "How a rice variety reaches a farmer". Same conventions as content/text.md: blocks marked
<!-- @id -->, each with an empty <!-- @id:bn --> twin for Bangla written by hand; numbers only as {{placeholders}} from
evidence/headline_numbers.csv. Each step has three parts: the prose (the reader sees it), "Source" (opens the
document; the builder links local_file and page), and "Drawing" (instructions for the builder, not shown).
The prose blocks (story-*-text plus story-intro and story-end) are under 400 words; analysis/08_check_content.R counts them.
The story uses the rice register and SPIA's published report only. It uses no stocktake data, so it works with
PUBLISH_STOCKTAKE=false.

Why BRRI dhan89. It is the most complete record in the register by the completeness score in analysis/06_site_data.R
({{STORY_SCORE}} of {{STORY_SCORE_MAX}} items; {{STORY_N_NEXT}} varieties tie one point behind at {{STORY_SCORE_NEXT}}).
The one item it lacks is trial codes, which only {{STORY_N_FULL_TRIAL_CODES}} varieties have. Beyond the score: its
pedigree is stated in the Board minutes and independently in BRRI's own handbook and in SPIA's Table 27; its CGIAR
link (an IRRI genebank accession as parent) is checked against Dikitanan et al. 2022; and it is the only top candidate
with all three kinds of reach evidence that do not depend on the stocktake: a DNA estimate (SPIA-0028), a BRRI
area-share series (BRRI-1258 to BRRI-1261) and survey codes in BIHS 2024 and MIXTAPE 2026. Its CGIAR link is of an
unusual kind, a wild-rice genebank accession rather than an IRRI breeding line, which makes it a good lesson in what
"CGIAR link" does and does not mean. It is an example, not a typical variety.

Evidence links. Register links use the register's permanent addresses. Ledger links use the proposed hash
#evidence:<estimate_id>; the builder may change the prefix but must keep one link per estimate_id.
-->

<!-- @story-title -->
How a rice variety reaches a farmer

<!-- @story-title:bn -->

<!-- @story-intro -->
Follow one variety, BRRI dhan89, from the cross that made it to the survey code that counts it. Each step opens its source.

<!-- @story-intro:bn -->

<!-- @story-drawing-base -->
Drawing (whole story): one horizontal path of six stations, left to right, labelled Cross, Parents, Trials, Seed Board, Survey code, Unknown. A single line runs along it. At each step the current station is drawn solid and the stations not yet reached are drawn as empty outlines. The drawing never shows a number that the text does not also print. On a phone the path runs top to bottom.

<!-- @story-drawing-base:bn -->

<!-- @story-cross-text -->
**1. The cross.** BRRI breeders crossed BRRI dhan29, a popular Boro variety, with a wild rice, *Oryza rufipogon*, then crossed the offspring back to BRRI dhan29 to keep most of its genes (written BRRI dhan29*{{STORY_BACKCROSS_DOSE}}). The result was breeding line {{STORY_BREEDING_LINE}}, the code a candidate carries before it is named.

<!-- @story-cross-text:bn -->

<!-- @story-cross-source -->
Source: minutes of National Seed Board meeting {{STORY_NSB_MEETING}}, p.2 (`02_raw/sca/nsb_minutes_097.pdf`); BRRI, Adhunik Dhaner Chash, 25th edition, p.11, Table 1 (`02_raw/brri/brri_adhunik_dhaner_chash_2025_adc2025.pdf`). [Register record](https://kushal-satya.github.io/bgd-rice-variety-register/#RICE-BRRI_DHAN89)

<!-- @story-cross-source:bn -->

<!-- @story-cross-drawing -->
Drawing: station 1 solid. Two short lines, one from a box "BRRI dhan29" and one from a box "Oryza rufipogon", meet in a cross mark. From it, a line loops back to the BRRI dhan29 box and returns, drawn as many times as {{STORY_BACKCROSS_DOSE}} minus one (the backcrosses), then ends at a box carrying the breeding line code.

<!-- @story-cross-drawing:bn -->

<!-- @story-parents-text -->
**2. The parents.** A pedigree records a variety's parents. BRRI dhan29 was approved in {{RICE_BR29_APPROVAL_YEAR}}. The wild parent, accession IRGC {{STORY_IRGC}}, came from the genebank of IRRI, a CGIAR centre, so the register codes BRRI dhan89 as having a CGIAR parent. That is a documented link, not proof that CGIAR caused the variety or its use.

<!-- @story-parents-text:bn -->

<!-- @story-parents-source -->
Source: pedigree edges in the register (`bgd_pedigree_edges.csv`, child RICE-BRRI_DHAN89), citing SPIA 2025, Appendix B, Table 27, p.112 (`02_raw/spia_cgspace/SPIA_Bangladesh_Study_2025.pdf`); the same CGIAR origin in Dikitanan et al. 2022, Appendix Table A2. Parent: [BRRI dhan29](https://kushal-satya.github.io/bgd-rice-variety-register/#RICE-BRRI_DHAN29).

<!-- @story-parents-source:bn -->

<!-- @story-parents-drawing -->
Drawing: station 2 solid. The two parent boxes from step 1 stay. The BRRI dhan29 box is drawn solid; the wild parent box gets a small label "IRRI genebank (CGIAR)" and a solid outline, because the link is documented. A thin line from the wild parent box to the words "CGIAR parent (register code {{STORY_REG_CODE}})". No arrow implies cause.

<!-- @story-parents-drawing:bn -->

<!-- @story-trials-text -->
**3. The trials.** The line was tested against BRRI dhan29 at {{STORY_VCU_SITES}} trial sites. The Board recorded {{STORY_YIELD}} tonnes per hectare and {{STORY_DURATION}} days to maturity: trial figures, not farm results.

<!-- @story-trials-text:bn -->

<!-- @story-trials-source -->
Source: minutes of National Seed Board meeting {{STORY_NSB_MEETING}}, p.2 (`02_raw/sca/nsb_minutes_097.pdf`); Seed Certification Agency, list of inbred varieties released in FY2018-19, p.1 (`02_raw/sca/approved_crop_varieties_2018-19.pdf`).

<!-- @story-trials-source:bn -->

<!-- @story-trials-drawing -->
Drawing: station 3 solid. Under it, a row of {{STORY_VCU_SITES}} small identical squares, one per trial site, with no map and no ranking. Beside them, two labelled values in text, yield and duration, set in the same type as the prose and marked "trial". No bar or axis.

<!-- @story-trials-drawing:bn -->

<!-- @story-board-text -->
**4. The Seed Board decision.** The National Seed Board released it on {{STORY_APPROVAL_DATE}} for Boro, nationwide; a release is approval for cultivation. The Gazette notified it on {{STORY_GAZETTE_DATE}}.

<!-- @story-board-text:bn -->

<!-- @story-board-source -->
Source: minutes of National Seed Board meeting {{STORY_NSB_MEETING}}, agenda item 3, p.3 (`02_raw/sca/nsb_minutes_097.pdf`); Bangladesh Gazette Extraordinary, p.1 (`02_raw/bgpress/moa_extra_11-Dec-2019_34659_83539.pdf`).

<!-- @story-board-source:bn -->

<!-- @story-board-drawing -->
Drawing: station 4 solid. Two dated ticks on a short horizontal timeline under the station: "Board approval" at the meeting date and "Gazette" at the gazette date, spaced by their real interval. The variety's name, BRRI dhan89, replaces the breeding line code in the box from step 1.

<!-- @story-board-drawing:bn -->

<!-- @story-code-text -->
**5. The survey code.** In BIHS 2024 a farmer's answer "Bri Dhan 89" is code {{STORY_CODE_BIHS2024_FARMER}}; the DNA result, matched to reference sample {{STORY_CODE_DNA_REF}}, is code {{STORY_CODE_BIHS2024_DNA}}. MIXTAPE 2026 uses code {{STORY_CODE_MIXTAPE}}. Codes are list positions, not variety numbers. By DNA, BRRI dhan89 was on {{STORY_DNA_SHARE}} percent of sampled Boro households' plots in {{STORY_DNA_SHARE.year}}. BRRI's tables show its share of Boro area rising from {{STORY_BRRI_FIRST_SHARE}} percent in {{STORY_BRRI_FIRST_YEAR}} to {{STORY_BRRI_LAST_SHARE}} percent in {{STORY_BRRI_LAST_YEAR}}. Households and area are different measures, so the two are not compared.

<!-- @story-code-text:bn -->

<!-- @story-code-source -->
Source: register crosswalk (`bgd_variety_crosswalk_long.csv`, rows for RICE-BRRI_DHAN89); SPIA 2025, Figure 18, PDF p.59 ([ledger SPIA-0028](#evidence:SPIA-0028)); BRRI adoption-rate tables, p.3 ([ledger BRRI-1258](#evidence:BRRI-1258), [BRRI-1261](#evidence:BRRI-1261)).

<!-- @story-code-source:bn -->

<!-- @story-code-drawing -->
Drawing: station 5 solid. Three code tags hang from the variety box, labelled "BIHS 2024, farmer: {{STORY_CODE_BIHS2024_FARMER}}", "BIHS 2024, DNA: {{STORY_CODE_BIHS2024_DNA}}" and "MIXTAPE 2026: {{STORY_CODE_MIXTAPE}}". Below them, two separate small panels that never share an axis: left, one dot for the DNA household share (grade A); right, the BRRI Boro area-share points (grade C), with no line drawn across the missing year and the latest point marked with the year-shift warning.

<!-- @story-code-drawing:bn -->

<!-- @story-unknown-text -->
**6. What we still do not know.** How much of their rice land growers give it, and whether they keep it. Whether the latest area value belongs to the year before, since BRRI's printed year headers may be shifted. How often seed sold as BRRI dhan89 is something else. What difference it made: no study measures that.

<!-- @story-unknown-text:bn -->

<!-- @story-unknown-source -->
Source: year-shift flag on [ledger BRRI-1261](#evidence:BRRI-1261); questions that would fill the gaps: MIXTAPE 2026, section G1 (variety and area of every plot) and module I5 (first and last year of use).

<!-- @story-unknown-source:bn -->

<!-- @story-unknown-drawing -->
Drawing: station 6 is an empty outline with a dashed edge, the site's mark for unknown, and stays that way. Four short dashed lines leave it, labelled "share of land", "years kept", "seed identity", "impact". Nothing is filled in.

<!-- @story-unknown-drawing:bn -->

<!-- @story-end -->
Three questions to answer from this site:
1. Which parent of BRRI dhan89 came from a CGIAR genebank, and how does the register code that link? [Register record](https://kushal-satya.github.io/bgd-rice-variety-register/#RICE-BRRI_DHAN89)
2. On what share of DNA-sampled Boro households' plots was BRRI dhan89 found, and is that a share of land? [Ledger row SPIA-0028](#evidence:SPIA-0028)
3. Why does its latest Boro area share carry a warning? [Ledger row BRRI-1261](#evidence:BRRI-1261)

<!-- @story-end:bn -->

<!-- @story-answers -->
Answers, for the builder's tests (not shown): 1. Oryza rufipogon accession IRGC {{STORY_IRGC}} from IRRI's genebank; code {{STORY_REG_CODE}}, CGIAR parent or earlier ancestor. 2. {{STORY_DNA_SHARE}} percent of households, one sampled plot each; a share of households, not of land. 3. BRRI's printed Boro year headers may be shifted by one year after {{RICE_BORO_SHIFT_AFTER}}.

<!-- @story-answers:bn -->
