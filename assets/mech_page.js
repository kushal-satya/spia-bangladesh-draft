/* Mechanization and practices page (revision of 9 December 2026; design_decisions.md D23). Order: the answer; machines,
   use against ownership by survey round from the verified aggregates (paired marks, the round whose module changed drawn
   hollow); alternate wetting and drying as the partial-adoption explainer, with SPIA's caveat that the CGIAR link is
   weak or contested; the axial flow pump with the same caveat; dissemination rows; natural resource management and
   cross-cutting rows from the stocktake (local only); depth, difference, both ways, gaps and the full list.
   Data: verified_waves.json (analysis/14_verified_aggregates.R), fish_mech.json (analysis/13_geo_data.R; the AWD rows),
   reach.csv, headline.json placeholders, universe.json (stocktake, skipped when absent). Titles are computed. */
(function () {
'use strict';
const SB = window.SB, VIZ = window.VIZ, {$, esc} = SB;
const ev = id => SB.evLink(id), hEst = id => SB.hEst(id);
const f1 = v => (+v).toFixed(1);

SB.pages.mech = async function (sec) {
  const [raw, fm, R, U] = await Promise.all([SB.json('verified_waves.json'), SB.json('fish_mech.json'), SB.csv('reach.csv'), SB.json('universe.json').catch(() => null)]);
  const groups = ['Natural resource management', 'Mechanization', 'Cross-cutting'];
  const recs = U ? U.records.filter(r => groups.includes(r.group)) : [];
  const E = id => R.find(r => r.estimate_id === id);
  const first = id => (SB.hv(id, 'estimate_ids') || '').split(/;\s*/)[0];
  const afpL = E(first('MECH_AFP_LATE')), afpE = E(first('MECH_AFP_EARLY'));

  // machines: the latest round of the two-wheel tiller pair, for the title
  const rounds = Object.keys(raw.national.mech_use_ptiller2).sort(), last = rounds[rounds.length - 1];
  const u = raw.national.mech_use_ptiller2[last], o = raw.national.own_ptiller2[last];
  // chart title and sub, computed: the highest ownership share of any machine in any round, the lowest tiller use share,
  // the rounds use was asked in, and the 2024 item name as the indicator definition records it
  const I = Array.isArray(raw.indicators) ? Object.fromEntries(raw.indicators.map(i => [i.id, i])) : (raw.indicators || {});
  const ownIds = ['own_ptiller2', 'own_tractor4', 'own_afp', 'own_reaper', 'own_combine'].filter(id => raw.national[id]);
  const ownMax = Math.max(...ownIds.flatMap(id => Object.values(raw.national[id]).map(c => c && c.share != null ? c.share : -1)));
  // final review, issue 9: the lowest tiller use share is taken over the rounds that can be compared with each other only; a round
  // the indicator flags as not comparable (2024: module, population and item changed) is never part of a "never fell below" claim
  const ncUse = (I.mech_use_ptiller2 || {}).not_comparable || {};
  const cmpRounds = rounds.filter(r => !ncUse[r] && raw.national.mech_use_ptiller2[r] && raw.national.mech_use_ptiller2[r].share != null);
  const useMin = Math.min(...cmpRounds.map(r => raw.national.mech_use_ptiller2[r].share));
  const useRounds = rounds.filter(r => r !== last && raw.national.mech_use_ptiller2[r] && raw.national.mech_use_ptiller2[r].share != null);
  const itemM = String(((I.mech_use_ptiller2 || {}).definition || {})[last] || '').match(/'([^']+)'/);
  const joinAnd = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  // AWD: SPIA's rows, carried in fish_mech.json
  const A = {}; fm.awd.forEach(r => { A[r.estimate_id] = r; });
  const a1 = A['SPIA-0214'], a2 = A['SPIA-0217'];

  const m02 = afpL && afpE ? SB.rowChart([afpE, afpL].map(r => ({label: `${esc(r.year)}<small>${esc(r.denominator)}</small>`, tall: true, marks: [{v: +r.value, cls: 'sq', lab: esc(r.value) + '%', tip: `${r.estimate_id}: ${r.value} ${r.unit}; ${r.denominator}`}], right: ev(r.estimate_id)})),
    {max: SB.niceMax(Math.max(+afpE.value, +afpL.value)), ticks: [0, SB.niceMax(Math.max(+afpE.value, +afpL.value)) / 2, SB.niceMax(Math.max(+afpE.value, +afpL.value))], axis: 'percent of households, each on its own printed denominator; the two years are not joined', lw: '260px', rw: '86px'}) : '';
  const machines = R.filter(r => ['SPIA-0257', 'SPIA-0265'].includes(r.estimate_id) || (r.sector === 'Mechanization' && r.stage === 'adopted' && /^SPIA/.test(r.estimate_id)));
  const diss = R.filter(r => r.stage === 'disseminated' && groups.includes(r.sector));
  const sb = U ? SB.sectorBlock(sec, recs, groups, 'mc') : null;

  // lead chart (revision of 10 December 2026, D52): the two-wheel tiller alone, used against owned in each round; a round where use
  // was not asked is an empty dashed outline with the reason from the data, and the round flagged not comparable is drawn hollow
  const allR = [...new Set(Object.keys(raw.national.mech_use_ptiller2).concat(Object.keys(raw.national.own_ptiller2)))].sort();
  const ncTxt = r => String(ncUse[r] || '').replace(/\s*\(see comparability_note\)\s*/, '');
  const leadRows = []; allR.forEach(r => { const cu = raw.national.mech_use_ptiller2[r] || {}, co = raw.national.own_ptiller2[r] || {};
    leadRows.push(cu.share != null ? {key: r, v: cu.share, lab: `${f1(cu.share)} percent used one`, cls: 'use', hollow: !!ncUse[r], gapBefore: true,
      note: ncUse[r] ? `not compared with earlier rounds: ${ncTxt(r)}` : '', tip: `${r}: ${f1(cu.share)} percent used a two-wheel tiller (standard error ${cu.se})`}
      : {key: r, missing: cu.reason || 'use not asked', gapBefore: true});
    leadRows.push(co.share != null ? {v: co.share, lab: `${f1(co.share)} percent owned one`, cls: 'own', tip: `${r}: ${f1(co.share)} percent owned a two-wheel tiller (standard error ${co.se})`} : {missing: co.reason || 'ownership not asked'}); });
  sec.innerHTML = `
  ${SB.lead({id: 'mech-lead', kicker: SB.Ti('mech-title'), q: SB.Ti('mech-question'), a: SB.tpl('mech-answer', {year: last, use: f1(u.share), own: f1(o.share)}), plot: 'mechLead', title: SB.Ti('mech-lead-title'),
    note: SB.tpl('mech-lead-note', {last, panel: rounds[rounds.length - 2]}), src: 'Source: BIHS household surveys and the SPIA-BIHS round, weighted shares; use reproduces SPIA Figure 33, ownership is read from the asset rosters.',
    table: SB.table(['Round', 'Used one (percent of crop households)', 'Owned one (percent of agricultural households)'], allR.map(r => { const cu = raw.national.mech_use_ptiller2[r] || {}, co = raw.national.own_ptiller2[r] || {};
      return [r, cu.share != null ? f1(cu.share) + (ncUse[r] ? ' (not comparable)' : '') : (cu.reason || 'not asked'), co.share != null ? f1(co.share) : (co.reason || 'not asked')]; }))})}
  <div class="block" id="mech-machines">
    ${SB.chart({title: SB.tpl('mech-own-title', {omax: Math.ceil(ownMax), umin: Math.floor(useMin), cmprounds: joinAnd(cmpRounds)}), sub: SB.tpl('mech-own-sub', {userounds: joinAnd(useRounds), last, panel: rounds[rounds.length - 2]}), body: '<div id="mechOwn"></div>'})}
  </div>
  <div class="block" id="mech-machines-more"><div class="prose"><p>${SB.Ti('mech-answer-more')}</p>${SB.T('mech-scope')}${SB.T('mech-other-machines')}</div>
    <details class="alt"><summary>Ledger rows for machines as SPIA prints them (${esc(machines.length)})</summary><div class="tw">${SB.ledgerTable(machines)}</div></details></div>

  <div class="block" id="mech-awd"><h2>${SB.Ti('mech-partial-title')}</h2>
    <div class="pair"><div>${a1 && a2 ? SB.chart({title: SB.tpl('mech-awd-title', {one: a1.value, all: a2.value, year: a1.year}), body: '<div id="mechAWD"></div>'}) : ''}</div>
    <div class="prose">${SB.T('def-partial-adoption')}</div></div>
</div>

  <div class="block" id="mech-afp"><h2>Axial flow pumps</h2><div class="pair">
    ${m02 ? SB.chart({title: SB.fill('SPIA reports axial flow pump use by {{MECH_AFP_EARLY}} percent of households in {{MECH_AFP_EARLY.year}} and {{MECH_AFP_LATE}} percent in {{MECH_AFP_LATE.year}}, on differently worded denominators'),
      sub: 'Two survey rounds as SPIA prints them; the points are not joined. The machines chart above has the pump on one verified base.', body: m02,
      cap: `<p class="mx-caveat"><b>SPIA on the CGIAR link:</b> ${esc(afpL.flags)}</p>`, src: `<p>Source: SPIA 2025, ${esc(afpE.page_or_table)}; ${esc(afpL.page_or_table)}. Grade B.</p>`}) : ''}
    <div class="prose pair-note">${SB.T('mech-afp')}</div></div></div>

  <div class="block" id="mech-dissemination"><h2>Dissemination, never adoption</h2><div class="prose">${SB.T('mech-dissemination-note')}</div>
    <p class="scrollhint">The table is wider than the screen: swipe it sideways to see every column.</p><div class="tw">${SB.ledgerTable(diss)}</div></div>

  ${U ? `<div class="block" id="mech-nrm"><h2>Natural resource management and cross-cutting rows</h2>
    <figure class="chart"><h3>${SB.fill('Our list has {{MECH_ST_ROWS}} machines, practices and cross-cutting programmes; most CGIAR roles among them are proposed')}</h3><div id="mcblock"></div><div class="src"><p>Source: the stocktake's group, recorded CGIAR role and its basis. ${SB.Ti('notice-stocktake')}</p></div></figure>
    <div class="prose" style="margin-top:12px">${SB.T('mech-crosscutting')}</div></div>` : ''}
  <div class="block" id="mech-bothways"><h2>${SB.Ti('bothways-title')}</h2><div class="prose">${SB.T('mech-bothways')}</div></div>
  <div class="block" id="mech-depth"><h2>${SB.Ti('mech-depth-title')}</h2><div class="prose">${SB.T('mech-depth')}</div>
    <details class="plain" id="mech-files"><summary>Files and methods</summary><div class="prose">${SB.T('mech-files')}</div></details></div>
  ${U ? `<div class="block"><h2>All rows on our list</h2><div id="mclist"></div></div>` : ''}`;

  SB.leadBars($('#mechLead'), leadRows, {max: 100, track: true, ticks: [0, 25, 50, 75, 100], axis: 'percent of households; the pale bar is all of them', lw: 90, bh: 16, rowGap: 4, grpGap: 12,
    aria: 'Two-wheel power tiller: share of households that used one and that owned one, by survey round; the table below has the values'});
  VIZ.mech.verified($('#mechOwn'), raw, {caveat: esc(SB.tpl('mech-own-caveat', {year: last, item: itemM ? itemM[1] : 'unknown'}).replace(/<[^>]+>/g, '').replace(/&quot;/g, '"')),
    source: 'Source: BIHS household surveys and the SPIA-BIHS round, weighted shares; use reproduces SPIA Figure 33, ownership is read from the asset rosters.'});
  if (a1 && a2) VIZ.mech.awd($('#mechAWD'), fm);
  if (U) { $('#mcblock').appendChild(sb.wrap); sb.init(); SB.stList($('#mclist'), recs, 'ml'); }
};
})();
