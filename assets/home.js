/* Home (revision of 9 December 2026; decisions D4 to D8, D9 onward and D29 onward in docs/revision/design_decisions.md).
   1. The stage-by-stage layout of the stocktake's innovations. The headline leads with the evidence-quality-aware count
      (D29): innovations with a dated estimate from a representative household survey or DNA, then how many more have only
      weaker evidence. Five glyph types only (D30): solid, outline and dashed outline for the CGIAR link in the first
      column; solid and grey for the best evidence in the later columns; the teal ring for BRRI dhan89. Stages with few
      innovations are name columns (each innovation named in its sector band), not big-number tiles. Phones get one
      sentence and one bar per stage.
   2. What we found: rice replacement (VIZ.riceTimeline, compact), DNA against farmers' own reports (VIZ.riceDnaSelf,
      with the paired difference RPR-0002), and the hybrid contrast from data/hybrid_contrast.json (D31: the identified
      conflict leads; the code-based share is a range, never a point).
   3. The evidence map as a plain table, counted within one list at a time (D32), then what we still do not know.
   Every count is made here from data/universe.json, data/evidence_map.json and data/reach.csv, or comes from
   data/headline.json placeholders. */
(function () {
'use strict';
const SB = window.SB, {$, $$, esc, nf} = SB;

const STAGES = [
  {k: 'bred', name: 'Developed', sub: 'CGIAR link as the stocktake records it'},
  {k: 'available', name: 'Available', sub: 'seed or stock on sale'},
  {k: 'disseminated', name: 'Disseminated', sub: 'promoted; never adoption'},
  {k: 'adopted', name: 'Adopted', sub: 'used at one time'},
  {k: 'sustained', name: 'Sustained', sub: 'still used later'},
  {k: 'impact', name: 'Impact', sub: 'a causal study'}
];
const EVK = ['available', 'disseminated', 'adopted', 'sustained', 'impact'];
const EVCLS = ['rep', 'weak'];
const EVWORD = {rep: 'representative survey or DNA, with a year', weak: 'weaker evidence only'};
const LINKCLS = {'Team classification': 'team', 'Proposed (to verify)': 'prop', 'None identified': 'none'};
const LINKWORD = {team: 'classified by the stocktake team', prop: 'proposed, not yet checked', none: 'none identified'};
const NAMECOL_MAX = 12;               // a stage with at most this many innovations is drawn as a name column
const shortSector = s => s.replace(/\s*\(.*\)$/, '');
const shortName = s => String(s || 'name not given').replace(/\s*\([^)]*\)\s*$/, '').replace(/^The /, '');

function mark(cls, x, y, s, id) {
  const d = id != null ? ` data-id="${id}"` : '';
  if (cls === 'empty' || !cls) return '';
  if (/^(prop|none)$/.test(cls)) return `<rect x="${x + .5}" y="${y + .5}" width="${s - 1}" height="${s - 1}" class="st-${cls}"${d}/>`;
  return `<rect x="${x}" y="${y}" width="${s}" height="${s}" class="st-${cls}"${d}/>`;
}
const glyph = cls => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">${cls === 'ring' ? '<rect x="1" y="1" width="10" height="10" class="st-ring"/>' : mark(cls, 2, 2, 8)}</svg>`;

SB.pages.home = async function (sec) {
  const [U, EM, R, DV] = await Promise.all([SB.json('universe.json'), SB.json('evidence_map.json'), SB.csv('reach.csv'), SB.json('rice_dna_vs_self.json')]);
  const recs = U.records, n = recs.length, CL = U.meta.reach_classes;
  const est = Object.fromEntries(R.map(r => [r.estimate_id, r]));
  const byId = Object.fromEntries(recs.map(r => [r.id, r]));
  // each innovation's evidence at each stage, from its own estimate ids (universe.json reach rule); the strength of
  // the evidence at each stage ('rep' or 'weak') is computed in analysis/06_site_data.R (stage_strength)
  recs.forEach(r => {
    r._ev = {}; r._cls = {};
    r.estimate_ids.forEach(id => { const e = est[id]; if (e) (r._ev[e.stage] = r._ev[e.stage] || []).push(e); });
    const ss = r.stage_strength && !Array.isArray(r.stage_strength) ? r.stage_strength : {};
    EVK.forEach(k => { r._cls[k] = ss[k] || 'empty'; });
    r._cls.bred = LINKCLS[r.link_status] || 'none';
  });
  // D29: the headline rule. n_rep = reach class 1; n_weak = classes 2 to 6; dissemination-only (class 7) apart
  const nRep = recs.filter(r => r.reach_class === CL[0]).length;
  const nWeak = recs.filter(r => CL.slice(1, 6).includes(r.reach_class)).length;
  const nDis = recs.filter(r => r.reach_class === CL[6]).length;
  const nk = k => recs.filter(r => r._cls[k] !== 'empty').length;
  const nkRep = k => recs.filter(r => r._cls[k] === 'rep').length;
  const nYear = recs.filter(r => r.year != null).length;
  // ledger rows at availability, sustained use or impact that belong to no single innovation (group rows, study listings)
  const ownIds = new Set(recs.flatMap(r => r.estimate_ids));
  const nOther = R.filter(e => ['available', 'sustained', 'impact'].includes(e.stage) && !ownIds.has(e.estimate_id)).length;
  const sc = {}; recs.forEach(r => sc[r.sector] = (sc[r.sector] || 0) + 1);
  const order = Object.keys(sc).sort((a, b) => sc[b] - sc[a]).map(s => ({sector: s, ids: recs.filter(r => r.sector === s).map(r => r.id).sort((a, b) => a - b)}));
  const ex = recs.find(r => r.register_variety_id === 'RICE-BRRI_DHAN89');
  const exName = ex ? ex.name : 'unknown';
  const sus = recs.filter(r => r._cls.sustained !== 'empty'), imp = recs.filter(r => r._cls.impact !== 'empty');
  const names = L => L.map(r => shortName(r.name)).join(' and ');
  const impFree = imp.length > 0 && imp.every(r => (r._ev.impact || []).every(e => /effect of free distribution, not of the variety itself/.test(e.flags)));
  const later = !sus.length && !imp.length ? SB.tpl('home-headline-later-none', {n_weak: nf(nWeak, 0)}) :
    SB.tpl('home-headline-later-some', {n_weak: nf(nWeak, 0), sus: sus.length ? names(sus) : 'none', imp: imp.length ? names(imp) : 'none', imp_note: impFree ? SB.Ti('home-headline-imp-free') : ''});
  const linkN = {team: 0, prop: 0, none: 0}; recs.forEach(r => linkN[r._cls.bred]++);

  // ---- evidence map rows (D32: one list at a time; never added across lists)
  const cells = EM.cells, sectors = [...new Set(cells.map(c => c.sector))], mstages = ['released', 'available', 'disseminated', 'adopted', 'sustained', 'impact'];
  const rel = Object.fromEntries(EM.released_lists.map(x => [x.sector, x]));
  const stageName = {released: 'Released', available: 'Available', disseminated: 'Disseminated', adopted: 'Adopted', sustained: 'Sustained', impact: 'Impact'};
  const isPol = s => /^polic/i.test(s);
  const pl = (v, one, many) => `${nf(v, 0)} ${+v === 1 ? one : many}`;
  const mapRow = s => `<tr><th scope="row">${esc(s)}</th>${mstages.map(st => {
    const c = cells.find(x => x.sector === s && x.stage === st);
    if (st === 'released') { const L = rel[s] || {}; const parts = []; if (L.stocktake_listed != null) parts.push(`${nf(L.stocktake_listed, 0)} in the stocktake`); if (L.register_listed != null) parts.push(`${nf(L.register_listed, 0)} in the register`); return `<td data-stage="${stageName[st]}"><span class="ecell list"><span class="g">${parts.join('; ') || 'not listed'}</span></span></td>`; }
    if (!c || !c.n_estimates) return `<td data-stage="${stageName[st]}"><span class="ecell empty">${SB.Ti('home-map-empty')}</span></td>`;
    const isImp = st === 'impact';
    // revision cycle 4 (final review, issue 7): listings of a causal study with no transcribed result are not estimates, so the cell
    // reads as empty and says what is there; it stays selectable so the listing can be seen
    if (c.n_reach_estimates === 0) { const t = `${SB.Ti('home-map-empty')}; ${pl(c.n_study_listings, 'causal study', 'causal studies')} listed by SPIA, ${c.n_study_listings === 1 ? 'its' : 'their'} result not transcribed`;
      return `<td data-stage="${stageName[st]}"><button type="button" class="ecell empty" data-s="${esc(s)}" data-st="${st}" aria-label="${esc(s + ', ' + st + ': ' + t + '. Show the listing')}"><span class="g">${esc(t)}</span></button></td>`; }
    const lines = [];
    let lead = '';
    if (c.n_stocktake) { lead = nf(c.n_stocktake, 0); lines.push(`of ${nf(c.n_stocktake_listed, 0)} innovations` + (c.n_stocktake_rep ? `, ${nf(c.n_stocktake_rep, 0)} from a representative survey or DNA` : '')); }
    if (c.n_register) lines.push(`register: ${nf(c.n_register, 0)} of ${nf(c.n_register_listed, 0)} varieties` + (c.n_register_rep ? `, ${nf(c.n_register_rep, 0)} representative` : ''));
    if (isImp && c.n_impact_studies) lines.push(pl(c.n_impact_studies, 'study', 'studies') + ' listed by SPIA');
    if (c.n_group_ids) lines.push(pl(c.n_group_ids, 'group estimate', 'group estimates') + ', not of one innovation');
    if (!lines.length) lines.push(pl(c.n_estimates, 'ledger row', 'ledger rows') + ' with no single innovation');
    const gtxt = /^impact/.test(c.best_grade) ? String(c.best_grade).replace('impact: ', '') :
      'best ' + SB.gradeLabel(c.best_grade) + (c.best_grade_national && c.best_grade_national !== c.best_grade ? (c.best_grade_caveat ? ' (' + c.best_grade_caveat + ')' : ', but only from a regional study') + '; in national samples, ' + (c.best_grade_national === 'none' ? 'none' : SB.gradeLabel(c.best_grade_national)) : '');
    const aria = `${s}, ${st}: ${lead ? lead + ' ' : ''}${lines.join('; ')}; ${gtxt}. Show the estimates`;
    return `<td data-stage="${stageName[st]}"><button type="button" class="ecell" data-s="${esc(s)}" data-st="${st}" aria-label="${esc(aria)}">${lead ? `<span class="n">${esc(lead)}</span>` : ''}<span class="g">${esc(lines.join('; '))}; ${esc(gtxt)}</span></button></td>`;
  }).join('')}</tr>`;
  const mapRows = sectors.filter(s => !isPol(s)).map(mapRow).join('');
  const polRows = sectors.filter(isPol).map(mapRow).join('');

  const keyLink = ['team', 'prop', 'none'].map(c => `<span>${glyph(c)}${esc(LINKWORD[c])} <b>${esc(nf(linkN[c], 0))}</b></span>`).join('');
  const keyGrade = EVCLS.map(c => `<span>${glyph(c)}${esc(EVWORD[c])}</span>`).join('');
  // ---- the opening (D33, PI's directive of 9 Dec 2026): one plain question, one sentence computed from the data, and one
  // graphic, a vertical stage line. A dot is filled in proportion to the share of the innovations with anything recorded
  // at that stage, with a visible sliver whenever at least one has; the line is solid only between stages that cover at least half.
  const nNone = recs.filter(r => r.reach_class === CL[CL.length - 1]).length;
  const roleN = linkN.team + linkN.prop;
  const opStages = [
    {name: 'Developed', share: 1, count: `${nf(n, 0)} listed, ${nf(roleN, 0)} with a CGIAR role recorded`},
    // final review, issue 6: the stocktake's year field mixes release years and first-adoption years and does not say which a row
    // holds, so this stage is named for what is counted, a year on the list, not for release
    {name: 'Listed with a year', share: nYear / n, count: `${nf(nYear, 0)} of ${nf(n, 0)}: a release year for most, a first-adoption year for some`},
    ...EVK.map(k => {
      const m = nk(k), L = recs.filter(r => r._cls[k] !== 'empty');
      const count = !m ? `none of ${nf(n, 0)} has an estimate` : m <= 3 ? `${nf(m, 0)} of ${nf(n, 0)}: ${L.map(r => shortName(r.name)).join(', ')}` :
        `${nf(m, 0)} of ${nf(n, 0)} have an estimate` + (k === 'adopted' ? `; ${nf(nkRep(k), 0)} from a representative survey or DNA` : '');
      return {name: STAGES.find(s => s.k === k).name, share: m / n, count};
    })];
  // D38: a dot is filled when at least one innovation has anything recorded at the stage, open when none has; the bar beside
  // the count shows the share of the innovations (a sliver whenever one has), so the amount is read from a length, not a partly filled dot
  const dot = f => `<svg class="op-dot" width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="11" class="${f > 0 ? 'op-fill' : 'op-ring'}"/></svg>`;
  const bar = f => `<span class="op-bar" aria-hidden="true"><i style="width:${f > 0 ? Math.max(0.6, Math.min(1, f) * 100).toFixed(1) : 0}%"></i></span>`;
  const opLine = opStages.map((s, i) => { const next = opStages[i + 1]; const solid = next && s.share >= 0.5 && next.share >= 0.5;   // solid while at least half the innovations have something recorded
    return `<li class="${next ? (solid ? 'seg-solid' : 'seg-dot') : 'seg-end'}">${dot(s.share)}<div><b>${esc(s.name)}</b><span>${esc(s.count)}</span>${bar(s.share)}</div></li>`; }).join('');
  sec.innerHTML = `
  <div class="block first opener">
    <div class="op-text">
      <h1 class="op-q">${SB.Ti('home-q')}</h1>
      <p class="op-a">${SB.tpl('home-a', {n: nf(n, 0), n_none: nf(nNone, 0), n_rep: nf(nRep, 0)})}</p>
      <p class="op-key">${SB.Ti('home-op-key')}</p>
    </div>
    <figure class="op-fig" aria-labelledby="op-cap"><figcaption id="op-cap" class="vh">${SB.Ti('home-op-cap')}</figcaption><ol class="op-line">${opLine}</ol></figure>
  </div>
  <div class="block home-start"><p class="start">${SB.tpl('home-start', {name: exName, n: nf(n, 0)})}</p></div>
  <div class="block home-lead" id="home-stages">
    <h2 class="headline">${SB.tpl('home-headline', {n_rep: nf(nRep, 0), n: nf(n, 0)})}. <span class="later">${later}</span></h2>
    <p class="dek">${SB.tpl('home-lead-dek', {n: nf(n, 0), n_dis: nf(nDis, 0)})} <span class="wide-only">${SB.tpl('home-lead-dek-grid', {n: nf(n, 0)})}</span></p>
    <figure class="stages" id="stages" aria-labelledby="stages-cap">
      <figcaption id="stages-cap" class="vh">Innovations in the stocktake by stage, one position per innovation in every grid column</figcaption>
      <div class="stkeys">
        <p class="stkey"><span class="kt">${SB.Ti('home-stage-key-link')}</span>${keyLink}</p>
        <p class="stkey"><span class="kt">${SB.Ti('home-stage-key-grade')}</span>${keyGrade}<span class="wide-only">${glyph('ring')}${SB.tpl('home-stage-ring', {name: exName})}</span></p>
      </div>
      <div id="stgrid" class="stgrid"></div>
      <ol id="stbars" class="stbars"></ol>
      <div class="stfoot">
        <p class="mx-caveat">${SB.Ti('home-stage-caveat')} ${nOther ? SB.tpl('home-stage-other-lists', {k: nf(nOther, 0)}) : ''}</p>
        <p class="stpol">${SB.Ti('home-stage-policies')}</p>
      </div>
      <div class="src"><p>${SB.Ti('home-stage-source')} ${SB.Ti('notice-stocktake')}</p></div>
      <details class="alt"><summary>Files and methods</summary><div class="prose small">${SB.T('home-stage-methods')}<p>${esc(U.meta.reach_rule)}</p></div></details>
      <details class="alt"><summary>Table: innovations with an estimate, by sector and stage</summary><div class="tw" id="sttable"></div></details>
    </figure>
  </div>

  <div class="block" id="home-found">
    <h2>${SB.Ti('home-found-title')}</h2>
    <section class="finding" id="finding-replacement" aria-label="Rice replacement">
      <div id="f1chart"></div>
      <p class="why">${SB.Ti('home-found-1-why')}</p>
      <p class="small">${SB.Ti('home-found-1-link')}</p>
    </section>
    <section class="finding" id="finding-dna" aria-label="DNA and farmers' own reports">
      <h3>${SB.Ti('home-found-2-title')}</h3>
      <p class="sub">${SB.Ti('home-found-2-denominator')}</p>
      <div id="f2chart"></div>
      <p class="why">${SB.Ti('home-found-2-why')}</p>
      <p class="mx-caveat">${SB.Ti('home-found-2-caveat')}</p>
      <p class="small">${SB.Ti('home-found-2-link')}</p>
    </section>
    <section class="finding" id="finding-measurement" aria-label="Two questions, two answers"></section>
  </div>

  <div class="block" id="home-map">
    <h2>${SB.Ti('home-map-title')}</h2>
    <div class="sub">${SB.T('home-map-sub')}</div>
    <div class="tw emapw"><table class="emap"><thead><tr><th scope="col">Sector</th>${mstages.map(st => `<th scope="col">${stageName[st]}</th>`).join('')}</tr></thead><tbody>${mapRows}</tbody>${polRows ? `<tbody class="seplist"><tr><td colspan="${mstages.length + 1}" class="sephead">${SB.Ti('home-map-policies')}</td></tr>${polRows}</tbody>` : ''}</table></div>
    <div id="emapDetail" aria-live="polite"></div>
    <p class="mx-caveat">${SB.Ti('home-map-caveat')}</p>
    <p class="src">${SB.Ti('home-map-source')} <a href="#def-grades">What the grades mean</a>.</p>
    <details class="alt"><summary>Files and methods</summary><div class="prose small"><p>${esc(EM.meta.source)}.</p>${SB.T('home-map-caption')}<p>${esc(EM.meta.counting)}</p><p>${SB.Ti('home-map-use')}</p></div></details>
    ${SB.NOTICE()}
  </div>

  <div class="block" id="home-unknown">
    <div class="cols2">
      <div><h2>${SB.Ti('home-unknown-title')}</h2><div class="prose">${SB.T('home-unknown')}</div></div>
      <div><h2>${SB.Ti('home-plans-title')}</h2><div class="prose">${SB.T('home-plans')}</div></div>
    </div>
  </div>

  <div class="block" id="home-defs">
    <details class="plain"><summary>${SB.Ti('home-defs-title')}</summary>
      <div class="cols3">
        <div class="prose">${SB.T('home-whatcounts-innovation')}</div>
        <div class="prose">${SB.T('home-whatcounts-link')}</div>
        <div class="prose">${SB.T('home-whatcounts-reach')}</div>
      </div>
      <h3 id="home-reconcile" style="margin-top:18px">${SB.Ti('home-reconcile-title')}</h3>
      <div class="prose">${SB.T('home-reconcile')}${SB.T('home-reconcile-more')}${SB.T('def-stages')}</div>
    </details>
  </div>`;

  // ---------- the stage layout ----------
  let LAY = null;
  const isNarrow = st => EVK.includes(st.k) && nk(st.k) <= NAMECOL_MAX;
  function drawStages() {
    const host = $('#stgrid'), W = $('#stages').clientWidth || 900;
    const bars = innerWidth < 900;                         // phones and small tablets: one sentence and one bar per stage
    host.hidden = bars; $('#stbars').hidden = !bars;
    if (bars) return drawBars();
    const gap = 16, rail = 150, nNarrow = STAGES.filter(isNarrow).length;
    const narrowW = Math.max(118, Math.min(170, Math.round(W * 0.115)));
    const nGrid = STAGES.length - nNarrow, pitch = 7, size = 5.5;
    const gridW = Math.floor((W - rail - nNarrow * narrowW - (STAGES.length - 1) * gap) / nGrid);
    const cols = Math.max(12, Math.floor(gridW / pitch));
    const pos = {}; let y = 0; const bands = [];
    order.forEach(b => {
      const rows = Math.ceil(b.ids.length / cols), h = Math.max(rows * pitch, 26);
      bands.push({sector: b.sector, y, h, n: b.ids.length, rows});
      b.ids.forEach((id, i) => { pos[id] = {x: (i % cols) * pitch, y: y + Math.floor(i / cols) * pitch}; });
      b.top = y; b.rows = rows; y += h + 7;
    });
    const gw = cols * pitch;
    // name columns: each innovation with an estimate named in its own sector band, stacked 15px apart, never overlapping
    const nameLay = {};
    STAGES.filter(isNarrow).forEach(st => {
      let cur = -Infinity; const L = [];
      bands.forEach(b => {
        const ids = order.find(o => o.sector === b.sector).ids.filter(id => byId[id]._cls[st.k] !== 'empty');
        ids.forEach(id => { const yy = Math.max(b.y, cur + 15); L.push({id, y: yy}); cur = yy; });
      });
      nameLay[st.k] = L;
    });
    const Hh = Math.max(y, ...Object.values(nameLay).map(L => L.length ? L[L.length - 1].y + 16 : 0));
    LAY = {pos, cols, pitch, size, bands};
    const exP = ex ? pos[ex.id] : null;
    const ring = () => exP ? `<rect class="st-ring" x="${exP.x - 2}" y="${exP.y - 2}" width="${size + 4}" height="${size + 4}"/>` : '';
    const sep = w => bands.slice(1).map(b => `<line x1="0" x2="${w}" y1="${b.y - 4}" y2="${b.y - 4}" class="st-sep"/>`).join('');
    const tmpl = STAGES.map(s => isNarrow(s) ? narrowW + 'px' : (s.k === 'bred' ? (rail + gw) + 'px' : gw + 'px')).join(' ');
    const heads = STAGES.map(st => {
      let ct = '';
      if (st.k === 'bred') ct = `${nf(linkN.team + linkN.prop, 0)} of ${nf(n, 0)} with a CGIAR role; all ${nf(n, 0)} listed, ${nf(n - nYear, 0)} without a year`;
      else { const m = nk(st.k); ct = m ? `${nf(m, 0)} of ${nf(n, 0)} with an estimate` + (st.k === 'adopted' ? `; ${SB.tpl('home-stage-strict', {n_ab: nf(nkRep(st.k), 0)})}` : '') : `none of ${nf(n, 0)}`; }
      return `<div class="sthd${isNarrow(st) ? ' narrow' : ''}"${st.k === 'bred' ? ` style="padding-left:${rail}px"` : ''}><span class="nm">${esc(st.name)}</span><span class="sb">${esc(st.sub)}</span><span class="ct">${ct}</span></div>`;
    }).join('');
    const bodies = STAGES.map(st => {
      if (isNarrow(st)) {
        const L = nameLay[st.k];
        let s = `<svg width="${narrowW}" height="${Hh}" data-k="${st.k}" data-names="1" role="img" aria-label="${esc(st.name)}: ${esc(L.length ? L.map(o => byId[o.id].name).join('; ') : 'none')}">`;
        L.forEach(o => {
          const r = byId[o.id], nm = shortName(r.name), maxc = Math.floor((narrowW - 18) / 6.6);
          s += `<a href="#inn-${o.id}">${mark(r._cls[st.k], 6, o.y + 3, size + 1.5, o.id)}<text x="16" y="${o.y + 10}" class="st-nm">${esc(nm.length > maxc ? nm.slice(0, maxc - 1) + '…' : nm)}</text><title>${esc(r.name)}: ${esc(stageText(r, st.k))}</title></a>`;
        });
        if (!L.length) s += `<text x="8" y="${(bands[1] ? bands[1].y : 0) + 10}" class="st-nm muted">none found</text>`;
        s += '</svg>';
        return `<div class="stbody narrow" data-n="${L.length}">${s}</div>`;
      }
      const railW = st.k === 'bred' ? rail : 0;
      let s = `<svg width="${railW + gw}" height="${Hh}" data-k="${st.k}" data-rail="${railW}" role="img" aria-label="${esc(st.name)}: one position per innovation, in the same place in every grid column">`;
      if (railW) bands.forEach(b => {
        const words = shortSector(b.sector).split(' '), lines = []; let cur = '';
        words.forEach(w => { if ((cur + ' ' + w).trim().length * 6.6 > railW - 44) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }); lines.push(cur.trim());
        lines.forEach((ln, i) => { s += `<text x="${railW - 12}" y="${b.y + 9 + i * 13}" text-anchor="end" class="st-sec">${esc(ln)}${i === lines.length - 1 ? ` <tspan class="st-n">${esc(nf(b.n, 0))}</tspan>` : ''}</text>`; });
      });
      if (railW && exP) s += `<text x="${railW - 12}" y="${exP.y + size + 1 + (exP.y - bands[0].y < 20 ? 18 : 0)}" text-anchor="end" class="st-exlab">${esc(exName)}</text>`;
      s += `<g transform="translate(${railW},0)">${st.k === 'bred' ? sep(gw) : ''}`;
      recs.forEach(r => { const p = pos[r.id]; s += mark(r._cls[st.k], p.x, p.y, size, r.id); });
      s += ring() + `<rect class="st-hov" x="-99" y="-99" width="${size + 4}" height="${size + 4}" visibility="hidden"/></g></svg>`;
      return `<div class="stbody">${s}</div>`;
    }).join('');
    host.innerHTML = `<div class="strow heads" style="grid-template-columns:${tmpl};column-gap:${gap}px">${heads}</div><div class="strow" style="grid-template-columns:${tmpl};column-gap:${gap}px">${bodies}</div>`;
    $$('#stgrid svg[data-k]:not([data-names])').forEach(svg => {
      svg.addEventListener('mousemove', e => hover(svg, e));
      svg.addEventListener('mouseleave', () => hover(null));
      svg.addEventListener('click', e => { const id = idAt(svg, e); if (id != null) location.hash = 'inn-' + id; });
    });
  }
  function idAt(svg, e) {
    const b = svg.getBoundingClientRect(), x = e.clientX - b.left - +svg.dataset.rail, y = e.clientY - b.top;
    for (const o of order) if (y >= o.top && y < o.top + o.rows * LAY.pitch) { const r = Math.floor((y - o.top) / LAY.pitch), c = Math.floor(x / LAY.pitch); if (c < 0 || c >= LAY.cols) return null; const id = o.ids[r * LAY.cols + c]; return id == null ? null : id; }
    return null;
  }
  function stageText(r, k) {
    if (k === 'bred') return r.link_status === 'None identified' ? 'CGIAR link: none identified' : `CGIAR link: ${r.cgRole} (${r.roleBasis === 'Team classification' ? 'classified by the stocktake team' : 'proposed, to verify'})`;
    const L = r._ev[k]; if (!L || !L.length) return 'no estimate found';
    const g = {}; L.forEach(e => { const lab = SB.gradeLabel(e.evidence_grade); g[lab] = (g[lab] || 0) + 1; });
    return `${L.length} estimate${L.length > 1 ? 's' : ''}: ` + Object.entries(g).map(([k2, v]) => `${v} ${k2}`).join('; ') + (r._cls[k] === 'rep' ? '; at least one from a representative survey or DNA, with a year' : r._cls[k] === 'weak' ? '; weaker evidence only' : '');
  }
  function hover(svg, e) {
    const id = svg ? idAt(svg, e) : null;
    $$('#stgrid .st-hov').forEach(rg => { if (id == null) { rg.setAttribute('visibility', 'hidden'); return; } const p = LAY.pos[id]; rg.setAttribute('x', p.x - 2); rg.setAttribute('y', p.y - 2); rg.setAttribute('visibility', 'visible'); });
    if (id == null) return SB.tipHide();
    const r = byId[id], k = svg.dataset.k, stn = STAGES.find(s => s.k === k).name;
    SB.tipShow(e, `<b>${esc(r.name || 'name not given')}</b><br><span class="muted">${esc(r.sector)}, stocktake ${esc(r.id)}</span><br>${esc(stn)}: ${esc(stageText(r, k))}<br><span class="muted">Select to open the record.</span>`);
  }
  // phone and small tablet: one sentence and one bar per stage (D6); few-innovation stages name them
  function drawBars() {
    const seg = parts => `<span class="stbar" aria-hidden="true">${parts.filter(p => p[1] > 0).map(([c, v]) => `<i class="sb-${c}" style="width:${(v / n * 100).toFixed(2)}%"></i>`).join('')}</span>`;
    const exAt = k => !ex || k === 'bred' ? '' : ex._cls[k] !== 'empty' ? ` <span class="exnote">${esc(exName)}: yes</span>` : '';
    $('#stbars').innerHTML = STAGES.map(st => {
      let sentence, parts;
      if (st.k === 'bred') { sentence = `${nf(linkN.team + linkN.prop, 0)} of ${nf(n, 0)} have a CGIAR role in the stocktake: ${nf(linkN.team, 0)} ${LINKWORD.team}, ${nf(linkN.prop, 0)} ${LINKWORD.prop}. All ${nf(n, 0)} are listed; ${nf(n - nYear, 0)} without a year.`; parts = [['team', linkN.team], ['prop', linkN.prop]]; }
      else {
        const m = nk(st.k), L = recs.filter(r => r._cls[st.k] !== 'empty');
        sentence = !m ? `None of ${nf(n, 0)} has an estimate.` : m <= NAMECOL_MAX ? `${nf(m, 0)} of ${nf(n, 0)}: ${L.map(r => `<a href="#inn-${r.id}">${esc(shortName(r.name))}</a>`).join(', ')}.` :
          `${nf(m, 0)} of ${nf(n, 0)} have an estimate; ${nf(nkRep(st.k), 0)} from a representative survey or DNA.`;
        parts = EVCLS.map(c => [c, recs.filter(r => r._cls[st.k] === c).length]);
      }
      return `<li><p><b>${esc(st.name)}</b> <span class="muted">(${esc(st.sub)})</span>. ${sentence}${exAt(st.k)}</p>${seg(parts)}</li>`;
    }).join('');
  }
  drawStages();
  let rw = 0; new ResizeObserver(() => { const w = $('#stages').clientWidth; if (Math.abs(w - rw) < 4) return; rw = w; drawStages(); }).observe($('#stages'));
  // table of the marks: sector by stage, adds to the total
  const cnt = (m, k) => k === 'bred' ? m.filter(r => r._cls.bred !== 'none').length : m.filter(r => r._cls[k] !== 'empty').length;
  const cellT = v => v ? SB.num(v, 0) : {h: '<span class="muted">none</span>'};
  $('#sttable').innerHTML = SB.table(['Sector', 'Listed', 'With a CGIAR role (team or proposed)', 'Listed with a year'].concat(EVK.map(k => STAGES.find(s => s.k === k).name + ': with an estimate')).concat(['Adopted: representative survey or DNA']),
    order.map(b => { const m = b.ids.map(id => byId[id]); return [b.sector, SB.num(m.length, 0), SB.num(cnt(m, 'bred'), 0), SB.num(m.filter(r => r.year != null).length, 0)].concat(EVK.map(k => cellT(cnt(m, k)))).concat([cellT(m.filter(r => r._cls.adopted === 'rep').length)]); })
      .concat([[{h: '<b>All innovations</b>'}, SB.num(n, 0), SB.num(cnt(recs, 'bred'), 0), SB.num(nYear, 0)].concat(EVK.map(k => cellT(cnt(recs, k)))).concat([cellT(nkRep('adopted'))])]));

  // ---------- what we found ----------
  const [BR, RR] = await Promise.all([SB.json('rice_area_brri.json'), SB.json('register_rice.json')]);
  if (window.VIZ && VIZ.riceTimeline) VIZ.riceTimeline($('#f1chart'), {brri: BR, register: RR}, {season: 'Boro', controls: false, compact: true, shiftAfter: SB.hv('RICE_BORO_SHIFT_AFTER'), lastYear: SB.hv('RICE_APPROVALS_LAST_YEAR'), lastDate: SB.hv('RICE_APPROVALS_LAST_DATE')});
  if (window.VIZ && VIZ.riceDnaSelf) {
    const dnaVar = R.filter(r => /^share of households whose DNA-fingerprinted Boro plot is this variety/.test(r.metric));
    VIZ.riceDnaSelf($('#f2chart'), {pairs: DV, dnaVarieties: dnaVar}, {title: null, paired: {diff: SB.hv('RICE_DNA_SELF_PAIRED_DIFF'), lo: SB.hv('RICE_DNA_SELF_PAIRED_LO'), hi: SB.hv('RICE_DNA_SELF_PAIRED_HI')}});
    $('#f2chart').classList.add('compact');
  }

  // ---------- what we found, 3: the hybrid contrast (D31; data/hybrid_contrast.json, analysis/15_hybrid_contrast.R) ----------
  const HC = await SB.json('hybrid_contrast.json').catch(() => null);
  const fm3 = $('#finding-measurement');
  if (HC && HC.self && HC.conflict && HC.code_lower && HC.code_upper) {
    const f1 = v => (+v).toFixed(1), y = HC.meta.year;
    const a = HC.self, c = HC.conflict, lo = HC.code_lower, hi = HC.code_upper, pd = HC.paired_diff;
    const mx = SB.niceMax(Math.max(a.share + 2 * a.se, hi.share + 2 * hi.se) * 1.05);
    const pt = (lab, sub, e, cls) => ({label: `${esc(lab)}<small>${esc(sub)}</small>`, tall: true, marks: [{v: e.share, ci: [Math.max(0, e.share - 2 * e.se), e.share + 2 * e.se], cls, lab: esc(f1(e.share)) + '%', tip: `${lab}: ${f1(e.share)} percent (SE ${f1(e.se)})`, ciTip: `plus and minus two standard errors: ${f1(e.share - 2 * e.se)} to ${f1(e.share + 2 * e.se)}`}]});
    const rangeRow = {label: `Variety code names a hybrid<small>a range: codes that name a hybrid, up to all plots whose code cannot be resolved</small>`, tall: true,
      marks: [{range: [lo.share, hi.share], labLo: esc(f1(lo.share)) + '%', labHi: esc(f1(hi.share)) + '%', tip: `By the variety code: between ${f1(lo.share)} percent (codes naming a hybrid) and ${f1(hi.share)} percent (adding every unresolved plot)`}]};
    fm3.innerHTML = `<h3>${SB.tpl('home-found-3-title', {year: y, conflict: f1(c.share)})}</h3>
      <p class="sub">${SB.tpl('home-found-3-denominator', {year: y, n: nf(HC.meta.households, 0)})}</p>
      <div class="f3pair"><div class="f3chart">${SB.rowChart([pt('Called a plot hybrid, but its code names a non-hybrid', 'identified directly: no unresolved code involved', c, 'sq'), pt("Farmer's answer: the variety type is hybrid", 'the variety-type question', a, 'open'), rangeRow],
        {max: mx, ticks: [0, mx / 2, mx], axis: 'percent of rice-growing households; whiskers: plus and minus two standard errors of each share', lw: '270px', rw: '10px'})}</div>
      <p class="why">${SB.tpl('home-found-3-why', {self: f1(a.share), lo: f1(lo.share), hi: f1(hi.share)})}</p></div>
      <p class="mx-caveat">${SB.tpl('home-found-3-caveat', {unres: f1(HC.unresolved.share), self: f1(a.share), diff: f1(pd.share), dse: (+pd.se).toFixed(2)})}</p>
      <p class="small">${SB.Ti('home-found-3-link')}</p>
      <details class="alt"><summary>Files and methods</summary><div class="prose small">${Object.entries(HC.meta.definitions).map(([k, v]) => `<p><b>${esc(k)}</b>: ${esc(v)}.</p>`).join('')}<p>${esc(HC.meta.design)}. Of all rice plots, ${esc(f1(HC.plot_mix.pct_plots_called_hybrid))} percent were called hybrid: ${esc(f1(HC.plot_mix.of_all_plots_called_hybrid_code_hybrid))} points with a hybrid code, ${esc(f1(HC.plot_mix.of_all_plots_called_hybrid_code_nonhybrid))} with a non-hybrid code and ${esc(f1(HC.plot_mix.of_all_plots_called_hybrid_code_unresolved))} unresolved (unweighted plot counts).</p><p>Values: data/hybrid_contrast.json, built by analysis/15_hybrid_contrast.R with the data preparation of analysis/14_verified_aggregates.R from the SPIA-BIHS microdata and the survey weights (${esc(nf(HC.meta.households, 0))} households).</p></div></details>`;
  }

  // ---------- evidence map cells open their estimates ----------
  $$('#home-map button.ecell').forEach(b => b.addEventListener('click', () => {
    $$('#home-map .ecell.on').forEach(x => x.classList.remove('on')); b.classList.add('on');
    const s = b.dataset.s, st = b.dataset.st, det = $('#emapDetail');
    const rows = R.filter(r => r.sector === s && r.stage === st);
    const gord = {A: 1, B: 2, C: 3, D: 4, Unknown: 5};
    rows.sort((a, c) => (gord[a.evidence_grade] || 9) - (gord[c.evidence_grade] || 9) || a.estimate_id.localeCompare(c.estimate_id));
    const show = rows.slice(0, 25);
    det.innerHTML = `<h3>${esc(s)}, ${esc(stageName[st].toLowerCase())}: ${esc(nf(rows.length, 0))} estimates in the ledger</h3>
      <p class="small">Strongest grade first. ${rows.length > show.length ? `Showing ${show.length}. ` : ''}<a href="#ledger/${encodeURIComponent(s)}/${encodeURIComponent(st)}">Open all ${esc(nf(rows.length, 0))} in the evidence ledger</a>.</p>
      <div class="tw">${SB.table(['Estimate', 'As the source names it', 'What is measured', 'Value', 'Year and season', 'Grade'],
        show.map(r => [{h: `<a href="#evidence:${esc(r.estimate_id)}">${esc(r.estimate_id)}</a>`}, r.source_innovation_label, r.metric, {h: `${esc(r.value)} <span class="muted">${esc(r.unit)}</span>`}, `${r.year} ${r.season}`, SB.gradeLabel(r.evidence_grade)]))}</div>`;
  }));
};
})();
