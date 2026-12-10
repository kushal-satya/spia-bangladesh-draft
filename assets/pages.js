/* SPIA Bangladesh homepage, working draft: Policies, and the helpers the sector pages share (sectorBlock, stList,
   ledgerTable). Same order on every sector page: the answer, what was released, the CGIAR link (classified and proposed apart),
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
    $('#' + idp + 't').innerHTML = SB.table(['Innovation', 'Group', 'Year', 'Developer type', 'CGIAR link on our list', 'Evidence of reach'],
      C.rows.map(r => [{h: `<a href="#inn-${r.id}">${esc(r.name || 'name not given')}</a>${r.register_variety_id ? ' <span class="small">(' + regLink(r.register_variety_id, 'register') + ')</span>' : ''}`}, r.group, r.year || 'not given', r.developer_sector, {h: `${SB.glyph(SB.LINK[r.link_status])} ${esc(r.cgRole)}${r.link_status === 'Proposed (to verify)' ? ', proposed' : r.link_status === 'Team classification' ? ', team-classified' : ''}`}, r.reach_class])) + C.more;
  };
  $('#' + idp + 'q').addEventListener('input', draw); draw();
}
SB.stList = stList;
// revision cycle 4 (final review, issue 9): the page tables show the reader's version of a ledger row. Notes about how a value was
// stored in a source file ("stored in the area field under key Aus", "MIXED UNITS: ...") stay in the ledger and are explained under
// Files and methods; a year or season the source does not give is said once in words, not as "unknown not applicable".
const pubUnit = u => String(u || '').replace(/\s*\([^()]*\bstored (?:in|under)\b[^()]*\)/g, '').trim();
const pubFlags = f => String(f || '').split(/;\s*/).map(x => x.trim()).filter(x => x && !/^MIXED UNITS:/.test(x)).join('; ');
const NOSEASON = /^(not applicable|not stated|unknown|)$/i;
const pubWhen = r => { const y = /^unknown$/i.test(r.year || '') ? 'year not stated' : r.year || '', se = pubUnit(r.season); return NOSEASON.test(se) ? y : `${y}, ${se}`; };
// rows that report one count under several ledger ids (a SPIA table value also recorded in the stocktake) are shown once, with
// every id; the ledger keeps them apart. Rows are merged only when the innovation sector, number and unit word agree.
const numOf = v => { const m = String(v || '').replace(/,/g, '').match(/^(?:approx\.\s*|about\s*|more than\s*)?([0-9]+(?:\.[0-9]+)?)$/); return m ? m[1] : null; };
const mergeSame = rows => { const out = [], seen = {};
  rows.forEach(r => { const n = numOf(r.value), k = n != null ? [r.sector, r.stage, n, pubUnit(r.unit).toLowerCase()].join('|') : null;
    if (k && seen[k]) { seen[k]._ids.push(r.estimate_id); return; }
    const c = Object.assign({}, r, {_ids: [r.estimate_id]}); if (k) seen[k] = c; out.push(c); });
  return out; };
const ledgerTable = (rows, extra) => SB.table(['Estimate', 'As the source names it', 'What is measured', 'Value', 'Year', 'Grade', 'Flags'],
  mergeSame(rows).map(r => [{h: r._ids.map(ev).join('<br>') + (r._ids.length > 1 ? '<br><span class="small muted">same count, ' + r._ids.length + ' ledger rows</span>' : '')}, r.source_innovation_label, r.metric, {h: `${esc(r.value)} <span class="muted">${esc(pubUnit(r.unit))}</span>`}, pubWhen(r), SB.gradeLabel(r.evidence_grade), pubFlags(r.flags)]));

// Fish, Other crops and Mechanization and practices moved to their own files on 9 December 2026 (fish_page.js,
// other_page.js, mech_page.js; design_decisions.md D22 to D25). They reuse the helpers exported here.
SB.sectorBlock = sectorBlock; SB.ledgerTable = ledgerTable; SB.evLink = ev; SB.hEst = hEst;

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
  // lead chart (revision of 10 December 2026, D54): what can be said about the policy rows, every bar on one scale (the rows on
  // our list); the two things not found yet are empty dashed outlines, not zero bars. All counts are made here from the snapshot.
  const nInf = pol.filter(p => p.influence).length, nUrl = pol.filter(p => urlIn(p.impact).length).length;
  const polRows = [
    {key: 'Policy rows we collected', v: pol.length, lab: nf(pol.length, 0), cls: 'pol'},
    {key: 'State a CGIAR influence', keySub: 'a claim, not checked', v: nInf, lab: `${nf(nInf, 0)} of ${nf(pol.length, 0)}`, cls: 'pol'},
    {key: 'Cite a web source for it', keySub: 'in the impact field; not yet read', v: nUrl, lab: `${nf(nUrl, 0)} of ${nf(pol.length, 0)}`, cls: 'pol'},
    {key: 'Claim checked by us', keySub: 'against a source we have read', missing: 'none checked yet'},
    {key: 'Reach to households', keySub: 'how far the policy reached', missing: 'no source measures it'}];
  sec.innerHTML = `
  ${SB.lead({id: 'policies-lead', kicker: SB.Ti('pol-title'), q: SB.Ti('pol-question'), a: SB.Ti('pol-answer'), plot: 'polLead', title: SB.tpl('pol-lead-title', {n: nf(pol.length, 0)}),
    note: SB.Ti('pol-lead-note'), src: `Source: our list's policy fields influence and impact, counted. ${SB.Ti('notice-stocktake')}`,
    table: SB.table(['What we can say', 'Policy rows'], polRows.map(r => [r.key + (r.keySub ? ' (' + r.keySub + ')' : ''), r.missing ? r.missing : SB.num(r.v, 0)]))})}
  <div class="block" id="policies-status"><div class="prose">${SB.T('pol-intro')}${SB.T('pol-claimed')}</div>${SB.NOTICE()}
    <figure class="chart"><h3>${SB.fill('{{POL_WITH_INFLUENCE}} of {{HOME_N_POLICIES}} policy rows state a CGIAR influence; each stays "claimed" until a source we have read supports it')}</h3>
      <div class="sub">${SB.T('pol-status')}</div>
      <div id="polstatus"></div>
      <div class="key"><span>${SB.glyph('m-pol', 'circle')}one policy row; influence claimed, not checked</span></div>
      <div class="src"><p>Source: stocktake policy fields status and influence, counted. ${SB.Ti('notice-stocktake')}</p></div>
      <details class="alt"><summary>Table: policy rows by status</summary><div class="tw">${SB.table(['Status as recorded (grouped)', 'Rows', 'With a claimed influence'], statuses.map(([s, n]) => [s, SB.num(n, 0), SB.num(pol.filter(p => p.status === s && p.influence).length, 0)]))}</div></details></figure>
    <div class="prose" style="margin-top:12px">${SB.T('pol-breadth')}</div>
  </div>
  <div class="block" id="policies-bothways"><h2>${SB.Ti('bothways-title')}</h2><div class="prose">${SB.T('pol-bothways')}</div></div>
  <div class="block" id="policies-list"><h2>All policy rows</h2><div class="sub">${SB.T('pol-columns')}</div>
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
  SB.leadBars($('#polLead'), polRows, {max: pol.length, track: true, lw: 230, bh: 18, rowGap: 9, aria: 'What can be said about the policy rows on our list; the table below has the counts'});
  let show = 40, openRow = null;
  const filtered = () => { const q = $('#pq').value.trim().toLowerCase().split(/\s+/).filter(Boolean), g = $('#pg').value, c = $('#pc').value, s = $('#ps').value; return pol.filter(p => (!g || p.group === g) && (!c || (p.centers || []).includes(c)) && (!s || p.status === s) && q.every(w => p._s.includes(w))); };
  const rec = p => `<div class="rec"><h3>${esc(p.title)}</h3><p class="recsub">Policy row ${esc(p._row)} (stocktake id ${esc(p.id || 'blank')}); ${esc(p.group || 'sector not given')}; status ${esc(p.status)}. <a href="#pol-${p._row}">Permanent link</a></p>
    <h4>Description</h4><div class="prose small">${linkify(p.desc || 'not recorded')}</div>
    <h4>CGIAR involvement, as our list records it (claimed)</h4><dl class="dl"><dt>CGIAR centre(s)</dt><dd>${esc(p.cgRaw || 'not recorded')}</dd><dt>Centre tags</dt><dd>${esc((p.centers || []).join(', ') || 'none')}</dd><dt>Projects or efforts</dt><dd>${esc(p.efforts || 'not recorded')}</dd><dt>Type of influence</dt><dd>${p.influence ? 'Claimed: ' + esc(p.influence) : 'not recorded'}</dd><dt>Evidence for the claim</dt><dd>${esc(evid(p))}</dd></dl>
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
