/* Rice page (revision of 9 December 2026; decisions D9 onward in docs/revision/design_decisions.md).
   Order: the replacement timeline (Concept C) with its question answered in one sentence; every variety's lifecycle;
   concentration; breadth (DNA against farmers' own reports, and the survey rounds); the CGIAR link, the register's
   codes and the stocktake's roles kept apart; area from other sources; depth; difference (causal studies only); the
   pedigree explorer; the guided story; both ways; gaps; the full list.
   Removed in this revision (reasons in design_decisions.md): the BRRI area-share line chart with search (R01) and the
   first-to-last turnover ranges (R03), both now carried by the timeline and the lifecycles; the DNA variety bars (R09)
   and the paired DNA chart (R04), both now carried by VIZ.riceDnaSelf. */
(function () {
'use strict';
const SB = window.SB, {$, $$, esc, nf, regLink, REG} = SB;

// ---- lead chart (revision of 10 December 2026, D50): the timeline's three named series alone, on one axis of Boro area share.
// Same colours as the timeline (ink, rice green, teal for the newer leader). A year with no table is a shaded band; a variety absent
// from a table is a gap; lines join consecutive years only; values after the shift year are dashed with hollow points and the
// flag is printed. Nothing is interpolated and every value is a BRRI ledger row (listed in the table under the chart).
const LEADCOL = ['var(--mx-ink,#14201C)', 'var(--mx-rice,#4F7B22)', 'var(--mx-teal,#07555F)'];
function riceLead(host, BR, ser, shiftAfter, I) {
  ser = ser.filter((s, i) => s && ser.indexOf(s) === i);
  const yrs = BR.meta.years, noT = new Set(BR.meta.seasons.Boro.years_without_table);
  const at = ser.map(s => Object.fromEntries(s.points.filter(p => p.share != null).map(p => [p.year, p])));
  const i0 = Math.min(...ser.map(s => yrs.indexOf(s.points.find(p => p.share != null).year)));
  const Y = yrs.slice(i0), shifted = y => !!shiftAfter && y > String(shiftAfter);
  const ymax = SB.niceMax(Math.max(...ser.map(s => I.peakOf(s).share)));
  $('#riceLeadTab').innerHTML = SB.table(['Crop year'].concat(ser.map(s => s.variety_name)), Y.map(y => [y + (shifted(y) ? ' (Boro year may be shifted by one)' : '')]
    .concat(ser.map((s, k) => at[k][y] ? {h: `${esc(nf(at[k][y].share, 2))} <a class="small" href="#evidence:${esc(at[k][y].estimate_id)}">${esc(at[k][y].estimate_id)}</a>`, r: true} : noT.has(y) ? 'no table that year' : 'not listed'))));
  const draw = () => {
    const W = Math.max(280, host.clientWidth || 700), phone = W < 560, ml = 28, mr = phone ? 64 : 132, mt = 24, mb = 24, H = phone ? 230 : 262;
    const pw = W - ml - mr, ph = H - mt - mb, dx = pw / (Y.length - 1);
    const X = y => ml + Y.indexOf(y) * dx, V = v => mt + ph - v / ymax * ph;
    let s = '';
    const step = ymax / 5;
    for (let k = 0; k <= 5; k++) { const t = k * step; s += `<line x1="${ml}" x2="${ml + pw}" y1="${V(t)}" y2="${V(t)}" class="${k ? 'rl-grid' : 'rl-base'}"/><text x="${ml - 6}" y="${V(t) + 4}" text-anchor="end">${esc(nf(t, 0))}</text>`; }
    s += `<text x="${ml - 6}" y="${mt - 10}">${phone ? 'percent of Boro area' : 'percent of national Boro rice area'}</text>`;
    Y.forEach(y => { if (!noT.has(y)) return; const x = X(y); s += `<rect x="${x - dx / 2}" y="${mt}" width="${dx}" height="${ph}" class="rl-gap"/><text transform="translate(${x + 4},${mt + 6}) rotate(90)" style="font-size:11px">no table</text>`; });
    const fs = Y.find(shifted);
    if (fs) { const x = X(fs) - dx / 2; s += `<line x1="${x}" x2="${x}" y1="${mt - 4}" y2="${mt + ph}" style="stroke:var(--mx-warn,#9A5B13);stroke-width:1;stroke-dasharray:1 3"/><text x="${W}" y="${mt - 10}" text-anchor="end" class="rl-flag">${phone ? '* year may be shifted' : '* Boro year may be shifted by one'}</text>`; }
    const stepX = phone ? 10 : 5;
    Y.forEach(y => { if (+y.slice(0, 4) % stepX === 0) s += `<text x="${X(y)}" y="${H - 6}" text-anchor="middle">${esc(phone ? y.slice(0, 4) : y)}</text>`; });
    ser.forEach((se, k) => {
      const col = LEADCOL[k];
      for (let j = 1; j < Y.length; j++) { const p = at[k][Y[j - 1]], q = at[k][Y[j]]; if (p && q) s += `<line x1="${X(Y[j - 1])}" y1="${V(p.share)}" x2="${X(Y[j])}" y2="${V(q.share)}" style="stroke:${col};stroke-width:2.2${shifted(Y[j]) ? ';stroke-dasharray:4 3' : ''}" stroke-linecap="round"><title>${esc(se.variety_name)}</title></line>`; }
      Y.forEach(y => { const p = at[k][y]; if (!p) return; const f = shifted(y); s += `<circle cx="${X(y)}" cy="${V(p.share)}" r="${f ? 3 : 2.6}" style="fill:${f ? 'var(--bg)' : col};stroke:${col};stroke-width:${f ? 1.4 : 0}"><title>${esc(se.variety_name)}, Boro ${esc(y)}: ${esc(nf(p.share, 2))} percent (${esc(p.estimate_id)})${f ? '; year may be shifted by one' : ''}</title></circle>`; });
      if (k < 2) { const pk = I.peakOf(se); s += `<text x="${X(pk.year)}" y="${V(pk.share) - 8}" text-anchor="middle" class="rl-val rl-halo" style="fill:${col}">${esc(phone ? 'peak ' + nf(pk.share, 1) : 'peak ' + nf(pk.share, 1) + ', ' + pk.year)}</text>`; }
    });
    // end labels at the right, name over value, pushed apart so they never overlap
    const ends = ser.map((se, k) => { const lt = I.latestOf(se); return {k, se, lt, y0: V(lt.share), y: V(lt.share)}; }).sort((p, q) => p.y0 - q.y0);
    for (let j = 1; j < ends.length; j++) ends[j].y = Math.max(ends[j].y, ends[j - 1].y + 30);
    const over = ends.length ? ends[ends.length - 1].y - (mt + ph - 6) : 0; if (over > 0) ends.forEach(e => { e.y -= over; });
    const xl = ml + pw + 10;
    ends.forEach(e => { const col = LEADCOL[e.k], nm = phone ? e.se.variety_name.replace(/^BRRI /, '') : e.se.variety_name;
      if (Math.abs(e.y - e.y0) > 3) s += `<line x1="${X(e.lt.year) + 4}" y1="${e.y0}" x2="${xl - 3}" y2="${e.y - 4}" style="stroke:var(--ink-3);stroke-width:.8"/>`;
      s += `<text x="${xl}" y="${e.y - 2}" class="rl-name" style="fill:${col}">${esc(nm)}</text><text x="${xl}" y="${e.y + 12}" class="rl-val" style="fill:${col}">${esc(nf(e.lt.share, 2))}${shifted(e.lt.year) ? '*' : ''}${phone ? '' : ' in ' + esc(e.lt.year)}</text>`; });
    host.innerHTML = `<svg class="rlead" width="${W}" height="${H}" role="img" aria-label="${esc(ser.map(se => se.variety_name).join(', '))}: share of national Boro rice area by crop year, BRRI tables; the table below has every value">${s}</svg>`;
  };
  draw(); let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(draw, 40); }).observe(host);
}

SB.pages.rice = async function (sec) {
  const [BR, BI, TO, DV, U, RR, RC, PD, XT, R] = await Promise.all(['rice_area_brri.json', 'rice_area_bina.json', 'rice_turnover.json', 'rice_dna_vs_self.json', 'universe.json', 'register_rice.json', 'rice_concentration.json', 'pedigree.json'].map(SB.json).concat([SB.csv('crosstab_codes_roles_table.csv'), SB.csv('reach.csv')]));
  const shiftAfter = SB.hv('RICE_BORO_SHIFT_AFTER');
  const riceRecs = U.records.filter(r => r.group === 'Rice');
  const reg = RR.rows;
  const stByReg = {}; riceRecs.forEach(r => { if (r.register_variety_id) (stByReg[r.register_variety_id] = stByReg[r.register_variety_id] || []).push(r.id); });

  const codeCls = {'1': 'm-team', '2': 'm-team', '3': 'm-c3', '4': 'm-c4', '5': 'm-none'};
  const codeWord = c => { const m = RR.meta.cgiar_role || {}; return (Array.isArray(m) ? m[+c - 1] : m[c]) || 'not coded'; };
  const xt = SB.table(['Register code', 'Role on our list', 'Basis on our list', 'Rows'], XT.map(x => [`${x.register_cgiar_role} ${codeWord(x.register_cgiar_role)}`, x.stocktake_cgRole, x.stocktake_roleBasis, SB.num(x.n_stocktake_rows, 0)]));

  // BINA rows (own series, own axis)
  const binaBy = {}; BI.rows.forEach(r => { const k = r.variety_id + '|' + r.season; (binaBy[k] = binaBy[k] || {id: r.variety_id, name: r.variety_name_as_printed, season: r.season, y: {}}).y[r.year] = r; });
  const bYears = [...new Set(BI.rows.map(r => r.year))].sort(), bLast = bYears[bYears.length - 1];
  const binaList = Object.values(binaBy).sort((a, b) => ((b.y[bLast] || {}).hectares || 0) - ((a.y[bLast] || {}).hectares || 0));
  // axis just past the data: the first of 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10 times a power of ten at or above the largest value
  const tight = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(m => m * p >= v) * p; };
  const bmax = tight(Math.max(...BI.rows.map(r => r.hectares)));
  const bseasons = [...new Set(binaList.map(b => b.season))];
  const r02 = SB.rowChart([].concat(...bseasons.map(se => [{group: esc(se) + ' season'}].concat(binaList.filter(b => b.season === se).map(b => ({label: regLink(b.id, b.name), marks: bYears.map((yy, i) => { if (!b.y[yy]) return null; const last = i === bYears.length - 1, prev = bYears.slice(0, i).map(q => b.y[q]).filter(Boolean).pop();
      // final review, issue 5: the latest value is printed once per row in the column at the right, not beside a mark (placed right
      // of both marks or left of both, it sat beside the earlier year's circle whenever the value fell, and for Binadhan-17)
      const v = b.y[yy].hectares;
      return {v, cls: last ? 'sq' : 'ink',
        tip: `${b.name}, ${se} ${yy}: ${nf(b.y[yy].hectares, 0)} hectares in the season (${b.y[yy].hectares_estimate_id}); ${b.y[yy].share_pct} percent of national ${se} rice area (${b.y[yy].share_estimate_id})`}; }).filter(Boolean), right: b.y[bLast] ? `<span class="num">${esc(nf(b.y[bLast].hectares, 0))}</span>` : '<span class="muted">not listed</span>'}))))),
    {max: bmax, ticks: [0, bmax / 2, bmax], axis: 'hectares in the season (seasonal hectares, not land area)', rw: '64px', lw: '160px'});

  // rounds of farmer-reported rice variety in the ledger (XW rows): what each round asked, so nobody joins them
  const xw = R.filter(r => /^XW-/.test(r.estimate_id));
  const rounds = [...new Set(xw.map(r => r.year))].sort();
  const roundsTable = SB.table(['Round', 'Question as read (ledger method field)', 'Seasons in the ledger', 'Plot reports with a variety code', 'Weighted', 'Comparable with other rounds'],
    rounds.map(y => { const z = xw.filter(r => r.year === y); const meth = [...new Set(z.map(r => r.method))].join('; ');
      const seas = [...new Set(z.map(r => r.season))].map(s => /^not asked/.test(s) ? 'no season question' : s);
      const all = z.find(r => r.season === 'all seasons') || z[0];
      return [y === '2024' ? 'SPIA 2024 (BIHS 2024)' : 'BIHS ' + y, meth, seas.join(', '), SB.num(all.denominator_value, 0), /UNWEIGHTED/.test(all.flags) ? 'no: unweighted shares of plot reports' : 'not stated', 'not comparable (ledger flag)']; }));
  const sta = R.filter(r => /^STA-/.test(r.estimate_id) && r.sector === 'Rice').sort((a, b) => b.value - a.value);
  const dnaVar = R.filter(r => r.sector === 'Rice' && /^share of households whose DNA-fingerprinted Boro plot is this variety/.test(r.metric));

  sec.innerHTML = `
  ${SB.lead({id: 'rice-lead', kicker: SB.Ti('rice-title'), q: SB.Ti('rice-question'), a: '', aId: 'riceAnswer', plot: 'riceLead', title: '<span id="riceLeadTitle"></span>',
    more: `<p class="small"><a href="#rice-story">Follow one variety from the cross to the survey code</a>; <a href="#rice-list">find any approved variety</a>.</p>
    <details class="plain"><summary>About the sources on this page</summary><div class="prose small">${SB.T('rice-sources-note')}${SB.T('rice-answer')}</div></details>`,
    note: '<span id="riceLeadNote"></span>', src: SB.Ti('rice-areashare-source'), table: '<div id="riceLeadTab"></div>', tableLabel: 'Table: the three lines, year by year'})}
  <div class="block" id="rice-timeline">
    <h2>${SB.Ti('rice-timeline-title')}</h2>
    <div id="tl"></div>
  </div>
  <div class="block" id="rice-lifecycles">
    <h2>${SB.Ti('rice-lifecycles-title')}</h2>
    <div class="beside"><div class="prose">${SB.T('def-area-share')}</div><aside>${SB.T('def-seasonal-hectares')}</aside></div>
    <div id="lc"></div>
  </div>
  <div class="block" id="rice-concentration">
    <h2>${SB.Ti('rice-concentration-title')}</h2>
    <div id="cc"></div>
  </div>
  <div class="block" id="rice-share">
    <h2>${SB.Ti('rice-share-title')}</h2>
    <div class="prose">${SB.T('rice-share')}</div>
  </div>
  <div class="block" id="rice-breadth">
    <h2>${SB.Ti('rice-breadth-title')}</h2>
    <div class="beside"><div class="prose">${SB.T('rice-breadth')}</div><aside>${SB.T('def-breadth')}${SB.T('def-dna')}</aside></div>
    <div id="dna"></div>
    <div class="prose" style="margin-top:18px">${SB.T('rice-breadth-overtime')}</div>
    <figure class="chart" id="rice-compare"><h3>${SB.Ti('rice-compare-title')}</h3><div class="prose">${SB.T('rice-compare')}</div>
      <div class="tw" style="max-width:1100px">${roundsTable}</div>
      <div class="src"><p>Source: the evidence ledger, read from the rice register's plot crosswalk; question and plots as recorded in each row's method field. Counts are plot reports, not households. Only published aggregates are read; no household row is shown.</p></div></figure>
  </div>
  <div class="block" id="rice-released">
    <h2>${SB.Ti('rice-released-title')}</h2>
    <div class="beside"><div class="prose">${SB.T('rice-released')}</div><aside>${SB.T('def-release')}${SB.T('def-inbred')}${SB.T('def-hybrid')}</aside></div>
    ${SB.chart({id: 'r05b', title: SB.fill('Where the pedigree is known, {{RICE_REG_PCT_CODE12_KNOWN124}} percent of approved rice varieties have a CGIAR line or ancestor; most recent approvals are private hybrids whose pedigree is unknown, which is not the same as unlinked'),
      sub: 'Approved varieties by decade of Government approval, split by the register\'s CGIAR code (not the role on our list). The approvals year by year are in the timeline near the top of this page. Pale grey is an unknown pedigree, never "no link". A count of approvals does not measure how widely a variety is grown. ' + SB.fillText('The last year, {{RICE_APPROVALS_LAST_YEAR}}, is partial: the register holds approvals to {{RICE_APPROVALS_LAST_DATE}}, the last National Seed Board meeting it records (meeting {{RICE_APPROVALS_LAST_MEETING}}).'),
      body: '<div id="r05bplot"></div><div class="key" id="r05bkey"></div>',
      cap: SB.T('rice-link-register'), src: `<p>Source: Bangladesh Rice Variety Register, approval year and CGIAR code; every variety is in the list at the foot of this page, with its register record. ${SB.T('def-pedigree')}</p>`,
      table: '<div id="r05btab"></div>', tableLabel: 'Table: approvals per year by register code'})}
  </div>
  <div class="block" id="rice-link">
    <h2>${SB.Ti('rice-link-title')}</h2>
    <div class="prose">${SB.T('def-cgiar')}${SB.T('def-cgiar-link')}</div>
    ${SB.chart({id: 'r05a', title: SB.fill('All {{RICE_ST_ANY_ROLE}} CGIAR roles among the {{RICE_ST_ROWS}} rice rows on our list are proposed; {{RICE_ST_TEAM}} are team-classified'),
      sub: 'One mark per rice row on our list, grouped by how settled its CGIAR role is: solid is classified by the stocktake team, an outline is proposed and still to verify, a dashed outline is none identified. The register\'s codes are shown above and never share these marks.',
      body: '<div id="r05aplot"></div>' + SB.linkKey(), cap: SB.T('rice-link-stocktake') + SB.T('def-proposed') + SB.T('def-none-identified'),
      src: '<p>Source: stocktake fields cgRole and roleBasis, counted. ' + SB.Ti('notice-stocktake') + '</p>', table: '<div id="r05atab"></div>'})}
    <figure class="chart" id="r06"><h3>${SB.fill('The codings agree on {{RICE_XT_SAME}} of {{RICE_XT_ROWS}} matched rows, {{RICE_XT_SAME_NEITHER}} of them because neither documents a link')}</h3>
      <div class="prose">${SB.T('rice-link-compare')}</div>
      <div class="tw" style="max-width:820px">${xt}</div>
      <div class="src"><p>Source: the crosstab of register codes and stocktake roles, one row per matched stocktake rice row, with both values and their pointers; every disagreement is listed there. ${SB.Ti('notice-stocktake')}</p></div></figure>
  </div>
  <div class="block" id="rice-area">
    <h2>${SB.Ti('rice-other-area-title')}</h2>
    ${SB.chart({id: 'r02', title: SB.Ti('rice-bina-title'), sub: `BINA varieties, ${bYears.map(esc).join(' and ')}, the ${esc(bLast)} hectares printed at the end of each row. A separate series from BRRI's, on its own axis.`,
      body: `<div class="key" style="flex-wrap:nowrap">${bYears.length > 1 ? `<span>${SB.glyph('pt', 'circle').replace('class="pt"', 'class="pt" style="fill:var(--ink-2);stroke:var(--ink-2)"')} ${esc(bYears[0])}</span>` : ''}<span>${SB.glyph('pt')} ${esc(bLast)}</span></div>` + r02, cap: SB.T('rice-bina-caption'), src: '<p>Source: BINA figures compiled from DAE district offices, as transcribed in the rice register. Grade C.</p>',
      table: SB.table(['Variety', 'Season', 'Year', 'Hectares', 'Share of national seasonal rice area', 'Estimates'], BI.rows.map(r => [{h: regLink(r.variety_id, r.variety_name_as_printed)}, r.season, r.year, SB.num(r.hectares, 0), SB.num(r.share_pct), {h: `<a href="#evidence:${esc(r.hectares_estimate_id)}">${esc(r.hectares_estimate_id)}</a>, <a href="#evidence:${esc(r.share_estimate_id)}">${esc(r.share_estimate_id)}</a>`}]))})}
    <figure class="chart" id="r08"><h3>${SB.Ti('rice-stocktake-ha-title')}</h3><div class="prose">${SB.T('rice-stocktake-ha')}</div>
      <details class="alt"><summary>${esc(nf(sta.length, 0))} undated hectare values (stocktake area field, grade C)</summary><div class="tw">${SB.table(['Row on our list', 'Variety', 'Season', 'Hectares (no year)', 'Estimate'], sta.map(r => [{h: `<a href="#inn-${esc(r.innovation_id.replace('ST-', ''))}">${esc(r.innovation_id)}</a>`}, r.source_innovation_label, r.season.replace(/^unknown\s*/, ''), SB.num(r.value, 0), {h: `<a href="#evidence:${esc(r.estimate_id)}">${esc(r.estimate_id)}</a>`}]))}</div></details>
      ${SB.NOTICE()}</figure>
  </div>
  <div class="block" id="rice-pedigree">
    <h2>${SB.Ti('rice-pedigree-title')}</h2>
    <div class="prose">${SB.T('rice-pedigree-intro')}</div>
    <div id="ped"></div>
  </div>
  <div class="block" id="rice-story">
    <h2>${SB.Ti('story-title')}</h2>
    <div class="prose">${SB.T('story-intro')}</div>
    <div class="story"><div class="steps" id="steps"></div><div class="draw" id="draw" aria-hidden="true"></div></div>
    <div class="prose qs">${SB.T('story-end')}</div>
  </div>
  <div class="block" id="rice-bothways"><h2>${SB.Ti('bothways-title')}</h2><div class="prose">${SB.T('rice-bothways')}</div></div>
  <div class="block" id="rice-depth">
    <h2>${SB.Ti('rice-depth-title')}</h2>
    <div class="beside"><div class="prose">${SB.T('rice-depth-empty')}</div><aside>${SB.T('def-depth')}</aside></div>
  </div>
  <div class="block" id="rice-list">
    <h2>${SB.Ti('rice-list-title')}</h2>
    <div class="sub">${SB.T('rice-list-sub')}</div>
    <div class="bar1"><label class="fl">Search the approved varieties<input type="search" id="rlq" placeholder="name, developer, breeding line"></label>
      <label class="fl">Type<select id="rlt"><option value="">Inbred and hybrid</option><option value="inbred">Inbred</option><option value="hybrid">Hybrid</option></select></label>
      <label class="fl">Register CGIAR code<select id="rlc"><option value="">All codes</option><option value="12">1 or 2: CGIAR line or ancestor</option><option value="1">1: CGIAR line released directly</option><option value="2">2: CGIAR parent or earlier ancestor</option><option value="3">3: collaboration or funding only</option><option value="4">4: pedigree known, no CGIAR element</option><option value="5">5: unknown</option></select></label><span id="rlcount" class="small"></span></div>
    <p class="small">Peak area share is the highest value in BRRI's area tables for that season (BRRI varieties only; seasonal shares, grade C; a blank means the variety is not in the tables, not that no one grows it). Select a variety to open its register record, with pedigree and sources.</p>
    <div class="tw sticky" id="rltab"></div>
    <details class="plain" id="rice-files"><summary>Files and methods</summary><div class="prose small">${SB.T('rice-files')}</div></details>
  </div>`;

  // ---- the timeline, and the one-sentence answer computed from the same numbers
  const V = window.VIZ || {};
  if (V.riceTimeline) {
    const tl = V.riceTimeline($('#tl'), {brri: BR, register: RR}, {season: 'Boro', seasons: ['Boro', 'Aman'], controls: true, shiftAfter, title: null, lastYear: SB.hv('RICE_APPROVALS_LAST_YEAR'), lastDate: SB.hv('RICE_APPROVALS_LAST_DATE')});
    const I = tl.info('Boro'), [a, b] = I.hi, lead = I.leader;
    if (a && b && lead) {
      const pa = I.peakOf(a), pb = I.peakOf(b), la = I.latestOf(a), lb = I.latestOf(b);
      const ll = lead.points.find(p => p.year === I.latestYear);
      const ya = a.approval_year === b.approval_year ? a.approval_year : a.approval_year + ' and ' + b.approval_year;
      $('#riceAnswer').innerHTML = SB.tpl('rice-answer-timeline', {a: a.variety_name, b: b.variety_name, ya,
        pa: nf(pa.share, 2), pb: nf(pb.share, 2), la: nf(la.share, 2), lb: nf(lb.share, 2), ly: la.year, lead: lead.variety_name, yl: lead.approval_year, ll: ll ? nf(ll.share, 2) : 'unknown', shift: shiftAfter && String(la.year) > String(shiftAfter) ? ' (Boro year may be shifted by one)' : ''});
      $('#riceLeadTitle').innerHTML = SB.tpl('rice-lead-title', {a: a.variety_name, b: b.variety_name, ya, lead: lead.variety_name, yl: lead.approval_year});
      $('#riceLeadNote').innerHTML = SB.tpl('rice-lead-note', {shift: shiftAfter || 'unknown'});
      riceLead($('#riceLead'), BR, [a, b, lead], shiftAfter, I);
    }
  }
  if (V.riceLifecycles) V.riceLifecycles($('#lc'), {brri: BR, register: RR}, {season: 'Boro', seasons: ['Boro', 'Aman', 'Aus'], topN: 12, shiftAfter, controls: true});
  if (V.riceConcentration) V.riceConcentration($('#cc'), RC, {seasons: ['Boro', 'Aman', 'Aus'], shiftAfter});
  if (V.riceDnaSelf) V.riceDnaSelf($('#dna'), {pairs: DV, dnaVarieties: dnaVar}, {paired: {diff: SB.hv('RICE_DNA_SELF_PAIRED_DIFF'), lo: SB.hv('RICE_DNA_SELF_PAIRED_LO'), hi: SB.hv('RICE_DNA_SELF_PAIRED_HI')}});   // RPR-0002, referee M5
  // one instance; ancestry of BRRI dhan89 by default, descendants of IR20 when the reader switches mode. No onChange:
  // the lab version rewrote the query string, which would break the site's hash routing.
  if (V.pedigree) V.pedigree($('#ped'), PD, {mode: 'ancestry', focus: 'RICE-BRRI_DHAN89', ancestor: 'RICE-IR20'});

  // ---- R05b approvals, one mark per variety, by register code
  (function () {
    const yrs = reg.map(r => +r.approval_year).filter(Boolean), y0 = Math.min(...yrs), y1 = Math.max(...yrs);
    const byY = {}; reg.forEach(r => { const y = +r.approval_year; if (!y) return; (byY[y] = byY[y] || []).push(r); });
    const ord = {'1': 0, '2': 1, '3': 2, '4': 3, '5': 4};
    const host = $('#r05bplot');
    const groups = [['12', 'CGIAR line or ancestor', 'm-team'], ['3', 'collaboration or funding only', 'm-c3'], ['4', 'pedigree known, no CGIAR element', 'm-c4b'], ['5', 'pedigree unknown', 'm-unk']];
    const inG = (r, g) => g === '12' ? /^[12]$/.test(r.cgiar_role) : g === '5' ? !/^[1234]$/.test(r.cgiar_role) : r.cgiar_role === g;
    const decs = []; for (let d = Math.floor(y0 / 10) * 10; d <= y1; d += 10) decs.push(d);
    const lastY = String(SB.hv('RICE_APPROVALS_LAST_YEAR')), partial = String(y1) === lastY;
    const D = decs.map(d => { const rs = reg.filter(r => +r.approval_year >= d && +r.approval_year < d + 10); return {d, n: rs.length, seg: groups.map(g => rs.filter(r => inG(r, g[0])).length)}; });
    const draw = () => {
      const W = host.clientWidth || 900, phone = W < 560, lw = phone ? 58 : 74, rw = phone ? 40 : 110, bh = 20, gap = 12, top = 4;
      const maxN = Math.max(...D.map(r => r.n)), xmax = SB.niceMax(maxN), pw = W - lw - rw, X = v => lw + v / xmax * pw;
      const Hh = top + D.length * (bh + gap) + 26;
      let s = `<svg width="${W}" height="${Hh}" role="img" aria-label="Approved rice varieties by decade and register CGIAR code; table below">`;
      [0, xmax / 2, xmax].forEach(t => { s += `<line x1="${X(t)}" x2="${X(t)}" y1="${top}" y2="${Hh - 22}" class="tk"/><text x="${X(t)}" y="${Hh - 6}" text-anchor="middle">${esc(nf(t, 0))}</text>`; });
      D.forEach((r, k) => {
        const y = top + k * (bh + gap); let x = lw;
        s += `<text x="${lw - 8}" y="${y + bh / 2 + 4}" text-anchor="end" class="lab">${esc(r.d)}s${partial && r.d === Math.floor(y1 / 10) * 10 ? '*' : ''}</text>`;
        r.seg.forEach((v, j) => {
          if (!v) return; const w = X(v) - lw;
          s += `<rect x="${x}" y="${y}" width="${w}" height="${bh}" class="${groups[j][2]}"><title>${esc(r.d)}s: ${esc(v)} approved, ${esc(groups[j][1])}</title></rect>`;
          if (w >= 22) s += `<text x="${x + w / 2}" y="${y + bh / 2 + 4}" text-anchor="middle" class="${j === 0 ? 'inv' : 'lab'}">${esc(v)}</text>`;
          x += w;
        });
        s += `<text x="${x + 6}" y="${y + bh / 2 + 4}" class="lab">${esc(r.n)}${phone ? '' : ' approved'}</text>`;
      });
      s += `<line x1="${lw}" x2="${lw}" y1="${top - 2}" y2="${Hh - 22}" class="ax"/>`;
      host.innerHTML = s + '</svg>';
    };
    draw(); new ResizeObserver(draw).observe(host);
    $('#r05bkey').innerHTML = [['m-team', 'CGIAR line or ancestor documented (codes 1 and 2)'], ['m-c3', 'collaboration or funding only (code 3)'], ['m-c4b', 'pedigree known, no CGIAR element (code 4)'], ['m-unk', 'pedigree unknown (code 5): unknown, not none']].map(([c, w]) => `<span>${SB.glyph(c)}${esc(w)}</span>`).join('') +
      (partial ? `<span>${esc(SB.fillText('* {{RICE_APPROVALS_LAST_YEAR}} is partial: approvals to {{RICE_APPROVALS_LAST_DATE}}'))}</span>` : '');
    const codes = ['1', '2', '3', '4', '5'];
    $('#r05btab').innerHTML = SB.table(['Year'].concat(codes.map(c => 'Code ' + c)).concat(['All']), Object.keys(byY).sort().map(y => [y === String(SB.hv('RICE_APPROVALS_LAST_YEAR')) ? SB.fillText('{{RICE_APPROVALS_LAST_YEAR}} (partial: to {{RICE_APPROVALS_LAST_DATE}}, NSB meeting {{RICE_APPROVALS_LAST_MEETING}})') : y].concat(codes.map(c => SB.num(byY[y].filter(r => r.cgiar_role === c).length, 0))).concat([SB.num(byY[y].length, 0)])));
  })();

  // ---- R05a stocktake rice rows by link status
  const ua = SB.units($('#r05aplot'), riceRecs, {lw: 220, tip: r => `<b>${esc(r.name)}</b><br>${esc(SB.LINK_WORD[r.link_status])}${r.cgRole !== 'None identified' ? ': ' + esc(r.cgRole) : ''}`, click: r => { location.hash = 'inn-' + r.id; }, aria: 'Rice rows on our list by CGIAR link status'});
  const ga = ua.regroup(SB.LINK_ORDER.map(s => ({key: s, label: esc(s)})), r => r.link_status);
  $('#r05atab').innerHTML = SB.table(['Link status', 'Rows'], ga.map(g => [g.key, SB.num(g.members.length, 0)]));

  // ---- guided story
  SB.story(BR);

  // ---- full list
  const typeWord = {inbred: 'inbred', hybrid: 'hybrid'};
  const peakBy = {}; TO.rows.forEach(r => (peakBy[r.variety_id] = peakBy[r.variety_id] || []).push(r));
  const drawList = () => {
    const q = $('#rlq').value.trim().toLowerCase().split(/\s+/).filter(Boolean), t = $('#rlt').value, cc = $('#rlc').value;
    const rows = reg.filter(r => (!t || r.rice_type === t) && (!cc || (cc === '12' ? /^[12]$/.test(r.cgiar_role) : r.cgiar_role === cc)) && q.every(w => [r.variety_name, r.developer_std, r.developer_group, r.breeding_line, r.official_name_bn, r.cgiar_lineage, r.pedigree].join(' ').toLowerCase().includes(w)))
      .sort((a, b) => (+b.approval_year || 0) - (+a.approval_year || 0) || a.variety_name.localeCompare(b.variety_name, undefined, {numeric: true}));
    $('#rlcount').textContent = `${rows.length} of ${reg.length} approved varieties`;
    const C = SB.cap('rl', rows, drawList, q.length > 0 || !!t || !!cc);
    $('#rltab').innerHTML = SB.table(['Variety', 'Approved', 'Developer', 'Type', 'Breeding line', 'Register CGIAR code', 'CGIAR line or ancestor named', 'Peak BRRI area share', 'Row on our list'],
      C.rows.map(r => [{h: regLink(r.variety_id, r.variety_name) + (r.official_name_bn ? ` <span lang="bn" class="small">${esc(r.official_name_bn)}</span>` : '')}, r.approval_year || 'unknown', r.developer_std || r.developer_group || '', typeWord[r.rice_type] || r.rice_type || '',
        r.breeding_line || '', {h: `${SB.glyph(codeCls[r.cgiar_role] || 'm-none')} ${esc(r.cgiar_role || '')} ${esc(codeWord(r.cgiar_role))}`}, {h: `<span class="small">${esc(String(r.cgiar_lineage || '').split(' | ')[0].slice(0, 110))}</span>`},
        {h: (peakBy[r.variety_id] || []).map(p => `${esc(p.season)} ${esc(nf(p.peak_share, 1))} (${esc(p.peak_year)})`).join('<br>') || '<span class="muted">not in the tables</span>'},
        {h: (stByReg[r.variety_id] || []).map(i => `<a href="#inn-${i}">${i}</a>`).join(', ') || '<span class="muted">no match</span>'}])) + C.more;
  };
  $('#rlq').addEventListener('input', drawList); $('#rlt').addEventListener('change', drawList); $('#rlc').addEventListener('change', drawList); drawList();
};
})();
