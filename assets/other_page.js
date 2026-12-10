/* Other crops page (revision of 9 December 2026; design_decisions.md D24). Each crop is shown with the evidence that
   exists for it, not one template filled with blanks. Four kinds of evidence are kept apart in every crop: stated traits
   (what a release description says breeders aimed for; stocktake), experimental results (trials), farm use (household
   surveys) and farm outcomes (causal studies). Crops with a household estimate (SPIA 2025 Table 21) lead with it; crops
   without one show only their innovation history from the stocktake, by decade and developer, labelled as a separate
   list that says what was released, never what farmers grew. Wheat carries the randomized trial of free seed (estimate
   with plus and minus two standard errors, marked not peer reviewed) from data/impact_studies_found.csv.
   Data: headline.json placeholders and reach.csv (household and DNA figures), impact_studies_found.csv (via impact.js),
   universe.json and stocktake.json (the stocktake; local only, so the history and trait views are skipped without them). */
(function () {
'use strict';
const SB = window.SB, {$, esc, nf} = SB;
const ev = id => SB.evLink(id), hEst = id => SB.hEst(id);

// crop -> how to find its stocktake rows, its household estimate (headline id) and the word for its growers
const CROPS = [
  {key: 'wheat', name: 'Wheat', grp: 'Wheat', adopt: 'OTH_WHEAT', word: 'wheat'},
  {key: 'lentil', name: 'Lentil', grp: 'Lentil', adopt: 'OTH_LENTIL', word: 'lentil', impact: /lentil/i},
  {key: 'groundnut', name: 'Groundnut', grp: 'Groundnut', adopt: 'OTH_GROUNDNUT', word: 'groundnut'},
  {key: 'potato', name: 'Potato', grp: 'Potato & sweet potato', sub: s => !/sweet/i.test(s || ''), adopt: 'OTH_POTATO', word: 'potato'},
  {key: 'maize', name: 'Maize', grp: 'Maize', adopt: 'OTH_MAIZE', word: 'maize'},
  {key: 'chickpea', name: 'Chickpea', grp: 'Chickpea', adopt: null, word: 'chickpea'},
  {key: 'sweet-potato', name: 'Sweet potato', grp: 'Potato & sweet potato', sub: s => /sweet/i.test(s || ''), adopt: null, word: 'sweet potato'}
];

// innovation history: a table of developer by decade, each cell a count with a bar on one scale shared by every crop
function history(recs, st, decs, max) {
  const devOf = r => { const s = st[String(r.id)]; return s && s.dev && s.dev.length ? s.dev.join(' and ') : 'developer not given'; };
  const devs = [...new Set(recs.map(devOf))].sort((a, b) => recs.filter(r => devOf(r) === b).length - recs.filter(r => devOf(r) === a).length);
  const cell = n => n ? `<span class="hn2">${esc(nf(n, 0))}</span>` : '';
  return `<div class="tw hist"><table class="t"><thead><tr><th scope="col">Developer</th>${decs.map(d => `<th scope="col">${esc(d === 'unknown' ? 'no year' : d)}</th>`).join('')}<th scope="col" class="r">All</th></tr></thead><tbody>${
    devs.map(dv => { const m = recs.filter(r => devOf(r) === dv); return `<tr><th scope="row">${esc(dv)}</th>${decs.map(d => `<td>${cell(m.filter(r => r.decade === d).length)}</td>`).join('')}<td class="r num">${esc(nf(m.length, 0))}</td></tr>`; }).join('')}</tbody></table></div>`;
}

SB.pages.other = async function (sec) {
  const [R, U, S, I] = await Promise.all([SB.csv('reach.csv'), SB.json('universe.json').catch(() => null), SB.json('stocktake.json').catch(() => null), SB.impact.load()]);
  const st = {}; if (S) S.innovations.forEach(r => { st[String(r.id)] = r; });
  const recsOf = c => U ? U.records.filter(r => r.group === c.grp && (!c.sub || c.sub((st[String(r.id)] || {}).sub))) : [];
  const allRecs = U ? U.records.filter(r => CROPS.some(c => c.grp === r.group)) : [];
  const counts = {}; allRecs.forEach(r => counts[r.group] = (counts[r.group] || 0) + 1);
  const groupOrder = [...new Set(CROPS.map(c => c.grp))].sort((a, b) => (counts[b] || 0) - (counts[a] || 0));
  // crops with a household estimate first, largest first; then the others, most listed first
  const crops = CROPS.map(c => Object.assign({}, c, {recs: recsOf(c), v: c.adopt ? SB.hnum(c.adopt) : null}))
    .sort((a, b) => (b.v != null) - (a.v != null) || (b.v || 0) - (a.v || 0) || b.recs.length - a.recs.length);
  const withV = crops.filter(c => c.v != null);
  const decs = [...new Set(allRecs.map(r => r.decade))].sort((a, b) => (a === 'unknown') - (b === 'unknown') || a.localeCompare(b));
  let hmax = 1; crops.forEach(c => { const dv = {}; c.recs.forEach(r => { const s = st[String(r.id)]; const k = (s && s.dev && s.dev.length ? s.dev.join(' and ') : '-') + '|' + r.decade; dv[k] = (dv[k] || 0) + 1; hmax = Math.max(hmax, dv[k]); }); });
  const dna = R.find(r => r.estimate_id === (SB.hv('OTH_WHEAT_DNA', 'estimate_ids') || '').split(/;\s*/)[0]);
  const wheatRows = I.rows.filter(r => /wheat/i.test(r.innovation));
  const wl = wheatRows.filter(r => r.lo != null), wp = wl.find(r => /profit/i.test(r.outcome)), wr = wl.find(r => /revenue/i.test(r.outcome));
  const wa = wheatRows.find(r => /adoption/i.test(r.outcome));
  const zeroIn = wl.length && wl.every(r => r.lo <= 0 && r.hi >= 0);
  // the one specification the author marks significant, read from the revenue row's standard-error field
  // (for example '-0.12* (0.07) with LASSO controls'); stars map to the usual 10, 5 and 1 percent levels
  const sigM = wr ? String(wr.se_or_ci || '').match(/(-?[0-9.]+)(\*+)\s*\(([0-9.]+)\)\s*with ([^,;]+)/) : null;
  const sig = sigM ? {est: sigM[1], lvl: ({1: 10, 2: 5, 3: 1})[sigM[2].length], se: sigM[3], spec: sigM[4].trim()} : null;
  const lentilRow = I.rows.find(r => /lentil/i.test(r.innovation));

  const none = t => `<span class="muted"><i>${esc(t)}</i></span>`;

  const cropBlock = c => {
    const n = c.recs.length, dated = c.recs.filter(r => r.decade !== 'unknown').length;
    const tags = {}; c.recs.forEach(r => ((st[String(r.id)] || {}).traitTags || []).forEach(t => { tags[t] = (tags[t] || 0) + 1; }));
    const tagTxt = Object.entries(tags).sort((a, b) => b[1] - a[1]).map(([t, k]) => `${esc(t)} (${esc(nf(k, 0))} of ${esc(nf(n, 0))})`).join('; ');
    const use = c.adopt ? `${SB.fill(`{{${c.adopt}}}`)} percent of ${esc(c.word)}-growing households reported a CGIAR-related variety in ${SB.fill('{{OTH_YEAR}}')}, by their own report (grade B)${c.key === 'wheat' && dna ? `. Separately, a regional DNA study cited by SPIA found ${esc(dna.value)} percent of wheat samples CGIAR-related (${esc(dna.year)}; ${esc(SB.gradeLabel(dna.evidence_grade))}; ${esc(SB.hv('OTH_WHEAT_DNA', 'note'))})` : ''}.` : none(SB.tpl('other-noadopt', {crop: c.word}).replace(/<[^>]+>/g, ''));
    const outcome = c.key === 'wheat' && wheatRows.length ? 'A randomized trial of free seed: see the chart below.'
      : c.impact && lentilRow ? `SPIA states that the shift of Boro land to lentil and garlic &ldquo;${esc(lentilRow.exact_quote)}&rdquo;; SPIA rating ${esc(lentilRow.rating)}; no estimate, sample or design is published, so no number is shown.`
      : none('No causal study of this crop in the ledger.');
    return `<section class="crop block" id="other-crop-${c.key}" aria-label="${esc(c.name)}">
      <h2>${esc(c.name)}</h2>
      <dl class="kinds">
        <dt>Farm use <small>household surveys</small></dt><dd>${use}</dd>
        <dt>Farm outcomes <small>causal studies</small></dt><dd>${outcome}</dd>
        <dt>Experimental results <small>trials</small></dt><dd>${none('No trial result transcribed into the ledger.')}</dd>
        <dt>Stated traits <small>breeding objectives</small></dt><dd>${S && n ? `${SB.Ti('other-traits')} ${tagTxt || none('none stated')}` : none('Our list is not available here.')}</dd>
      </dl>
      ${c.key === 'wheat' && wl.length ? SB.chart({id: 'o-wheat-trial', title: zeroIn && wp && wr && sig ? SB.tpl('other-wheat-trial-title-sig', {rp: Math.round(Math.abs(+wr.value) * 100), lvl: sig.lvl, spec: sig.spec, est: sig.est, se: sig.se}) : zeroIn && wp && wr ? SB.tpl('other-wheat-trial-title', {p: wp.value, r: wr.value}) : 'Randomized trial of free wheat seed: estimates with plus and minus two standard errors',
        sub: wa ? `Adoption of the new seed rose by ${esc(wa.value)} ${esc(wa.unit)} (no standard error in the quoted text, so not drawn). Profit and revenue below, in log points against pure-control villages.` : '',
        body: SB.impact.chart(wl, {labelOf: r => [/profit/i.test(r.outcome) ? 'Plot profit' : /revenue/i.test(r.outcome) ? 'Plot revenue' : r.outcome, `SE ${r.se}; ${r.refereed}`], lw: 170}),
        cap: `<p class="mx-caveat">${SB.Ti('other-wheat-trial-caveat')}</p>`,
        src: `<p>Source: ${esc(wl[0].source_citation.replace(/^([^,]+),[^.]*\.\s*(\d{4}).*$/s, '$1 $2'))}, ${esc(wl[0].refereed)}, ${esc(wl[0].page_or_table.split(',')[0])}; SPIA rating ${esc(wl[0].rating)}. All impact results: <a href="#evidence-impact">Evidence, what difference it made</a>.</p>`,
        table: SB.impact.table(wheatRows)}) : ''}
      ${U && n ? `<figure class="chart hist-fig"><h3>${esc(c.name)}: ${SB.tpl('other-hist-title', {n: nf(n, 0), dated: nf(dated, 0)})}</h3>
        <div class="sub">Our list, a separate universe from the survey figures above: rows counted by developer and decade.</div>
        ${history(c.recs, st, decs, hmax)}<div class="src"><p>Source: the stocktake's year and developer fields, counted. ${SB.Ti('notice-stocktake')}</p></div></figure>` : ''}
    </section>`;
  };

  const sb = U ? SB.sectorBlock(sec, allRecs, groupOrder, 'oc') : null;
  // lead chart (revision of 10 December 2026, D53): every crop on one row, out of 100; the two crops whose cells are withheld are
  // empty dashed outlines with the reason, never zero bars. It replaces the HTML row chart that sat under the opening: same values,
  // same table, same ledger rows (now in the table under the chart), plus the withheld crops.
  sec.innerHTML = `
  ${SB.lead({id: 'other-lead', kicker: SB.Ti('other-title'), q: SB.Ti('other-question'), a: SB.Ti('other-answer'), plot: 'otherLead',
    title: SB.tpl('other-lead-title', {year: SB.hv('OTH_YEAR')}), note: SB.Ti('other-lead-note'), src: 'Source: SPIA 2025, Table 21 (PDF p.70); ledger rows in the table.',
    table: SB.table(['Crop', 'Value', 'Unit', 'Denominator', 'Year', 'Estimates'], withV.map(c => [c.name, SB.num(SB.hv(c.adopt)), SB.hv(c.adopt, 'unit'), SB.hv(c.adopt, 'denominator'), SB.hv(c.adopt, 'year'), {h: hEst(c.adopt)}])
      .concat(crops.filter(c => c.v == null).map(c => [c.name, SB.Tp('other-lead-withheld'), '', '', SB.hv('OTH_YEAR'), ''])))})}
  <div class="block" id="other-breadth"><h2>Farm use: households growing a CGIAR-related variety</h2>
    <div class="prose">${SB.T('other-chart-caption')}${SB.T('other-scope')}${SB.T('other-crops-intro')}${SB.T('other-kinds')}${SB.T('other-breadth-overtime')}</div></div>
  ${crops.map(cropBlock).join('')}
  ${U ? `<div class="block" id="other-link"><h2>CGIAR link, classified and proposed shown apart</h2>
    <figure class="chart"><h3>One mark per row of our list; the link code is drawn on every mark</h3><div id="ocblock"></div><div class="src"><p>Source: the stocktake's recorded CGIAR role and its basis. ${SB.Ti('notice-stocktake')}</p></div></figure></div>` : ''}
  <div class="block" id="other-depth"><h2>${SB.Ti('other-depth-title')}</h2><div class="prose">${SB.T('other-depth')}</div>
    <h3 id="other-bothways" class="sub-h">${SB.Ti('bothways-title')}</h3><div class="prose">${SB.T('other-bothways')}</div>
    <details class="plain" id="other-files"><summary>Files and methods</summary><div class="prose">${SB.T('other-files')}</div></details></div>
  ${U ? `<div class="block"><h2>All rows for these crops on our list</h2><div id="oclist"></div></div>` : ''}`;
  SB.leadBars($('#otherLead'), crops.map(c => c.v != null ? {key: c.name, keySub: `of ${c.word}-growing households`, v: c.v, lab: `${SB.hv(c.adopt)} percent`, cls: 'meas',
      tip: `${c.name}: ${SB.hv(c.adopt)} percent of ${c.word}-growing households (${SB.hv(c.adopt, 'estimate_ids')})`}
    : {key: c.name, keySub: `of ${c.word}-growing households`, missing: SB.Tp('other-lead-withheld')}),
    {max: 100, track: true, ticks: [0, 25, 50, 75, 100], axis: 'percent of the households growing that crop; the pale bar is all of them', lw: 190, bh: 17, rowGap: 9,
      aria: 'Share of each crop\'s growers who reported a CGIAR-related variety; the table below has the values'});
  if (U) { $('#ocblock').appendChild(sb.wrap); sb.init(); SB.stList($('#oclist'), allRecs, 'ol'); }
};
})();
