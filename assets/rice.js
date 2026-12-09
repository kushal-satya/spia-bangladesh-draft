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

SB.pages.rice = async function (sec) {
  const [BR, BI, TO, DV, U, RR, RC, PD, XT, R] = await Promise.all(['rice_area_brri.json', 'rice_area_bina.json', 'rice_turnover.json', 'rice_dna_vs_self.json', 'universe.json', 'register_rice.json', 'rice_concentration.json', 'pedigree.json'].map(SB.json).concat([SB.csv('crosstab_codes_roles_table.csv'), SB.csv('reach.csv')]));
  const shiftAfter = SB.hv('RICE_BORO_SHIFT_AFTER');
  const riceRecs = U.records.filter(r => r.group === 'Rice');
  const reg = RR.rows;
  const stByReg = {}; riceRecs.forEach(r => { if (r.register_variety_id) (stByReg[r.register_variety_id] = stByReg[r.register_variety_id] || []).push(r.id); });

  const codeCls = {'1': 'm-team', '2': 'm-team', '3': 'm-c3', '4': 'm-c4', '5': 'm-none'};
  const codeWord = c => { const m = RR.meta.cgiar_role || {}; return (Array.isArray(m) ? m[+c - 1] : m[c]) || 'not coded'; };
  const xt = SB.table(['Register code', 'Stocktake role', 'Stocktake basis', 'Rows'], XT.map(x => [`${x.register_cgiar_role} ${codeWord(x.register_cgiar_role)}`, x.stocktake_cgRole, x.stocktake_roleBasis, SB.num(x.n_stocktake_rows, 0)]));

  // BINA rows (own series, own axis)
  const binaBy = {}; BI.rows.forEach(r => { const k = r.variety_id + '|' + r.season; (binaBy[k] = binaBy[k] || {id: r.variety_id, name: r.variety_name_as_printed, season: r.season, y: {}}).y[r.year] = r; });
  const bYears = [...new Set(BI.rows.map(r => r.year))].sort(), bLast = bYears[bYears.length - 1];
  const binaList = Object.values(binaBy).sort((a, b) => ((b.y[bLast] || {}).hectares || 0) - ((a.y[bLast] || {}).hectares || 0));
  const bmax = SB.niceMax(Math.max(...BI.rows.map(r => r.hectares)));
  const bseasons = [...new Set(binaList.map(b => b.season))];
  const r02 = SB.rowChart([].concat(...bseasons.map(se => [{group: esc(se) + ' season'}].concat(binaList.filter(b => b.season === se).map(b => ({label: regLink(b.id, b.name), marks: bYears.map((yy, i) => b.y[yy] ? {v: b.y[yy].hectares, cls: i === bYears.length - 1 ? 'sq' : 'ink', tip: `${b.name}, ${se} ${yy}: ${nf(b.y[yy].hectares, 0)} hectares in the season (${b.y[yy].hectares_estimate_id}); ${b.y[yy].share_pct} percent of national ${se} rice area (${b.y[yy].share_estimate_id})`} : null).filter(Boolean), right: b.y[bLast] ? esc(nf(b.y[bLast].hectares, 0)) : '<span class="muted">not listed</span>'}))))),
    {max: bmax, ticks: [0, bmax / 2, bmax], axis: 'hectares in the season (seasonal hectares, not land area)', rw: '72px', lw: '160px'});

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
  <div class="block first" id="rice-timeline">
    <h1>${SB.Ti('rice-title')}</h1>
    <p class="question">${SB.Ti('rice-question')}</p>
    <p class="answer" id="riceAnswer"></p>
    <div id="tl"></div>
    <p class="small"><a href="#rice-story">Follow one variety from the cross to the survey code</a>; <a href="#rice-list">find any approved variety</a>.</p>
    <details class="plain"><summary>About the sources on this page</summary><div class="prose small">${SB.T('rice-sources-note')}${SB.T('rice-answer')}</div></details>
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
      <div class="src"><p>Source: evidence ledger rows XW-0001 onward, read from the rice register's plot crosswalk; question and plots as recorded in each row's method field. Counts are plot reports, not households. Only published aggregates are read; no household row is shown.</p></div></figure>
  </div>
  <div class="block" id="rice-released">
    <h2>${SB.Ti('rice-released-title')}</h2>
    <div class="beside"><div class="prose">${SB.T('rice-released')}</div><aside>${SB.T('def-release')}${SB.T('def-inbred')}${SB.T('def-hybrid')}</aside></div>
    ${SB.chart({id: 'r05b', title: SB.fill('Where the pedigree is known, {{RICE_REG_PCT_CODE12_KNOWN}} percent of approved rice varieties have a CGIAR line or ancestor; most recent approvals are private hybrids whose pedigree is unknown, which is not the same as unlinked'),
      sub: 'One mark per approved variety, in the year the Government approved it, shaded by the register\'s CGIAR code (not the stocktake\'s role). A dashed outline is an unknown pedigree, never "no link". A count of approvals does not measure how widely a variety is grown. ' + SB.fillText('The last year, {{RICE_APPROVALS_LAST_YEAR}}, is partial: the register holds approvals to {{RICE_APPROVALS_LAST_DATE}}, the last National Seed Board meeting it records (meeting {{RICE_APPROVALS_LAST_MEETING}}).'),
      body: '<div id="r05bplot"></div><div class="key" id="r05bkey"></div>',
      cap: SB.T('rice-link-register'), src: `<p>Source: Bangladesh Rice Variety Register, approval year and CGIAR code; each mark opens its register record. ${SB.T('def-pedigree')}</p>`,
      table: '<div id="r05btab"></div>', tableLabel: 'Table: approvals per year by register code'})}
  </div>
  <div class="block" id="rice-link">
    <h2>${SB.Ti('rice-link-title')}</h2>
    <div class="prose">${SB.T('def-cgiar')}${SB.T('def-cgiar-link')}</div>
    ${SB.chart({id: 'r05a', title: SB.fill('All {{RICE_ST_ANY_ROLE}} CGIAR roles among the stocktake\'s {{RICE_ST_ROWS}} rice rows are proposed; {{RICE_ST_TEAM}} are team-classified'),
      sub: 'One mark per stocktake rice row, grouped by how settled its CGIAR role is: solid is classified by the stocktake team, an outline is proposed and still to verify, a dashed outline is none identified. The register\'s codes are shown above and never share these marks.',
      body: '<div id="r05aplot"></div>' + SB.linkKey(), cap: SB.T('rice-link-stocktake') + SB.T('def-proposed') + SB.T('def-none-identified'),
      src: '<p>Source: stocktake fields cgRole and roleBasis, counted. ' + SB.Ti('notice-stocktake') + '</p>', table: '<div id="r05atab"></div>'})}
    <figure class="chart" id="r06"><h3>${SB.fill('The codings agree on {{RICE_XT_SAME}} of {{RICE_XT_ROWS}} matched rows, {{RICE_XT_SAME_NEITHER}} of them because neither documents a link')}</h3>
      <div class="prose">${SB.T('rice-link-compare')}</div>
      <div class="tw" style="max-width:820px">${xt}</div>
      <div class="src"><p>Source: the crosstab of register codes and stocktake roles, one row per matched stocktake rice row, with both values and their pointers; every disagreement is listed there. ${SB.Ti('notice-stocktake')}</p></div></figure>
  </div>
  <div class="block" id="rice-area">
    <h2>${SB.Ti('rice-other-area-title')}</h2>
    ${SB.chart({id: 'r02', title: SB.Ti('rice-bina-title'), sub: `BINA varieties, ${bYears.map(esc).join(' and ')}: <span style="white-space:nowrap">${SB.glyph('pt', 'circle').replace('class="pt"', 'class="pt" style="fill:var(--ink-2);stroke:var(--ink-2)"')} ${esc(bYears[0])}</span>, <span style="white-space:nowrap">${SB.glyph('pt')} ${esc(bLast)}</span>. A separate series from BRRI's, on its own axis.`,
      body: r02, cap: SB.T('rice-bina-caption'), src: `<p>Source: ${esc(BI.meta.source)}. Grade C.</p>`,
      table: SB.table(['Variety', 'Season', 'Year', 'Hectares', 'Share of national seasonal rice area', 'Estimates'], BI.rows.map(r => [{h: regLink(r.variety_id, r.variety_name_as_printed)}, r.season, r.year, SB.num(r.hectares, 0), SB.num(r.share_pct), {h: `<a href="#evidence:${esc(r.hectares_estimate_id)}">${esc(r.hectares_estimate_id)}</a>, <a href="#evidence:${esc(r.share_estimate_id)}">${esc(r.share_estimate_id)}</a>`}]))})}
    <figure class="chart" id="r08"><h3>${SB.Ti('rice-stocktake-ha-title')}</h3><div class="prose">${SB.T('rice-stocktake-ha')}</div>
      <details class="alt"><summary>${esc(nf(sta.length, 0))} undated hectare values (stocktake area field, grade C)</summary><div class="tw">${SB.table(['Stocktake row', 'Variety', 'Season', 'Hectares (no year)', 'Estimate'], sta.map(r => [{h: `<a href="#inn-${esc(r.innovation_id.replace('ST-', ''))}">${esc(r.innovation_id)}</a>`}, r.source_innovation_label, r.season.replace(/^unknown\s*/, ''), SB.num(r.value, 0), {h: `<a href="#evidence:${esc(r.estimate_id)}">${esc(r.estimate_id)}</a>`}]))}</div></details>
      ${SB.NOTICE()}</figure>
  </div>
  <div class="block" id="rice-depth">
    <h2>${SB.Ti('rice-depth-title')}</h2>
    <div class="beside"><div class="prose">${SB.T('rice-depth-empty')}</div><aside>${SB.T('def-depth')}</aside></div>
  </div>
  <div class="block" id="rice-difference">
    <h2>${SB.Ti('rice-difference-title')}</h2>
    <div class="prose">${SB.T('rice-difference')}</div>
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
  <div class="block" id="rice-gaps">
    <h2>${SB.Ti('rice-gaps-title')}</h2>
    <div class="prose">${SB.T('rice-gaps')}</div>
  </div>
  <div class="block" id="rice-list">
    <h2>${SB.Ti('rice-list-title')}</h2>
    <div class="sub">${SB.T('rice-list-sub')}</div>
    <div class="bar1"><label class="fl">Search the approved varieties<input type="search" id="rlq" placeholder="name, developer, breeding line"></label>
      <label class="fl">Type<select id="rlt"><option value="">Inbred and hybrid</option><option value="inbred">Inbred</option><option value="hybrid">Hybrid</option></select></label>
      <label class="fl">Register CGIAR code<select id="rlc"><option value="">All codes</option><option value="12">1 or 2: CGIAR line or ancestor</option><option value="1">1: CGIAR line released directly</option><option value="2">2: CGIAR parent or earlier ancestor</option><option value="3">3: collaboration or funding only</option><option value="4">4: pedigree known, no CGIAR element</option><option value="5">5: unknown</option></select></label><span id="rlcount" class="small"></span></div>
    <p class="small">Peak area share is the highest value in BRRI's area tables for that season (BRRI varieties only; seasonal shares, grade C; a blank means the variety is not in the tables, not that no one grows it). Select a variety to open its register record, with pedigree and sources.</p>
    <div class="tw sticky" id="rltab"></div>
  </div>`;

  // ---- the timeline, and the one-sentence answer computed from the same numbers
  const V = window.VIZ || {};
  if (V.riceTimeline) {
    const tl = V.riceTimeline($('#tl'), {brri: BR, register: RR}, {season: 'Boro', seasons: ['Boro', 'Aman'], controls: true, shiftAfter, title: null, lastYear: SB.hv('RICE_APPROVALS_LAST_YEAR'), lastDate: SB.hv('RICE_APPROVALS_LAST_DATE')});
    const I = tl.info('Boro'), [a, b] = I.hi, lead = I.leader;
    if (a && b && lead) {
      const pa = I.peakOf(a), pb = I.peakOf(b), la = I.latestOf(a), lb = I.latestOf(b);
      const ll = lead.points.find(p => p.year === I.latestYear);
      $('#riceAnswer').innerHTML = SB.tpl('rice-answer-timeline', {a: a.variety_name, b: b.variety_name, ya: a.approval_year === b.approval_year ? a.approval_year : a.approval_year + ' and ' + b.approval_year,
        pa: nf(pa.share, 2), pb: nf(pb.share, 2), la: nf(la.share, 2), lb: nf(lb.share, 2), ly: la.year, lead: lead.variety_name, yl: lead.approval_year, ll: ll ? nf(ll.share, 2) : 'unknown'});
    }
  }
  if (V.riceLifecycles) V.riceLifecycles($('#lc'), {brri: BR, register: RR}, {season: 'Boro', seasons: ['Boro', 'Aman', 'Aus'], topN: 12, shiftAfter, controls: true});
  if (V.riceConcentration) V.riceConcentration($('#cc'), RC, {seasons: ['Boro', 'Aman', 'Aus'], shiftAfter});
  if (V.riceDnaSelf) V.riceDnaSelf($('#dna'), {pairs: DV, dnaVarieties: dnaVar}, {});
  // one instance; ancestry of BRRI dhan89 by default, descendants of IR20 when the reader switches mode. No onChange:
  // the lab version rewrote the query string, which would break the site's hash routing.
  if (V.pedigree) V.pedigree($('#ped'), PD, {mode: 'ancestry', focus: 'RICE-BRRI_DHAN89', ancestor: 'RICE-IR20'});

  // ---- R05b approvals, one mark per variety, by register code
  (function () {
    const yrs = reg.map(r => +r.approval_year).filter(Boolean), y0 = Math.min(...yrs), y1 = Math.max(...yrs);
    const byY = {}; reg.forEach(r => { const y = +r.approval_year; if (!y) return; (byY[y] = byY[y] || []).push(r); });
    const ord = {'1': 0, '2': 1, '3': 2, '4': 3, '5': 4};
    const host = $('#r05bplot');
    const draw = () => {
      const W = host.clientWidth || 900, n = y1 - y0 + 1, phone = W < 560;
      const colw = Math.max(4, (W - 40) / n), pitch = Math.max(4, Math.min(11, Math.floor(colw))), sz = pitch - (pitch > 6 ? 2 : 1);
      const maxN = Math.max(...Object.values(byY).map(a => a.length)), Hh = maxN * pitch + 60;
      let s = `<svg width="${W}" height="${Hh}" role="img" aria-label="Approved rice varieties by year and register CGIAR code">`;
      for (let y = y0; y <= y1; y++) {
        const list = (byY[y] || []).sort((a, b) => ord[a.cgiar_role] - ord[b.cgiar_role]);
        const x = 30 + (y - y0) * colw + (colw - pitch) / 2;
        list.forEach((r, k) => { s += `<a href="${REG}#${encodeURIComponent(r.variety_id)}" target="_blank" rel="noopener"><rect x="${x + .5}" y="${Hh - 22 - (k + 1) * pitch + .5}" width="${sz}" height="${sz}" class="${codeCls[r.cgiar_role] || 'm-none'}" data-id="${esc(r.variety_id)}"><title>${esc(r.variety_name)}, approved ${esc(r.approval_year)}, ${esc(r.rice_type)}; register code ${esc(r.cgiar_role)}: ${esc(codeWord(r.cgiar_role))}</title></rect></a>`; });
        if ((y % (phone ? 20 : 10)) === 0) s += `<text x="${x + sz / 2}" y="${Hh - 6}" text-anchor="middle">${y}</text><line x1="${x + sz / 2}" x2="${x + sz / 2}" y1="${Hh - 22}" y2="${Hh - 18}" class="ax"/>`;
      }
      s += `<line x1="28" x2="${30 + n * colw}" y1="${Hh - 22}" y2="${Hh - 22}" class="ax"/>`;
      const partial = String(y1) === String(SB.hv('RICE_APPROVALS_LAST_YEAR'));
      const top = Object.entries(byY).sort((a, b) => b[1].length - a[1].length)[0];
      if (partial) {
        const xp = 30 + (y1 - y0) * colw + (colw - pitch) / 2, hp = (byY[y1] || []).length * pitch;
        s += `<rect x="${xp - 1.5}" y="${Hh - 24 - hp}" width="${pitch + 2}" height="${hp + 3}" fill="none" stroke="var(--ink-2)" stroke-dasharray="2 2"/>`;
        s += `<text x="${xp - 4}" y="${Hh - 30 - hp - (+top[0] === y1 ? 14 : 0)}" text-anchor="end" class="lab">${esc(SB.fillText('{{RICE_APPROVALS_LAST_YEAR}} is partial: approvals to {{RICE_APPROVALS_LAST_DATE}}'))}</text>`;
      }
      s += `<text x="${30 + (+top[0] - y0) * colw + colw / 2 - 6}" y="${Hh - 26 - top[1].length * pitch}" text-anchor="end" class="lab">${esc(top[0])}: ${esc(top[1].length)} approvals</text>`;
      host.innerHTML = s + '</svg>';
    };
    draw(); new ResizeObserver(draw).observe(host);
    $('#r05bkey').innerHTML = [['m-team', 'CGIAR line or ancestor documented (codes 1 and 2)'], ['m-c3', 'collaboration or funding only (code 3)'], ['m-c4', 'pedigree known, no CGIAR element (code 4)'], ['m-none', 'pedigree unknown (code 5): unknown, not none']].map(([c, w]) => `<span>${SB.glyph(c)}${esc(w)}</span>`).join('');
    const codes = ['1', '2', '3', '4', '5'];
    $('#r05btab').innerHTML = SB.table(['Year'].concat(codes.map(c => 'Code ' + c)).concat(['All']), Object.keys(byY).sort().map(y => [y === String(SB.hv('RICE_APPROVALS_LAST_YEAR')) ? SB.fillText('{{RICE_APPROVALS_LAST_YEAR}} (partial: to {{RICE_APPROVALS_LAST_DATE}}, NSB meeting {{RICE_APPROVALS_LAST_MEETING}})') : y].concat(codes.map(c => SB.num(byY[y].filter(r => r.cgiar_role === c).length, 0))).concat([SB.num(byY[y].length, 0)])));
  })();

  // ---- R05a stocktake rice rows by link status
  const ua = SB.units($('#r05aplot'), riceRecs, {lw: 220, tip: r => `<b>${esc(r.name)}</b><br>${esc(SB.LINK_WORD[r.link_status])}${r.cgRole !== 'None identified' ? ': ' + esc(r.cgRole) : ''}`, click: r => { location.hash = 'inn-' + r.id; }, aria: 'Stocktake rice rows by CGIAR link status'});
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
    $('#rltab').innerHTML = SB.table(['Variety', 'Approved', 'Developer', 'Type', 'Breeding line', 'Register CGIAR code', 'CGIAR line or ancestor named', 'Peak BRRI area share', 'Stocktake row'],
      C.rows.map(r => [{h: regLink(r.variety_id, r.variety_name) + (r.official_name_bn ? ` <span lang="bn" class="small">${esc(r.official_name_bn)}</span>` : '')}, r.approval_year || 'unknown', r.developer_std || r.developer_group || '', typeWord[r.rice_type] || r.rice_type || '',
        r.breeding_line || '', {h: `${SB.glyph(codeCls[r.cgiar_role] || 'm-none')} ${esc(r.cgiar_role || '')} ${esc(codeWord(r.cgiar_role))}`}, {h: `<span class="small">${esc(String(r.cgiar_lineage || '').split(' | ')[0].slice(0, 110))}</span>`},
        {h: (peakBy[r.variety_id] || []).map(p => `${esc(p.season)} ${esc(nf(p.peak_share, 1))} (${esc(p.peak_year)})`).join('<br>') || '<span class="muted">not in the tables</span>'},
        {h: (stByReg[r.variety_id] || []).map(i => `<a href="#inn-${i}">${i}</a>`).join(', ') || '<span class="muted">no match</span>'}])) + C.more;
  };
  $('#rlq').addEventListener('input', drawList); $('#rlt').addEventListener('change', drawList); $('#rlc').addEventListener('change', drawList); drawList();
};
})();
