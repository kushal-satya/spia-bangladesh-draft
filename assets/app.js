/* SPIA Bangladesh homepage, working draft: core, Home and Rice.
   Words come from content/text.md and content/story.md; every number in them is a {{placeholder}} resolved from
   data/headline.json (built by analysis/06_site_data.R, which records the script line for each). Charts read
   data/*.json and data/reach.csv. No external requests. Imported text is escaped; only http(s) and #hash links are
   rendered. Other pages live in pages.js and explore.js and register themselves on window.SB. */
(function () {
'use strict';
const SB = window.SB = {pages: {}, after: {}};
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const safeUrl = u => /^https?:\/\/[^\s"'<>]+$/i.test(String(u || '').trim()) ? String(u).trim() : null;
const NS = 'http://www.w3.org/2000/svg';
const sv = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const REG = 'https://kushal-satya.github.io/bgd-rice-variety-register/';
const regLink = (id, label) => id && /^[A-Z]+-[A-Za-z0-9_\-]+$/.test(id) ? `<a href="${REG}#${encodeURIComponent(id)}" target="_blank" rel="noopener">${esc(label)}</a>` : esc(label);
const nf = (v, d) => v == null || v === '' || isNaN(+v) ? String(v ?? '') : Number(v).toLocaleString('en-GB', {maximumFractionDigits: d == null ? 2 : d});
Object.assign(SB, {$, $$, esc, safeUrl, sv, REG, regLink, nf});

// ---------- loading ----------
const cache = {};
SB.json = name => cache[name] || (cache[name] = fetch('data/' + name).then(r => { if (!r.ok) throw new Error(name + ' ' + r.status); return r.json(); }));
SB.csv = name => cache[name] || (cache[name] = fetch('data/' + name).then(r => r.text()).then(parseCSV));
function parseCSV(t) {
  t = t.replace(/^﻿/, '');
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  const h = rows.shift();
  return rows.filter(r => r.length === h.length).map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
}
SB.parseCSV = parseCSV;

// ---------- text blocks ----------
const BLOCK = {};
function parseBlocks(src) {
  const re = /^<!-- @([\w-]+(?::bn)?) -->[ \t]*$/gm; let m, last = null, lastEnd = 0;
  const put = (id, body) => { if (id && !id.endsWith(':bn')) BLOCK[id] = body.replace(/<!--[\s\S]*?-->/g, '').trim(); };
  while ((m = re.exec(src))) { if (last) put(last, src.slice(lastEnd, m.index)); last = m[1]; lastEnd = re.lastIndex; }
  if (last) put(last, src.slice(lastEnd));
}
let H = {};
SB.missing = [];
function hval(id, col, prevChar) {
  const r = H[id];
  if (!r) { SB.missing.push(id + (col ? '.' + col : '')); return null; }
  let v = col ? r[col] : r.value;
  if (v == null) { SB.missing.push(id + '.' + col); return null; }
  v = String(v);
  if (!col && prevChar !== '-' && /^\d{4,}$/.test(v) && !/year|accession|code|meeting|designation|date|number/i.test(r.unit)) v = Number(v).toLocaleString('en-GB');
  return v;
}
SB.hv = (id, col) => { const r = H[id]; return r ? (col ? r[col] : r.value) : null; };
SB.hnum = id => { const r = H[id]; return r ? +r.value : NaN; };
function phHTML(id, col, prev) {
  const v = hval(id, col, prev);
  if (v == null) return `<span class="missing">[${esc(id)}]</span>`;
  const r = H[id];
  const title = `${id}: ${r.unit}${r.year ? '; ' + r.year : ''}; ${r.estimate_ids}; computed by ${r.computed_by}`;
  return `<a class="hn" href="#num:${esc(id)}" title="${esc(title)}">${esc(v)}</a>`;
}
function phText(s) { return String(s).replace(/\{\{\s*([A-Za-z0-9_]+)(?:\.(\w+))?\s*\}\}/g, (m, id, col, off, str) => hval(id, col, str[off - 1]) ?? `[${id}]`); }
function inline(s) {
  let h = esc(s);
  h = h.replace(/\{\{\s*([A-Za-z0-9_]+)(?:\.(\w+))?\s*\}\}/g, (m, id, col, off, str) => '\u0000' + phHTML(id, col, str[off - 1]) + '\u0001');
  const keep = []; h = h.replace(/\u0000([\s\S]*?)\u0001/g, (m, x) => { keep.push(x); return '\u0002' + (keep.length - 1) + '\u0003'; });
  h = h.replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s,.;:)]|$)/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => {
      u = u.replace(/&amp;/g, '&');
      if (u.startsWith('#')) return `<a href="${esc(u)}">${t}</a>`;
      const ok = safeUrl(u); return ok ? `<a href="${esc(ok)}" target="_blank" rel="noopener">${t}</a>` : t;
    });
  return h.replace(/\u0002(\d+)\u0003/g, (m, i) => keep[+i]);
}
function md(src) {
  const out = [];
  for (const para of String(src || '').trim().split(/\n\s*\n/)) {
    const lines = para.split('\n').filter(l => l.trim() !== '');
    if (!lines.length) continue;
    if (lines.every(l => /^\s*- /.test(l))) { out.push('<ul>' + lines.map(l => `<li>${inline(l.replace(/^\s*- /, ''))}</li>`).join('') + '</ul>'); continue; }
    if (lines.length > 1 && lines.slice(1).every(l => /^\s*- /.test(l))) { out.push(`<p>${inline(lines[0])}</p><ul>` + lines.slice(1).map(l => `<li>${inline(l.replace(/^\s*- /, ''))}</li>`).join('') + '</ul>'); continue; }
    if (lines.every(l => /^\s*\d+\. /.test(l))) { out.push('<ol>' + lines.map(l => `<li>${inline(l.replace(/^\s*\d+\. /, ''))}</li>`).join('') + '</ol>'); continue; }
    if (lines.length > 1 && lines.slice(1).every(l => /^\s*\d+\. /.test(l))) { out.push(`<p>${inline(lines[0])}</p><ol>` + lines.slice(1).map(l => `<li>${inline(l.replace(/^\s*\d+\. /, ''))}</li>`).join('') + '</ol>'); continue; }
    const h = lines[0].match(/^(#{2,4}) (.*)$/);
    if (h && lines.length === 1) { out.push(`<h4>${inline(h[2])}</h4>`); continue; }
    out.push(`<p>${inline(lines.join(' '))}</p>`);
  }
  return out.join('');
}
const B = id => { if (!(id in BLOCK)) { SB.missing.push('block:' + id); return ''; } return BLOCK[id]; };
SB.T = id => md(B(id));                       // block as HTML paragraphs
SB.Ti = id => inline(B(id).replace(/\s*\n\s*/g, ' ')); // block as one inline run
SB.Tp = id => phText(B(id)).replace(/\*\*|`/g, '');    // plain text, placeholders resolved
SB.fill = s => inline(s);                     // a template with {{placeholders}}
SB.fillText = s => phText(s);
SB.md = md; SB.inline = inline;

// ---------- small shared pieces ----------
SB.NOTICE = () => `<p class="st-note">${SB.Ti('notice-stocktake')}</p>`;
SB.LINK = {'Team classification': 'm-team', 'Proposed (to verify)': 'm-prop', 'None identified': 'm-none'};
SB.LINK_ORDER = ['Team classification', 'Proposed (to verify)', 'None identified'];
SB.LINK_WORD = {'Team classification': 'Team-classified CGIAR role', 'Proposed (to verify)': 'Proposed CGIAR role, not yet checked', 'None identified': 'No CGIAR link identified'};
SB.glyph = (cls, shape) => {
  if (shape === 'circle') return `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" class="${cls}"/></svg>`;
  return `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="1.5" y="1.5" width="9" height="9" class="${cls}"/></svg>`;
};
SB.linkKey = () => `<div class="key" aria-label="How marks show the CGIAR link">${SB.LINK_ORDER.map(s => `<span>${SB.glyph(SB.LINK[s])}${esc(SB.LINK_WORD[s])}</span>`).join('')}</div>`;
SB.gradeLabel = g => {
  if (!g || g === 'none' || g === 'no estimate found') return 'no estimate found';
  if (/^impact/.test(g)) return g.replace('impact: ', 'impact study, ');
  return 'grade ' + phText(B('def-grade-short-' + g));
};
SB.chart = (o) => `<figure class="chart" ${o.id ? `id="${o.id}"` : ''}>
  <h3>${o.title}</h3>${o.sub ? `<div class="sub">${o.sub}</div>` : ''}
  <div class="plot">${o.body || ''}</div>
  ${o.cap ? `<div class="cap">${o.cap}</div>` : ''}
  ${o.src ? `<div class="src">${o.src}</div>` : ''}
  ${o.table ? `<details class="alt"><summary>${esc(o.tableLabel || 'Table of the values in this chart')}</summary><div class="tw">${o.table}</div></details>` : ''}
</figure>`;
SB.table = (head, rows, cls) => `<table class="t ${cls || ''}"><thead><tr>${head.map(h => `<th scope="col"${/^(Value|Share|Hectares|Count|n|Rows)/.test(h) ? ' class="r"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td${typeof c === 'object' && c && c.r ? ' class="r num"' : ''}>${typeof c === 'object' && c ? c.h : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
SB.num = (v, d) => ({h: esc(nf(v, d)), r: true});
// long lists show their first rows until the reader asks for all or searches (referee: Rice ran to tens of thousands of pixels)
SB.CAP = 50; SB._caps = {};
SB.cap = (id, rows, redraw, searching) => {
  const st = SB._caps[id] = SB._caps[id] || {all: false}; st.redraw = redraw;
  const all = st.all || searching || rows.length <= SB.CAP + 10;
  return {rows: all ? rows : rows.slice(0, SB.CAP), more: all ? '' : `<p class="more"><button type="button" data-cap="${esc(id)}">Show all ${esc(rows.length)} rows</button> <span class="small">The first ${esc(SB.CAP)} are shown; searching shows every match.</span></p>`};
};
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button[data-cap]'); if (b && SB._caps[b.dataset.cap]) { SB._caps[b.dataset.cap].all = true; SB._caps[b.dataset.cap].redraw(); } });

// tooltip
const tip = () => $('#tip');
SB.tipShow = (e, html) => { const t = tip(); t.innerHTML = html; t.style.display = 'block'; const w = t.offsetWidth, h = t.offsetHeight; let x = e.clientX + 14, y = e.clientY + 14; if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y + h > innerHeight - 8) y = e.clientY - h - 14; t.style.left = Math.max(4, x) + 'px'; t.style.top = Math.max(4, y) + 'px'; };
SB.tipHide = () => { tip().style.display = 'none'; };

// HTML row chart: rows [{label, marks:[{v, cls, lab, tip, ci:[lo,hi]}], right}], opts {max, min, ticks, axis}
SB.rowChart = (rows, o) => {
  const lo = o.min || 0, hi = o.max, X = v => ((v - lo) / (hi - lo) * 100).toFixed(2) + '%';
  let h = `<div class="hc" style="${o.lw ? '--lw:' + o.lw + ';' : ''}${o.rw ? '--rw:' + o.rw + ';' : ''}">`;
  for (const r of rows) {
    if (r.group) { h += `<div class="grp">${r.group}</div>`; continue; }
    h += `<div class="rl">${r.label}</div><div class="tr${r.tall ? ' tall' : ''}">`;
    for (const m of r.marks) {
      if (m.ci) h += `<span class="ci" style="left:${X(m.ci[0])};width:calc(${X(m.ci[1])} - ${X(m.ci[0])})" title="${esc(m.ciTip || '')}"></span>`;
      if (m.bar) h += `<span class="bar" style="left:0;width:${X(m.v)}" title="${esc(m.tip || '')}"></span>`;
      else h += `<span class="dot ${m.cls || ''}" style="left:${X(m.v)}" title="${esc(m.tip || '')}" role="img" aria-label="${esc(m.tip || '')}"></span>`;
      // labLeft puts the label before the mark, so two marks close together never print over each other
      if (m.lab && m.labLeft) h += `<span class="vl" style="left:calc(${X(m.ci ? Math.min(m.v, m.ci[0]) : m.v)} - ${m.ci ? 6 : 10}px);transform:translate(-100%,-50%)">${m.lab}</span>`;
      else if (m.lab && m.labIn) h += `<span class="vl" style="left:calc(${X(m.v)} - 6px);transform:translate(-100%,-50%);color:var(--bg)">${m.lab}</span>`;
      else if (m.lab) h += `<span class="vl" style="left:calc(${X(m.v)} + ${m.bar ? 6 : 10}px)${m.labUp ? ';top:4px;transform:none' : ''}">${m.lab}</span>`;
    }
    h += `</div><div class="rv">${r.right || ''}</div>`;
  }
  const ticks = o.ticks || [lo, (lo + hi) / 2, hi];
  h += `<div></div><div class="axis">${ticks.map(t => `<span style="left:${X(t)}">${esc(nf(t, 0))}</span>`).join('')}</div><div></div>`;
  h += `<div></div><div class="axl">${esc(o.axis || '')}</div><div></div></div>`;
  return h;
};
SB.niceMax = v => { const p = Math.pow(10, Math.floor(Math.log10(v || 1))); for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p; return 10 * p; };

// ---------- unit chart: one mark per record, regroupable; only positions move ----------
SB.units = function (host, recs, opt) {
  opt = opt || {};
  host.classList.add('unihost');
  host.innerHTML = `<div class="uni" style="position:relative"><div class="ulabs"></div><svg class="uni" role="img" aria-label="${esc(opt.aria || 'One mark per record')}"></svg></div>`;
  const box = $('.uni', host), labs = $('.ulabs', host), svg = $('svg', host);
  const order = r => (SB.LINK_ORDER.indexOf(r.link_status) + 1) * 1e6 + (+r.id || 0);
  const nodes = recs.map((r, i) => { const n = sv('rect', {class: SB.LINK[r.link_status] || 'm-none', 'data-i': i}, svg); return n; });
  let groups = [], keyFn = () => '', state = null;
  let moved = false; svg.classList.add("still");
  function layout() {
    const W = host.clientWidth || (document.querySelector("#main .wrap") || {}).clientWidth || 800, phone = W < 560;
    const pitch = phone ? 8 : (opt.pitch || 9), sz = pitch - 2;
    const LW = phone ? W : Math.min(opt.lw || 250, Math.round(W * 0.3));
    const x0 = phone ? 0 : LW + 16;
    const per = Math.max(8, Math.floor((W - x0) / pitch));
    labs.innerHTML = groups.map(g => `<div class="ulab" style="position:absolute;left:0;width:${phone ? W : LW}px;display:flex;justify-content:space-between;gap:10px;font-size:13px;line-height:1.25"><span>${g.label}</span><b style="font-weight:650">${esc(nf(g.members.length, 0))}</b></div>`).join('');
    const ls = $$('.ulab', labs);
    let y = 0;
    groups.forEach((g, gi) => {
      const lh = ls[gi].offsetHeight, lines = Math.max(1, Math.ceil(g.members.length / per));
      ls[gi].style.top = y + 'px';
      const my = phone ? y + lh + 3 : y + 1;
      g.members.forEach((ri, k) => {
        const n = nodes[ri], cx = x0 + (k % per) * pitch, cy = my + Math.floor(k / per) * pitch;
        n.setAttribute('width', sz); n.setAttribute('height', sz);
        n.setAttribute('x', 0); n.setAttribute('y', 0);
        n.style.transform = `translate(${cx + .5}px,${cy + .5}px)`;
      });
      const bh = phone ? lh + 3 + (g.members.length ? lines * pitch : 0) : Math.max(lh, lines * pitch);
      y += bh + (phone ? 12 : 9);
    });
    box.style.height = y + 'px'; svg.setAttribute('width', W); svg.setAttribute('height', y);
    svg.style.position = 'absolute'; svg.style.left = 0; svg.style.top = 0;
  }
  function regroup(defs, fn) {
    keyFn = fn;
    groups = defs.map(d => ({...d, members: []}));
    const gi = Object.fromEntries(groups.map((g, i) => [g.key, i]));
    recs.map((r, i) => i).sort((a, b) => order(recs[a]) - order(recs[b])).forEach(i => { const k = keyFn(recs[i]); if (k in gi) groups[gi[k]].members.push(i); else console.warn('unplaced mark', recs[i].id, k); });
    const placed = groups.reduce((a, g) => a + g.members.length, 0);
    if (placed !== recs.length) console.error('regroup lost or duplicated marks', placed, recs.length);
    state = {placed};
    svg.classList.toggle('still', !moved); moved = true;
    layout();
    return groups;
  }
  svg.addEventListener('mousemove', e => { const i = e.target.getAttribute && e.target.getAttribute('data-i'); if (i == null) return SB.tipHide(); const r = recs[+i]; SB.tipShow(e, opt.tip ? opt.tip(r) : esc(r.name)); });
  svg.addEventListener('mouseleave', SB.tipHide);
  svg.addEventListener('click', e => { const i = e.target.getAttribute && e.target.getAttribute('data-i'); if (i != null && opt.click) opt.click(recs[+i]); });
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (!groups.length) return; svg.classList.add('still'); layout(); requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.remove('still'))); }, 60); }).observe(host);
  return {regroup, groups: () => groups, state: () => state};
};
// extra CSS the unit chart needs (kept here so the component is self-contained)
const st = document.createElement('style'); st.textContent = '.unihost svg.uni rect{cursor:pointer}.ulab span{min-width:0}'; document.head.appendChild(st);

// ---------- routing ----------
const VIEWS = ['home', 'rice', 'fish', 'other', 'mech', 'policies', 'explore', 'evidence'];
const built = {};
async function show(view, param) {
  if (!VIEWS.includes(view)) view = 'home';
  $$('section.view').forEach(s => s.classList.toggle('on', s.dataset.view === view));
  $$('#tabs a').forEach(a => { if (a.dataset.v === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const sec = $('#v-' + view);
  if (!built[view] && SB.pages[view]) { built[view] = SB.pages[view](sec).catch(err => { console.error(err); sec.insertAdjacentHTML('beforeend', `<p class="small">This view could not be built: ${esc(err.message)}</p>`); }); }
  await built[view];
  const t = {home: '', rice: 'Rice', fish: 'Fish', other: 'Other crops', mech: 'Mechanization and practices', policies: 'Policies', explore: 'Explore all', evidence: 'Evidence'}[view];
  document.title = (t ? t + ', ' : '') + 'SPIA Bangladesh homepage, working draft';
  if (SB.after[view]) await SB.after[view](param);
  return sec;
}
async function route() {
  SB.tipHide();
  const h = decodeURIComponent(location.hash.slice(1));
  let m;
  if ((m = h.match(/^inn-(\d+)$/))) return show('explore', {inn: m[1]});
  if ((m = h.match(/^pol-(\d+)$/))) return show('policies', {pol: +m[1]});
  if ((m = h.match(/^evidence:(.+)$/))) return show('evidence', {est: m[1]});
  if ((m = h.match(/^ledger\/([^/]*)\/([^/]*)$/))) return show('evidence', {sector: m[1], stage: m[2]});
  if ((m = h.match(/^num:([A-Za-z0-9_]+)$/))) return show('evidence', {num: m[1]});
  if (/^(evidence-[\w-]+|def-[\w-]+)$/.test(h)) return show('evidence', {anchor: h});
  if ((m = h.match(/^(rice|home|fish|other|mech|policies|explore|evidence)-([\w-]+)$/))) { await show(m[1]); const t = document.getElementById(h); if (t) t.scrollIntoView(); return; }
  const v = h || 'home';
  await show(v);
  if (VIEWS.includes(v)) scrollTo({top: 0});
}
SB.route = route;

// ---------- HOME ----------
SB.pages.home = async function (sec) {
  const [U, EM] = await Promise.all([SB.json('universe.json'), SB.json('evidence_map.json')]);
  const recs = U.records;
  const grp = (k) => ({
    sector: () => { const c = {}; recs.forEach(r => c[r.group] = (c[r.group] || 0) + 1); return Object.keys(c).sort((a, b) => c[b] - c[a]).map(g => ({key: g, label: esc(g)})); },
    link: () => SB.LINK_ORDER.map(s => ({key: s, label: `${SB.glyph(SB.LINK[s])} ${esc(s === 'None identified' ? 'No link identified' : s === 'Team classification' ? 'Classified by the stocktake team' : 'Proposed, not yet checked')}`})),
    decade: () => { const ds = [...new Set(recs.map(r => r.decade))].filter(d => d !== 'unknown').sort(); return ds.map(d => ({key: d, label: esc(d)})).concat([{key: 'unknown', label: 'Year not given'}]); },
    reach: () => U.meta.reach_classes.map((c, i) => ({key: c, label: SB.Ti('home-reach-class-' + (i + 1))}))
  })[k]();
  const keyf = {sector: r => r.group, link: r => r.link_status, decade: r => r.decade, reach: r => r.reach_class};
  const groupsLabel = {sector: 'home-universe-group-sector', link: 'home-universe-group-link', decade: 'home-universe-group-decade', reach: 'home-universe-group-reach'};
  const cells = EM.cells, sectors = [...new Set(cells.map(c => c.sector))], stages = ['released', 'available', 'disseminated', 'adopted', 'sustained', 'impact'];
  const rel = Object.fromEntries(EM.released_lists.map(x => [x.sector, x]));
  const stageName = {released: 'Released', available: 'Available', disseminated: 'Disseminated', adopted: 'Adopted', sustained: 'Sustained', impact: 'Impact'};
  const stageSub = {released: 'a list, not reach', available: 'in the supply chain', disseminated: 'never adoption', adopted: 'used at one time', sustained: 'still used later', impact: 'causal study'};
  const mapRows = sectors.map(s => `<tr><th scope="row">${esc(s)}</th>${stages.map(st => {
    const c = cells.find(x => x.sector === s && x.stage === st);
    if (st === 'released') { const L = rel[s] || {}; const parts = []; if (L.stocktake_listed != null) parts.push(`${nf(L.stocktake_listed, 0)} in the stocktake`); if (L.register_listed != null) parts.push(`${nf(L.register_listed, 0)} in the register`); return `<td data-stage="${stageName[st]}"><span class="ecell list" title="A list of what was released or introduced, not a measure of reach"><span class="n">listed</span><span class="g">${parts.join('; ') || 'not listed'}</span></span></td>`; }
    if (!c || !c.n_innovations && !c.n_impact_studies && !c.n_group_estimates) return `<td data-stage="${stageName[st]}"><span class="ecell empty">${SB.Ti('home-map-empty')}</span></td>`;
    // Referee fix (role 5): the count is ids with a DATED estimate; ids resting only on undated values are named apart, and
    // ids from more than one list (SPIA, register, stocktake) are said to overlap, so no cell reads as N distinct innovations reached.
    const isImp = st === 'impact';
    const nSys = [c.n_spia_ids, c.n_register_ids, c.n_stocktake_ids].filter(x => +x > 0).length;
    const n = isImp ? (c.n_impact_studies || c.n_innovations) : (c.n_innovations ? c.n_dated_ids : c.n_impact_studies);
    const word = isImp ? (+n === 1 ? 'study' : 'studies') : (c.n_innovations ? 'with a dated estimate' : (+n === 1 ? 'study' : 'studies'));
    const gtxt = /^impact/.test(c.best_grade) ? String(c.best_grade).replace('impact: ', '') :
      'best ' + SB.gradeLabel(c.best_grade) + (c.best_grade_national && c.best_grade_national !== c.best_grade ? (c.best_grade_caveat ? ' (' + c.best_grade_caveat + ')' : ', but only from a regional study') + '; in national samples, ' + (c.best_grade_national === 'none' ? 'none' : SB.gradeLabel(c.best_grade_national)) : '');
    const extra = [];
    if (!isImp && +c.n_undated_only_ids) extra.push(`${nf(c.n_undated_only_ids, 0)} more with undated values only`);
    if (!isImp && nSys > 1) extra.push(`ids from ${nSys} lists, so some may repeat`);
    if (c.n_group_estimates && !c.n_innovations) extra.push('group estimates only');
    return `<td data-stage="${stageName[st]}"><button type="button" class="ecell" data-s="${esc(s)}" data-st="${st}" aria-label="${esc(s)}, ${st}: ${esc(n)} ${word}${extra.length ? ', ' + esc(extra.join(', ')) : ''}, ${esc(gtxt)}. Show the estimates"><span class="n">${esc(nf(n, 0))}</span><span class="g">${word}${extra.length ? '; ' + esc(extra.join('; ')) : ''}; ${esc(gtxt)}</span></button></td>`;
  }).join('')}</tr>`).join('');
  const reachT = (k) => SB.T('home-universe-caption-' + k) + (k === 'reach' ? SB.T('home-universe-cluster-note') : '');

  sec.innerHTML = `
  <div class="block first">
    <h1 class="lede">${SB.Ti('home-opening')}</h1>
    <p class="dek">${SB.Ti('home-dek')}</p>
    <h2 style="font-size:17px;margin-top:4px">${SB.Ti('home-universe-title')}</h2>
    <p class="seglabel" id="uniSegLabel">Group the same marks</p>
    <div class="seg" role="radiogroup" aria-labelledby="uniSegLabel" id="uniSeg">
      ${['sector', 'link', 'decade', 'reach'].map((k, i) => `<button type="button" role="radio" aria-checked="${i === 0}" data-k="${k}">${SB.Ti(groupsLabel[k])}</button>`).join('')}
    </div>
    <div class="unigrid">
      <div><div id="uni"></div>${SB.linkKey()}</div>
      <div class="polpanel" id="polpanel"></div>
    </div>
    <div class="unicap" id="unicap" aria-live="polite"></div>
    <div class="sub" style="margin-top:6px">${SB.T('home-universe-sub')}</div>
    <details class="alt"><summary>Table of the marks as grouped</summary><div class="tw" id="unitable"></div></details>
    ${SB.NOTICE()}
  </div>
  <div class="block" id="home-reconcile">
    <h3>${SB.Ti('home-reconcile-title')}</h3>
    <div class="prose">${SB.T('home-reconcile')}${SB.T('home-reconcile-more')}</div>
  </div>
  <div class="block">
    <h2>${SB.Ti('home-whatcounts-title')}</h2>
    <div class="cols3">
      <div class="prose">${SB.T('home-whatcounts-innovation')}</div>
      <div class="prose">${SB.T('home-whatcounts-link')}</div>
      <div class="prose">${SB.T('home-whatcounts-reach')}</div>
    </div>
  </div>
  <div class="block" id="home-map">
    <h2>${SB.Ti('home-map-title')}</h2>
    <div class="sub">${SB.T('home-map-sub')}</div>
    <table class="emap"><thead><tr><th scope="col">Sector</th>${stages.map(st => `<th scope="col">${stageName[st]}<small>${stageSub[st]}</small></th>`).join('')}</tr></thead><tbody>${mapRows}</tbody></table>
    <div id="emapDetail" aria-live="polite"></div>
    <div class="cap small" style="margin-top:10px;max-width:96ch">${SB.T('home-map-caption')}<p><b>${SB.Ti('home-map-use')}</b></p></div>
    <p class="small muted">Source: ${esc(EM.meta.source)}. ${esc(EM.meta.counting)} <a href="#def-grades">${esc('What the grades mean')}</a>.</p>
    ${SB.NOTICE()}
  </div>
  <div class="block">
    <h2>${SB.Ti('home-findings-title')}</h2>
    <div class="cols3">${[1, 2, 3].map(i => `<div><div class="prose">${SB.T('home-finding-' + i)}</div><div class="small">${SB.T('home-finding-' + i + '-caveat')}</div><div class="small muted">${SB.T('home-finding-' + i + '-source')}</div></div>`).join('')}</div>
  </div>
  <div class="block">
    <div class="cols2">
      <div><h2>${SB.Ti('home-unknown-title')}</h2><div class="prose">${SB.T('home-unknown')}</div></div>
      <div><h2>${SB.Ti('home-plans-title')}</h2><div class="prose">${SB.T('home-plans')}</div></div>
    </div>
  </div>
  <div class="block"><div class="prose small">${SB.T('site-five-questions')}</div></div>`;

  // policies beside, counted separately
  const nPol = SB.hnum('HOME_N_POLICIES');
  const pp = $('#polpanel');
  pp.innerHTML = `<p class="n">${SB.fill('{{HOME_N_POLICIES}}')} policy rows</p><div id="polmarks"></div><p>${SB.Ti('home-policies-beside')}</p><div class="key"><span>${SB.glyph('m-pol', 'circle')}a policy row; CGIAR influence claimed, not checked</span></div><p><a href="#policies">See the policies</a></p>`;
  const drawPol = () => { const W = $('#polmarks').clientWidth || 200, p = 8, per = Math.max(10, Math.floor(W / p)), rows = Math.ceil(nPol / per);
    let s = `<svg width="${W}" height="${rows * p + 2}" role="img" aria-label="${esc(nPol + ' policy rows')}">`; for (let i = 0; i < nPol; i++) s += `<circle cx="${(i % per) * p + 4}" cy="${Math.floor(i / per) * p + 4}" r="2.7" class="m-pol"/>`; $('#polmarks').innerHTML = s + '</svg>'; };
  drawPol(); new ResizeObserver(drawPol).observe($('#polmarks'));

  const tipRec = r => `<b>${esc(r.name || 'name not given')}</b><br>${esc(r.group)}${r.year ? ', ' + esc(r.year) : ''}<br>${esc(SB.LINK_WORD[r.link_status])}${r.cgRole !== 'None identified' ? ': ' + esc(r.cgRole) : ''}<br>Reach: ${esc(r.reach_class)}<br><span class="muted">Select to open the record</span>`;
  const U1 = SB.units($('#uni'), recs, {tip: tipRec, click: r => { location.hash = 'inn-' + r.id; }, aria: `${recs.length} innovations, one mark each`});
  const setGroup = k => {
    $$('#uniSeg button').forEach(b => b.setAttribute('aria-checked', b.dataset.k === k));
    const gs = U1.regroup(grp(k), keyf[k]);
    $('#unicap').innerHTML = reachT(k);
    $('#unitable').innerHTML = SB.table(['Group', 'Marks', 'Team-classified role', 'Proposed role', 'No link identified'],
      gs.map(g => { const m = g.members.map(i => recs[i]); const c = s => m.filter(r => r.link_status === s).length; return [{h: g.label}, SB.num(m.length, 0), SB.num(c('Team classification'), 0), SB.num(c('Proposed (to verify)'), 0), SB.num(c('None identified'), 0)]; })
        .concat([[{h: '<b>All marks</b>'}, SB.num(gs.reduce((a, g) => a + g.members.length, 0), 0), '', '', '']]));
  };
  $$('#uniSeg button').forEach(b => b.addEventListener('click', () => setGroup(b.dataset.k)));
  $('#uniSeg').addEventListener('keydown', e => { if (!/Arrow(Left|Right)/.test(e.key)) return; const bs = $$('#uniSeg button'), i = bs.indexOf(document.activeElement); if (i < 0) return; const j = (i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length; bs[j].focus(); bs[j].click(); });
  setGroup('sector');

  // evidence map cells open their estimates
  $$('#home-map button.ecell').forEach(b => b.addEventListener('click', async () => {
    $$('#home-map .ecell.on').forEach(x => x.classList.remove('on')); b.classList.add('on');
    const s = b.dataset.s, st = b.dataset.st, det = $('#emapDetail');
    det.innerHTML = '<p class="small">Reading the ledger.</p>';
    const R = await SB.csv('reach.csv');
    const rows = R.filter(r => r.sector === s && r.stage === st);
    const gord = {A: 1, B: 2, C: 3, D: 4, Unknown: 5};
    rows.sort((a, b) => (gord[a.evidence_grade] || 9) - (gord[b.evidence_grade] || 9) || a.estimate_id.localeCompare(b.estimate_id));
    const show = rows.slice(0, 25);
    det.innerHTML = `<h3>${esc(s)}, ${esc(stageName[st].toLowerCase())}: ${esc(nf(rows.length, 0))} estimates in the ledger</h3>
      <p class="small">Strongest grade first. ${rows.length > show.length ? `Showing ${show.length}. ` : ''}<a href="#ledger/${encodeURIComponent(s)}/${encodeURIComponent(st)}">Open all ${esc(nf(rows.length, 0))} in the evidence ledger</a>.</p>
      <div class="tw">${SB.table(['Estimate', 'As the source names it', 'What is measured', 'Value', 'Year and season', 'Grade'],
        show.map(r => [{h: `<a href="#evidence:${esc(r.estimate_id)}">${esc(r.estimate_id)}</a>`}, r.source_innovation_label, r.metric, {h: `${esc(r.value)} <span class="muted">${esc(r.unit)}</span>`}, `${r.year} ${r.season}`, SB.gradeLabel(r.evidence_grade)]))}</div>`;
  }));
};

// ---------- RICE ----------
SB.pages.rice = async function (sec) {
  const [BR, BI, TO, DV, U, RR, XT, R] = await Promise.all(['rice_area_brri.json', 'rice_area_bina.json', 'rice_turnover.json', 'rice_dna_vs_self.json', 'universe.json', 'register_rice.json'].map(SB.json).concat([SB.csv('crosstab_codes_roles_table.csv'), SB.csv('reach.csv')]));
  const shiftAfter = SB.hv('RICE_BORO_SHIFT_AFTER');
  const flagged = (season, year) => season === 'Boro' && year > shiftAfter;
  const riceRecs = U.records.filter(r => r.group === 'Rice');
  const reg = RR.rows, regById = Object.fromEntries(reg.map(r => [r.variety_id, r]));
  const stByReg = {}; riceRecs.forEach(r => { if (r.register_variety_id) (stByReg[r.register_variety_id] = stByReg[r.register_variety_id] || []).push(r.id); });
  const inSeries = {}; BR.series.forEach(s => (inSeries[s.variety_id] = inSeries[s.variety_id] || []).push(s.season));

  // R05b: approvals per year, one mark per variety, by register code
  const codeCls = {'1': 'm-team', '2': 'm-team', '3': 'm-c3', '4': 'm-c4', '5': 'm-none'};
  const codeWord = c => { const m = RR.meta.cgiar_role || {}; return (Array.isArray(m) ? m[+c - 1] : m[c]) || 'not coded'; };
  // R09: DNA varieties
  const dnaRows = R.filter(r => r.sector === 'Rice' && r.evidence_grade === 'A' && /^share of households whose DNA-fingerprinted Boro plot is this variety/.test(r.metric)).sort((a, b) => b.value - a.value);
  const dmax = SB.niceMax(Math.max(...dnaRows.map(r => +r.value)));
  const r09 = SB.rowChart(dnaRows.map(r => ({label: regLink(r.innovation_id, r.source_innovation_label) + (regById[r.innovation_id] ? `<small>approved ${esc(regById[r.innovation_id].approval_year)}</small>` : ''), marks: [{v: +r.value, bar: true, lab: esc(r.value) + '%', tip: `${r.source_innovation_label}: ${r.value} percent of households (${r.estimate_id})`}], right: `<a href="#evidence:${esc(r.estimate_id)}" class="small">${esc(r.estimate_id)}</a>`})),
    {max: dmax, ticks: [0, 1, 2, 3, 4, 5].map(k => k * dmax / 5), axis: 'percent of DNA-sampled Boro rice households, one plot each (not a share of area)', rw: '86px'});
  // R04: DNA vs self-report
  const pairs = DV.pairs.filter(p => p.comparable), rep = DV.meta.reproduction;
  const ci = (rep.se_or_ci.match(/CI ([\d.]+) to ([\d.]+)/) || []).slice(1).map(Number);
  const pctPairs = pairs.filter(p => /^percent/.test(p.unit) || /share/.test(p.metric));
  const r04 = SB.rowChart([].concat(...['share of households growing the innovation', 'share of villages with at least one adopting household'].map(mt => [{group: esc(mt === 'share of households growing the innovation' ? 'Share of Boro rice households' : 'Share of villages with at least one adopting household')}].concat(
    pctPairs.filter(p => p.metric === mt).map(p => ({label: `${esc(p.bound)} bound<small>${esc(p.season)} ${esc(p.year)}</small>`, tall: true, marks: [
      Object.assign({v: p.dna.value, cls: '', lab: `DNA ${esc(p.dna.value)}`, labLeft: true, tip: `DNA, grade ${p.dna.grade}: ${p.dna.value} (${p.dna.estimate_id}, ${p.dna.page})`}, p.dna.estimate_id === 'SPIA-0001' && ci.length ? {ci, ciTip: `Our reproduction (${rep.estimate_id}): ${rep.se_or_ci}`} : {}),
      {v: p.self_report.value, cls: 'dia ink', lab: `report ${esc(p.self_report.value)}`, tip: `Farmer's report, grade ${p.self_report.grade}: ${p.self_report.value} (${p.self_report.estimate_id}, ${p.self_report.page})`}],
      right: ''}))))),
    {max: 100, ticks: [0, 25, 50, 75, 100], axis: 'percent; DNA result (circle, grade A) and the farmer\'s own report of the same plot (diamond, grade B); not joined', rw: innerWidth < 560 ? '56px' : '84px'});
  const countPairs = pairs.filter(p => !pctPairs.includes(p));
  const nonComp = DV.pairs.filter(p => !p.comparable);

  // R06 table
  const xtHead = ['Register code', 'Stocktake role', 'Stocktake basis', 'Rows'];
  const xt = SB.table(xtHead, XT.map(x => [`${x.register_cgiar_role} ${codeWord(x.register_cgiar_role)}`, x.stocktake_cgRole, x.stocktake_roleBasis, SB.num(x.n_stocktake_rows, 0)]));

  // R02 BINA rows
  const binaBy = {}; BI.rows.forEach(r => { const k = r.variety_id + '|' + r.season; (binaBy[k] = binaBy[k] || {id: r.variety_id, name: r.variety_name_as_printed, season: r.season, y: {}}).y[r.year] = r; });
  const binaList = Object.values(binaBy).sort((a, b) => ((b.y['2023-24'] || {}).hectares || 0) - ((a.y['2023-24'] || {}).hectares || 0));
  const bYears = [...new Set(BI.rows.map(r => r.year))].sort();
  const bmax = SB.niceMax(Math.max(...BI.rows.map(r => r.hectares)));
  const bseasons = [...new Set(binaList.map(b => b.season))];
  const r02 = SB.rowChart([].concat(...bseasons.map(se => [{group: esc(se) + ' season'}].concat(binaList.filter(b => b.season === se).map(b => ({label: regLink(b.id, b.name), marks: bYears.map((yy, i) => b.y[yy] ? {v: b.y[yy].hectares, cls: i === bYears.length - 1 ? 'sq' : 'ink', tip: `${b.name}, ${se} ${yy}: ${nf(b.y[yy].hectares, 0)} hectares in the season (${b.y[yy].hectares_estimate_id}); ${b.y[yy].share_pct} percent of national ${se} rice area (${b.y[yy].share_estimate_id})`} : null).filter(Boolean), right: b.y[bYears[bYears.length - 1]] ? esc(nf(b.y[bYears[bYears.length - 1]].hectares, 0)) : '<span class="muted">not listed</span>'}))))),
    {max: bmax, ticks: [0, bmax / 2, bmax], axis: 'hectares in the season (seasonal hectares, not land area)', rw: '72px', lw: '160px'});

  // rounds of farmer-reported rice variety in the ledger (XW rows): what each round asked, so nobody joins them by mistake
  const xw = R.filter(r => /^XW-/.test(r.estimate_id));
  const rounds = [...new Set(xw.map(r => r.year))].sort();
  const roundsTable = SB.table(['Round', 'Question as read (ledger method field)', 'Seasons in the ledger', 'Plot reports with a variety code', 'Weighted', 'Comparable with other rounds'],
    rounds.map(y => { const z = xw.filter(r => r.year === y); const meth = [...new Set(z.map(r => r.method))].join('; ');
      const seas = [...new Set(z.map(r => r.season))].map(s => /^not asked/.test(s) ? 'no season question' : s);
      const all = z.find(r => r.season === 'all seasons') || z[0];
      return [y === '2024' ? 'SPIA 2024 (BIHS 2024)' : 'BIHS ' + y, meth, seas.join(', '), SB.num(all.denominator_value, 0), /UNWEIGHTED/.test(all.flags) ? 'no: unweighted shares of plot reports' : 'not stated', 'not comparable (ledger flag)']; }));

  // R08 stocktake hectares (undated)
  const sta = R.filter(r => /^STA-/.test(r.estimate_id) && r.sector === 'Rice').sort((a, b) => b.value - a.value);

  sec.innerHTML = `
  <div class="block first">
    <h1>${SB.Ti('rice-title')}</h1>
    <p class="answer">${SB.Ti('rice-answer')}</p>
    <div class="prose">${SB.T('rice-sources-note')}</div>
    <p class="small"><a href="#rice-story">Follow one variety from the cross to the survey code</a></p>
  </div>
  <div class="block" id="rice-share">
    <h2>${SB.Ti('rice-share-title')}</h2>
    <div class="prose">${SB.T('rice-share')}</div>
  </div>
  <div class="block" id="rice-released">
    <h2>${SB.Ti('rice-released-title')}</h2>
    <div class="beside"><div class="prose">${SB.T('rice-released')}</div><aside>${SB.T('def-release')}${SB.T('def-inbred')}${SB.T('def-hybrid')}</aside></div>
    ${SB.chart({id: 'r05b', title: SB.fill('Where the pedigree is known, {{RICE_REG_PCT_CODE12_KNOWN}} percent of approved rice varieties have a CGIAR line or ancestor; most recent approvals are private hybrids whose pedigree is unknown, which is not the same as unlinked'),
      sub: 'Approvals by year: one mark per approved variety, stacked in the year the Government approved it. Marks show the register\'s CGIAR code, not the stocktake\'s role. Pale grey marks are unknown pedigrees, never "no link". A count of approvals is not a measure of how widely any variety is grown. ' + SB.fillText('The last year, {{RICE_APPROVALS_LAST_YEAR}}, is partial: the register holds approvals to {{RICE_APPROVALS_LAST_DATE}}, the last National Seed Board meeting it records (meeting {{RICE_APPROVALS_LAST_MEETING}}); its dashed outline marks it.'),
      body: '<div id="r05bplot"></div><div class="key" id="r05bkey"></div>',
      cap: SB.T('rice-link-register'), src: `<p>Source: Bangladesh Rice Variety Register, approval_year and cgiar_role; each mark opens its register record. ${SB.T('def-pedigree')}</p>`,
      table: '<div id="r05btab"></div>', tableLabel: 'Table: approvals per year by register code'})}
  </div>
  <div class="block" id="rice-link">
    <h2>${SB.Ti('rice-link-title')}</h2>
    <div class="prose">${SB.T('def-cgiar')}${SB.T('def-cgiar-link')}</div>
    ${SB.chart({id: 'r05a', title: SB.fill('All {{RICE_ST_ANY_ROLE}} CGIAR roles among the stocktake\'s {{RICE_ST_ROWS}} rice rows are proposed; {{RICE_ST_TEAM}} are team-classified'),
      sub: 'One mark per stocktake rice row, grouped by how settled its CGIAR role is. The register\'s codes are shown above and never share these marks.',
      body: '<div id="r05aplot"></div>' + SB.linkKey(), cap: SB.T('rice-link-stocktake') + SB.T('def-proposed') + SB.T('def-none-identified'),
      src: '<p>Source: stocktake fields cgRole and roleBasis, counted. ' + SB.Ti('notice-stocktake') + '</p>', table: '<div id="r05atab"></div>'})}
    <figure class="chart" id="r06"><h3>${SB.fill('The codings agree on {{RICE_XT_SAME}} of {{RICE_XT_ROWS}} matched rows, {{RICE_XT_SAME_NEITHER}} of them because neither documents a link')}</h3>
      <div class="prose">${SB.T('rice-link-compare')}</div>
      <div class="tw" style="max-width:820px">${xt}</div>
      <div class="src"><p>Source: evidence/crosstab_codes_roles.csv, one row per matched stocktake rice row, with both values and their pointers; every disagreement is listed there. ${SB.Ti('notice-stocktake')}</p></div></figure>
  </div>
  <div class="block" id="rice-breadth">
    <h2>${SB.Ti('rice-breadth-title')}</h2>
    <div class="beside"><div class="prose">${SB.T('rice-breadth')}</div><aside>${SB.T('def-breadth')}${SB.T('def-dna')}</aside></div>
    ${SB.chart({id: 'r09', title: SB.fill('BRRI dhan29, approved in {{RICE_BR29_APPROVAL_YEAR}}, was on {{RICE_DNA_BR29}} percent of DNA-sampled Boro households\' plots in {{RICE_DNA_YEAR}}, {{RICE_BR29_AGE_2023}} years later'),
      sub: 'Varieties SPIA names in its DNA results, Boro season. Grade A. A share of households, one sampled plot each; it never shares an axis with area shares.',
      body: r09, cap: '<p>SPIA prints only the largest varieties; the rest are not shown. Age is counted from the register approval year to ' + SB.fill('{{RICE_BR29_AGE_2023.year}}') + '.</p>',
      src: '<p>Source: SPIA 2025, Figure 18 (ledger rows linked on each bar); variety names link to the rice register.</p>',
      table: SB.table(['Variety', 'Value', 'Unit', 'Year and season', 'Estimate'], dnaRows.map(r => [{h: regLink(r.innovation_id, r.source_innovation_label)}, SB.num(r.value), r.unit, r.year + ' ' + r.season, {h: `<a href="#evidence:${esc(r.estimate_id)}">${esc(r.estimate_id)}</a>`}]))})}
    ${SB.chart({id: 'r04', title: SB.Ti('rice-dna-title'), sub: SB.T('rice-dna'), body: r04,
      cap: SB.T('rice-dna-caption') + `<p>The bracket on the DNA lower bound is our reproduction's 95 percent interval (${esc(rep.estimate_id)}: ${esc(rep.se_or_ci)}). ${esc(DV.meta.excluded)}</p>`,
      src: `<p>Source: SPIA 2025, Tables 15 and 16; ${esc(DV.meta.caveats.join(' '))}</p>`,
      table: SB.table(['What is measured', 'Bound', 'DNA (grade A)', 'Farmer\'s report (grade B)', 'Unit', 'Estimates'], pairs.map(p => [p.metric, p.bound, SB.num(p.dna.value), SB.num(p.self_report.value), p.unit, {h: `<a href="#evidence:${esc(p.dna.estimate_id)}">${esc(p.dna.estimate_id)}</a>, <a href="#evidence:${esc(p.self_report.estimate_id)}">${esc(p.self_report.estimate_id)}</a>`}]))})}
    <h3 style="margin-top:22px">Not comparable: SPIA Table 18, Aman, different years and samples</h3>
    <div class="tw" style="max-width:980px">${SB.table(['Variety as printed', 'Farmer\'s report', 'Year', 'DNA', 'Year', 'Why not comparable'], nonComp.map(p => [p.label, {h: `${esc(p.self_report.value)} <a href="#evidence:${esc(p.self_report.estimate_id)}" class="small">${esc(p.self_report.estimate_id)}</a>`, r: true}, p.self_report.year || '', {h: `${esc(p.dna.value)} <a href="#evidence:${esc(p.dna.estimate_id)}" class="small">${esc(p.dna.estimate_id)}</a>`, r: true}, p.dna.year || '', 'not comparable: ' + p.comparability.replace(/^Not comparable:\s*/, '')]))}</div>
    ${countPairs.length ? `<p class="small" style="margin-top:8px">Households in millions, same plots: ${countPairs.map(p => `${esc(p.bound)} bound, DNA ${esc(p.dna.value)} (<a href="#evidence:${esc(p.dna.estimate_id)}">${esc(p.dna.estimate_id)}</a>) and report ${esc(p.self_report.value)} (<a href="#evidence:${esc(p.self_report.estimate_id)}">${esc(p.self_report.estimate_id)}</a>)`).join('; ')}. ${esc(countPairs[0].unit)}.</p>` : ''}
    <div class="prose" style="margin-top:14px">${SB.T('rice-breadth-overtime')}</div>
    <figure class="chart" id="rice-compare"><h3>${SB.Ti('rice-compare-title')}</h3><div class="prose">${SB.T('rice-compare')}</div>
      <div class="tw" style="max-width:1100px">${roundsTable}</div>
      <div class="src"><p>Source: evidence ledger rows XW-0001 onward (register 06_validation/crosswalk_plot_cgiar.csv, built by the register's scripts/build_crosswalk.py); question and plots as recorded in each row's method field. Counts are plot reports, not households. Only published aggregates are read; no household row is shown.</p></div></figure>
  </div>
  <div class="block" id="rice-area">
    <h2>Area share over time, kept apart from breadth</h2>
    <div class="beside"><div class="prose">${SB.T('def-area-share')}</div><aside>${SB.T('def-seasonal-hectares')}</aside></div>
    <figure class="chart" id="r01"><h3>${SB.Ti('rice-areashare-title')}</h3><div class="sub">${SB.T('rice-areashare-sub')}</div>
      <div class="bar1"><label style="display:flex;flex-direction:column;gap:3px;font-size:12.5px;min-width:min(340px,100%)">Search any BRRI variety<input type="search" id="r01q" list="r01list" placeholder="BRRI dhan28, BR11"></label><datalist id="r01list"></datalist><button type="button" class="tb" id="r01add">Add</button><button type="button" class="lk" id="r01reset">Back to the largest</button></div>
      <div class="selnames" id="r01sel" aria-live="polite"></div>
      <div id="r01plot"></div>
      <div class="cap">${SB.T('rice-areashare-caption')}</div>
      <div class="src">${SB.T('rice-areashare-source')}</div>
      <details class="alt"><summary>Table of the values in this chart (selected varieties)</summary><div class="tw" id="r01tab"></div></details></figure>
    <figure class="chart" id="r03"><h3>${SB.Ti('rice-turnover-title')}</h3><div class="sub">${SB.T('rice-turnover-sub')}</div>
      <div class="seg" role="radiogroup" aria-label="Season" id="r03seg">${['Boro', 'Aman', 'Aus'].map((s, i) => `<button type="button" role="radio" aria-checked="${i === 0}" data-s="${s}">${s}</button>`).join('')}</div>
      <div class="bar1"><span id="r03count"></span><button type="button" class="lk" id="r03all">Show every variety</button></div>
      <div id="r03plot"></div>
      <div class="key"><span><svg width="16" height="12" aria-hidden="true"><line x1="8" y1="1" x2="8" y2="11" class="ax"/></svg>first listed</span><span><svg width="60" height="12" aria-hidden="true"><line x1="2" y1="6" x2="58" y2="6" class="rng"/></svg>first to last listed (not continuous)</span><span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4" class="pt"/></svg>peak</span><span><svg width="12" height="12" aria-hidden="true"><rect x="2" y="2" width="8" height="8" class="pt"/></svg>latest listed</span><span><svg width="12" height="12" aria-hidden="true"><rect x="2" y="2" width="8" height="8" class="pt open"/></svg>last listed before the latest table</span></div>
      <div class="cap">${SB.T('rice-turnover-caption')}</div>
      <div class="src"><p>Source: ${esc(TO.meta.source)}; peak and latest values carry their ledger ids in the table.</p></div>
      <details class="alt"><summary>Table of every variety in this season</summary><div class="tw" id="r03tab"></div></details></figure>
    ${SB.chart({id: 'r02', title: SB.Ti('rice-bina-title'), sub: `BINA varieties, ${bYears.map(esc).join(' and ')}: <span style="white-space:nowrap">${SB.glyph('pt', 'circle').replace('class="pt"', 'class="pt" style="fill:var(--ink-2);stroke:var(--ink-2)"')} ${esc(bYears[0])}</span>, <span style="white-space:nowrap">${SB.glyph('pt')} ${esc(bYears[bYears.length - 1])}</span>. A separate series from BRRI's, on its own axis.`,
      body: r02, cap: SB.T('rice-bina-caption'), src: `<p>Source: ${esc(BI.meta.source)}. Grade C.</p>`,
      table: SB.table(['Variety', 'Season', 'Year', 'Hectares', 'Share of national seasonal rice area', 'Estimates'], BI.rows.map(r => [{h: regLink(r.variety_id, r.variety_name_as_printed)}, r.season, r.year, SB.num(r.hectares, 0), SB.num(r.share_pct), {h: `<a href="#evidence:${esc(r.hectares_estimate_id)}">${esc(r.hectares_estimate_id)}</a>, <a href="#evidence:${esc(r.share_estimate_id)}">${esc(r.share_estimate_id)}</a>`}]))})}
    <figure class="chart" id="r08"><h3>${SB.Ti('rice-stocktake-ha-title')}</h3><div class="prose">${SB.T('rice-stocktake-ha')}</div>
      <details class="alt"><summary>${esc(nf(sta.length, 0))} undated hectare values (stocktake area field, grade C)</summary><div class="tw">${SB.table(['Stocktake row', 'Variety', 'Season', 'Hectares (no year)', 'Estimate'], sta.map(r => [{h: `<a href="#inn-${esc(r.innovation_id.replace('ST-', ''))}">${esc(r.innovation_id)}</a>`}, r.source_innovation_label, r.season.replace(/^unknown\s*/, ''), SB.num(r.value, 0), {h: `<a href="#evidence:${esc(r.estimate_id)}">${esc(r.estimate_id)}</a>`}]))}</div></details></figure>
  </div>
  <div class="block" id="rice-depth">
    <h2>${SB.Ti('rice-depth-title')}</h2>
    <div class="beside"><div class="prose">${SB.T('rice-depth-empty')}</div><aside>${SB.T('def-depth')}</aside></div>
  </div>
  <div class="block" id="rice-difference">
    <h2>${SB.Ti('rice-difference-title')}</h2>
    <div class="prose">${SB.T('rice-difference')}</div>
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
    <div class="bar1"><label style="display:flex;flex-direction:column;gap:3px;font-size:12.5px;min-width:min(340px,100%)">Search the approved varieties<input type="search" id="rlq" placeholder="name, developer, breeding line"></label>
      <label style="display:flex;flex-direction:column;gap:3px;font-size:12.5px">Type<select id="rlt"><option value="">Inbred and hybrid</option><option value="inbred">Inbred</option><option value="hybrid">Hybrid</option></select></label>
      <label style="display:flex;flex-direction:column;gap:3px;font-size:12.5px">Register CGIAR code<select id="rlc"><option value="">All codes</option><option value="12">1 or 2: CGIAR line or ancestor</option><option value="1">1: CGIAR line released directly</option><option value="2">2: CGIAR parent or earlier ancestor</option><option value="3">3: collaboration or funding only</option><option value="4">4: pedigree known, no CGIAR element</option><option value="5">5: unknown</option></select></label><span id="rlcount" class="small"></span></div>
    <p class="small">Peak area share is the highest value in BRRI's area tables for that season (BRRI varieties only; seasonal shares, grade C; a blank means the variety is not in the tables, not that no one grows it). Select a variety to open its register record, with pedigree and sources.</p>
    <div class="tw sticky" id="rltab"></div>
  </div>`;

  // ---- R05b approvals unit columns
  (function () {
    const yrs = reg.map(r => +r.approval_year).filter(Boolean), y0 = Math.min(...yrs), y1 = Math.max(...yrs);
    const byY = {}; reg.forEach(r => { const y = +r.approval_year; if (!y) return; (byY[y] = byY[y] || []).push(r); });
    const ord = {'1': 0, '2': 1, '3': 2, '4': 3, '5': 4};
    const host = $('#r05bplot');
    const draw = () => {
      const W = host.clientWidth || 900, n = y1 - y0 + 1, phone = W < 560;
      // columns spread over the full width; squares stay small (referee: the chart sat in the left half on desktop)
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
      // coordinator decision on referee item 20: the latest year is partial, to the last NSB meeting date in the register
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
  const cs = document.createElement('style'); cs.textContent = '.m-c3{fill:var(--accent-soft);stroke:var(--accent);stroke-width:1}.m-c4{fill:var(--rule);stroke:var(--ink-3);stroke-width:1}'; document.head.appendChild(cs);

  // ---- R05a stocktake rice rows by link status
  const ua = SB.units($('#r05aplot'), riceRecs, {lw: 220, tip: r => `<b>${esc(r.name)}</b><br>${esc(SB.LINK_WORD[r.link_status])}${r.cgRole !== 'None identified' ? ': ' + esc(r.cgRole) : ''}`, click: r => { location.hash = 'inn-' + r.id; }, aria: 'Stocktake rice rows by CGIAR link status'});
  const ga = ua.regroup(SB.LINK_ORDER.map(s => ({key: s, label: esc(s)})), r => r.link_status);
  $('#r05atab').innerHTML = SB.table(['Link status', 'Rows'], ga.map(g => [g.key, SB.num(g.members.length, 0)]));

  // ---- R01 area share by variety and season
  const seasons = ['Boro', 'Aman', 'Aus'];
  const byVar = {}; BR.series.forEach(s => (byVar[s.variety_id] = byVar[s.variety_id] || {name: s.variety_name, seasons: []}).seasons.push(s.season));
  $('#r01list').innerHTML = Object.entries(byVar).sort((a, b) => a[1].name.localeCompare(b[1].name, undefined, {numeric: true})).map(([id, v]) => `<option value="${esc(v.name)}">${esc(v.seasons.join(', '))}</option>`).join('');
  const defaultSel = () => Object.fromEntries(seasons.map(se => [se, new Set(TO.rows.filter(r => r.season === se).sort((a, b) => b.peak_share - a.peak_share).slice(0, 3).map(r => r.variety_id))]));
  let selS = defaultSel(), added = new Set();
  const inSel = (se, id) => selS[se].has(id) || added.has(id);
  const selAll = () => { const u = new Set(added); seasons.forEach(se => selS[se].forEach(id => u.add(id))); return u; };
  const years = BR.meta.years;
  function areaPanel(season) {
    const host = document.createElement('div'); host.className = 'apanel'; host.style.marginTop = '12px';
    const W = $('#r01plot').clientWidth || 900, phone = W < 560, Hh = phone ? 210 : 240, ml = 36, mr = phone ? 92 : 130, mt = season === 'Boro' ? 40 : 26, mb = 30;
    const S = BR.meta.seasons[season], ser = BR.series.filter(s => s.season === season && inSel(season, s.variety_id));
    const vals = ser.flatMap(s => s.points.map(p => p.share).filter(v => v != null));
    const ymax = SB.niceMax(Math.max(10, ...vals));
    const X = i => ml + i * (W - ml - mr) / (years.length - 1), Y = v => mt + (Hh - mt - mb) * (1 - v / ymax), step = (W - ml - mr) / (years.length - 1);
    let s = `<svg width="${W}" height="${Hh}" role="img" aria-label="${esc(season)}: area share of selected BRRI varieties by crop year">`;
    s += `<text x="0" y="12" class="lab b">${esc(season)}</text><text x="${phone ? 46 : 52}" y="12">percent of national ${esc(season)} rice area</text>`;
    S.years_without_table.forEach(y => { const i = years.indexOf(y); s += `<rect class="gapband" x="${X(i) - step / 2}" y="${mt}" width="${step}" height="${Hh - mt - mb}"><title>${esc(y)}: no table published</title></rect>`; });
    const runs = []; S.years_without_table.forEach(y => { const i = years.indexOf(y); const l = runs[runs.length - 1]; if (l && l[1] === i - 1) l[1] = i; else runs.push([i, i]); });
    runs.forEach(([a, b]) => s += `<text x="${(X(a) + X(b)) / 2}" y="${mt + 12}" text-anchor="middle" style="font-size:10.5px">no table</text>`);
    [0, ymax / 2, ymax].forEach(t => s += `<line x1="${ml}" x2="${W - mr}" y1="${Y(t)}" y2="${Y(t)}" class="tk"/><text x="${ml - 6}" y="${Y(t) + 4}" text-anchor="end">${esc(nf(t, 0))}</text>`);
    s += `<line x1="${ml}" x2="${W - mr}" y1="${Y(0)}" y2="${Y(0)}" class="ax"/>`;
    years.forEach((y, i) => { const lastI = years.length - 1, tstep = phone ? 10 : 5; if ((i % tstep === 0 && lastI - i >= tstep * 0.6) || i === lastI) s += `<line x1="${X(i)}" x2="${X(i)}" y1="${Y(0)}" y2="${Y(0) + 4}" class="ax"/><text x="${i === lastI ? X(i) + 6 : X(i)}" y="${Hh - 10}" text-anchor="${i === lastI ? 'end' : 'middle'}">${esc(y)}</text>`; });
    if (season === 'Boro') { const fi = years.findIndex(y => y > shiftAfter); if (fi >= 0) s += `<line x1="${X(fi)}" x2="${X(fi)}" y1="${mt - 10}" y2="${Y(0)}" class="rng"/><text x="${phone ? 0 : X(fi) - 4}" y="${mt - 14}" text-anchor="${phone ? 'start' : 'end'}" class="flagtxt"${phone ? ' style="font-size:10.5px"' : ''}>${esc(SB.Tp('rice-areashare-flag'))}</text>`; }
    const ends = [];
    ser.forEach(sr => {
      const P = sr.points.filter(p => p.share != null);
      for (let k = 1; k < P.length; k++) { const i0 = years.indexOf(P[k - 1].year), i1 = years.indexOf(P[k].year); if (i1 === i0 + 1) s += `<line x1="${X(i0)}" y1="${Y(P[k - 1].share)}" x2="${X(i1)}" y2="${Y(P[k].share)}" class="ln${flagged(season, P[k].year) ? ' dash' : ''}" data-v="${esc(sr.variety_id)}"/>`; }
      P.forEach(p => { const i = years.indexOf(p.year); s += `<circle cx="${X(i)}" cy="${Y(p.share)}" r="${flagged(season, p.year) ? 3.4 : 2.4}" class="pt${flagged(season, p.year) ? ' open' : ''}"/>`; });
      // direct label at each line's peak, so lines can be told apart where they cross (referee, role 5)
      const pk = P.reduce((m, q) => (m == null || q.share > m.share ? q : m), null);
      if (pk && P.length > 1) s += `<text x="${X(years.indexOf(pk.year))}" y="${Y(pk.share) - 7}" text-anchor="middle" class="lab" style="font-size:11px">${esc(sr.variety_name)} ${esc(nf(pk.share, 1))}</text>`;
      const L = P[P.length - 1]; if (L) ends.push({y: Y(L.share), y0: Y(L.share), x: X(years.indexOf(L.year)), name: sr.variety_name, id: sr.variety_id});
    });
    ends.sort((a, b) => a.y - b.y); for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 13) ends[k].y = ends[k - 1].y + 13;
    const yBot = Hh - mb - 2; if (ends.length && ends[ends.length - 1].y > yBot) { ends[ends.length - 1].y = yBot; for (let k = ends.length - 2; k >= 0; k--) if (ends[k + 1].y - ends[k].y < 13) ends[k].y = ends[k + 1].y - 13; }
    ends.forEach(e => { e.ly = e.y; });
    ends.forEach(e => s += `<a href="${REG}#${encodeURIComponent(e.id)}" target="_blank" rel="noopener"><text x="${W - mr + 8}" y="${e.y + 4}" class="lab">${esc(e.name)}</text></a><line x1="${e.x + 4}" x2="${W - mr + 5}" y1="${e.y0}" y2="${e.y}" class="tk"/>`);
    if (!ser.length) s += `<text x="${ml + 10}" y="${mt + 40}">None of the selected varieties is listed in ${esc(season)}.</text>`;
    s += `<line class="hair" x1="0" x2="0" y1="${mt}" y2="${Y(0)}" style="stroke:var(--ink-3);display:none"/><rect class="hit" x="${ml}" y="${mt}" width="${W - ml - mr}" height="${Hh - mt - mb}" fill="transparent"/>`;
    host.innerHTML = s + '</svg>';
    const svgEl = host.firstChild, hit = $('.hit', svgEl), hair = $('.hair', svgEl);
    hit.addEventListener('mousemove', e => {
      const bb = svgEl.getBoundingClientRect(), i = Math.max(0, Math.min(years.length - 1, Math.round((e.clientX - bb.left - ml) / step))), y = years[i];
      hair.setAttribute('x1', X(i)); hair.setAttribute('x2', X(i)); hair.style.display = '';
      const noT = S.years_without_table.includes(y);
      SB.tipShow(e, `<b>${esc(season)} ${esc(y)}</b>${flagged(season, y) ? '<br>' + esc(SB.Tp('rice-areashare-flag')) : ''}<br>` + (noT ? 'no table published' : ser.map(sr => { const p = sr.points.find(q => q.year === y); return `${esc(sr.variety_name)}: ${p && p.share != null ? esc(p.share) + ' percent (' + esc(p.estimate_id) + ')' : 'not listed'}`; }).join('<br>')));
    });
    hit.addEventListener('mouseleave', () => { hair.style.display = 'none'; SB.tipHide(); });
    return host;
  }
  function drawArea() {
    const plot = $('#r01plot'); plot.innerHTML = '';
    seasons.forEach(se => plot.appendChild(areaPanel(se)));
    $('#r01sel').innerHTML = 'Shown: ' + [...selAll()].map(id => `<span>${regLink(id, byVar[id] ? byVar[id].name : id)} <button type="button" class="lk" data-rm="${esc(id)}" aria-label="Remove ${esc(byVar[id] ? byVar[id].name : id)}">remove</button></span>`).join('');
    $$('#r01sel [data-rm]').forEach(b => b.addEventListener('click', () => { seasons.forEach(se => selS[se].delete(b.dataset.rm)); added.delete(b.dataset.rm); drawArea(); }));
    const tabRows = [];
    seasons.forEach(se => BR.series.filter(s => s.season === se && inSel(se, s.variety_id)).forEach(sr => {
      const S = BR.meta.seasons[se];
      tabRows.push([{h: regLink(sr.variety_id, sr.variety_name)}, se].concat(years.map(y => { if (S.years_without_table.includes(y)) return {h: '<span class="muted">no table</span>'}; const p = sr.points.find(q => q.year === y); return p && p.share != null ? {h: `<span title="${esc(p.estimate_id)}${flagged(se, y) ? '; year may be shifted by one' : ''}">${esc(p.value_printed)}${flagged(se, y) ? '*' : ''}</span>`, r: true} : {h: '<span class="muted">not listed</span>'}; })));
    }));
    $('#r01tab').innerHTML = SB.table(['Variety', 'Season'].concat(years), tabRows) + `<p class="small">* ${esc(SB.Tp('rice-areashare-flag'))}. Hover a value for its ledger id.</p>`;
  }
  drawArea();
  let rT; new ResizeObserver(() => { clearTimeout(rT); rT = setTimeout(drawArea, 80); }).observe($('#r01plot'));
  const addVar = () => { const q = $('#r01q').value.trim().toLowerCase(); if (!q) return; const hit = Object.entries(byVar).find(([id, v]) => v.name.toLowerCase() === q) || Object.entries(byVar).find(([id, v]) => v.name.toLowerCase().replace(/\s+/g, '').includes(q.replace(/\s+/g, ''))); if (hit) { added.add(hit[0]); $('#r01q').value = ''; drawArea(); } else { $('#r01sel').insertAdjacentHTML('beforeend', `<span class="muted">No BRRI series for "${esc(q)}".</span>`); } };
  $('#r01add').addEventListener('click', addVar);
  $('#r01q').addEventListener('keydown', e => { if (e.key === 'Enter') addVar(); });
  $('#r01q').addEventListener('change', addVar);
  $('#r01reset').addEventListener('click', () => { selS = defaultSel(); added = new Set(); drawArea(); });

  // ---- R03 turnover
  let toSeason = 'Boro', toAll = false;
  function drawTurn() {
    const all = TO.rows.filter(r => r.season === toSeason).sort((a, b) => b.peak_share - a.peak_share);
    const shown = (toAll ? all : all.slice(0, 12)).sort((a, b) => years.indexOf(a.first_year_listed) - years.indexOf(b.first_year_listed) || years.indexOf(a.peak_year) - years.indexOf(b.peak_year));
    $('#r03count').textContent = toAll ? `All ${all.length} ${toSeason} varieties in the BRRI tables, by first year listed.` : `The ${shown.length} largest of ${all.length} ${toSeason} varieties by peak share, by first year listed.`;
    $('#r03all').textContent = toAll ? 'Show only the largest' : 'Show every variety';
    const W = $('#r03plot').clientWidth || 900, phone = W < 560, lw = phone ? 96 : 150, mr = phone ? 40 : 60, rh = 22, mt = 20, Hh = mt + shown.length * rh + 30;
    const X = i => lw + i * (W - lw - mr) / (years.length - 1);
    let s = `<svg width="${W}" height="${Hh}" role="img" aria-label="${esc(toSeason)}: first listed, peak and latest share of each variety">`;
    years.forEach((y, i) => { const lastI = years.length - 1, tstep = phone ? 10 : 5; if ((i % tstep === 0 && lastI - i >= tstep * 0.6) || i === lastI) s += `<line x1="${X(i)}" x2="${X(i)}" y1="${mt - 6}" y2="${Hh - 26}" class="tk"/><text x="${i === lastI ? X(i) + 6 : X(i)}" y="${Hh - 10}" text-anchor="${i === lastI ? 'end' : 'middle'}">${esc(y)}</text>`; });
    if (toSeason === 'Boro') { const fi = years.findIndex(y => y > shiftAfter); s += `<text x="${X(fi)}" y="${mt - 8}" text-anchor="end" class="flagtxt">${esc(SB.Tp('rice-areashare-flag'))}</text>`; }
    shown.forEach((r, k) => {
      const y = mt + k * rh + rh / 2, a = years.indexOf(r.first_year_listed), p = years.indexOf(r.peak_year), l = years.indexOf(r.last_year_listed);
      s += `<a href="${REG}#${encodeURIComponent(r.variety_id)}" target="_blank" rel="noopener"><text x="${lw - 8}" y="${y + 4}" text-anchor="end" class="lab">${esc(r.variety_name)}</text></a>`;
      s += `<line x1="${X(a)}" x2="${X(l)}" y1="${y}" y2="${y}" class="rng"/><line x1="${X(a)}" x2="${X(a)}" y1="${y - 5}" y2="${y + 5}" class="ax"/>`;
      const tipT = `${r.variety_name}, ${toSeason}: first listed ${r.first_year_listed}; peak ${r.peak_share} percent in ${r.peak_year} (${r.peak_estimate_id}); latest ${r.last_share} percent in ${r.last_year_listed} (${r.last_estimate_id}); age at peak ${r.age_at_peak_years} years (${r.age_reference})`;
      s += `<circle cx="${X(p)}" cy="${y}" r="4.2" class="pt"><title>${esc(tipT)}</title></circle>`;
      if (l !== p) s += `<rect x="${X(l) - 3.8}" y="${y - 3.8}" width="7.6" height="7.6" class="pt${r.listed_in_latest_table ? '' : ' open'}"><title>${esc(tipT)}</title></rect>`;
      s += `<text x="${X(p)}" y="${y - 6}" text-anchor="middle" style="font-size:10.5px;fill:var(--ink)">${esc(nf(r.peak_share, 1))}</text>`;
      if (l !== p) s += `<text x="${X(l) + 7}" y="${y + 4}" style="font-size:10.5px;fill:var(--ink)">${esc(nf(r.last_share, 1))}</text>`;
    });
    $('#r03plot').innerHTML = s + '</svg>';
    $('#r03tab').innerHTML = SB.table(['Variety', 'Approved', 'First listed', 'Peak year', 'Peak share', 'Peak estimate', 'Latest listed', 'Latest share', 'Latest estimate', 'In latest table', 'Age at peak (years)', 'Age reference'],
      all.map(r => [{h: regLink(r.variety_id, r.variety_name)}, r.approval_year ?? '', r.first_year_listed, r.peak_year, SB.num(r.peak_share, 3), {h: `<a href="#evidence:${esc(r.peak_estimate_id)}">${esc(r.peak_estimate_id)}</a>`}, r.last_year_listed + (flagged(toSeason, r.last_year_listed) ? ' (year may be shifted)' : ''), SB.num(r.last_share, 3), {h: `<a href="#evidence:${esc(r.last_estimate_id)}">${esc(r.last_estimate_id)}</a>`}, r.listed_in_latest_table ? 'yes' : 'no', r.age_at_peak_years ?? 'unknown', r.age_reference]));
  }
  $$('#r03seg button').forEach(b => b.addEventListener('click', () => { toSeason = b.dataset.s; $$('#r03seg button').forEach(x => x.setAttribute('aria-checked', x === b)); drawTurn(); }));
  $('#r03all').addEventListener('click', () => { toAll = !toAll; drawTurn(); });
  drawTurn(); let tT; new ResizeObserver(() => { clearTimeout(tT); tT = setTimeout(drawTurn, 80); }).observe($('#r03plot'));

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

// ---------- guided story (one drawing that changes as you read) ----------
SB.story = function (BR) {
  const steps = ['cross', 'parents', 'trials', 'board', 'code', 'unknown'];
  const names = ['Cross', 'Parents', 'Trials', 'Seed Board', 'Survey code', 'Unknown'];
  $('#steps').innerHTML = steps.map((k, i) => `<div class="step" data-i="${i}"><div class="prose">${SB.T('story-' + k + '-text')}</div><div class="srcl">${SB.T('story-' + k + '-source')}</div></div>`).join('');
  const hv = SB.hv, P = id => esc(SB.fillText('{{' + id + '}}'));
  const s89 = BR.series.find(s => s.variety_id === 'RICE-BRRI_DHAN89' && s.season === 'Boro');
  const shiftAfter = hv('RICE_BORO_SHIFT_AFTER');
  let cur = 0;
  function draw() {
    const host = $('#draw'), W = 560, Hh = 430;
    let s = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Drawing for step ${cur + 1}: ${names[cur]}">`;
    // stations
    const sx = i => 30 + i * 100;
    s += `<line x1="${sx(0)}" x2="${sx(5)}" y1="22" y2="22" class="wire"/>`;
    names.forEach((n, i) => { const cls = i === 5 ? 'unk' : i <= cur ? 'done' : 'todo'; s += `<circle cx="${sx(i)}" cy="22" r="8" class="st ${cls}${i === cur ? ' cur' : ''}"/><text x="${sx(i)}" y="46" text-anchor="middle" class="${i === cur ? 'ink' : ''}">${esc(n)}</text>`; });
    // the cross graph (stays from step 1)
    const named = cur >= 3;
    s += `<rect x="20" y="80" width="150" height="34" class="box${cur >= 1 ? ' solid' : ''}"/><text x="95" y="102" text-anchor="middle" class="${cur >= 1 ? 'inv' : 'ink'}">BRRI dhan29</text>`;
    s += `<rect x="20" y="150" width="150" height="34" class="box${cur >= 1 ? ' out' : ''}"/><text x="95" y="172" text-anchor="middle" class="ink" font-style="italic">Oryza rufipogon</text>`;
    s += `<path d="M170 97 L230 132 M170 167 L230 132" class="wire"/><text x="236" y="137" class="ink" style="font-size:16px">×</text>`;
    const dose = +hv('STORY_BACKCROSS_DOSE') || 1;
    for (let k = 0; k < dose - 1; k++) s += `<path d="M240 ${124 - k * 3} C ${250 + k * 14} ${70 - k * 14}, ${190 - k * 10} ${60 - k * 12}, ${150 - k * 10} 80" class="wire"/>`;
    s += `<text x="215" y="${62 - (dose - 2) * 12}" style="font-size:10.5px">backcrossed to BRRI dhan29</text>`;
    s += `<path d="M252 132 L300 132" class="wire"/><rect x="300" y="110" width="240" height="44" class="box${named ? ' solid' : ''}"/>`;
    s += named ? `<text x="420" y="130" text-anchor="middle" class="inv" style="font-weight:650">BRRI dhan89</text><text x="420" y="146" text-anchor="middle" class="inv" style="font-size:10.5px">${P('STORY_BREEDING_LINE')}</text>`
      : `<text x="420" y="136" text-anchor="middle" class="ink">${P('STORY_BREEDING_LINE')}</text>`;
    if (cur >= 1) s += `<text x="20" y="202" style="font-size:11px">IRRI genebank (CGIAR), IRGC ${P('STORY_IRGC')}</text><path d="M170 175 L300 210" class="wire"/><text x="304" y="214" class="ink" style="font-size:11.5px">CGIAR parent (register code ${P('STORY_REG_CODE')})</text>`;
    // lower panel, one per step
    const y0 = 250;
    if (cur === 0) s += `<text x="20" y="${y0 + 10}">The cross: a popular Boro variety and a wild rice.</text><text x="20" y="${y0 + 28}">The result carries a breeding line code until it is named.</text>`;
    if (cur === 1) s += `<text x="20" y="${y0 + 10}">A documented link to a CGIAR genebank, not proof that CGIAR caused the variety or its use.</text>`;
    if (cur === 2) {
      const n = +hv('STORY_VCU_SITES') || 0;
      for (let i = 0; i < n; i++) s += `<rect x="${300 + i * 22}" y="${y0}" width="14" height="14" class="box out"/>`;
      s += `<text x="300" y="${y0 + 32}">${P('STORY_VCU_SITES')} trial sites</text><text x="20" y="${y0 + 12}" class="ink">${P('STORY_YIELD')} t/ha (trial)</text><text x="20" y="${y0 + 30}" class="ink">${P('STORY_DURATION')} days (trial)</text><text x="20" y="${y0 + 48}">trial figures, not farm results</text>`;
    }
    if (cur === 3) {
      const d0 = new Date(hv('STORY_APPROVAL_DATE')), d1 = new Date(hv('STORY_GAZETTE_DATE'));
      const span = 2 * 365.25 * 864e5, X = d => 40 + (d - d0) / span * 460;
      s += `<line x1="40" x2="500" y1="${y0 + 30}" y2="${y0 + 30}" class="wire"/>`;
      [d0.getFullYear() + 1, d0.getFullYear() + 2].forEach(y => { const xd = X(new Date(y + '-01-01')); if (xd <= 500) s += `<line x1="${xd}" x2="${xd}" y1="${y0 + 26}" y2="${y0 + 34}" class="wire"/><text x="${xd}" y="${y0 + 50}" text-anchor="middle">${y}</text>`; });
      s += `<line x1="${X(d0)}" x2="${X(d0)}" y1="${y0 + 14}" y2="${y0 + 30}" class="wire" style="stroke:var(--ink)"/><text x="${X(d0)}" y="${y0 + 8}" class="ink">Board approval, ${P('STORY_APPROVAL_DATE')}</text>`;
      s += `<line x1="${X(d1)}" x2="${X(d1)}" y1="${y0 + 30}" y2="${y0 + 66}" class="wire" style="stroke:var(--ink)"/><text x="${X(d1)}" y="${y0 + 80}" text-anchor="middle" class="ink">Gazette, ${P('STORY_GAZETTE_DATE')}</text>`;
    }
    if (cur === 4) {
      const tags = [['BIHS 2024, farmer', 'STORY_CODE_BIHS2024_FARMER'], ['BIHS 2024, DNA', 'STORY_CODE_BIHS2024_DNA'], ['MIXTAPE 2026', 'STORY_CODE_MIXTAPE']];
      tags.forEach(([l, id], i) => s += `<path d="M${330 + i * 75} 154 L${330 + i * 75} 172" class="wire"/><rect x="${300 + i * 75}" y="172" width="70" height="34" class="box"/><text x="${335 + i * 75}" y="186" text-anchor="middle" style="font-size:9.5px">${esc(l)}</text><text x="${335 + i * 75}" y="200" text-anchor="middle" class="ink">${P(id)}</text>`);
      // two panels that never share an axis
      const dv = +hv('STORY_DNA_SHARE'), py = y0 + 20, ph = 120;
      s += `<text x="20" y="${py - 6}" class="ink">DNA, households (grade A)</text><line x1="40" x2="40" y1="${py}" y2="${py + ph}" class="wire"/><line x1="40" x2="200" y1="${py + ph}" y2="${py + ph}" class="wire"/>`;
      const dy = v => py + ph - v / 20 * ph;
      s += `<circle cx="110" cy="${dy(dv)}" r="5" class="st done"/><text x="120" y="${dy(dv) + 4}" class="ink">${P('STORY_DNA_SHARE')} percent</text><text x="36" y="${py + 4}" text-anchor="end">20</text><text x="36" y="${py + ph + 4}" text-anchor="end">0</text><text x="110" y="${py + ph + 16}" text-anchor="middle">${P('STORY_DNA_SHARE.year')} Boro</text>`;
      if (s89) {
        const yrs = BR.meta.years, i0 = yrs.indexOf(s89.points.find(p => p.share != null).year), pts = s89.points.filter(p => p.share != null), noT = BR.meta.seasons.Boro.years_without_table;
        const X = y => 300 + (yrs.indexOf(y) - i0) * 48, Y = v => py + ph - v / 20 * ph;
        s += `<text x="290" y="${py - 6}" class="ink">BRRI tables, Boro area share (grade C)</text><line x1="290" x2="290" y1="${py}" y2="${py + ph}" class="wire"/><line x1="290" x2="540" y1="${py + ph}" y2="${py + ph}" class="wire"/>`;
        noT.forEach(y => { if (yrs.indexOf(y) >= i0) s += `<rect x="${X(y) - 20}" y="${py}" width="40" height="${ph}" class="gapband"/><text x="${X(y)}" y="${py + 14}" text-anchor="middle" style="font-size:9.5px">no table</text>`; });
        for (let k = 1; k < pts.length; k++) if (yrs.indexOf(pts[k].year) === yrs.indexOf(pts[k - 1].year) + 1) s += `<line x1="${X(pts[k - 1].year)}" y1="${Y(pts[k - 1].share)}" x2="${X(pts[k].year)}" y2="${Y(pts[k].share)}" class="wire${pts[k].year > shiftAfter ? ' dash' : ''}" style="stroke:var(--accent)"/>`;
        pts.forEach(p => { const f = p.year > shiftAfter; s += `<circle cx="${X(p.year)}" cy="${Y(p.share)}" r="4" class="st ${f ? 'todo' : 'done'}" style="${f ? 'stroke:var(--accent)' : ''}"/><text x="${X(p.year)}" y="${py + ph + 16}" text-anchor="middle" style="font-size:9.5px">${esc(p.year)}</text>`; });
        const L = pts[pts.length - 1]; s += `<text x="${X(L.year) - 6}" y="${Y(L.share) - 8}" text-anchor="end" class="ink" style="font-size:11px">${esc(L.share)}, year may be shifted</text>`;
      }
    }
    if (cur === 5) {
      const lab = ['share of land', 'years kept', 'seed identity', 'impact'];
      lab.forEach((l, i) => s += `<path d="M${sx(5)} 30 L${300 + i * 0} ${y0 + 6 + i * 36}" class="wire dash"/><rect x="300" y="${y0 - 6 + i * 36}" width="200" height="26" class="box" style="stroke-dasharray:3 2"/><text x="310" y="${y0 + 11 + i * 36}" class="ink">${esc(l)}: not known</text>`);
      s += `<text x="20" y="${y0 + 10}">Nothing here is filled in.</text>`;
    }
    host.innerHTML = s + '</svg>';
  }
  draw();
  const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { const i = +e.target.dataset.i; if (i !== cur) { cur = i; draw(); } } }); }, {rootMargin: '-45% 0px -50% 0px'});
  $$('#steps .step').forEach(el => io.observe(el));
};

// ---------- boot ----------
async function boot() {
  try {
    const [t1, t2, hd] = await Promise.all([fetch('content/text.md').then(r => r.text()), fetch('content/story.md').then(r => r.text()), SB.json('headline.json')]);
    parseBlocks(t1); parseBlocks(t2); H = hd.numbers;
    SB.config = await SB.json('config.json').catch(() => ({PUBLISH_STOCKTAKE: false}));
    $$('[data-t]').forEach(e => e.innerHTML = SB.Ti(e.dataset.t));
    { const t = SB.Ti('site-title').trim(), d = $('.draft'); if (d && t && d.innerHTML.trim().startsWith(t)) d.innerHTML = d.innerHTML.trim().slice(t.length).replace(/^[.\s]+/, ''); }
    $('#footer').innerHTML = `<p>${SB.Ti('site-footer')}</p><p>${SB.Ti('notice-draft')}</p>`;
    $('#loading').remove();
    addEventListener('hashchange', route);
    await route();
  } catch (e) {
    console.error(e);
    $('#loading').textContent = 'The data files could not be loaded. Serve this folder over http (for example python -m http.server) rather than opening the file directly.';
  }
}
SB.boot = boot;
document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 0));
})();
