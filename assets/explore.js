/* SPIA Bangladesh homepage, working draft: Explore all and Evidence.
   Explore all reuses the stocktake site's data loading, filters and record logic (moccelli/bangladesh-stocktake-mixtape,
   index.html: the word-AND search fields, the trait list, the developer and centre lists, the role-basis and year-source
   filters), rebuilt in this site's look. Every value is shown as recorded and escaped; only http(s) links are rendered.
   Downloads appear only when config.json PUBLISH_STOCKTAKE is true. */
(function () {
'use strict';
const SB = window.SB, {$, $$, esc, nf, regLink, REG} = SB;
const TRAITS = ['Disease or pest resistance', 'Short duration / early', 'Salinity tolerance', 'Zinc, iron or other biofortification', 'Drought tolerance', 'Heat tolerance', 'Aromatic / premium grain', 'Submergence / flood tolerance', 'Cold tolerance'];
const ROLES = ['Direct (development)', 'Indirect (parent line)', 'Dissemination', 'CGIAR-linked', 'None identified'];
const countBy = (arr, f) => { const m = new Map(); arr.forEach(x => [].concat(f(x)).forEach(k => { if (k != null && k !== '') m.set(k, (m.get(k) || 0) + 1); })); return [...m].sort((a, b) => b[1] - a[1]); };
const opts = (vals, all) => `<option value="">${esc(all)}</option>` + vals.map(v => `<option>${esc(v)}</option>`).join('');
const linkify = t => esc(t).replace(/(https?:\/\/[^\s<>"')\]]+)/g, u => { const ok = SB.safeUrl(u.replace(/&amp;/g, '&')); return ok ? `<a href="${esc(ok)}" target="_blank" rel="noopener">${u}</a>` : u; });
const linkStatus = r => r.roleBasis === 'Team classification' || r.roleBasis === 'Team review' ? 'Team classification' : r.roleBasis === 'Proposed (to verify)' ? 'Proposed (to verify)' : 'None identified';
const css = document.createElement('style');
css.textContent = `.sbar{display:flex;height:13px;align-items:stretch}.sbar i{display:block;height:13px;box-sizing:border-box}
.sbar i.team{background:var(--accent);border:1px solid var(--accent)}.sbar i.prop{background:var(--bg);border:1.4px solid var(--accent)}.sbar i.none{background:color-mix(in srgb,var(--ink-3) 42%,var(--bg));border:1px solid transparent}
.hc .tr .sbar{position:absolute;left:0;top:7px;right:0}`;
document.head.appendChild(css);
// stacked bar rows by link status (solid, outlined, dashed); multi-count lists say so in the caption
function linkBarsHTML(entries, axis) {
  const max = SB.niceMax(Math.max(1, ...entries.map(e => e.total)));
  let h = `<div class="hc" style="--rw:52px">`;
  entries.forEach(e => {
    const w = n => (n / max * 100).toFixed(2) + '%';
    h += `<div class="rl">${esc(e.key)}</div><div class="tr"><div class="sbar" title="${esc(`${e.key}: ${e.total}; team-classified ${e.c.t}, proposed ${e.c.p}, none identified ${e.c.n}`)}">${e.c.t ? `<i class="team" style="width:${w(e.c.t)}"></i>` : ''}${e.c.p ? `<i class="prop" style="width:${w(e.c.p)}"></i>` : ''}${e.c.n ? `<i class="none" style="width:${w(e.c.n)}"></i>` : ''}</div></div><div class="rv">${esc(nf(e.total, 0))}</div>`;
  });
  h += `<div></div><div class="axis">${[0, max / 2, max].map(t => `<span style="left:${(t / max * 100)}%">${esc(nf(t, 0))}</span>`).join('')}</div><div></div><div></div><div class="axl">${esc(axis)}</div><div></div></div>`;
  return h;
}
function byLink(list, keyF) {
  const m = new Map();
  list.forEach(r => [].concat(keyF(r)).forEach(k => { if (!k) return; if (!m.has(k)) m.set(k, {key: k, total: 0, c: {t: 0, p: 0, n: 0}}); const o = m.get(k); o.total++; const s = linkStatus(r); o.c[s === 'Team classification' ? 't' : s === 'Proposed (to verify)' ? 'p' : 'n']++; }));
  return [...m.values()];
}

// ---------- EXPLORE ALL ----------
SB.pages.explore = async function (sec) {
  const [D, U, RR] = await Promise.all([SB.json('stocktake.json'), SB.json('universe.json'), SB.json('register_rice.json')]);
  const rows = D.innovations, uby = Object.fromEntries(U.records.map(r => [String(r.id), r])), regBy = Object.fromEntries(RR.rows.map(r => [r.variety_id, r]));
  rows.forEach(r => { r._s = [(r.traitTags || []).join(' '), r.name, r.local, r.line, r.parents, r.devRaw, (r.traits || []).join(' '), r.traitDesc, r.origin, r.cgRaw, r.efforts, r.ecosystem, r.sub, r.type].join(' ').toLowerCase(); r._u = uby[String(r.id)] || {}; });
  const groups = countBy(rows, r => r.group).map(x => x[0]);
  const publish = !!(SB.config && SB.config.PUBLISH_STOCKTAKE === true);
  // lead chart (revision of 10 December 2026, D55): the innovations on our list by sector, counted here from the snapshot; selecting
  // a sector sets the Sector filter and lists its rows
  const gcounts = countBy(rows, r => r.group);
  sec.innerHTML = `
  ${SB.lead({id: 'explore-lead', kicker: SB.Ti('explore-title'), q: SB.Ti('explore-question'), a: SB.Ti('explore-answer'), plot: 'exLead',
    title: SB.tpl('explore-lead-title', {top: gcounts[0][0], topn: nf(gcounts[0][1], 0), n: nf(rows.length, 0)}), note: SB.Ti('explore-lead-note'),
    src: `Source: our list's sector field, counted. ${SB.Ti('notice-stocktake')}`,
    table: SB.table(['Sector', 'Rows'], gcounts.map(([g, k]) => [g, SB.num(k, 0)]))})}
  <div class="block" id="explore-list"><div class="prose">${SB.T('explore-intro')}</div>
    <div class="controls">
      <label>${SB.Ti('explore-search')}<input type="search" id="q" placeholder="BRRI dhan, salinity, IRRI"></label>
      <label>Sector<select id="fGroup">${opts(groups, 'All sectors')}</select></label>
      <label>CGIAR role<select id="fRole">${opts(ROLES, 'All roles')}</select></label>
      <label>How settled the role is<select id="fRbasis">${opts(['Team review', 'Team classification', 'Proposed (to verify)'], 'Any')}</select></label>
      <label>Type<select id="fType">${opts(countBy(rows, r => r.typeS).map(x => x[0]), 'All types')}</select></label>
    </div>
    <details class="morefilters" id="morebox"><summary>${SB.Ti('explore-more-filters')}</summary>
      <div class="controls more">
        <label>Developer type<select id="fSector">${opts(countBy(rows, r => r.sector).map(x => x[0]), 'All developer types')}</select></label>
        <label>Developer<select id="fDev">${opts(countBy(rows, r => r.dev || []).map(x => x[0]).sort((a, b) => a.localeCompare(b)), 'All developers')}</select></label>
        <label>CGIAR centre<select id="fCenter">${opts(countBy(rows, r => r.centers || []).map(x => x[0]), 'All centres')}</select></label>
        <label>Trait<select id="fTrait">${opts(TRAITS, 'All traits')}</select></label>
        <label>Workshop<select id="fWs"><option value="">Any</option><option value="pick">Potential variety</option><option value="any">Discussed at the workshop</option></select></label>
        <label>Year source<select id="fYsrc">${opts(['Workbook', 'Added (to verify)', 'Not applicable', 'Missing'], 'Any')}</select></label>
        <label>Released between<span class="yr2"><input type="number" id="y0" placeholder="from" aria-label="Released from year"><input type="number" id="y1" placeholder="to" aria-label="Released to year"></span></label>
        <label>Evidence of reach (this site)<select id="fReach">${opts(U.meta.reach_classes, 'Any')}</select></label>
      </div></details>
    <div class="bar1"><span id="count"></span><span class="active-f" id="chips"></span><button type="button" class="lk" id="reset">Clear filters</button></div>
    <p class="small" id="dlnote">${publish ? '<button type="button" class="tb" id="csv">Download the selection as CSV</button>' : 'Downloads are switched off in this local draft, so no data from our list leave it.'}</p>
    <div class="tw sticky"><table class="t" id="tbl"><thead><tr>
      <th scope="col" data-k="name"><button type="button" class="sort">Innovation</button></th><th scope="col" data-k="group"><button type="button" class="sort">Sector</button></th>
      <th scope="col" data-k="dev" class="hide-sm"><button type="button" class="sort">Developer</button></th><th scope="col" data-k="year"><button type="button" class="sort">Released</button></th>
      <th scope="col" data-k="typeS" class="hide-sm"><button type="button" class="sort">Type</button></th><th scope="col" data-k="centers" class="hide-sm"><button type="button" class="sort">CGIAR centre</button></th>
      <th scope="col" data-k="cgRole"><button type="button" class="sort">CGIAR role</button></th></tr></thead><tbody></tbody></table></div>
    <div class="pager"><span id="pinfo"></span><label class="small">Rows per page <select id="psize"><option>25</option><option>50</option><option>100</option></select></label><button type="button" class="tb" id="prev">Previous</button><button type="button" class="tb" id="next">Next</button></div>
  </div>
  <div class="block" id="explore-summaries"><h2>The current selection, summarised</h2>
    <div class="sub">These follow the filters above. Bars are split by how settled the CGIAR role is: solid team-classified, outlined proposed, pale grey none identified. A record that names several centres, developers or traits counts once under each.</div>
    <div id="sums"></div>${SB.NOTICE()}</div>
  <div class="block" id="explore-traits"><h2>Adoption and traits, as our list records them</h2><div id="adopt"></div>${SB.NOTICE()}</div>
  <div class="block" id="explore-workshop"><h2>Stakeholder workshop, 6 October 2025: expert estimates</h2><div id="ws"></div>${SB.NOTICE()}</div>
  <div class="block" id="explore-about"><h2>About our list (the MIXTAPE stocktake)</h2><div id="about"></div>${SB.NOTICE()}</div>`;

  const F = ['q', 'fGroup', 'fType', 'fSector', 'fDev', 'fCenter', 'fRole', 'fRbasis', 'fTrait', 'fWs', 'fYsrc', 'y0', 'y1', 'fReach'];
  let view = [], page = 0, psize = 25, sortK = 'id', sortDir = 1, open = null;
  const v = id => $('#' + id).value;
  function filtered() {
    const q = v('q').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const y0 = +v('y0') || 0, y1 = +v('y1') || 9999, yr = v('y0') || v('y1');
    return rows.filter(r => (!v('fWs') || (v('fWs') === 'pick' ? (r.workshop && r.workshop.potential) : !!r.workshop)) && (!v('fTrait') || (r.traitTags || []).includes(v('fTrait'))) && (!v('fRbasis') || r.roleBasis === v('fRbasis')) && (!v('fYsrc') || r.yearSrc === v('fYsrc'))
      && (!v('fGroup') || r.group === v('fGroup')) && (!v('fType') || r.typeS === v('fType')) && (!v('fSector') || r.sector === v('fSector')) && (!v('fDev') || (r.dev || []).includes(v('fDev'))) && (!v('fCenter') || (r.centers || []).includes(v('fCenter'))) && (!v('fRole') || r.cgRole === v('fRole'))
      && (!v('fReach') || r._u.reach_class === v('fReach')) && (!yr || (r.year && r.year >= y0 && r.year <= y1)) && q.every(w => r._s.includes(w)));
  }
  function apply() {
    view = filtered();
    const key = r => { const x = r[sortK]; return Array.isArray(x) ? (x[0] || '~') : x ?? (sortK === 'year' ? 99999 : '~'); };
    const nat = (a, b) => String(a).localeCompare(String(b), undefined, {numeric: true, sensitivity: 'base'});
    view.sort((a, b) => { const x = key(a), y = key(b); const c = typeof x === 'number' && typeof y === 'number' ? x - y : nat(x, y); return (c || nat(a.name, b.name)) * sortDir; });
    $$('#tbl th').forEach(th => { if (th.dataset.k === sortK) th.setAttribute('aria-sort', sortDir > 0 ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort'); });
    const lab = {q: 'Search', fRbasis: 'Basis', fWs: 'Workshop', fYsrc: 'Year', fReach: 'Reach'};
    $('#chips').innerHTML = F.filter(id => !/^y[01]$/.test(id) && v(id)).map(id => `<span>${esc((lab[id] ? lab[id] + ': ' : '') + (id === 'fWs' ? (v(id) === 'pick' ? 'potential variety' : 'discussed') : v(id)))} <button type="button" class="lk" data-id="${id}" aria-label="Remove this filter">remove</button></span>`).join('') + (v('y0') || v('y1') ? `<span>Released ${esc(v('y0') || 'any')} to ${esc(v('y1') || 'any')} <button type="button" class="lk" data-id="yr">remove</button></span>` : '');
    $$('#chips button').forEach(b => b.addEventListener('click', () => { if (b.dataset.id === 'yr') { $('#y0').value = ''; $('#y1').value = ''; } else $('#' + b.dataset.id).value = ''; page = 0; apply(); }));
    render(); sums();
  }
  const yearCell = r => r.year ? esc(r.year) + (r.yearSrc !== 'Workbook' ? ' <span class="small muted">added, to verify</span>' : '') : `<span class="muted">${r.yearSrc === 'Not applicable' ? 'not applicable' : 'not given'}</span>`;
  const roleCell = r => `${SB.glyph(SB.LINK[linkStatus(r)])} ${esc(r.cgRole)}${r.roleBasis === 'Proposed (to verify)' ? ' <span class="small muted">proposed</span>' : ''}`;
  function render() {
    $('#count').innerHTML = `<b>${esc(nf(view.length, 0))}</b> of ${esc(nf(rows.length, 0))} innovations`;
    const slice = view.slice(page * psize, (page + 1) * psize);
    $('#tbl tbody').innerHTML = slice.map(r => `<tr class="row${open === r.id ? ' open' : ''}" data-id="${esc(r.id)}" id="row-inn-${esc(r.id)}"><td><button type="button" class="nm" aria-expanded="${open === r.id}">${esc(r.name || 'name not given')}</button>${r.workshop && r.workshop.potential ? ' <span class="small muted">workshop pick</span>' : ''}${r.flag ? ' <span class="small">check: possible duplicate</span>' : ''}${r.local && r.local !== r.name ? `<div class="small muted">${esc(String(r.local).slice(0, 70))}</div>` : ''}</td>
      <td>${esc(r.group)}${r.sub && r.sub.toLowerCase() !== r.group.toLowerCase() ? `<div class="small muted">${esc(r.sub)}</div>` : ''}</td><td class="hide-sm">${esc((r.dev || []).join(', ')) || '<span class="muted">not given</span>'}</td><td class="num">${yearCell(r)}</td><td class="hide-sm">${esc(r.typeS)}</td><td class="hide-sm">${esc((r.centers || []).join(', ')) || '<span class="muted">none</span>'}</td><td>${roleCell(r)}</td></tr>${open === r.id ? `<tr class="det"><td colspan="7">${record(r)}</td></tr>` : ''}`).join('') || `<tr><td colspan="7">${SB.Ti('explore-empty')}</td></tr>`;
    $$('#tbl button.nm').forEach(b => b.addEventListener('click', () => { const id = b.closest('tr').dataset.id; open = open === id ? null : id; if (open) history.replaceState(null, '', '#inn-' + id); render(); }));
    const from = view.length ? page * psize + 1 : 0, to = Math.min(view.length, (page + 1) * psize);
    $('#pinfo').textContent = `Showing ${from} to ${to} of ${view.length}`;
    $('#prev').disabled = page === 0; $('#next').disabled = to >= view.length;
  }
  const blank = () => `<span class="muted">${SB.Ti('explore-field-blank')}</span>`;
  const kv = pairs => `<dl class="dl">${pairs.map(([k, x]) => `<dt>${esc(k)}</dt><dd>${x == null || x === '' || (Array.isArray(x) && !x.length) ? blank() : Array.isArray(x) ? esc(x.join(', ')) : typeof x === 'object' && x.h ? x.h : linkify(x)}</dd>`).join('')}</dl>`;
  const seasonTable = r => { const m = [['Yield potential (t/ha)', r.yieldPot], ['On-farm yield (t/ha)', r.yieldFarm], ['Growth duration (days)', r.duration], ['Plant height (cm)', r.height], ['DAE area coverage (ha, no year)', r.area]].filter(([, o]) => o && Object.keys(o).length);
    if (!m.length) return blank(); return `<table class="mini"><thead><tr><th></th><th>Aus or Kharif-1</th><th>Aman or Kharif-2</th><th>Boro or Rabi</th></tr></thead><tbody>${m.map(([l, o]) => `<tr><th scope="row">${esc(l)}</th>${['Aus', 'Aman', 'Boro'].map(s => `<td>${o[s] != null ? esc(String(o[s])) : '<span class="muted">not recorded</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table>`; };
  function record(r) {
    const u = r._u, tech = r.kind !== 'Variety / strain', w = r.workshop, rg = u.register_variety_id && regBy[u.register_variety_id];
    const ids = u.estimate_ids || [];
    return `<div class="rec"><h3>${esc(r.name || 'name not given')}</h3><p class="recsub">Stocktake id ${esc(r.id)}; ${esc(r.group)}; ${esc(r.kind)}. <a href="#inn-${esc(r.id)}">Permanent link</a></p>
    ${r.flag ? `<p><b>Check before use:</b> ${linkify(r.flag)}</p>` : ''}
    ${r.yearSrc === 'Added (to verify)' ? `<p><b>Release year ${esc(r.year)} added, not in the workbook.</b> ${esc(r.yearBasis || '')}, ${esc(r.yearConf || '')} confidence. ${esc(r.yearNote || '')} ${SB.safeUrl(r.yearUrl) ? `<a href="${esc(SB.safeUrl(r.yearUrl))}" target="_blank" rel="noopener">Source</a>` : ''}</p>` : ''}
    ${r.yearSrc !== 'Added (to verify)' && (r.yearBasis || r.yearConf || r.yearNote || r.yearUrl) ? `<h4>Release year note, as recorded</h4>${kv([['Basis', r.yearBasis], ['Confidence', r.yearConf], ['Note', r.yearNote], ['Source', SB.safeUrl(r.yearUrl) ? {h: `<a href="${esc(SB.safeUrl(r.yearUrl))}" target="_blank" rel="noopener">${esc(r.yearUrl)}</a>`} : r.yearUrl]])}` : ''}
    <h4>Identity</h4>${kv([['ID', r.id], ['Sector', r.group], ['Category', r.sub], ['Name', r.name], ['Local name', r.local], ['Release year', r.year], ['Year source', r.yearSrc], ['Release year (as recorded)', r.yearRaw], ['First year of adoption', r.firstAdopt], ['Type', r.type], ['Type (grouped)', r.typeS], ['Developer', r.devRaw], ['Developer (grouped)', r.dev], ['Developer type', r.sector]])}
    ${tech ? '' : `<h4>Pedigree</h4>${kv([['Germplasm origin', r.origin], ['Genetic line', r.line], ['Parental line', r.parents], ['Release classification', r.relClass]])}`}
    <h4>Performance by season</h4>${seasonTable(r)}
    <h4>${tech ? 'Description' : 'Traits'}</h4>${kv([['Traits or description', (r.traits || []).join('\n')], ['Trait description', r.traitDesc], ['Trait tags (keyword-tagged)', r.traitTags]])}
    ${tech ? '' : `<h4>Grain and nutrition</h4>${kv([['Grain type', r.grainType], ['Grain size (mm)', r.grainSize], ['Aleurone colour', r.aleurone], ['Amylose content', r.amylose], ['Glycemic index', r.gi], ['Other nutrients', r.nutrients]])}`}
    <h4>Target and scale</h4>${kv([['Target ecosystem', r.ecosystem], ['Scale and location', r.scale], ['Adopted districts or regions', r.districts], ['DAE area, total of seasons as recorded (ha, no year)', r.areaTotal]])}
    <h4>CGIAR involvement, as our list records it</h4>${kv([['CGIAR role', {h: roleCell(r) + (r.roleBasis ? ' <span class="small">(' + esc(r.roleBasis) + ')</span>' : '')}], ['CGIAR-linked flag', r.cgiar ? 'yes' : 'no'], ['Why', r.roleWhy], ['Role to check', r.roleConflict], ['CGIAR institute', r.cgRaw], ['CGIAR centres (tags)', r.centers], ['Projects or efforts', r.efforts], ['Project locations', r.effortsWhere]])}
    ${w ? `<h4>Stakeholder workshop, October 2025 (expert estimates, grade D)</h4>${kv([['Discussion group', w.group], ['Potential variety', w.potential ? 'yes' : 'no'], ['Acreage share (as reported)', w.share ? w.share + (w.season ? ' (' + w.season + ')' : '') : ''], ['Scaling-up potential', w.scaling], ["Experts' notes", (w.notes || []).join(' ')]])}` : ''}
    <h4>Adoption evidence, as recorded (not yet read or graded by this site)</h4>${kv([['Secondary reference', r.secRef], ['Secondary evidence of adoption', r.secAdopt], ['Source of adoption statistics', r.adoptSrc], ['Dissemination pathways', r.dissem]])}
    <h4>On this site</h4>${kv([['CGIAR link mark', {h: `${SB.glyph(SB.LINK[u.link_status] || 'm-none')} ${esc(SB.LINK_WORD[u.link_status] || '')}`}], ['Evidence of reach', u.reach_class], ['Best stage and grade', u.best_reach_stage === 'none' ? 'no estimate found' : `${u.best_reach_stage}, ${SB.gradeLabel(u.best_grade)}`], ['Ledger rows about this innovation', {h: ids.length ? ids.slice(0, 40).map(i => `<a href="#evidence:${esc(i)}">${esc(i)}</a>`).join(', ') + (ids.length > 40 ? `, and ${ids.length - 40} more` : '') : 'none'}], ['SPIA workbook items', (u.spia_items || []).map(String)], ['Estimates for its SPIA group (not this innovation alone)', u.n_spia_item_estimates ? String(u.n_spia_item_estimates) : '']])}
    ${rg ? `<h4>In the rice register (matched, ${esc(u.match_confidence || '')} confidence)</h4><div class="side2"><div><h5>Rice register</h5>${kv([['Record', {h: regLink(rg.variety_id, rg.variety_name)}], ['Approval year', rg.approval_year], ['Breeding line', rg.breeding_line], ['Pedigree', rg.pedigree], ['CGIAR code', rg.cgiar_role + ' ' + ((Array.isArray(RR.meta.cgiar_role) ? RR.meta.cgiar_role[+rg.cgiar_role - 1] : RR.meta.cgiar_role[rg.cgiar_role]) || '')], ['CGIAR centre and lineage', [rg.cgiar_center, rg.cgiar_lineage].filter(Boolean).join('; ')]])}</div><div><h5>MIXTAPE stocktake</h5>${kv([['Name', r.name], ['Release year', r.year], ['Genetic line', r.line], ['Parental line', r.parents], ['CGIAR role', r.cgRole + (r.roleBasis ? ' (' + r.roleBasis + ')' : '')], ['CGIAR institute', r.cgRaw]])}</div></div><p class="small">Both are shown as recorded; where they differ, neither is called wrong.</p>` : ''}
    ${SB.NOTICE()}</div>`;
  }
  F.forEach(id => $('#' + id).addEventListener('input', () => { page = 0; apply(); }));
  $('#reset').addEventListener('click', () => { F.forEach(id => $('#' + id).value = ''); page = 0; apply(); });
  $('#prev').addEventListener('click', () => { if (page > 0) { page--; render(); } });
  $('#next').addEventListener('click', () => { if ((page + 1) * psize < view.length) { page++; render(); } });
  $('#psize').addEventListener('change', e => { psize = +e.target.value; page = 0; render(); });
  $$('#tbl th button.sort').forEach(b => b.addEventListener('click', () => { const k = b.parentNode.dataset.k; sortDir = sortK === k ? -sortDir : 1; sortK = k; apply(); }));
  if (publish && $('#csv')) $('#csv').addEventListener('click', () => {
    const cols = Object.keys(rows[0]).filter(k => !k.startsWith('_'));
    const q = x => { x = x == null ? '' : typeof x === 'object' ? JSON.stringify(x) : String(x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + [cols.join(',')].concat(view.map(r => cols.map(c => q(r[c])).join(','))).join('\r\n')], {type: 'text/csv'})); a.download = 'stocktake_selection.csv'; document.body.appendChild(a); a.click(); a.remove();
  });

  // summaries of the selection
  function sums() {
    const dec = r => r.year ? Math.floor(r.year / 10) * 10 + 's' : 'year not given';
    const decs = byLink(view, dec).sort((a, b) => (a.key === 'year not given') - (b.key === 'year not given') || a.key.localeCompare(b.key));
    const blocks = [
      ['By sector', byLink(view, r => r.group).sort((a, b) => b.total - a.total), 'innovations in the selection'],
      ['By decade of the recorded year', decs, 'innovations; the year field mixes release and first-adoption years'],
      ['By CGIAR centre named', byLink(view, r => r.centers || []).sort((a, b) => b.total - a.total), 'innovations naming the centre (one record can name several)'],
      ['Public, private and NGO developers', byLink(view, r => r.sector).sort((a, b) => b.total - a.total), 'innovations by developer type'],
      ['The twelve developers with the most entries', byLink(view, r => r.dev || []).sort((a, b) => b.total - a.total).slice(0, 12), 'innovations (one record can name several developers)'],
      ['Traits, keyword-tagged from the trait text', byLink(view, r => r.traitTags || []).sort((a, b) => b.total - a.total), 'varieties with the trait (a variety can have several)']];
    // the superlative is computed from the counts, never from the first row of a list sorted some other way (final review, issue 4:
    // the decade list is in time order, so its first row is the earliest decade, not the largest). "year not given" is not a group
    // that can "have the most"; ties are named together.
    const most = e => { const c = e.filter(x => x.key !== 'year not given'); if (!c.length) return ''; const m = Math.max(...c.map(x => x.total)); const w = c.filter(x => x.total === m).map(x => x.key);
      return (w.length === 1 ? w[0] + ' has' : w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1] + ' have') + ' the most, ' + nf(m, 0); };
    $('#sums').innerHTML = blocks.map(([t, e, ax]) => `<figure class="chart"><h3>${esc(t)}: ${e.length && most(e) ? esc(most(e)) : 'no records in the selection'}</h3>${e.length ? linkBarsHTML(e, ax) : ''}<details class="alt"><summary>Table</summary><div class="tw">${SB.table(['Group', 'Rows', 'Team-classified', 'Proposed', 'None identified'], e.map(x => [x.key, SB.num(x.total, 0), SB.num(x.c.t, 0), SB.num(x.c.p, 0), SB.num(x.c.n, 0)]))}</div></details></figure>`).join('');
  }

  // adoption and traits (P043 to P048): drawn only where the data allow
  (function adopt() {
    const rice = rows.filter(r => r.group === 'Rice' && r.area && Object.keys(r.area).length);
    const top = rice.slice().sort((a, b) => (b.areaTotal || 0) - (a.areaTotal || 0)).slice(0, 15);
    const YD = [['Rice, Boro', 'Rice', 'Boro'], ['Rice, Aman', 'Rice', 'Aman'], ['Rice, Aus', 'Rice', 'Aus'], ['Potato and sweet potato, Rabi', 'Potato & sweet potato', 'Boro'], ['Wheat, Rabi', 'Wheat', 'Boro'], ['Maize, Rabi', 'Maize', 'Boro'], ['Chickpea, Rabi', 'Chickpea', 'Boro'], ['Groundnut, Rabi', 'Groundnut', 'Boro']];
    $('#adopt').innerHTML = `
      <figure class="chart"><h3>${esc(nf(rice.length, 0))} rice rows record DAE hectares, but none says which year, so no total or trend is drawn</h3>
        <div class="prose small">${SB.T('def-seasonal-hectares')}<p>The stocktake site sums these hectares by season and plots them against release year. This site does not: the values have no year, may come from different editions, and hectares from different seasons cannot be added. The rice page lists them as recorded. For the same reason the age-of-area figures are not shown.</p></div>
        <details class="alt"><summary>The ${esc(top.length)} rice rows with the most recorded hectares (no year)</summary><div class="tw">${SB.table(['Innovation', 'Aus (ha)', 'Aman (ha)', 'Boro (ha)', 'Released', 'CGIAR role'], top.map(r => [{h: `<a href="#inn-${esc(r.id)}">${esc(r.name)}</a>`}, SB.num(r.area.Aus, 0), SB.num(r.area.Aman, 0), SB.num(r.area.Boro, 0), r.year || '', {h: roleCell(r)}]))}</div></details></figure>
      <figure class="chart" id="ydfig"><h3 id="ydtitle"></h3><div class="sub">Each mark is a variety with both values recorded; the mark shows how settled its CGIAR role is. Dotted lines are the medians. Values are as recorded, from different sources and trials.</div>
        <div class="seg" role="radiogroup" aria-label="Crop and season" id="ydseg">${YD.map((x, i) => `<button type="button" role="radio" aria-checked="${i === 0}" data-i="${i}">${esc(x[0])}</button>`).join('')}</div>
        <div id="ydplot"></div>${SB.linkKey().replace(/<rect[^>]*class="(m-\w+)"\/>/g, '<circle cx="6" cy="6" r="4" class="$1"/>')}
        <details class="alt"><summary>Table of the values in this chart</summary><div class="tw" id="ydtab"></div></details></figure>`;
    let cur = 0;
    const med = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
    function yd() {
      const [lab, g, s] = YD[cur], P = rows.filter(r => r.group === g && r.duration && r.yieldPot && r.duration[s] && r.yieldPot[s]);
      const host = $('#ydplot'), W = host.clientWidth || 800, Hh = W < 560 ? 280 : 340, ml = 44, mr = 16, mt = 12, mb = 40;
      if (!P.length) { host.innerHTML = '<p class="small">No variety records both values for this crop and season.</p>'; $('#ydtitle').textContent = lab + ': no variety records both values'; $('#ydtab').innerHTML = ''; return; }
      const xs = P.map(r => r.duration[s]), ys = P.map(r => r.yieldPot[s]);
      const x0 = Math.floor(Math.min(...xs) / 10) * 10, x1 = Math.ceil(Math.max(...xs) / 10) * 10, y1 = SB.niceMax(Math.max(...ys));
      const X = v => ml + (v - x0) / ((x1 - x0) || 1) * (W - ml - mr), Y = v => mt + (Hh - mt - mb) * (1 - v / y1);
      const mx = med(xs), my = med(ys);
      $('#ydtitle').textContent = `${lab}: ${P.length} varieties record both; medians ${nf(my, 2)} t/ha and ${nf(mx, 0)} days`;
      let h = `<svg width="${W}" height="${Hh}" role="img" aria-label="${esc(lab)}: yield potential against growth duration">`;
      [0, y1 / 2, y1].forEach(t => h += `<line x1="${ml}" x2="${W - mr}" y1="${Y(t)}" y2="${Y(t)}" class="tk"/><text x="${ml - 6}" y="${Y(t) + 4}" text-anchor="end">${esc(nf(t, 1))}</text>`);
      const step = (x1 - x0) > 80 ? 20 : 10; for (let t = x0; t <= x1; t += step) h += `<text x="${X(t)}" y="${Hh - 22}" text-anchor="middle">${t}</text>`;
      h += `<line x1="${ml}" x2="${W - mr}" y1="${Y(0)}" y2="${Y(0)}" class="ax"/><text x="${W - mr}" y="${Hh - 4}" text-anchor="end">growth duration, days, as recorded</text><text x="${ml}" y="${mt - 2}" >yield potential, tonnes per hectare</text>`;
      h += `<line x1="${X(mx)}" x2="${X(mx)}" y1="${mt}" y2="${Y(0)}" class="rng"/><line x1="${ml}" x2="${W - mr}" y1="${Y(my)}" y2="${Y(my)}" class="rng"/><text x="${X(mx) + 4}" y="${mt + 10}">median</text>`;
      P.forEach(r => h += `<a href="#inn-${esc(r.id)}"><circle cx="${X(r.duration[s])}" cy="${Y(r.yieldPot[s])}" r="4" class="${SB.LINK[linkStatus(r)]}"><title>${esc(r.name)}: ${esc(r.duration[s])} days, ${esc(r.yieldPot[s])} t/ha; ${esc(r.cgRole)}${r.roleBasis ? ' (' + esc(r.roleBasis) + ')' : ''}</title></circle></a>`);
      host.innerHTML = h + '</svg>';
      $('#ydtab').innerHTML = SB.table(['Innovation', 'Duration (days)', 'Yield potential (t/ha)', 'CGIAR role'], P.map(r => [{h: `<a href="#inn-${esc(r.id)}">${esc(r.name)}</a>`}, SB.num(r.duration[s]), SB.num(r.yieldPot[s]), r.cgRole + (r.roleBasis ? ' (' + r.roleBasis + ')' : '')]));
    }
    $$('#ydseg button').forEach(b => b.addEventListener('click', () => { cur = +b.dataset.i; $$('#ydseg button').forEach(x => x.setAttribute('aria-checked', x === b)); yd(); }));
    yd(); new ResizeObserver(() => yd()).observe($('#ydplot'));
  })();

  // workshop (expert estimates, grade D)
  (function ws() {
    const W = D.workshop; if (!W) { $('#ws').innerHTML = '<p>The snapshot holds no workshop data.</p>'; return; }
    const byId = Object.fromEntries(rows.map(r => [String(r.id), r]));
    const m = W.meta || {};
    $('#ws').innerHTML = `<div class="prose"><p>${esc(m.title || '')}, ${esc(m.date || '')}, ${esc(m.venue || '')}; hosted by ${esc(m.hosts || '')}. Shares and ratings below are the experts' figures as reported: expert judgement, grade D. They are never plotted with survey or DNA values.</p></div>
      ${(m.people || []).length ? `<h4>People named in the proceedings</h4>${kv(m.people.map(p => [p[0], p[1]]))}` : ''}
      ${(W.phases || []).length ? `<h4>Phases of the work</h4><ol class="prose small">${W.phases.map(p => `<li><b>${esc(p[0])}</b> ${esc(p[1])}</li>`).join('')}</ol>` : ''}
      <h4>Figures the workshop reported</h4><div class="tw" style="max-width:900px">${SB.table(['Figure', 'What it counts', 'Source'], (W.facts || []).map(f => [f[0], f[1], f[2]]))}</div>
      <h4>Key messages</h4><ul class="prose small">${(W.messages || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${(W.groups || []).map(g => `<details class="plain"><summary>${esc(g.tab)} group${g.sector && g.sector !== g.tab ? ` (sector: ${esc(g.sector)})` : ''}</summary><ul class="prose small">${(g.points || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>
        ${(g.varieties || []).length ? `<figure class="chart" style="margin-top:10px"><h3>${esc(g.chartTitle || '')}</h3><div class="sub">Expert estimates, grade D. Shares do not sum to 100. Marks show the CGIAR role on our list for the variety where it is linked.</div>
        ${(() => { const mx = SB.niceMax(Math.max(1, ...g.varieties.map(x => x.share || 0))); const seasons = [...new Set(g.varieties.map(x => x.season))]; return SB.rowChart([].concat(...seasons.map(s => [{group: esc(s || '')}].concat(g.varieties.filter(x => x.season === s).map(x => { const r = x.id && byId[String(x.id)]; return {label: r ? `<a href="#inn-${esc(r.id)}">${esc(x.name)}</a>` : esc(x.name), marks: x.share ? [{v: x.share, cls: 'sq', lab: esc(x.label || ''), tip: `${x.name}: ${x.label || ''}${x.scaling ? '; scaling-up potential ' + x.scaling : ''}${x.note ? '; ' + x.note : ''}`}] : [], right: x.share ? '' : `<span class="small muted">${esc(x.label || 'no share')}</span>`}; })))), {max: mx, ticks: [0, mx / 2, mx], axis: 'percent of the season\'s crop area, as the experts reported it', rw: '110px'}); })()}
        <div class="cap"><p>${esc(g.chartNote || '')}</p></div>
        <details class="alt"><summary>Table of the varieties in this chart, as recorded</summary><div class="tw">${SB.table(['Name at the workshop', 'Name in the stocktake reference', 'Season', 'Share as reported', 'Scaling-up potential', 'Note'],
          g.varieties.map(x => { const r = x.id && byId[String(x.id)]; return [{h: r ? `<a href="#inn-${esc(r.id)}">${esc(x.name)}</a>` : esc(x.name)}, x.ref || '', x.season || '', x.label || (x.share != null ? String(x.share) : ''), x.scaling || '', x.note || '']; }))}</div></details></figure>` : ''}
        ${(g.mentions || []).length ? `<p class="small">Also mentioned: ${esc(g.mentions.map(x => typeof x === 'string' ? x : (x.name || JSON.stringify(x))).join(', '))}</p>` : ''}</details>`).join('')}
      <h4>Workshop tally against our list</h4><div class="tw" style="max-width:600px">${SB.table(['Sector', 'Workshop count', 'Stocktake rows'], (W.counts || []).map(c => [c[0], SB.num(c[1], 0), SB.num(c[2], 0)]))}</div>
      <div class="cols2" style="margin-top:14px"><div><h4>In the improvement pipeline</h4><ul class="prose small">${(W.pipeline || []).map(p => `<li><b>${esc(p[0])}</b>: ${esc(p[1])}</li>`).join('')}</ul></div><div><h4>Gaps raised at the workshop</h4><ul class="prose small">${(W.missing || []).map(p => `<li><b>${esc(p[0])}</b>: ${esc(p[1])}</li>`).join('')}</ul></div></div>`;
  })();

  // about the stocktake: definitions, roles, grouping rules, acronyms, citation, completeness
  (function about() {
    const V = rows.filter(r => r.kind === 'Variety / strain'), S = ['Rice', 'Potato & sweet potato', 'Wheat', 'Maize', 'Chickpea', 'Lentil', 'Groundnut', 'Fish'];
    const FL = [['Release year', r => !!r.year], ['Germplasm origin', r => !!r.origin], ['Parental line', r => !!r.parents], ['Yield potential', r => Object.keys(r.yieldPot || {}).length > 0], ['On-farm yield', r => Object.keys(r.yieldFarm || {}).length > 0], ['Growth duration', r => Object.keys(r.duration || {}).length > 0], ['Traits', r => (r.traits || []).length > 0], ['Target ecosystem', r => !!r.ecosystem], ['CGIAR centre named', r => !!r.cgiar], ['Area coverage', r => !!r.areaTotal], ['Adopted districts', r => !!r.districts], ['Adoption evidence', r => !!r.secAdopt]];
    const snap = (U.meta.stocktake || '').match(/stocktake_([0-9a-f]+)\.json/);
    $('#about').innerHTML = `<div class="cols2"><div>
      <h4>What the stocktake is</h4><div class="prose small"><p>The MIXTAPE stocktake is a workbook of agricultural innovations in Bangladesh compiled by the BAU team in the MIXTAPE project (Bangladesh Agricultural University and Cornell University, with support from SPIA), reviewed with stakeholders at BARC, Dhaka, on 6 October 2025. This site shows the snapshot dated ${esc(D.asOf)}${snap ? `, repository commit ${esc(snap[1])}` : ''}. It is a draft that has not been validated.</p></div>
      <h4>Definitions, as the stocktake gives them</h4><dl class="dl">${(D.definitions || []).map(([k, x]) => `<dt>${esc(k)}</dt><dd>${esc(x)}</dd>`).join('')}</dl>
      <h4>CGIAR roles</h4><div class="prose small"><p>Direct: the released variety or strain is a CGIAR cross, line or selection, or CGIAR developed the technology. Indirect: a CGIAR line was used as a parent, progenitor or mutation source. Dissemination: CGIAR distributed or helped scale it. CGIAR-linked: a centre is named but its role is unclear. None identified: no link was found, which is not the same as no link.</p>${SB.T('def-proposed')}</div>
      <h4>How the stocktake site groups free-text fields (summarised)</h4><ul class="prose small"><li>CGIAR centre: found by name in the CGIAR institute field, or where that is empty in the developer, project and origin fields.</li><li>Developer type: national institutes, universities, BADC, DAE and DoF are public; BRAC and foundations are NGO; companies are private; company names are lightly harmonised.</li><li>Release year: the first four-digit year in the release field; some years were added from outside sources and stay marked "to verify"; landraces and unreleased lines are "not applicable".</li><li>Type: simplified to improved, hybrid, open-pollinated, native or landrace, or technology and practice; the original text is kept in each record.</li><li>Workshop picks: varieties the experts named, linked to rows by name.</li><li>Traits: tagged by keywords in the trait, ecosystem and nutrient text, so a variety appears only if the text mentions the trait.</li></ul>
      <h4>Suggested citation, from the stocktake site (punctuation adapted)</h4><p class="small">Islam S. AHM. and scholars engaged in the BAU team part of the MIXTAPE project (2026). CGIAR-related innovations, Bangladesh stocktake [draft dataset, version of ${esc(D.asOf)}].</p>
      </div><div>
      <h4>Acronyms</h4><dl class="dl" style="grid-template-columns:90px 1fr">${(D.acronyms || []).filter(([a]) => String(a).toLowerCase() !== 'acronyms').map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
      </div></div>
      <figure class="chart"><h3>Completeness: the share of varieties and strains in each sector with the field filled in</h3><div class="sub">Percent of rows; the number of rows is under each sector. A blank field is a gap in the record, not a zero.</div>
      <div class="tw">${SB.table(['Field'].concat(S.map(s => `${s} (${V.filter(r => r.group === s).length})`)), FL.map(([k, f]) => [k].concat(S.map(s => { const g = V.filter(r => r.group === s); return SB.num(g.length ? Math.round(g.filter(f).length / g.length * 100) : 0, 0); }))))}</div></figure>`;
  })();

  apply();
  SB.leadBars($('#exLead'), gcounts.map(([g, k]) => ({key: g, v: k, lab: nf(k, 0), cls: 'meas', data: g, tip: `${g}: ${k} innovations on our list; select to list them`})),
    {max: SB.niceMax(gcounts[0][1]), lw: 220, bh: 14, rowGap: 5, ticks: [0, SB.niceMax(gcounts[0][1]) / 2, SB.niceMax(gcounts[0][1])], axis: 'innovations on our list',
      onClick: g => { F.forEach(id => $('#' + id).value = ''); $('#fGroup').value = g; page = 0; apply(); $('#explore-list').scrollIntoView(); },
      aria: 'Innovations on our list by sector; select a sector to list its rows; the table below has the counts'});
  SB.after.explore = p => {
    if (!p || !p.inn) return;
    const r = rows.find(x => String(x.id) === String(p.inn)); if (!r) return;
    F.forEach(id => $('#' + id).value = ''); $('#morebox').open = false; sortK = 'id'; sortDir = 1; apply();
    open = r.id; page = Math.floor(view.indexOf(r) / psize); render();
    const tr = document.getElementById('row-inn-' + r.id); if (tr) tr.scrollIntoView({block: 'start'});
  };
};

// ---------- EVIDENCE ----------
SB.pages.evidence = async function (sec) {
  const [R, HD] = await Promise.all([SB.csv('reach.csv'), SB.json('headline.json')]);
  const publish = !!(SB.config && SB.config.PUBLISH_STOCKTAKE === true);
  const prefix = id => id.replace(/-\d+$/, '');
  const srcName = {SPIA: 'SPIA 2025 report', RPR: 'this project\'s reproduction', BRRI: 'BRRI area tables (register)', BINA: 'BINA and DAE area figures (register)', XW: 'register crosswalk of survey plot reports', STA: 'stocktake area field', STS: 'stocktake scale field', STW: 'stocktake workshop', IMP: 'impact studies read (SPIA ratings)'};
  const H = Object.values(HD.numbers);
  const defs = ['def-innovation', 'def-inbred', 'def-hybrid', 'def-pedigree', 'def-breeding-line', 'def-release', 'def-adoption', 'def-cgiar', 'def-cgiar-link', 'def-reach', 'def-breadth', 'def-depth', 'def-area-share', 'def-seasonal-hectares', 'def-partial-adoption', 'def-dna', 'def-proposed', 'def-none-identified'];
  const gcount = g => R.filter(r => r.evidence_grade === g).length, GR = ['A', 'B', 'C', 'D', 'Unknown'];
  sec.innerHTML = `
  ${SB.lead({id: 'evidence-lead', kicker: SB.Ti('evidence-title'), q: SB.Ti('evidence-question'), a: SB.Ti('evidence-intro'), plot: 'evLead', title: SB.Ti('evidence-lead-title'),
    note: 'Rows of the ledger, not innovations: one innovation can have many rows. The grades are defined below.', src: 'Source: the reach ledger below, counted.',
    table: SB.table(['Grade', 'Estimates'], GR.map(g => [SB.gradeLabel(g), SB.num(gcount(g), 0)]))})}
  <div class="block" id="def-grades"><h2>${SB.Ti('def-grades-title')}</h2>
    <div class="cols2"><div class="prose">${SB.T('def-grades')}</div><div class="prose">${SB.T('evidence-ledger')}<div id="def-stages">${SB.T('def-stages')}</div></div></div></div>
  <div class="block" id="evidence-ledger"><h2>The reach ledger</h2>
    <div class="controls">
      <label>Search ids, labels, metrics, sources and quotes<input type="search" id="eq" placeholder="SPIA-0028, G3 rohu, Table 22"></label>
      <label>Source<select id="esrc"><option value="">All sources</option>${Object.entries(srcName).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></label>
      <label>Sector<select id="esec">${opts([...new Set(R.map(r => r.sector))].sort(), 'All sectors')}</select></label>
      <label>Stage<select id="estg">${opts(['released', 'available', 'disseminated', 'adopted', 'sustained', 'impact'], 'All stages')}</select></label>
      <label>Grade<select id="egr"><option value="">All grades</option>${[...new Set(R.map(r => r.evidence_grade))].sort().map(v => `<option value="${esc(v)}">${esc(SB.gradeLabel(v))}</option>`).join('')}</select></label>
    </div>
    <div class="bar1"><span id="ecount"></span><button type="button" class="lk" id="ereset">Clear filters</button></div>
    <div class="tw sticky"><table class="t" id="etbl"><thead><tr><th scope="col">Estimate</th><th scope="col">As the source names it</th><th scope="col" class="hide-sm">Sector</th><th scope="col" class="hide-sm">Stage</th><th scope="col" class="hide-sm">What is measured</th><th scope="col">Value</th><th scope="col" class="hide-sm">Year</th><th scope="col">Grade</th></tr></thead><tbody></tbody></table></div>
    <div class="pager"><span id="epinfo"></span><button type="button" class="tb" id="eprev">Previous</button><button type="button" class="tb" id="enext">Next</button></div>
    <p class="st-note">Rows whose id starts STA, STS or STW come from the MIXTAPE stocktake (BAU, Cornell, SPIA). Draft of 20 September 2026, not yet validated.</p></div>
  <div class="block" id="evidence-impact"></div>
  <div class="block" id="evidence-headline"><h2>Every number printed on these pages</h2><div class="prose">${SB.T('evidence-headline')}</div>
    <details class="alt" id="hdet"><summary>All ${esc(H.length)} headline numbers, with the script line and ledger rows behind each</summary><div class="tw" id="htab"></div></details>
    <details class="plain"><summary>Files and methods</summary><p class="small">The list is evidence/headline_numbers.csv in the project folder.</p></details></div>
  <div class="block" id="evidence-reproduction"><h2>Reproducing SPIA before publishing our own</h2><div class="prose">${SB.T('evidence-reproduction')}</div><details class="plain"><summary>Files and methods</summary><p class="small">Ledger row RPR-0001.</p></details></div>
  <div class="block" id="evidence-reconcile"><h2>${SB.Ti('home-reconcile-title')}</h2><div class="prose">${SB.T('evidence-reconcile')}</div><details class="plain"><summary>Files and methods</summary><p class="small">Item by item: evidence/concordance.csv and evidence/reconcile.md in the project folder.</p></details></div>
  <div class="block" id="evidence-methods"><h2>Rules this site follows</h2><div class="prose">${SB.T('evidence-methods')}</div></div>
  <div class="block" id="evidence-defs"><h2>Definitions</h2><dl class="dl">${defs.map(d => `<dt id="${d}">${esc(d.replace(/^def-/, '').replace(/-/g, ' '))}</dt><dd>${SB.Ti(d)}</dd>`).join('')}</dl></div>
  <div class="block" id="evidence-downloads"><h2>Downloads</h2>${publish ? `<div class="prose">${SB.T('evidence-downloads')}</div><ul class="prose"><li><a href="data/reach.csv" download>reach.csv</a></li><li><a href="data/headline.json" download>headline.json</a></li></ul>` : `<p class="prose">Downloads are switched off in this local draft. Only the PI may switch them on, after written permission from the stocktake's authors. ${SB.Ti('evidence-downloads').replace(/^Downloads of SPIA-derived and register data are listed here\.\s*/, '')}</p>`}</div>`;
  $('#htab').innerHTML = SB.table(['Id', 'Value', 'Unit', 'Denominator', 'Year', 'Computed by', 'Ledger rows or counted list', 'Note'],
    H.map(h => [{h: `<span id="num-${esc(h.id)}">${esc(h.id)}</span>`}, h.value, h.unit, h.denominator, h.year, {h: `<code>${esc(h.computed_by)}</code>`}, {h: esc(h.estimate_ids).replace(/\b((?:SPIA|BRRI|BINA|RPR|XW|STA|STS|STW|IMP)-\d{4})\b/g, '<a href="#evidence:$1">$1</a>')}, h.note]));
  // lead chart (revision of 10 December 2026, D56): ledger rows by grade, each grade named in words (SB.gradeLabel)
  const gmax = SB.niceMax(Math.max(...GR.map(gcount)));
  SB.leadBars($('#evLead'), GR.map(g => { const L = SB.gradeLabel(g), i = L.indexOf(': ');
    return {key: (i > 0 ? L.slice(0, i) : L).replace(/^g/, 'G'), keySub: i > 0 ? L.slice(i + 2) : '', v: gcount(g), lab: nf(gcount(g), 0), cls: 'meas', tip: `${L}: ${gcount(g)} estimates`}; }),
    {max: gmax, lw: 230, bh: 18, rowGap: 9, ticks: [0, gmax / 2, gmax], axis: 'estimates in the ledger (rows, not innovations)', aria: 'Estimates in the ledger by grade; the table below has the counts'});
  await SB.impact.render($('#evidence-impact'));   // impact.js: causal results, one row per study and outcome (D25)
  let view = [], page = 0, open = null; const per = 50;
  const ids = ['eq', 'esrc', 'esec', 'estg', 'egr'], g = id => $('#' + id).value;
  const filt = () => { const q = g('eq').trim().toLowerCase().split(/\s+/).filter(Boolean); return R.filter(r => (!g('esrc') || prefix(r.estimate_id) === g('esrc')) && (!g('esec') || r.sector === g('esec')) && (!g('estg') || r.stage === g('estg')) && (!g('egr') || r.evidence_grade === g('egr')) && q.every(w => (r._s || (r._s = [r.estimate_id, r.innovation_id, r.source_innovation_label, r.metric, r.source, r.page_or_table, r.exact_quote, r.flags].join(' ').toLowerCase())).includes(w))); };
  const full = r => `<div class="rec"><h3>${esc(r.estimate_id)}: ${esc(r.source_innovation_label)}</h3><p class="recsub">${esc(srcName[prefix(r.estimate_id)] || '')}. <a href="#evidence:${esc(r.estimate_id)}">Permanent link</a></p><dl class="dl">${Object.keys(r).filter(k => k !== '_s').map(k => `<dt>${esc(k)}</dt><dd>${k === 'evidence_grade' ? esc(SB.gradeLabel(r[k])) : k === 'innovation_id' && /^RICE-/.test(r[k]) ? regLink(r[k], r[k]) : k === 'innovation_id' && /^ST-\d+$/.test(r[k]) ? `<a href="#inn-${esc(r[k].slice(3))}">${esc(r[k])}</a>` : linkify(r[k] || 'not recorded')}</dd>`).join('')}</dl>${/^ST[ASW]-/.test(r.estimate_id) ? SB.NOTICE() : ''}</div>`;
  function draw() {
    $('#ecount').innerHTML = `<b>${esc(nf(view.length, 0))}</b> of ${esc(nf(R.length, 0))} estimates`;
    const sl = view.slice(page * per, (page + 1) * per);
    $('#etbl tbody').innerHTML = sl.map(r => `<tr class="row${open === r.estimate_id ? ' open' : ''}" data-id="${esc(r.estimate_id)}" id="est-${esc(r.estimate_id)}"><td><button type="button" class="nm" aria-expanded="${open === r.estimate_id}">${esc(r.estimate_id)}</button></td><td>${esc(r.source_innovation_label)}</td><td class="hide-sm">${esc(r.sector)}</td><td class="hide-sm">${esc(r.stage)}</td><td class="hide-sm">${esc(r.metric)}</td><td class="num">${esc(r.value)} <span class="muted small">${esc(r.unit)}</span></td><td class="hide-sm">${esc((r.year + ' ' + r.season).trim())}</td><td>${esc(SB.gradeLabel(r.evidence_grade))}</td></tr>${open === r.estimate_id ? `<tr class="det"><td colspan="8">${full(r)}</td></tr>` : ''}`).join('') || '<tr><td colspan="8">No estimate matches these filters.</td></tr>';
    $$('#etbl button.nm').forEach(b => b.addEventListener('click', () => { const id = b.closest('tr').dataset.id; open = open === id ? null : id; draw(); }));
    const from = view.length ? page * per + 1 : 0, to = Math.min(view.length, (page + 1) * per);
    $('#epinfo').textContent = `Showing ${from} to ${to} of ${view.length}`; $('#eprev').disabled = page === 0; $('#enext').disabled = to >= view.length;
  }
  const apply = () => { view = filt(); page = 0; draw(); };
  ids.forEach(id => $('#' + id).addEventListener('input', apply));
  $('#ereset').addEventListener('click', () => { ids.forEach(id => $('#' + id).value = ''); open = null; apply(); });
  $('#eprev').addEventListener('click', () => { if (page > 0) { page--; draw(); } });
  $('#enext').addEventListener('click', () => { if ((page + 1) * per < view.length) { page++; draw(); } });
  apply();
  SB.after.evidence = p => {
    if (!p) return;
    if (p.est) { ids.forEach(id => $('#' + id).value = ''); $('#eq').value = p.est; view = filt().filter(r => r.estimate_id === p.est); if (!view.length) view = filt(); page = 0; open = view.length === 1 ? view[0].estimate_id : null; draw(); $('#evidence-ledger').scrollIntoView(); }
    else if (p.sector != null) { ids.forEach(id => $('#' + id).value = ''); $('#esec').value = decodeURIComponent(p.sector); $('#estg').value = decodeURIComponent(p.stage); apply(); $('#evidence-ledger').scrollIntoView(); }
    else if (p.num) { $('#hdet').open = true; const t = document.getElementById('num-' + p.num); if (t) { const tr = t.closest('tr'); $$('#htab tr.open').forEach(x => x.classList.remove('open')); tr.classList.add('open'); tr.scrollIntoView({block: 'center'}); } }
    else if (p.anchor) { const t = document.getElementById(p.anchor); if (t) t.scrollIntoView(); }
  };
};
})();
