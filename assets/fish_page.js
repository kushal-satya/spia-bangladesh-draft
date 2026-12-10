/* Fish page (revision of 9 December 2026; design_decisions.md D22). An aquatic story in its own order, not the rice
   layout: the answer; the strains, from the register, on a timeline; the evidence on improved germplasm kept apart by
   level (hatchery, fry, household); GIFT and G3 rohu with their exact pages and SPIA's three G3 figures, never joined;
   pond farming by division across the four survey rounds on one colour scale; species by round; why household
   transitions are not drawn; then the stocktake's CGIAR link (classified and proposed apart), depth, causal studies,
   both ways, gaps and the full list. Every number is read from a data file at run time:
     fish_mech.json and geo_districts.json (analysis/13_geo_data.R), verified_waves.json (analysis/14_verified_aggregates.R),
     register_fish.json (analysis/09_site_files.R), reach.csv (the ledger), headline.json placeholders, and universe.json
     (the stocktake; local only, so every stocktake section is skipped when the file is absent). */
(function () {
'use strict';
const SB = window.SB, VIZ = window.VIZ, {$, esc, REG} = SB;
const ev = id => SB.evLink(id), hEst = id => SB.hEst(id);
const f1 = v => (+v).toFixed(1);
const WAVE_IDS = {aqua_any_pond: 'POND', fish_tilapia_agri: 'TILAPIA', fish_carp_any_agri: 'CARP_ANY', fish_carp_poly_agri: 'CARP_POLY', fish_tilapia_pond: 'TILAPIA_P', fish_carp_poly_pond: 'CARP_POLY_P'};
SB.WAVE_IDS = WAVE_IDS;

// the verified wave aggregates in the shape the map and species modules read; geo_indicators.json only supplies labels
SB.fishWaves = async function () {
  const [raw, gi] = await Promise.all([SB.json('verified_waves.json'), SB.json('geo_indicators.json').catch(() => null)]);
  return {raw, waves: VIZ.normalizeWaves(raw, WAVE_IDS, gi)};
};

SB.pages.fish = async function (sec) {
  const [fm, geo, W, F, R, U] = await Promise.all([SB.json('fish_mech.json'), SB.json('geo_districts.json'), SB.fishWaves(),
    SB.json('register_fish.json'), SB.csv('reach.csv'), SB.json('universe.json').catch(() => null)]);
  const waves = W.waves, rounds = waves.meta.rounds, first = rounds[0], last = rounds[rounds.length - 1];
  const val = (r, lv, u, i) => { const c = lv === 'national' ? waves.rounds[r].national[i] : ((waves.rounds[r][lv] || {})[u] || {})[i]; return c && c.value != null ? c.value : null; };
  const fishR = R.filter(r => r.sector === 'Fish');
  const avail = fishR.filter(r => r.stage === 'available'), diss = fishR.filter(r => r.stage === 'disseminated');
  const expert = fishR.filter(r => /^ST[ASW]-/.test(r.estimate_id));   // local ledger only; the public reach.csv has none

  // ---- titles computed from the data ----
  const T = fm.fish_timeline, dated = T.filter(t => t.year != null), wf = dated.filter(t => t.cgiar_role === '1');
  const hhYears = [...new Set(fm.fish_levels.filter(r => /household purchase/.test(r.level)).map(r => r.year))];
  const divs = Object.keys(geo.divisions);
  // pond change between the first and last round, tested as diff / sqrt(se1^2 + se2^2) from the verified aggregates,
  // nationally and in each division; the words for the divisions follow the computed tests
  const cellOf = (r, lv, u) => lv === 'national' ? waves.rounds[r].national.POND : ((waves.rounds[r][lv] || {})[u] || {}).POND;
  const zOf = (lv, u) => { const a = cellOf(first, lv, u), b = cellOf(last, lv, u);
    return a && b && a.value != null && b.value != null && a.se != null && b.se != null ? {d: b.value - a.value, z: (b.value - a.value) / Math.sqrt(a.se * a.se + b.se * b.se)} : null; };
  const zNat = zOf('national'), zDiv = divs.map(d => zOf('division', d)).filter(Boolean);
  const nLow = zDiv.filter(t => t.d < 0).length, nSig = zDiv.filter(t => Math.abs(t.z) >= 1.96).length;
  const divTxt = nSig === 0 ? SB.Ti('fish-map-div-within') : SB.tpl('fish-map-div-some', {nsig: nSig});
  const lowTxt = nLow === zDiv.length && zDiv.length === divs.length ? 'all ' + divs.length : nLow + ' of ' + divs.length;
  const top = divs.slice().sort((a, b) => val(last, 'division', b, 'POND') - val(last, 'division', a, 'POND'))[0];
  const tiv = rounds.map(r => val(r, 'national', null, 'TILAPIA')).filter(v => v != null);

  // ---- GIFT and G3 rohu (kept from the earlier page, coordinator decision on referee item 18) ----
  const panel = (lab, ids, axis) => `<div><h4>${lab}</h4>${SB.rowChart(ids.map(([name, id]) => ({label: esc(name), marks: [{v: SB.hnum(id), bar: true, lab: esc(SB.hv(id)) + '%', tip: `${name}: ${SB.hv(id)} ${SB.hv(id, 'unit')} (${SB.hv(id, 'estimate_ids')})`}], right: hEst(id)})), (() => { const mx = SB.niceMax(Math.max(...ids.map(x => SB.hnum(x[1])))); return {max: mx, ticks: [0, mx / 2, mx], axis, lw: '110px', rw: '86px'}; })())}</div>`;
  const f01 = `<div class="smallmult">${panel('Table 22: of all households farming the species', [['G3 rohu', 'FISH_G3_PCT'], ['GIFT tilapia', 'FISH_GIFT_PCT']], 'percent of households farming rohu (G3) or tilapia (GIFT)')}${panel('Table 26: of households that bought fingerlings', [['G3 rohu', 'FISH_G3_PCT_T26'], ['GIFT tilapia', 'FISH_GIFT_PCT_T26']], 'percent of rohu or tilapia farmers who bought fingerlings')}</div>`;
  const g3 = [['Table 22', 'FISH_G3_THOUSAND', 1], ['Table 26', 'FISH_G3_T26_MILLION', 1000], ['Executive summary', 'FISH_G3_EXEC', 1 / 1000]].map(([where, id, k]) => {
    const row = R.find(r => r.estimate_id === SB.hv(id, 'estimate_ids'));
    return {where, id, row, x: +String(SB.hv(id)).replace(/[^0-9.]/g, '') * k};
  }).filter(p => p.row && isFinite(p.x));
  const g3max = SB.niceMax(Math.max(...g3.map(p => p.x)) * 1.15);
  // every G3 figure in thousand households, converted here; a bound keeps its word (over, under)
  const kfmt = x => String(+x.toFixed(2));
  const g3w = p => (String(p.row.value).match(/^[^0-9]*/)[0] || '').trim();
  const g3lab = p => (g3w(p) ? g3w(p) + ' ' : '') + kfmt(p.x) + ' thousand';
  const G = Object.fromEntries(g3.map(p => [p.id, p]));
  const g3same = G.FISH_G3_THOUSAND && G.FISH_G3_T26_MILLION && (+(G.FISH_G3_THOUSAND.x / 1000).toFixed(3) === +(G.FISH_G3_T26_MILLION.x / 1000).toFixed(3));
  const f02 = SB.rowChart(g3.map(p => ({label: `${esc(p.where)}<small>${esc(p.row.page_or_table)}</small>`, tall: true,
    marks: [{v: p.x, cls: 'sq', labLeft: true, lab: esc(g3lab(p)), tip: `${p.row.estimate_id}: ${p.row.value} ${p.row.unit}; ${p.row.page_or_table}`}], right: ev(p.row.estimate_id)})),
    {max: g3max, ticks: [0, g3max / 2, g3max], axis: 'thousand households, converted from each figure as SPIA prints it; points are not joined, ordered or averaged', lw: 'min(200px,32vw)', rw: '78px'});

  const recs = U ? U.records.filter(r => r.group === 'Fish') : [];
  const sb = U ? SB.sectorBlock(sec, recs, ['Fish'], 'fs') : null;
  const roleWord = {'1': 'CGIAR line released directly', '2': 'CGIAR parent or earlier ancestor', '3': 'collaboration or funding only', '4': 'no CGIAR element', '5': 'unknown'};

  // lead chart (revision of 10 December 2026, D51): the two Table 22 shares alone, each out of 100, so "a small share" is seen
  const leadIds = [['G3 rohu', 'FISH_G3_PCT', 'rohu'], ['GIFT tilapia', 'FISH_GIFT_PCT', 'tilapia']];
  sec.innerHTML = `
  ${SB.lead({id: 'fish-lead', kicker: SB.Ti('fish-title'), q: SB.Ti('fish-question'), a: SB.Ti('fish-answer'), plot: 'fishLead', title: SB.Ti('fish-op-chart-title'),
    note: SB.Ti('fish-lead-note'), src: `Source: SPIA 2025, Table 22 (PDF p.71); ledger rows ${leadIds.map(x => hEst(x[1])).join(', ')}.`,
    table: SB.table(['Strain', 'Share of households farming the species', 'Unit', 'Year', 'Estimate'], leadIds.map(([nm, id]) => [nm, {h: SB.fill('{{' + id + '}}'), r: true}, SB.hv(id, 'unit'), SB.hv(id, 'year'), {h: hEst(id)}]))})}
  <div class="block" id="fish-twobases">
    ${SB.chart({title: SB.Ti('fish-twobases-title'),
      sub: 'Two denominators, two panels: never compared across panels. Self-reported, grade B; lower bounds.', body: f01, cap: SB.T('fish-breadth-caveat'),
      src: '<p>Source: SPIA 2025, Table 22 (PDF p.71) and Table 26 (PDF p.98); ledger rows beside each bar.</p>',
      table: SB.table(['Measure', 'Value', 'Unit', 'Year', 'Estimates'], ['FISH_G3_PCT', 'FISH_GIFT_PCT', 'FISH_G3_PCT_T26', 'FISH_GIFT_PCT_T26', 'FISH_G3_THOUSAND', 'FISH_GIFT_THOUSAND', 'FISH_G3_EXEC'].map(id => [SB.hv(id, 'denominator') || id, {h: SB.fill('{{' + id + '}}'), r: true}, SB.hv(id, 'unit'), SB.hv(id, 'year'), {h: hEst(id)}]))})}
  </div>
  <div class="block" id="fish-levels-intro"><div class="prose">${SB.T('fish-levels')}</div></div>

  <div class="block" id="fish-strains"><h2>${SB.Ti('fish-released-title')}</h2><div class="prose">${SB.T('fish-released')}</div>
    ${SB.chart({title: SB.tpl('fish-tl-title', {dated: dated.length, n: T.length, wf: wf.length}), body: '<div id="fishTL"></div>', cap: `<p class="mx-caveat">${SB.Ti('fish-tl-caveat')}</p>`})}
    <details class="alt"><summary>${SB.fill('The register\'s {{FISH_REG_STRAINS}} improved strains, with the act or institute release behind each')}</summary>
      <div class="tw">${SB.table(['Strain', 'Species', 'Developer', 'Release basis', 'Government act', 'Register CGIAR code', 'Status'], F.strains.map(s => [{h: `<a href="${REG}#fish" target="_blank" rel="noopener">${esc(s.strain_name_std)}</a>`}, `${s.species_common_en || ''} (${s.species_scientific || ''})`, s.developer || '', s.release_basis || '', s.government_act || '', {h: `${SB.glyph(/^[123]$/.test(s.cgiar_role) ? 'm-team' : 'm-none')} ${esc(s.cgiar_role || '')} ${esc(roleWord[s.cgiar_role] || '')}${s.cgiar_center ? ', ' + esc(s.cgiar_center) : ''}`}, s.status || '']))}</div>
      <p class="small">Source: ${esc(F.meta.source)}. ${SB.Ti('fish-acts')} <a href="${REG}#fish" target="_blank" rel="noopener">Open the register's fish section</a>.</p></details></div>

  <div class="block" id="fish-levels-block"><h2>${SB.Ti('fish-hatchery-title')}</h2><div class="prose">${SB.T('fish-hatchery')}</div>
    ${SB.chart({title: SB.tpl('fish-lv-title', {year: hhYears.join(', ')}), body: '<div id="fishLV"></div>'})}
    <details class="alt"><summary>Ledger rows: hatchery availability (${esc(avail.length)}) and dissemination (${esc(diss.length)})</summary>
      <div class="tw">${SB.ledgerTable(avail)}</div>${diss.length ? `<h3 style="margin-top:14px">Fry, fingerlings and training: dissemination, never adoption</h3><div class="tw">${SB.ledgerTable(diss)}</div>` : ''}</details></div>

  <div class="block" id="fish-gift-g3"><h2>${SB.Ti('fish-breadth-title')}</h2><div class="prose">${SB.T('fish-breadth')}</div>
    <p class="small">The household shares are charted at the top of this page.</p>
    ${g3.length ? SB.chart({id: 'f02', title: SB.tpl('fish-g3-title', {year: SB.hv('FISH_YEAR'), tbl_a: G.FISH_G3_THOUSAND ? kfmt(G.FISH_G3_THOUSAND.x) : 'unknown', tbl_b: G.FISH_G3_T26_MILLION ? kfmt(G.FISH_G3_T26_MILLION.x) : 'unknown', same: g3same ? SB.Tp('fish-g3-same') : '', exec: G.FISH_G3_EXEC ? (g3w(G.FISH_G3_EXEC) ? g3w(G.FISH_G3_EXEC) + ' ' : '') + kfmt(G.FISH_G3_EXEC.x) : 'unknown'}),
      sub: 'One point per figure, each with its own page. They are not three years or three methods of one series, so no line joins them and none is preferred here. Self-reported purchases, grade B.', body: f02,
      cap: '<p>The report also calls the number reached "a very conservative lower bound" in its text (PDF p.97). Which figure SPIA stands by is a question for SPIA.</p>',
      src: '<p>Source: SPIA 2025, PDF p.14, p.71 and p.98; ledger rows beside each point.</p>',
      table: SB.table(['Where in the report', 'Value as printed', 'Unit', 'In thousand households', 'Page', 'Estimate', 'Flags'], g3.map(p => [p.where, p.row.value, p.row.unit, g3lab(p), p.row.page_or_table, {h: ev(p.row.estimate_id)}, p.row.flags]))}) : ''}
    <div class="prose" style="margin-top:12px">${SB.T('fish-breadth-overtime')}</div></div>

  <div class="block" id="fish-ponds"><h2>Pond farming across ${rounds.length} survey rounds, ${esc(first)} to ${esc(last)}</h2>
    ${SB.chart({title: SB.tpl('fish-map-title', {pf: f1(val(first, 'national', null, 'POND')), pl: f1(val(last, 'national', null, 'POND')), first, last, zr: zNat ? Math.abs(zNat.z).toFixed(1) : 'unknown', lowtxt: lowTxt, divtxt: divTxt.replace(/<[^>]+>/g, '')}), sub: SB.Ti('fish-map-sub'), body: '<div id="fishMap"></div>'})}
    ${SB.chart({title: SB.tpl('fish-sp-title', {tlo: f1(Math.min(...tiv)), thi: f1(Math.max(...tiv))}), body: '<div id="fishSP"></div>', cap: `<p class="mx-caveat">${SB.tpl('fish-sp-caveat', {last})}</p>`})}
  </div>

  <div class="block" id="fish-transitions"><h2>${SB.Ti('fish-transitions-title')}</h2><p class="mx-caveat">${SB.Ti('fish-transitions')}</p></div>

  ${U ? `<div class="block" id="fish-link"><h2>CGIAR link</h2><div class="prose">${SB.T('fish-link')}</div>
    <figure class="chart"><h3>${SB.fill('Our list has {{HOME_GROUP_Fish}} fish rows; their CGIAR roles are shown as recorded, classified and proposed apart')}</h3><div id="fsblock"></div><div class="src"><p>Source: the stocktake's recorded CGIAR role and its basis. ${SB.Ti('notice-stocktake')}</p></div></figure></div>` : ''}
  <div class="block" id="fish-depth"><h2>${SB.Ti('fish-depth-title')}</h2><div class="prose">${SB.T('fish-depth')}</div></div>
  <div class="block" id="fish-bothways"><h2>${SB.Ti('bothways-title')}</h2><div class="bw-cols">${SB.T('fish-bothways')}</div>
    <details class="plain" id="fish-files"><summary>Files and methods</summary><div class="prose">${SB.T('fish-files')}</div></details></div>
  ${U ? `<div class="block"><h2>All fish rows on our list</h2><div id="fslist"></div></div>` : ''}`;

  SB.leadBars($('#fishLead'), leadIds.map(([nm, id, sp]) => ({key: nm, keySub: `of ${sp}-farming households`, v: SB.hnum(id), lab: `${SB.hv(id)} percent`, cls: 'meas',
    tip: `${nm}: ${SB.hv(id)} ${SB.hv(id, 'unit')} (${SB.hv(id, 'estimate_ids')})`})), {max: 100, track: true, ticks: [0, 25, 50, 75, 100], axis: 'percent of the households farming that species', lw: 190, bh: 22, rowGap: 14,
    aria: 'Share of households farming rohu or tilapia that bought the improved strain; the table below has the values'});
  VIZ.fish.timeline($('#fishTL'), fm);
  VIZ.fish.levels($('#fishLV'), fm, {expert, expertLabel: SB.Tp('fish-lv-expert'), caveat: esc(SB.Tp('fish-lv-caveat'))});
  VIZ.districtMap($('#fishMap'), {geo, data: waves, indicator: 'POND', level: 'division', allowDistrict: true,
    source: esc(SB.Tp('fish-map-source')), caveat: esc(SB.Tp('fish-map-caveat'))});
  VIZ.fish.species($('#fishSP'), waves, {source: SB.Tp('fish-map-source')});
  if (U) { $('#fsblock').appendChild(sb.wrap); sb.init(); SB.stList($('#fslist'), recs, 'fl'); }
};
})();
