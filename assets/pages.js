/* SPIA Bangladesh homepage, working draft: Fish, Other crops, Mechanization and practices, Policies.
   Same order on every sector page: the answer, what was released, the CGIAR link (classified and proposed apart),
   breadth, depth, what difference it made, gaps, then the full list. Numbers come from data/headline.json
   placeholders, the evidence ledger (data/reach.csv, each value with its estimate_id) or counted lists. */
(function () {
'use strict';
const SB = window.SB, {$, $$, esc, nf, regLink, REG} = SB;
const ev = id => `<a href="#evidence:${esc(id)}">${esc(id)}</a>`;
const hEst = id => (SB.hv(id, 'estimate_ids') || '').split(/;\s*/).filter(x => /^[A-Z]+-\d+$/.test(x)).map(ev).join(', ');

// a sector's stocktake rows: unit chart grouped by crop or by link status, plus a searchable list
function sectorBlock(sec, recs, groupsOrder, idp) {
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div class="seg" role="radiogroup" aria-label="Group the marks" id="${idp}seg"><button type="button" role="radio" aria-checked="true" data-k="g">By group</button><button type="button" role="radio" aria-checked="false" data-k="l">By CGIAR link</button></div>
    <div id="${idp}uni"></div>${SB.linkKey()}
    <details class="alt"><summary>Table of the marks as grouped</summary><div class="tw" id="${idp}tab"></div></details>`;
  return {wrap, init() {
    const U = SB.units($('#' + idp + 'uni'), recs, {lw: 230, tip: r => `<b>${esc(r.name)}</b><br>${esc(r.group)}${r.year ? ', ' + esc(r.year) : ''}<br>${esc(SB.LINK_WORD[r.link_status])}${r.cgRole !== 'None identified' ? ': ' + esc(r.cgRole) : ''}<br>Reach: ${esc(r.reach_class)}`, click: r => { location.hash = 'inn-' + r.id; }});
    const set = k => {
      $$('#' + idp + 'seg button').forEach(b => b.setAttribute('aria-checked', b.dataset.k === k));
      const gs = k === 'g' ? U.regroup(groupsOrder.map(g => ({key: g, label: esc(g)})), r => r.group) : U.regroup(SB.LINK_ORDER.map(s => ({key: s, label: `${SB.glyph(SB.LINK[s])} ${esc(s)}`})), r => r.link_status);
      $('#' + idp + 'tab').innerHTML = SB.table(['Group', 'Rows', 'Team-classified role', 'Proposed role', 'No link identified'], gs.map(g => { const m = g.members.map(i => recs[i]); const c = s => m.filter(r => r.link_status === s).length; return [{h: g.label}, SB.num(m.length, 0), SB.num(c('Team classification'), 0), SB.num(c('Proposed (to verify)'), 0), SB.num(c('None identified'), 0)]; }));
    };
    $$('#' + idp + 'seg button').forEach(b => b.addEventListener('click', () => set(b.dataset.k)));
    set('g');
  }};
}
function stList(host, recs, idp) {
  host.innerHTML = `<div class="bar1"><label style="display:flex;flex-direction:column;gap:3px;font-size:12.5px;min-width:min(320px,100%)">Search this list<input type="search" id="${idp}q" placeholder="name or developer type"></label><span class="small" id="${idp}n"></span></div><div class="tw sticky" id="${idp}t"></div>${SB.NOTICE()}`;
  const draw = () => {
    const q = $('#' + idp + 'q').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const rows = recs.filter(r => q.every(w => [r.name, r.group, r.developer_sector, r.cgRole, r.kind].join(' ').toLowerCase().includes(w)));
    $('#' + idp + 'n').textContent = `${rows.length} of ${recs.length} rows`;
    const C = SB.cap(idp, rows, draw, q.length > 0);
    $('#' + idp + 't').innerHTML = SB.table(['Innovation', 'Group', 'Year', 'Developer type', 'CGIAR link in the stocktake', 'Evidence of reach'],
      C.rows.map(r => [{h: `<a href="#inn-${r.id}">${esc(r.name || 'name not given')}</a>${r.register_variety_id ? ' <span class="small">(' + regLink(r.register_variety_id, 'register') + ')</span>' : ''}`}, r.group, r.year || 'not given', r.developer_sector, {h: `${SB.glyph(SB.LINK[r.link_status])} ${esc(r.cgRole)}${r.link_status === 'Proposed (to verify)' ? ', proposed' : r.link_status === 'Team classification' ? ', team-classified' : ''}`}, r.reach_class])) + C.more;
  };
  $('#' + idp + 'q').addEventListener('input', draw); draw();
}
SB.stList = stList;
const ledgerTable = (rows, extra) => SB.table(['Estimate', 'As the source names it', 'What is measured', 'Value', 'Year', 'Grade', 'Flags'],
  rows.map(r => [{h: ev(r.estimate_id)}, r.source_innovation_label, r.metric, {h: `${esc(r.value)} <span class="muted">${esc(r.unit)}</span>`}, `${r.year} ${r.season}`.trim(), SB.gradeLabel(r.evidence_grade), r.flags]));

// ---------- FISH ----------
SB.pages.fish = async function (sec) {
  const [U, F, R] = await Promise.all([SB.json('universe.json'), SB.json('register_fish.json'), SB.csv('reach.csv')]);
  const recs = U.records.filter(r => r.group === 'Fish');
  const fishR = R.filter(r => r.sector === 'Fish');
  const avail = fishR.filter(r => r.stage === 'available'), diss = fishR.filter(r => r.stage === 'disseminated');
  const roleWord = {'1': 'CGIAR line released directly', '2': 'CGIAR parent or earlier ancestor', '3': 'collaboration or funding only', '4': 'no CGIAR element', '5': 'unknown'};
  const panel = (lab, ids, axis) => `<div><h4>${lab}</h4>${SB.rowChart(ids.map(([name, id]) => ({label: esc(name), marks: [{v: SB.hnum(id), bar: true, lab: esc(SB.hv(id)) + '%', tip: `${name}: ${SB.hv(id)} ${SB.hv(id, 'unit')} (${SB.hv(id, 'estimate_ids')})`}], right: hEst(id)})), (() => { const mx = SB.niceMax(Math.max(...ids.map(x => SB.hnum(x[1])))); return {max: mx, ticks: [0, mx / 2, mx], axis, lw: '110px', rw: '86px'}; })())}</div>`;
  const f01 = `<div class="smallmult">${panel('Table 22: of all households farming the species', [['G3 rohu', 'FISH_G3_PCT'], ['GIFT tilapia', 'FISH_GIFT_PCT']], 'percent of households farming rohu (G3) or tilapia (GIFT)')}${panel('Table 26: of households that bought fingerlings', [['G3 rohu', 'FISH_G3_PCT_T26'], ['GIFT tilapia', 'FISH_GIFT_PCT_T26']], 'percent of rohu or tilapia farmers who bought fingerlings')}</div>`;
  // coordinator decision on referee item 18: SPIA's three G3 rohu household figures, one point each, each with its own source; never joined
  const g3 = [['Table 22', 'FISH_G3_THOUSAND', 1], ['Table 26', 'FISH_G3_T26_MILLION', 1000], ['Executive summary', 'FISH_G3_EXEC', 1 / 1000]].map(([where, id, k]) => {
    const row = R.find(r => r.estimate_id === SB.hv(id, 'estimate_ids'));
    return {where, id, row, x: +String(SB.hv(id)).replace(/[^0-9.]/g, '') * k};
  }).filter(p => p.row && isFinite(p.x));
  const g3max = SB.niceMax(Math.max(...g3.map(p => p.x)) * 1.15);
  const f02 = SB.rowChart(g3.map(p => ({label: `${esc(p.where)}<small>${esc(p.row.page_or_table)}</small>`, tall: true,
    marks: [{v: p.x, cls: 'sq', lab: esc(p.row.value) + ' ' + esc(p.row.unit), tip: `${p.row.estimate_id}: ${p.row.value} ${p.row.unit}; ${p.row.page_or_table}`}], right: ev(p.row.estimate_id)})),
    {max: g3max, ticks: [0, g3max / 2, g3max], axis: 'thousand households, each figure as SPIA prints it; points are not joined, ordered or averaged', lw: '200px', rw: '86px'});
  const sb = sectorBlock(sec, recs, ['Fish'], 'fs');
  sec.innerHTML = `
  <div class="block first"><h1>${SB.Ti('fish-title')}</h1><p class="answer">${SB.Ti('fish-answer')}</p><div class="prose">${SB.T('fish-levels')}</div></div>
  <div class="block"><h2>${SB.Ti('fish-released-title')}</h2><div class="prose">${SB.T('fish-released')}</div>
    <figure class="chart"><h3>${SB.fill('The register lists {{FISH_REG_STRAINS}} improved fish strains, each with the act or institute release behind it')}</h3>
      <div class="tw">${SB.table(['Strain', 'Species', 'Developer', 'Release basis', 'Government act', 'Register CGIAR code', 'Status'], F.strains.map(s => [{h: `<a href="${REG}#fish" target="_blank" rel="noopener">${esc(s.strain_name_std)}</a>`}, `${s.species_common_en || ''} (${s.species_scientific || ''})`, s.developer || '', s.release_basis || '', s.government_act || '', {h: `${SB.glyph(/^[123]$/.test(s.cgiar_role) ? 'm-team' : 'm-none')} ${esc(s.cgiar_role || '')} ${esc(roleWord[s.cgiar_role] || '')}${s.cgiar_center ? ', ' + esc(s.cgiar_center) : ''}`}, s.status || '']))}</div>
      <details class="alt"><summary>Planned or other fish events in the register (${esc(F.events.length)})</summary><div class="tw">${SB.table(['Event', 'Type', 'Strain', 'Status', 'CGIAR centre'], F.events.map(e => [e.event_id, e.event_type || '', e.strain_name || '', e.status || '', e.cgiar_center || '']))}</div></details>
      <div class="src"><p>Source: ${esc(F.meta.source)}. ${SB.Ti('fish-acts')} <a href="${REG}#fish" target="_blank" rel="noopener">Open the register's fish section</a>.</p></div></figure></div>
  <div class="block"><h2>CGIAR link</h2><div class="prose">${SB.T('fish-link')}</div>
    <figure class="chart"><h3>${SB.fill('The stocktake lists {{HOME_GROUP_Fish}} fish rows; their CGIAR roles are shown as recorded, classified and proposed apart')}</h3><div id="fsblock"></div><div class="src"><p>Source: stocktake fields cgRole and roleBasis. ${SB.Ti('notice-stocktake')}</p></div></figure></div>
  <div class="block"><h2>${SB.Ti('fish-hatchery-title')}</h2><div class="prose">${SB.T('fish-hatchery')}</div>
    <div class="tw" style="max-width:1100px">${ledgerTable(avail)}</div>
    ${diss.length ? `<h3 style="margin-top:18px">Fry, fingerlings and training: dissemination, never adoption</h3><div class="tw">${ledgerTable(diss)}</div>` : ''}</div>
  <div class="block"><h2>${SB.Ti('fish-breadth-title')}</h2><div class="prose">${SB.T('fish-breadth')}</div>
    ${SB.chart({title: SB.fill('By their own report, {{FISH_G3_PCT}} percent of rohu-farming households bought G3 rohu fry and {{FISH_GIFT_PCT}} percent of tilapia-farming households bought GIFT fry in {{FISH_YEAR}}'),
      sub: 'Two denominators, two panels: never compared across panels. Self-reported, grade B; lower bounds.', body: f01, cap: SB.T('fish-breadth-caveat'),
      src: '<p>Source: SPIA 2025, Table 22 (PDF p.71) and Table 26 (PDF p.98); ledger rows beside each bar.</p>',
      table: SB.table(['Measure', 'Value', 'Unit', 'Year', 'Estimates'], ['FISH_G3_PCT', 'FISH_GIFT_PCT', 'FISH_G3_PCT_T26', 'FISH_GIFT_PCT_T26', 'FISH_G3_THOUSAND', 'FISH_GIFT_THOUSAND', 'FISH_G3_EXEC'].map(id => [SB.hv(id, 'denominator') || id, {h: SB.fill('{{' + id + '}}'), r: true}, SB.hv(id, 'unit'), SB.hv(id, 'year'), {h: hEst(id)}]))})}
    ${g3.length ? SB.chart({id: 'f02', title: SB.fill('SPIA\'s report gives three figures for the households G3 rohu reached in {{FISH_YEAR}}: {{FISH_G3_THOUSAND}} thousand (Table 22), {{FISH_G3_T26_MILLION}} million (Table 26) and {{FISH_G3_EXEC}} (executive summary)'),
      sub: 'One point per figure, each with its own page. They are not three years or three methods of one series, so no line joins them and none is preferred here. Self-reported purchases, grade B.', body: f02,
      cap: '<p>The report also calls the number reached "a very conservative lower bound" in its text (PDF p.97). Which figure SPIA stands by is a question for SPIA.</p>',
      src: '<p>Source: SPIA 2025, PDF p.14, p.71 and p.98; ledger rows beside each point.</p>',
      table: SB.table(['Where in the report', 'Value as printed', 'Unit', 'Page', 'Estimate', 'Flags'], g3.map(p => [p.where, p.row.value, p.row.unit, p.row.page_or_table, {h: ev(p.row.estimate_id)}, p.row.flags]))}) : ''}
    <div class="prose" style="margin-top:12px">${SB.T('fish-breadth-overtime')}</div></div>
  <div class="block"><h2>${SB.Ti('fish-depth-title')}</h2><div class="prose">${SB.T('fish-depth')}</div></div>
  <div class="block"><h2>What difference it made</h2><div class="prose">${SB.T('fish-difference')}</div></div>
  <div class="block" id="fish-bothways"><h2>${SB.Ti('bothways-title')}</h2><div class="prose">${SB.T('fish-bothways')}</div></div>
  <div class="block"><h2>Gaps</h2><div class="prose">${SB.T('fish-gaps')}</div></div>
  <div class="block"><h2>All fish rows in the stocktake</h2><div id="fslist"></div></div>`;
  $('#fsblock').appendChild(sb.wrap); sb.init();
  stList($('#fslist'), recs, 'fl');
};

// ---------- OTHER CROPS ----------
SB.pages.other = async function (sec) {
  const [U, R] = await Promise.all([SB.json('universe.json'), SB.csv('reach.csv')]);
  const crops = ['Wheat', 'Maize', 'Potato & sweet potato', 'Lentil', 'Chickpea', 'Groundnut'];
  const recs = U.records.filter(r => crops.includes(r.group));
  const counts = {}; recs.forEach(r => counts[r.group] = (counts[r.group] || 0) + 1);
  const order = crops.slice().sort((a, b) => counts[b] - counts[a]);
  const C = [['Wheat', 'OTH_WHEAT', 'wheat'], ['Lentil', 'OTH_LENTIL', 'lentil'], ['Groundnut', 'OTH_GROUNDNUT', 'groundnut'], ['Potato', 'OTH_POTATO', 'potato'], ['Maize', 'OTH_MAIZE', 'maize']];
  const vals = C.map(c => SB.hnum(c[1])), hi = C[vals.indexOf(Math.max(...vals))], lo = C[vals.indexOf(Math.min(...vals))];
  // referee (role 5): one row per crop, each row naming its own denominator, on a shared 0 to 100 scale; the five tiny
  // separate panels were hard to read and still invited comparison without saying whose percent each bar is
  const o01 = SB.rowChart(C.map(([name, id, w]) => ({label: `${esc(name)}<small>of ${esc(w)}-growing households</small>`, tall: true,
    marks: [{v: SB.hnum(id), bar: true, lab: esc(SB.hv(id)) + '%', tip: `${name}: ${SB.hv(id)} percent of ${w}-growing households (${SB.hv(id, 'estimate_ids')})`}], right: hEst(id)})),
    {max: 100, ticks: [0, 25, 50, 75, 100], axis: 'percent of the households growing that crop who report a CGIAR-related variety; each row has its own denominator', lw: '200px', rw: '86px'});
  const dna = R.find(r => r.estimate_id === (SB.hv('OTH_WHEAT_DNA', 'estimate_ids') || '').split(/;\s*/)[0]);
  const decs = [...new Set(recs.map(r => r.decade))].sort((a, b) => (a === 'unknown') - (b === 'unknown') || a.localeCompare(b));
  const sb = sectorBlock(sec, recs, order, 'oc');
  const imp = R.filter(r => r.stage === 'impact' && /Wheat|Pulses/.test(r.sector));
  sec.innerHTML = `
  <div class="block first"><h1>${SB.Ti('other-title')}</h1><p class="answer">${SB.Ti('other-answer')}</p><div class="prose">${SB.T('other-scope')}</div></div>
  <div class="block"><h2>What was released or introduced, over time</h2>
    <figure class="chart"><h3>${SB.fill('{{OTH_ST_ROWS}} stocktake rows for these crops, by the decade of the stocktake\'s year field')}</h3>
      <div class="sub">A count of listed innovations by decade; recent decades are better documented, so this is not a rate of innovation. Rows with no year keep their own column.</div>
      <div class="tw">${SB.table(['Crop'].concat(decs.map(d => d === 'unknown' ? 'year not given' : d)).concat(['All']), order.map(g => [g].concat(decs.map(d => SB.num(recs.filter(r => r.group === g && r.decade === d).length, 0))).concat([SB.num(counts[g], 0)])))}</div>
      <div class="src"><p>Source: stocktake year field, counted. ${SB.Ti('notice-stocktake')}</p></div></figure></div>
  <div class="block"><h2>CGIAR link, classified and proposed shown apart</h2>
    <figure class="chart"><h3>One mark per stocktake row; the link code is drawn on every mark</h3><div id="ocblock"></div><div class="src"><p>Source: stocktake fields cgRole and roleBasis. ${SB.Ti('notice-stocktake')}</p></div></figure></div>
  <div class="block"><h2>Breadth: households growing a CGIAR-related variety</h2>
    ${SB.chart({title: SB.fill(`${hi[0]} growers reported a CGIAR-related variety most often ({{${hi[1]}}} percent) and ${lo[0].toLowerCase()} growers least often ({{${lo[1]}}} percent), in {{OTH_YEAR}}`),
      sub: 'One row per crop. Each row is a share of the households that grow that crop, so the bars are not shares of all farmers and cannot be added. Self-reported, grade B.', body: o01, cap: SB.T('other-chart-caption'),
      src: '<p>Source: SPIA 2025, Table 21 (PDF p.70); ledger rows beside each bar.</p>',
      table: SB.table(['Crop', 'Value', 'Unit', 'Denominator', 'Year', 'Estimates'], C.map(([n, id]) => [n, SB.num(SB.hv(id)), SB.hv(id, 'unit'), SB.hv(id, 'denominator'), SB.hv(id, 'year'), {h: hEst(id)}]))})}
    ${dna ? SB.chart({title: SB.fill('A regional DNA study cited by SPIA found {{OTH_WHEAT_DNA}} percent of wheat samples CGIAR-related in {{OTH_WHEAT_DNA.year}}, {{OTH_WHEAT_DNA.note}}'), sub: 'Its own panel: a secondary citation, regional, not a national household sample; never on the household axis.',
      body: SB.rowChart([{label: `Wheat samples<small>${esc(SB.gradeLabel(dna.evidence_grade))}; ${esc(SB.hv('OTH_WHEAT_DNA', 'note'))}</small>`, tall: true, marks: [{v: +dna.value, cls: 'sq', labLeft: true, lab: esc(dna.value) + '%', tip: `${dna.estimate_id}: ${dna.value} ${dna.unit}; ${SB.hv('OTH_WHEAT_DNA', 'note')}`}], right: ev(dna.estimate_id)}], {max: 100, ticks: [0, 50, 100], axis: dna.unit + '; ' + dna.denominator, lw: '220px', rw: '86px'}),
      cap: SB.T('other-wheat-dna'), src: `<p>Source: ${esc(dna.source)}, ${esc(dna.page_or_table)}. ${esc(SB.gradeLabel(dna.evidence_grade))}; flags: ${esc(dna.flags)}</p>`}) : ''}
    <div class="prose" style="margin-top:14px">${SB.T('other-breadth-overtime')}</div></div>
  <div class="block"><h2>Depth</h2><div class="prose">${SB.T('other-depth')}</div></div>
  <div class="block"><h2>What difference it made</h2><div class="prose">${SB.T('other-difference')}</div>${imp.length ? `<div class="tw" style="margin-top:8px">${ledgerTable(imp)}</div>` : ''}</div>
  <div class="block" id="other-bothways"><h2>${SB.Ti('bothways-title')}</h2><div class="prose">${SB.T('other-bothways')}</div></div>
  <div class="block"><h2>Gaps</h2><div class="prose">${SB.T('other-gaps')}</div></div>
  <div class="block"><h2>All rows for these crops in the stocktake</h2><div id="oclist"></div></div>`;
  $('#ocblock').appendChild(sb.wrap); sb.init();
  stList($('#oclist'), recs, 'ol');
};

// ---------- MECHANIZATION AND PRACTICES ----------
SB.pages.mech = async function (sec) {
  const [U, R] = await Promise.all([SB.json('universe.json'), SB.csv('reach.csv')]);
  const groups = ['Natural resource management', 'Mechanization', 'Cross-cutting'];
  const recs = U.records.filter(r => groups.includes(r.group));
  const E = id => R.find(r => r.estimate_id === id);
  const first = id => (SB.hv(id, 'estimate_ids') || '').split(/;\s*/)[0];
  const awd1 = E(first('MECH_AWD_ONE')), awdA = E(first('MECH_AWD_ALL')), afpL = E(first('MECH_AFP_LATE')), afpE = E(first('MECH_AFP_EARLY'));
  const weak = (awd1 && awd1.flags) || '';
  const m01 = SB.rowChart([
    {label: 'Dried at least one plot', marks: [{v: SB.hnum('MECH_AWD_ONE'), bar: true, lab: esc(SB.hv('MECH_AWD_ONE')) + '%', tip: `${SB.hv('MECH_AWD_ONE')} percent (${SB.hv('MECH_AWD_ONE', 'estimate_ids')})`}], right: hEst('MECH_AWD_ONE')},
    {label: 'Dried all their plots', marks: [{v: SB.hnum('MECH_AWD_ALL'), bar: true, lab: esc(SB.hv('MECH_AWD_ALL')) + '%', tip: `${SB.hv('MECH_AWD_ALL')} percent (${SB.hv('MECH_AWD_ALL', 'estimate_ids')})`}], right: hEst('MECH_AWD_ALL')}],
    {max: SB.niceMax(SB.hnum('MECH_AWD_ONE') * 1.15), ticks: [0, SB.niceMax(SB.hnum('MECH_AWD_ONE') * 1.15) * 0.4, SB.niceMax(SB.hnum('MECH_AWD_ONE') * 1.15) * 0.8], axis: awd1 ? 'percent of ' + awd1.denominator : 'percent of households', lw: '170px', rw: '86px'});
  const m02 = afpL && afpE ? SB.rowChart([afpE, afpL].map(r => ({label: `${esc(r.year)}<small>${esc(r.denominator)}</small>`, tall: true, marks: [{v: +r.value, cls: 'sq', lab: esc(r.value) + '%', tip: `${r.estimate_id}: ${r.value} ${r.unit}; ${r.denominator}`}], right: ev(r.estimate_id)})),
    {max: SB.niceMax(Math.max(+afpE.value, +afpL.value)), ticks: [0, SB.niceMax(Math.max(+afpE.value, +afpL.value)) / 2, SB.niceMax(Math.max(+afpE.value, +afpL.value))], axis: 'percent of households, each on its own printed denominator; the two years are not joined', lw: '260px', rw: '86px'}) : '';
  const machines = R.filter(r => ['SPIA-0257', 'SPIA-0265'].includes(r.estimate_id) || (r.sector === 'Mechanization' && r.stage === 'adopted' && /^SPIA/.test(r.estimate_id)));
  const diss = R.filter(r => r.stage === 'disseminated' && groups.concat(['Mechanization']).includes(r.sector));
  const sb = sectorBlock(sec, recs, groups, 'mc');
  sec.innerHTML = `
  <div class="block first"><h1>${SB.Ti('mech-title')}</h1><p class="answer">${SB.Ti('mech-answer')}</p><div class="prose">${SB.T('mech-scope')}</div></div>
  <div class="block"><h2>What was introduced, and its CGIAR link</h2>
    <figure class="chart"><h3>${SB.fill('The stocktake lists {{MECH_ST_ROWS}} machines, practices and cross-cutting programmes; most CGIAR roles among them are proposed')}</h3><div id="mcblock"></div><div class="src"><p>Source: stocktake fields group, cgRole and roleBasis. ${SB.Ti('notice-stocktake')}</p></div></figure></div>
  <div class="block"><h2>${SB.Ti('mech-partial-title')}</h2>
    <div class="beside"><div class="prose">${SB.T('def-partial-adoption')}</div><aside><p><b>SPIA on the CGIAR link:</b> ${esc(weak)}</p></aside></div>
    ${SB.chart({title: SB.fill('{{MECH_AWD_ONE}} percent of irrigating rice households dried at least one Boro plot, but only {{MECH_AWD_ALL}} percent dried all of them, in {{MECH_YEAR}}'),
      sub: 'Alternate wetting and drying as SPIA counts it. Same households, two definitions; the gap is partial adoption. Self-reported, grade B.', body: m01, cap: SB.T('mech-partial') + SB.T('mech-awd-caveat'),
      src: '<p>Source: SPIA 2025, Table 24 (PDF p.78).</p>', table: SB.table(['Measure', 'Value', 'Unit', 'Year', 'Estimates'], ['MECH_AWD_ONE', 'MECH_AWD_ALL', 'MECH_AWD_PIPE_WORDS', 'MECH_AWD_PIPES_DIST'].map(id => id === 'MECH_AWD_PIPE_WORDS'
        ? [SB.hv('MECH_AWD_PIPE', 'note'), {h: '&ldquo;' + SB.fill('{{' + id + '}}') + '&rdquo; ' + esc(SB.hv(id, 'note')) + '; weak or contested CGIAR link, per SPIA'}, SB.hv(id, 'unit'), SB.hv(id, 'year'), {h: hEst(id)}]
        : [SB.hv(id, 'note') || id, {h: SB.fill('{{' + id + '}}'), r: true}, SB.hv(id, 'unit'), SB.hv(id, 'year'), {h: hEst(id)}]))})}
  </div>
  <div class="block"><h2>Axial flow pumps and other machines</h2>
    ${m02 ? SB.chart({title: SB.fill('SPIA reports axial flow pump use by {{MECH_AFP_EARLY}} percent of households in {{MECH_AFP_EARLY.year}} and {{MECH_AFP_LATE}} percent in {{MECH_AFP_LATE.year}}, on differently worded denominators'),
      sub: 'Two survey rounds as SPIA prints them. The question wording across rounds has not been checked here, so the comparison is SPIA\'s; the points are not joined.', body: m02,
      cap: SB.T('mech-afp') + `<p><b>SPIA on the CGIAR link:</b> ${esc(afpL.flags)}</p>`, src: `<p>Source: ${esc(afpE.page_or_table)}; ${esc(afpL.page_or_table)}. Grade B.</p>`}) : ''}
    <div class="prose" style="margin-top:12px">${SB.T('mech-other-machines')}</div>
    <details class="alt"><summary>Ledger rows for machines (${esc(machines.length)})</summary><div class="tw">${ledgerTable(machines)}</div></details></div>
  <div class="block"><h2>Dissemination, never adoption</h2><div class="prose">${SB.T('mech-dissemination-note')}</div>
    <div class="tw">${ledgerTable(diss)}</div></div>
  <div class="block"><h2>Depth and persistence</h2><div class="prose">${SB.T('mech-depth')}</div></div>
  <div class="block"><h2>What difference it made</h2><div class="prose">${SB.T('mech-difference')}${SB.T('mech-crosscutting')}</div></div>
  <div class="block" id="mech-bothways"><h2>${SB.Ti('bothways-title')}</h2><div class="prose">${SB.T('mech-bothways')}</div></div>
  <div class="block"><h2>All rows in the stocktake</h2><div id="mclist"></div></div>`;
  $('#mcblock').appendChild(sb.wrap); sb.init();
  stList($('#mclist'), recs, 'ml');
};

// ---------- POLICIES ----------
SB.pages.policies = async function (sec) {
  const D = await SB.json('stocktake.json');
  const pol = D.policies.map((p, i) => Object.assign({_row: i}, p));
  pol.forEach(p => p._s = [p.title, p.desc, p.efforts, p.entity, (p.topics || []).join(' '), p.cgRaw, p.influence, p.impact, p.crops].join(' ').toLowerCase());
  const countBy = (arr, f) => { const m = new Map(); arr.forEach(x => [].concat(f(x)).forEach(k => { if (k != null && k !== '') m.set(k, (m.get(k) || 0) + 1); })); return [...m].sort((a, b) => b[1] - a[1]); };
  const opts = (vals, all) => `<option value="">${esc(all)}</option>` + vals.map(v => `<option>${esc(v)}</option>`).join('');
  const urlIn = t => (String(t || '').match(/https?:\/\/[^\s<>"')\]]+/g) || []);
  const linkify = t => esc(t).replace(/(https?:\/\/[^\s<>"')\]]+)/g, u => { const ok = SB.safeUrl(u.replace(/&amp;/g, '&')); return ok ? `<a href="${esc(ok)}" target="_blank" rel="noopener">${u}</a>` : u; });
  const evid = p => urlIn(p.impact).length ? 'a source is cited in the impact field; not yet read' : 'no source cited';
  const statuses = countBy(pol, p => p.status);
  sec.innerHTML = `
  <div class="block first"><h1>${SB.Ti('pol-title')}</h1><p class="answer">${SB.Ti('pol-answer')}</p><div class="prose">${SB.T('pol-intro')}${SB.T('pol-claimed')}</div>${SB.NOTICE()}</div>
  <div class="block">
    <figure class="chart"><h3>${SB.fill('{{POL_WITH_INFLUENCE}} of {{HOME_N_POLICIES}} policy rows state a CGIAR influence; each stays "claimed" until a source we have read supports it')}</h3>
      <div class="sub">${SB.T('pol-status')}</div>
      <div id="polstatus"></div>
      <div class="key"><span>${SB.glyph('m-pol', 'circle')}one policy row; influence claimed, not checked</span></div>
      <div class="src"><p>Source: stocktake policy fields status and influence, counted. ${SB.Ti('notice-stocktake')}</p></div>
      <details class="alt"><summary>Table: policy rows by status</summary><div class="tw">${SB.table(['Status as recorded (grouped)', 'Rows', 'With a claimed influence'], statuses.map(([s, n]) => [s, SB.num(n, 0), SB.num(pol.filter(p => p.status === s && p.influence).length, 0)]))}</div></details></figure>
    <div class="prose" style="margin-top:12px">${SB.T('pol-breadth')}</div>
  </div>
  <div class="block" id="pol-bothways"><h2>${SB.Ti('bothways-title')}</h2><div class="prose">${SB.T('pol-bothways')}</div></div>
  <div class="block" id="pollist"><h2>All policy rows</h2><div class="sub">${SB.T('pol-columns')}</div>
    <div class="controls c4">
      <label>Search<input type="search" id="pq" placeholder="policy, topic, ministry"></label>
      <label>Sector<select id="pg">${opts(countBy(pol, p => p.group).map(x => x[0]), 'All sectors')}</select></label>
      <label>CGIAR centre<select id="pc">${opts(countBy(pol, p => p.centers || []).map(x => x[0]), 'All centres')}</select></label>
      <label>Status<select id="ps">${opts(statuses.map(x => x[0]), 'All statuses')}</select></label>
    </div>
    <div class="bar1"><span id="pn"></span><button type="button" class="lk" id="preset">Clear filters</button></div>
    <div class="tw sticky"><table class="t" id="pt"><thead><tr><th scope="col">Title</th><th scope="col" class="hide-sm">Body that adopted it</th><th scope="col">Status</th><th scope="col" class="hide-sm">CGIAR centres named</th><th scope="col" class="hide-sm">CGIAR influence (claimed)</th><th scope="col" class="hide-sm">Evidence for the claim</th></tr></thead><tbody></tbody></table></div>
    <div class="pager"><span id="ppinfo"></span><button type="button" class="tb" id="pmore">Show more</button></div>
    ${SB.NOTICE()}
  </div>`;
  // status chart: one circle per policy row, grouped by status
  const drawStatus = () => {
    const host = $('#polstatus'), W = host.clientWidth || 800, phone = W < 560, lw = phone ? W : 230, x0 = phone ? 0 : lw + 16, p = 9, per = Math.max(10, Math.floor((W - x0) / p));
    let y = 0, s = '';
    statuses.forEach(([st, n]) => {
      const lines = Math.ceil(n / per);
      s += `<text x="0" y="${y + 10}" class="lab">${esc(st)}</text><text x="${phone ? W - 2 : lw}" y="${y + 10}" text-anchor="end" class="lab b">${esc(n)}</text>`;
      const my = phone ? y + 16 : y;
      for (let i = 0; i < n; i++) s += `<circle cx="${x0 + (i % per) * p + 4.5}" cy="${my + Math.floor(i / per) * p + 4.5}" r="3.4" class="m-pol"/>`;
      y = my + Math.max(16, lines * p) + 8;
    });
    host.innerHTML = `<svg width="${W}" height="${y}" role="img" aria-label="Policy rows by status">${s}</svg>`;
  };
  drawStatus(); new ResizeObserver(drawStatus).observe($('#polstatus'));
  let show = 40, openRow = null;
  const filtered = () => { const q = $('#pq').value.trim().toLowerCase().split(/\s+/).filter(Boolean), g = $('#pg').value, c = $('#pc').value, s = $('#ps').value; return pol.filter(p => (!g || p.group === g) && (!c || (p.centers || []).includes(c)) && (!s || p.status === s) && q.every(w => p._s.includes(w))); };
  const rec = p => `<div class="rec"><h3>${esc(p.title)}</h3><p class="recsub">Policy row ${esc(p._row)} (stocktake id ${esc(p.id || 'blank')}); ${esc(p.group || 'sector not given')}; status ${esc(p.status)}. <a href="#pol-${p._row}">Permanent link</a></p>
    <h4>Description</h4><div class="prose small">${linkify(p.desc || 'not recorded')}</div>
    <h4>CGIAR involvement, as the stocktake records it (claimed)</h4><dl class="dl"><dt>CGIAR centre(s)</dt><dd>${esc(p.cgRaw || 'not recorded')}</dd><dt>Centre tags</dt><dd>${esc((p.centers || []).join(', ') || 'none')}</dd><dt>Projects or efforts</dt><dd>${esc(p.efforts || 'not recorded')}</dd><dt>Type of influence</dt><dd>${p.influence ? 'Claimed: ' + esc(p.influence) : 'not recorded'}</dd><dt>Evidence for the claim</dt><dd>${esc(evid(p))}</dd></dl>
    <h4>Scope</h4><dl class="dl"><dt>Topic</dt><dd>${esc((p.topics || []).join(', ') || 'not recorded')}</dd><dt>Implementing entity</dt><dd>${esc(p.entity || 'not recorded')}</dd><dt>Crop coverage</dt><dd>${esc(p.crops || 'not recorded')}</dd><dt>Implementation status (as recorded)</dt><dd>${esc(p.statusRaw || 'not recorded')}</dd><dt>Status (grouped)</dt><dd>${esc(p.status)}</dd></dl>
    <h4>Impact, as recorded</h4><div class="prose small">${linkify(p.impact || 'not recorded')}</div>${SB.NOTICE()}</div>`;
  const draw = () => {
    const v = filtered();
    $('#pn').textContent = `${v.length} of ${pol.length} policy rows`;
    $('#ppinfo').textContent = `Showing ${Math.min(show, v.length)} of ${v.length}`;
    $('#pmore').hidden = v.length <= show;
    $('#pt tbody').innerHTML = v.slice(0, show).map(p => `<tr class="row${openRow === p._row ? ' open' : ''}" data-r="${p._row}"><td><button type="button" class="nm" aria-expanded="${openRow === p._row}">${esc(p.title)}</button></td><td class="hide-sm">${esc(p.entity || '')}</td><td>${esc(p.status)}</td><td class="hide-sm">${esc((p.centers || []).join(', '))}</td><td class="hide-sm">${p.influence ? 'Claimed: ' + esc(p.influence) : '<span class="muted">not recorded</span>'}</td><td class="hide-sm">${esc(evid(p))}</td></tr>${openRow === p._row ? `<tr class="det"><td colspan="6">${rec(p)}</td></tr>` : ''}`).join('') || `<tr><td colspan="6">No policy row matches these filters.</td></tr>`;
    $$('#pt button.nm').forEach(b => b.addEventListener('click', () => { const r = +b.closest('tr').dataset.r; openRow = openRow === r ? null : r; draw(); }));
  };
  ['pq', 'pg', 'pc', 'ps'].forEach(id => $('#' + id).addEventListener('input', () => { show = 40; draw(); }));
  $('#preset').addEventListener('click', () => { ['pq', 'pg', 'pc', 'ps'].forEach(id => $('#' + id).value = ''); show = 40; draw(); });
  $('#pmore').addEventListener('click', () => { show += 60; draw(); });
  draw();
  SB.after.policies = p => { if (p && p.pol != null && pol[p.pol]) { ['pq', 'pg', 'pc', 'ps'].forEach(id => $('#' + id).value = ''); openRow = p.pol; const i = pol.indexOf(pol[p.pol]); show = Math.max(show, i + 1); draw(); const tr = $(`#pt tr[data-r="${p.pol}"]`); if (tr) tr.scrollIntoView({block: 'start'}); } };
};
})();
