/* Home (revision of 9 December 2026, decisions D4 to D8 and D9 onward in docs/revision/design_decisions.md).
   1. The stage-by-stage layout of the stocktake's innovations (Concept B, with the design critic's fixes): one headline
      number counted here from universe.json, one colour rule, empty stages as narrow columns, BRRI dhan89 ringed in every
      column, and a phone version of one sentence and one bar per stage.
   2. What we found: rice replacement (VIZ.riceTimeline, compact), DNA against farmers' own reports (VIZ.riceDnaSelf),
      and an empty container, #finding-measurement, for a machinery ownership-against-use finding to be filled later from
      verified data.
   3. The evidence map as a plain table, then what we still do not know.
   Every count is made here from data/universe.json and data/reach.csv, or comes from data/headline.json placeholders. */
(function () {
'use strict';
const SB = window.SB, {$, $$, esc, nf} = SB;

// stages: words are short labels; what each stage means is in text.md def-stages, linked from the key
const STAGES = [
  {k: 'bred', name: 'Developed', sub: 'CGIAR link as the stocktake records it', narrow: false},
  {k: 'released', name: 'Released or listed', sub: 'a list, not reach', narrow: true},
  {k: 'available', name: 'Available', sub: 'seed or stock on sale'},
  {k: 'disseminated', name: 'Disseminated', sub: 'promoted; never adoption'},
  {k: 'adopted', name: 'Adopted', sub: 'used at one time'},
  {k: 'sustained', name: 'Sustained', sub: 'still used later'},
  {k: 'impact', name: 'Impact', sub: 'a causal study'}
];
const EVK = ['available', 'disseminated', 'adopted', 'sustained', 'impact'];
const GRANK = {A: 1, B: 2, C: 3, D: 4, Unknown: 5};
// fill = the best evidence grade at that stage (one rule for every evidence column); the words come from text.md
const EVCLS = ['ab', 'c', 'cu', 'd', 'u'];
const EVWORD = {ab: 'home-reach-class-1', c: 'home-reach-class-2', cu: 'home-reach-class-3', d: 'home-reach-class-4', u: 'home-reach-class-5'};
const LINKCLS = {'Team classification': 'team', 'Proposed (to verify)': 'prop', 'None identified': 'none'};
const LINKWORD = {team: 'classified by the stocktake team', prop: 'proposed, not yet checked', none: 'none identified'};
const dated = y => !!y && !/unknown/i.test(y);
const shortSector = s => s.replace(/\s*\(.*\)$/, '');

// one mark; empty positions draw nothing (critic: no dot texture for "no estimate")
function mark(cls, x, y, s, id) {
  const d = id != null ? ` data-id="${id}"` : '';
  if (cls === 'empty') return '';
  if (/^(prop|cu)$/.test(cls)) return `<rect x="${x + .5}" y="${y + .5}" width="${s - 1}" height="${s - 1}" class="st-${cls}"${d}/>`;
  if (/^(none|u)$/.test(cls)) return `<rect x="${x + .5}" y="${y + .5}" width="${s - 1}" height="${s - 1}" class="st-${cls}"${d}/>`;
  return `<rect x="${x}" y="${y}" width="${s}" height="${s}" class="st-${cls}"${d}/>`;
}
const glyph = cls => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">${cls === 'ring' ? '<rect x="1" y="1" width="10" height="10" class="st-ring"/>' : mark(cls, 2, 2, 8)}</svg>`;

SB.pages.home = async function (sec) {
  const [U, EM, R, DV] = await Promise.all([SB.json('universe.json'), SB.json('evidence_map.json'), SB.csv('reach.csv'), SB.json('rice_dna_vs_self.json')]);
  const recs = U.records, n = recs.length;
  const est = Object.fromEntries(R.map(r => [r.estimate_id, r]));
  const byId = Object.fromEntries(recs.map(r => [r.id, r]));
  // each innovation's evidence at each stage, from its own estimate ids only (universe.json reach rule)
  recs.forEach(r => {
    r._ev = {}; r._cls = {};
    r.estimate_ids.forEach(id => { const e = est[id]; if (e) (r._ev[e.stage] = r._ev[e.stage] || []).push(e); });
    EVK.forEach(k => {
      const L = r._ev[k]; if (!L || !L.length) { r._cls[k] = 'empty'; return; }
      const best = L.map(e => e.evidence_grade.replace(/^impact: .*/, 'Unknown')).sort((a, b) => (GRANK[a] || 5) - (GRANK[b] || 5))[0];
      r._cls[k] = best === 'A' || best === 'B' ? 'ab' : best === 'C' ? (L.some(e => e.evidence_grade === 'C' && dated(e.year)) ? 'c' : 'cu') : best === 'D' ? 'd' : 'u';
    });
    r._cls.bred = LINKCLS[r.link_status] || 'none';
    r._cls.released = 'listed';
  });
  const noEst = U.meta.reach_classes[U.meta.reach_classes.length - 1];
  const nAny = recs.filter(r => r.reach_class !== noEst).length;               // D5: the one headline number
  const nk = k => recs.filter(r => r._cls[k] !== 'empty').length;
  const nAB = recs.filter(r => r.reach_class === U.meta.reach_classes[0]).length;
  const nYear = recs.filter(r => r.year != null).length;
  // ledger rows at the later stages that belong to no stocktake record (SPIA's own list); shown in the evidence map
  const ownIds = new Set(recs.flatMap(r => r.estimate_ids));
  const nOther = R.filter(e => ['available', 'sustained', 'impact'].includes(e.stage) && !ownIds.has(e.estimate_id)).length;
  const sc = {}; recs.forEach(r => sc[r.sector] = (sc[r.sector] || 0) + 1);
  const order = Object.keys(sc).sort((a, b) => sc[b] - sc[a]).map(s => ({sector: s, ids: recs.filter(r => r.sector === s).map(r => r.id).sort((a, b) => a - b)}));
  // the tracked example: the register's BRRI dhan89, through its accepted stocktake match
  const ex = recs.find(r => r.register_variety_id === 'RICE-BRRI_DHAN89');
  const exName = ex ? ex.name : 'unknown';
  const later = nk('sustained') === 0 && nk('impact') === 0 ? SB.tpl('home-headline-later-none', {}) : SB.tpl('home-headline-later-some', {n_sus: nf(nk('sustained'), 0), n_imp: nf(nk('impact'), 0)});
  const linkN = {team: 0, prop: 0, none: 0}; recs.forEach(r => linkN[r._cls.bred]++);
  const gradeN = {}; EVCLS.forEach(c => gradeN[c] = recs.filter(r => EVK.some(k => r._cls[k] === c)).length);

  // ---- evidence map rows (plain table: count and best grade per cell, "no estimate found" in words, a link to the rows)
  const cells = EM.cells, sectors = [...new Set(cells.map(c => c.sector))], mstages = ['released', 'available', 'disseminated', 'adopted', 'sustained', 'impact'];
  const rel = Object.fromEntries(EM.released_lists.map(x => [x.sector, x]));
  const stageName = {released: 'Released', available: 'Available', disseminated: 'Disseminated', adopted: 'Adopted', sustained: 'Sustained', impact: 'Impact'};
  const mapRows = sectors.map(s => `<tr><th scope="row">${esc(s)}</th>${mstages.map(st => {
    const c = cells.find(x => x.sector === s && x.stage === st);
    if (st === 'released') { const L = rel[s] || {}; const parts = []; if (L.stocktake_listed != null) parts.push(`${nf(L.stocktake_listed, 0)} in the stocktake`); if (L.register_listed != null) parts.push(`${nf(L.register_listed, 0)} in the register`); return `<td data-stage="${stageName[st]}"><span class="ecell list"><span class="g">${parts.join('; ') || 'not listed'}</span></span></td>`; }
    if (!c || !c.n_innovations && !c.n_impact_studies && !c.n_group_estimates) return `<td data-stage="${stageName[st]}"><span class="ecell empty">${SB.Ti('home-map-empty')}</span></td>`;
    const isImp = st === 'impact';
    const nn = isImp ? (c.n_impact_studies || c.n_innovations) : (c.n_innovations ? c.n_dated_ids : c.n_impact_studies);
    const word = isImp ? (+nn === 1 ? 'study' : 'studies') : (c.n_innovations ? 'with a dated estimate' : (+nn === 1 ? 'study' : 'studies'));
    const gtxt = /^impact/.test(c.best_grade) ? String(c.best_grade).replace('impact: ', '') :
      'best ' + SB.gradeLabel(c.best_grade) + (c.best_grade_national && c.best_grade_national !== c.best_grade ? (c.best_grade_caveat ? ' (' + c.best_grade_caveat + ')' : ', but only from a regional study') + '; in national samples, ' + (c.best_grade_national === 'none' ? 'none' : SB.gradeLabel(c.best_grade_national)) : '');
    const extra = [];
    if (!isImp && +c.n_undated_only_ids) extra.push(`${nf(c.n_undated_only_ids, 0)} more undated`);
    if (c.n_group_estimates && !c.n_innovations) extra.push('group estimates only');
    return `<td data-stage="${stageName[st]}"><button type="button" class="ecell" data-s="${esc(s)}" data-st="${st}" aria-label="${esc(s)}, ${st}: ${esc(nn)} ${word}${extra.length ? ', ' + esc(extra.join(', ')) : ''}, ${esc(gtxt)}. Show the estimates"><span class="n">${esc(nf(nn, 0))}</span><span class="g">${word}${extra.length ? '; ' + esc(extra.join('; ')) : ''}; ${esc(gtxt)}</span></button></td>`;
  }).join('')}</tr>`).join('');

  const keyLink = ['team', 'prop', 'none'].map(c => `<span>${glyph(c)}${esc(LINKWORD[c])} <b>${esc(nf(linkN[c], 0))}</b></span>`).join('');
  const keyGrade = EVCLS.filter(c => gradeN[c]).map(c => `<span>${glyph(c)}${SB.Ti(EVWORD[c]).replace(/\s*\((grade [^)]*)\)$/, ', $1')}</span>`).join('');
  sec.innerHTML = `
  <div class="block first home-lead">
    <h1 class="headline">${SB.tpl('home-headline', {n_any: nf(nAny, 0), n: nf(n, 0)})}. <span class="later">${later}</span></h1>
    <p class="dek">${SB.tpl('home-lead-dek', {n: nf(n, 0)})} <span class="wide-only">${SB.tpl('home-lead-dek-grid', {n: nf(n, 0)})}</span></p>
    <p class="start">${SB.tpl('home-start', {name: exName, n: nf(n, 0)})}</p>
    <figure class="stages" id="stages" aria-labelledby="stages-cap">
      <figcaption id="stages-cap" class="vh">Innovations in the stocktake by stage, one position per innovation in every column</figcaption>
      <div class="stkeys">
        <p class="stkey"><span class="kt">${SB.Ti('home-stage-key-link')}</span>${keyLink}</p>
        <p class="stkey"><span class="kt">${SB.Ti('home-stage-key-grade')}</span>${keyGrade}<span class="wide-only">${glyph('ring')}${SB.tpl('home-stage-ring', {name: exName})}</span></p>
      </div>
      <div id="stgrid" class="stgrid"></div>
      <ol id="stbars" class="stbars"></ol>
      <div class="stfoot">
        <p class="mx-caveat">${SB.Ti('home-stage-caveat')}</p>
        <p class="stpol">${SB.Ti('home-stage-policies')} ${nOther ? SB.tpl('home-stage-other-lists', {k: nf(nOther, 0)}) : ''}</p>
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
    <div id="finding-measurement"><!-- Placeholder for a machinery finding: ownership against use, from verified data (a later agent fills it). Nothing is drawn while the data are absent. --></div>
  </div>

  <div class="block" id="home-map">
    <h2>${SB.Ti('home-map-title')}</h2>
    <div class="sub">${SB.T('home-map-sub')}</div>
    <div class="tw emapw"><table class="emap"><thead><tr><th scope="col">Sector</th>${mstages.map(st => `<th scope="col">${stageName[st]}</th>`).join('')}</tr></thead><tbody>${mapRows}</tbody></table></div>
    <div id="emapDetail" aria-live="polite"></div>
    <p class="mx-caveat">${SB.Ti('home-map-caveat')}</p>
    <p class="src">Source: ${esc(EM.meta.source)}. <a href="#def-grades">What the grades mean</a>.</p>
    <details class="alt"><summary>How the cells are counted</summary><div class="prose small">${SB.T('home-map-caption')}<p>${esc(EM.meta.counting)}</p><p>${SB.Ti('home-map-use')}</p></div></details>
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
  function drawStages() {
    const host = $('#stgrid'), W = $('#stages').clientWidth || 900;
    const bars = innerWidth < 900;                         // phones and small tablets: one sentence and one bar per stage (matches .wide-only in style.css)
    host.hidden = bars; $('#stbars').hidden = !bars;
    if (bars) return drawBars();
    const gap = 16, rail = 150, narrowW = Math.max(74, Math.min(104, Math.round(W * 0.075))), nNarrow = STAGES.filter(s => isNarrow(s)).length;
    const nGrid = STAGES.length - nNarrow, pitch = 7, size = 5.5;
    const gridW = Math.floor((W - rail - nNarrow * narrowW - (STAGES.length - 1) * gap) / nGrid);
    const cols = Math.max(12, Math.floor(gridW / pitch));
    // persistent positions: sector bands, largest first, then stocktake id
    const pos = {}; let y = 0; const bands = [];
    order.forEach(b => {
      const rows = Math.ceil(b.ids.length / cols), h = Math.max(rows * pitch, 26);
      bands.push({sector: b.sector, y, h, n: b.ids.length, rows});
      b.ids.forEach((id, i) => { pos[id] = {x: (i % cols) * pitch, y: y + Math.floor(i / cols) * pitch}; });
      b.top = y; b.rows = rows; y += h + 7;
    });
    const Hh = y, gw = cols * pitch;
    LAY = {pos, cols, pitch, size, bands};
    const exP = ex ? pos[ex.id] : null;
    const ring = () => exP ? `<rect class="st-ring" x="${exP.x - 2}" y="${exP.y - 2}" width="${size + 4}" height="${size + 4}"/>` : '';
    const sep = w => bands.slice(1).map(b => `<line x1="0" x2="${w}" y1="${b.y - 4}" y2="${b.y - 4}" class="st-sep"/>`).join('');
    const tmpl = STAGES.map(s => isNarrow(s) ? narrowW + 'px' : (s.k === 'bred' ? (rail + gw) + 'px' : gw + 'px')).join(' ');
    const heads = STAGES.map(st => {
      const m = st.k === 'bred' ? null : st.k === 'released' ? n : nk(st.k);
      let ct = '';
      if (st.k === 'bred') ct = `${nf(linkN.team + linkN.prop, 0)} of ${nf(n, 0)} with a CGIAR role; ${nf(linkN.prop, 0)} of those proposed`;
      else if (st.k === 'released') ct = `${nf(n - nYear, 0)} without a year`;
      else if (m) ct = `${nf(m, 0)} of ${nf(n, 0)} have an estimate` + (st.k === 'adopted' ? `; ${SB.tpl('home-stage-strict', {n_ab: nf(nAB, 0)})}` : '');
      return `<div class="sthd${isNarrow(st) ? ' narrow' : ''}"${st.k === 'bred' ? ` style="padding-left:${rail}px"` : ''}><span class="nm">${esc(st.name)}</span><span class="sb">${esc(st.sub)}</span>${ct ? `<span class="ct">${ct}</span>` : ''}</div>`;
    }).join('');
    const bodies = STAGES.map(st => {
      if (isNarrow(st)) {
        const m = st.k === 'released' ? n : nk(st.k);
        const inner = '';
        const word = st.k === 'released' ? 'listed' : 'with an estimate';
        return `<div class="stbody narrow" style="height:${Hh}px"><p class="zero" style="padding-top:${bands[1] ? bands[1].y + 4 : 0}px"><b>${esc(nf(m, 0))}</b> of ${esc(nf(n, 0))} ${word}</p><svg width="${narrowW}" height="${Hh}" aria-hidden="true">${inner}${exP ? `<rect class="st-ring" x="${narrowW / 2 - size / 2 - 2}" y="${exP.y - 2}" width="${size + 4}" height="${size + 4}"/>` : ''}</svg></div>`;
      }
      const railW = st.k === 'bred' ? rail : 0;
      let s = `<svg width="${railW + gw}" height="${Hh}" data-k="${st.k}" data-rail="${railW}" role="img" aria-label="${esc(st.name)}: one position per innovation, in the same place in every column">`;
      if (railW) bands.forEach(b => {
        const words = shortSector(b.sector).split(' '), lines = []; let cur = '';
        words.forEach(w => { if ((cur + ' ' + w).trim().length * 6.4 > railW - 44) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }); lines.push(cur.trim());
        lines.forEach((ln, i) => { s += `<text x="${railW - 12}" y="${b.y + 9 + i * 12}" text-anchor="end" class="st-sec">${esc(ln)}${i === lines.length - 1 ? ` <tspan class="st-n">${esc(nf(b.n, 0))}</tspan>` : ''}</text>`; });
      });
      if (railW && exP) s += `<text x="${railW - 12}" y="${exP.y + size + 1 + (exP.y - bands[0].y < 20 ? 18 : 0)}" text-anchor="end" class="st-exlab">${esc(exName)}</text>`;
      s += `<g transform="translate(${railW},0)">${sep(gw)}`;
      recs.forEach(r => { const p = pos[r.id]; s += mark(r._cls[st.k], p.x, p.y, size, r.id); });
      s += ring() + `<rect class="st-hov" x="-99" y="-99" width="${size + 4}" height="${size + 4}" visibility="hidden"/></g></svg>`;
      return `<div class="stbody">${s}</div>`;
    }).join('');
    host.innerHTML = `<div class="strow heads" style="grid-template-columns:${tmpl};column-gap:${gap}px">${heads}</div><div class="strow" style="grid-template-columns:${tmpl};column-gap:${gap}px">${bodies}</div>`;
    $$('#stgrid svg[data-k]').forEach(svg => {
      svg.addEventListener('mousemove', e => hover(svg, e));
      svg.addEventListener('mouseleave', () => hover(null));
      svg.addEventListener('click', e => { const id = idAt(svg, e); if (id != null) location.hash = 'inn-' + id; });
    });
  }
  function isNarrow(st) { return st.k === 'released' || (EVK.includes(st.k) && nk(st.k) === 0); }
  function idAt(svg, e) {
    const b = svg.getBoundingClientRect(), x = e.clientX - b.left - +svg.dataset.rail, y = e.clientY - b.top;
    for (const o of order) if (y >= o.top && y < o.top + o.rows * LAY.pitch) { const r = Math.floor((y - o.top) / LAY.pitch), c = Math.floor(x / LAY.pitch); if (c < 0 || c >= LAY.cols) return null; const id = o.ids[r * LAY.cols + c]; return id == null ? null : id; }
    return null;
  }
  function stageText(r, k) {
    if (k === 'bred') return r.link_status === 'None identified' ? 'CGIAR link: none identified' : `CGIAR link: ${r.cgRole} (${r.roleBasis === 'Team classification' ? 'classified by the stocktake team' : 'proposed, to verify'})`;
    const L = r._ev[k]; if (!L || !L.length) return 'no estimate found';
    const g = {}; L.forEach(e => { const lab = SB.gradeLabel(e.evidence_grade); g[lab] = (g[lab] || 0) + 1; });
    return `${L.length} estimate${L.length > 1 ? 's' : ''}: ` + Object.entries(g).map(([k2, v]) => `${v} ${k2}`).join('; ');
  }
  function hover(svg, e) {
    const id = svg ? idAt(svg, e) : null;
    $$('#stgrid .st-hov').forEach(rg => { if (id == null) { rg.setAttribute('visibility', 'hidden'); return; } const p = LAY.pos[id]; rg.setAttribute('x', p.x - 2); rg.setAttribute('y', p.y - 2); rg.setAttribute('visibility', 'visible'); });
    if (id == null) return SB.tipHide();
    const r = byId[id], k = svg.dataset.k, stn = STAGES.find(s => s.k === k).name;
    SB.tipShow(e, `<b>${esc(r.name || 'name not given')}</b><br><span class="muted">${esc(r.sector)}, stocktake ${esc(r.id)}</span><br>${esc(stn)}: ${esc(stageText(r, k))}<br><span class="muted">Select to open the record.</span>`);
  }
  // phone and small tablet: one sentence and one bar per stage (D6), not seven grids
  function drawBars() {
    const seg = (parts) => `<span class="stbar" aria-hidden="true">${parts.filter(p => p[1] > 0).map(([c, v]) => `<i class="sb-${c}" style="width:${(v / n * 100).toFixed(2)}%"></i>`).join('')}</span>`;
    const exAt = k => !ex ? '' : k === 'bred' ? '' : (k === 'released' || ex._cls[k] !== 'empty') ? ` <span class="exnote">${esc(exName)}: yes</span>` : '';
    $('#stbars').innerHTML = STAGES.map(st => {
      let sentence, parts;
      if (st.k === 'bred') { sentence = `${nf(linkN.team + linkN.prop, 0)} of ${nf(n, 0)} have a CGIAR role in the stocktake: ${nf(linkN.team, 0)} ${LINKWORD.team}, ${nf(linkN.prop, 0)} ${LINKWORD.prop}.`; parts = [['team', linkN.team], ['prop', linkN.prop]]; }
      else if (st.k === 'released') { sentence = `All ${nf(n, 0)} are listed; ${nf(n - nYear, 0)} without a year.`; parts = [['listed', n]]; }
      else { const m = nk(st.k); sentence = `${nf(m, 0)} of ${nf(n, 0)} have an estimate.`; parts = EVCLS.map(c => [c, recs.filter(r => r._cls[st.k] === c).length]); }
      return `<li><p><b>${esc(st.name)}</b> <span class="muted">(${esc(st.sub)})</span>. ${sentence}${exAt(st.k)}</p>${seg(parts)}</li>`;
    }).join('');
  }
  drawStages();
  let rw = 0; new ResizeObserver(() => { const w = $('#stages').clientWidth; if (Math.abs(w - rw) < 4) return; rw = w; drawStages(); }).observe($('#stages'));
  // table of the marks: sector by stage, adds to the total
  const cnt = (m, k) => k === 'bred' ? m.filter(r => r._cls.bred !== 'none').length : k === 'released' ? m.length : m.filter(r => r._cls[k] !== 'empty').length;
  const cellT = v => v ? SB.num(v, 0) : {h: '<span class="muted">no estimate found</span>'};
  $('#sttable').innerHTML = SB.table(['Sector', 'Listed', 'With a CGIAR role (team or proposed)', 'Listed with a year'].concat(EVK.map(k => STAGES.find(s => s.k === k).name + ': with an estimate')),
    order.map(b => { const m = b.ids.map(id => byId[id]); return [b.sector, SB.num(m.length, 0), SB.num(cnt(m, 'bred'), 0), SB.num(m.filter(r => r.year != null).length, 0)].concat(EVK.map(k => cellT(cnt(m, k)))); })
      .concat([[{h: '<b>All innovations</b>'}, SB.num(n, 0), SB.num(cnt(recs, 'bred'), 0), SB.num(nYear, 0)].concat(EVK.map(k => cellT(cnt(recs, k))))]));

  // ---------- what we found ----------
  const [BR, RR] = await Promise.all([SB.json('rice_area_brri.json'), SB.json('register_rice.json')]);
  if (window.VIZ && VIZ.riceTimeline) VIZ.riceTimeline($('#f1chart'), {brri: BR, register: RR}, {season: 'Boro', controls: false, compact: true, shiftAfter: SB.hv('RICE_BORO_SHIFT_AFTER'), lastYear: SB.hv('RICE_APPROVALS_LAST_YEAR'), lastDate: SB.hv('RICE_APPROVALS_LAST_DATE')});
  if (window.VIZ && VIZ.riceDnaSelf) {
    const dnaVar = R.filter(r => /^share of households whose DNA-fingerprinted Boro plot is this variety/.test(r.metric));
    VIZ.riceDnaSelf($('#f2chart'), {pairs: DV, dnaVarieties: dnaVar}, {title: null});
    $('#f2chart').classList.add('compact');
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
