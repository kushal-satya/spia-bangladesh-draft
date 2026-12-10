/* Agricultural innovations in Bangladesh, working draft: core (loading, text blocks, shared chart pieces, routing, the
   guided story and boot). Home is in home.js and Rice in rice.js (revision of 9 December 2026).
   Words come from content/text.md and content/story.md; every number in them is a {{placeholder}} resolved from
   data/headline.json (built by analysis/06_site_data.R, which records the script line for each). Charts read
   data/*.json and data/reach.csv. No external requests. Imported text is escaped; only http(s) and #hash links are
   rendered. Other pages live in home.js, rice.js, pages.js and explore.js and register themselves on window.SB. */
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
  return `<a class="hn" href="#num:${esc(id)}" title="${esc(title)}" aria-label="${esc(v)}, open its source">${esc(v)}</a>`;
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
// a text.md block whose {name} tokens are values the page computes at run time from a data file (for example the
// homepage count of innovations with any estimate, read from universe.json); values are escaped
SB.tpl = (id, vals) => inline(B(id).replace(/\s*\n\s*/g, ' ')).replace(/\{([a-z_]+)\}/g, (m, k) => k in vals ? esc(vals[k]) : m);

// ---------- small shared pieces ----------
SB.NOTICE = () => `<p class="st-note">${SB.Ti('notice-stocktake')}</p>`;
SB.LINK = {'Team classification': 'm-team', 'Proposed (to verify)': 'm-prop', 'None identified': 'm-none'};  // m-none is the dashed "unknown" outline (tokens.css ev-unknown)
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
    if (o.ref != null) h += `<span class="ref" style="left:${X(o.ref)}" aria-hidden="true"></span>`;   // a reference line, e.g. no effect
    // every mark and its value label carry the same data-m index, so a browser check can confirm that each label sits at its
    // own mark (final review, issue 5: labels printed beside the other year's mark)
    r.marks.forEach((m, mi) => {
      // a range (revision of 9 Dec 2026, D31): a band from range[0] to range[1] with end labels outside it, no point mark
      if (m.range) {
        h += `<span class="rng" style="left:${X(m.range[0])};width:calc(${X(m.range[1])} - ${X(m.range[0])})" title="${esc(m.tip || '')}" role="img" aria-label="${esc(m.tip || '')}"></span>`;
        if (m.labLo) h += `<span class="vl" style="left:calc(${X(m.range[0])} - 6px);transform:translate(-100%,-50%)">${m.labLo}</span>`;
        if (m.labHi) h += `<span class="vl" style="left:calc(${X(m.range[1])} + 6px)">${m.labHi}</span>`;
        return;
      }
      if (m.ci) h += `<span class="ci" style="left:${X(m.ci[0])};width:calc(${X(m.ci[1])} - ${X(m.ci[0])})" title="${esc(m.ciTip || '')}"></span>`;
      if (m.bar) h += `<span class="bar" data-m="${mi}" style="left:0;width:${X(m.v)}" title="${esc(m.tip || '')}"></span>`;
      else h += `<span class="dot ${m.cls || ''}" data-m="${mi}" style="left:${X(m.v)}" title="${esc(m.tip || '')}" role="img" aria-label="${esc(m.tip || '')}"></span>`;
      const f = (m.v - lo) / (hi - lo);
      // labLeft puts the label before the mark, so two marks close together never print over each other; labX (a value) moves
      // the label's anchor, e.g. past a confidence interval of the same mark
      if (m.lab && m.labLeft) h += `<span class="vl" data-m="${mi}" style="left:calc(${X(m.labX != null ? m.labX : m.ci ? Math.min(m.v, m.ci[0]) : m.v)} - ${m.ci ? 6 : 10}px);transform:translate(-100%,-50%)">${m.lab}</span>`;
      else if (m.lab && (m.labIn || (m.bar && f > 0.72))) h +=   // a long bar carries its label inside, so it never runs into the right column
        `<span class="vl in" data-m="${mi}" style="left:calc(${X(m.v)} - 6px);transform:translate(-100%,-50%);color:var(--bg)">${m.lab}</span>`;
      else if (m.lab) h += `<span class="vl" data-m="${mi}" style="left:calc(${X(m.labX != null ? m.labX : m.ci ? Math.max(m.v, m.ci[1]) : m.v)} + ${m.bar || m.ci ? 6 : 10}px)${m.labUp ? ';top:4px;transform:none' : ''}">${m.lab}</span>`;
    });
    h += `</div><div class="rv">${r.right || ''}</div>`;
  }
  const ticks = o.ticks || [lo, (lo + hi) / 2, hi];
  h += `<div></div><div class="axis">${ticks.map(t => `<span style="left:${X(t)}">${esc(o.fmt ? o.fmt(t) : nf(t, 0))}</span>`).join('')}</div><div></div>`;
  h += `<div></div><div class="axl">${esc(o.axis || '')}</div><div></div></div>`;
  return h;
};
SB.niceMax = v => { const p = Math.pow(10, Math.floor(Math.log10(v || 1))); for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p; return 10 * p; };

// ---------- lead visual (revision of 10 December 2026, PI: "make sure to have it visual first thing, neat helpful viz") ----------
// Every page opens with its plain question, a one- or two-sentence answer and one small chart that answers the question at a
// glance, side by side from 1000px (text 4 parts, chart 8 parts), stacked on phones (question and answer first). The detailed
// chart follows directly below. o: {id, kicker, q, a, more, title, plot, note, src, table, tableLabel}; all HTML already escaped.
SB.lead = o => `<div class="block first page-op lead" id="${o.id}">
  <div class="lead-t">${o.kicker ? `<p class="op-kicker">${o.kicker}</p>` : ''}<h1 class="op-q">${o.q}</h1>${o.a || o.aId ? `<p class="op-a"${o.aId ? ` id="${o.aId}"` : ''}>${o.a || ''}</p>` : ''}${o.more || ''}</div>
  <figure class="lead-v" data-lead-viz><h3 class="lead-h">${o.title}</h3><div class="lead-plot" id="${o.plot}"></div>${o.note ? `<p class="lead-note">${o.note}</p>` : ''}${o.src ? `<p class="lead-src">${o.src}</p>` : ''}${o.table ? `<details class="alt"><summary>${esc(o.tableLabel || 'Table of the values in this chart')}</summary><div class="tw">${o.table}</div></details>` : ''}</figure>
</div>`;
// text width in the page font, for placing SVG labels (a canvas measure, not a guess)
const tctx = document.createElement('canvas').getContext('2d');
SB.textW = (s, px, w) => { tctx.font = `${w || 400} ${px || 12}px ${getComputedStyle(document.body).fontFamily}`; return tctx.measureText(String(s)).width; };
SB.wrapText = (s, px, maxW, w) => { const out = []; let cur = ''; String(s).split(/\s+/).forEach(word => { const t = cur ? cur + ' ' + word : word; if (cur && SB.textW(t, px, w) > maxW) { out.push(cur); cur = word; } else cur = t; }); if (cur) out.push(cur); return out; };
// SVG bar rows for the lead charts. rows: [{key, keySub, v, lab, cls, hollow, missing, note, tip, data, gapBefore}]; opts {max, track,
// ticks, fmt, axis, lw, onClick}. A row with missing text is drawn as an empty dashed outline with the text inside: missing evidence
// never looks like a measured zero. Labels are placed after the bar end, or inside a long bar; nothing needs a legend.
SB.leadBars = function (host, rows, o) {
  o = o || {};
  const draw = () => {
    const W = Math.max(260, host.clientWidth || 600), phone = W < 560, F = 12.5;
    const lw = phone ? 0 : Math.min(o.lw || 210, Math.round(W * 0.32)), x0 = lw ? lw + 14 : 0, tw = W - x0;
    const bh = o.bh || 18, X = v => Math.max(0, v) / o.max * tw;
    let y = 0, s = '';
    rows.forEach((r, i) => {
      if (r.gapBefore && i) y += o.grpGap || 10;
      const keyL = phone ? [].concat(r.key ? [[r.key, 'lb-key']] : [], r.keySub ? SB.wrapText(r.keySub, 12, W).map(t => [t, 'lb-sub']) : []) : [];
      keyL.forEach(([t, c]) => { y += 15; s += `<text x="0" y="${y - 3}" class="${c}">${esc(t)}</text>`; });
      if (keyL.length) y += 3;
      const missL = r.missing ? SB.wrapText(r.missing, 12, tw - 16) : [];
      const h = r.missing ? Math.max(bh, missL.length * 15 + 6) : bh;
      // on a wide screen the label sits left of the bar; the row is as tall as its label lines, the bar centred on them
      const subL = !phone && r.keySub ? SB.wrapText(r.keySub, 12, lw) : [], nL = phone ? 0 : (r.key ? 1 : 0) + subL.length;
      const pad = Math.max(0, (nL * 15 + 2 - h) / 2); y += pad;
      const cy = y + h / 2;
      if (nL) {
        const top = cy - (nL * 15) / 2 + 11;
        let k = 0;
        if (r.key) s += `<text x="0" y="${top}" class="lb-key">${esc(r.key)}</text>`, k++;
        subL.forEach(t => { s += `<text x="0" y="${top + k * 15}" class="lb-sub">${esc(t)}</text>`; k++; });
      }
      const g = r.data != null ? ` data-k="${esc(r.data)}" class="lb-row${o.onClick ? ' lb-click' : ''}"` : '';
      s += `<g${g}>${r.tip ? `<title>${esc(r.tip)}</title>` : ''}`;
      if (r.missing) {
        s += `<rect x="${x0 + .5}" y="${y + .5}" width="${tw - 1}" height="${h - 1}" class="lb-miss"/>`;
        missL.forEach((t, k) => { s += `<text x="${x0 + 8}" y="${y + 15 + k * 15}" class="lb-misst">${esc(t)}</text>`; });
      } else {
        if (o.track) s += `<rect x="${x0}" y="${y}" width="${tw}" height="${h}" class="lb-track"/>`;
        else if (o.onClick) s += `<rect x="${x0}" y="${y}" width="${tw}" height="${h}" class="lb-hit"/>`;
        const bw = Math.max(r.v > 0 ? 1.5 : 0, X(r.v));
        s += r.hollow ? `<rect x="${x0 + .7}" y="${y + .7}" width="${Math.max(0, bw - 1.4)}" height="${h - 1.4}" class="lb-bar lb-${r.cls || 'meas'} lb-hollow"/>`
          : `<rect x="${x0}" y="${y}" width="${bw}" height="${h}" class="lb-bar lb-${r.cls || 'meas'}"/>`;
        if (r.lab) { const lwid = SB.textW(r.lab, F, 650), inside = x0 + bw + 6 + lwid > W && bw > lwid + 14;
          s += inside ? `<text x="${x0 + bw - 6}" y="${cy + 4.5}" text-anchor="end" class="lb-val${r.hollow ? '' : ' inv'}">${esc(r.lab)}</text>`
            : `<text x="${Math.min(x0 + bw + 6, W - lwid)}" y="${cy + 4.5}" class="lb-val">${esc(r.lab)}</text>`; }
      }
      s += '</g>';
      y += h + pad;
      if (r.note) SB.wrapText(r.note, 12, tw).forEach(t => { y += 15; s += `<text x="${x0}" y="${y - 2}" class="lb-note">${esc(t)}</text>`; });
      y += o.rowGap != null ? o.rowGap : 7;
    });
    if (o.ticks) { y += 4; s += `<line x1="${x0}" x2="${W}" y1="${y - 6}" y2="${y - 6}" class="lb-axis"/>`;
      o.ticks.forEach((t, k) => { const x = x0 + X(t); s += `<text x="${x}" y="${y + 9}" text-anchor="${k === 0 ? 'start' : k === o.ticks.length - 1 ? 'end' : 'middle'}" class="lb-tick">${esc(o.fmt ? o.fmt(t) : nf(t, 0))}</text>`; });
      y += 14; if (o.axis) SB.wrapText(o.axis, 12, tw).forEach(t => { y += 15; s += `<text x="${x0}" y="${y}" class="lb-tick">${esc(t)}</text>`; }); }
    host.innerHTML = `<svg class="lbars" width="${W}" height="${Math.ceil(y + 2)}" role="img" aria-label="${esc(o.aria || 'Bar chart; the table below has the values')}">${s}</svg>`;
    if (o.onClick) $$('g[data-k]', host).forEach(gg => { gg.setAttribute('tabindex', '0'); gg.setAttribute('role', 'button'); gg.addEventListener('click', () => o.onClick(gg.dataset.k)); gg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); o.onClick(gg.dataset.k); } }); });
  };
  draw(); let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(draw, 40); }).observe(host);
};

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

// phone tab row: fade the edge that has more tabs beyond it, so the reader can see the row scrolls (style.css .more-l, .more-r)
function navEdges() {
  const row = $('#tabs'), nav = row && row.parentElement; if (!nav) return;
  const over = row.scrollWidth > row.clientWidth + 1;
  nav.classList.toggle('more-l', over && row.scrollLeft > 2);
  nav.classList.toggle('more-r', over && row.scrollLeft + row.clientWidth < row.scrollWidth - 2);
  if (!row.dataset.edges) { row.dataset.edges = '1'; row.addEventListener('scroll', navEdges, {passive: true}); addEventListener('resize', navEdges); }
}
// ---------- page frame (revision cycle 4, PI: "why so much empty space and bad UI/UX") ----------
// Run once per page after it is built. (1) The page's opening block gets a two-column head on wide screens: the kicker and
// question (or title) on the left, the answer and introduction on the right, so the right half is not left empty; whatever
// follows (the lead chart) runs full width below. (2) Three definitions (release, adoption, CGIAR link) are reachable from
// the top of every page. (3) A row of in-page links to the page's sections, sticky under the tabs above 900px.
const SEC_LABEL = {
  'home-stages': 'Stage by stage', 'home-found': 'What we found', 'home-map': 'Evidence map', 'home-unknown': 'What we do not know', 'home-defs': 'Definitions',
  'rice-timeline': 'Every variety', 'fish-twobases': 'Two bases', 'mech-machines': 'All machines', 'policies-status': 'By status', 'evidence-grades-chart': 'Grades',
  'rice-lifecycles': 'Lifecycles', 'rice-concentration': 'Concentration', 'rice-share': 'CGIAR share', 'rice-breadth': 'Breadth', 'rice-released': 'Released',
  'rice-link': 'CGIAR link', 'rice-area': 'Other area sources', 'rice-pedigree': 'Pedigree', 'rice-story': 'From cross to farm', 'rice-bothways': 'Over or under?',
  'rice-depth': 'Not yet measured', 'rice-list': 'All varieties',
  'fish-strains': 'Released', 'fish-levels-block': 'Hatchery to household', 'fish-gift-g3': 'Breadth', 'fish-ponds': 'Ponds by round', 'fish-transitions': 'Started, kept, stopped',
  'fish-link': 'CGIAR link', 'fish-depth': 'Not yet measured', 'fish-bothways': 'Over or under?',
  'other-breadth': 'Farm use', 'other-link': 'CGIAR link', 'other-depth': 'Not yet measured',
  'mech-awd': 'AWD', 'mech-afp': 'Axial flow pumps', 'mech-dissemination': 'Dissemination', 'mech-nrm': 'Other practices', 'mech-bothways': 'Over or under?', 'mech-depth': 'Not yet measured',
  'policies-bothways': 'Over or under?', 'policies-list': 'All policy rows',
  'explore-list': 'The list', 'explore-summaries': 'Summaries', 'explore-traits': 'Adoption and traits', 'explore-workshop': 'Workshop', 'explore-about': 'About our list',
  'def-grades': 'Grades', 'evidence-ledger': 'Ledger', 'evidence-impact': 'Causal studies', 'evidence-headline': 'Every number', 'evidence-reproduction': 'Reproducing SPIA',
  'evidence-reconcile': 'Why 64 and 889', 'evidence-methods': 'Rules', 'evidence-defs': 'Definitions', 'evidence-downloads': 'Downloads'};
const shortLabel = t => { t = String(t || '').split(/[:?]/)[0].trim(); if (t.length <= 34) return t; const c = t.slice(0, 32); return c.slice(0, c.lastIndexOf(' ')) + '…'; };
SB.defsTop = () => `<details class="defs-top"><summary>${esc(SB.Tp('defs-top-summary'))}</summary><dl>${['def-release', 'def-adoption', 'def-cgiar-link'].map(k =>
  `<dt>${esc({'def-release': 'Release', 'def-adoption': 'Adoption', 'def-cgiar-link': 'CGIAR link'}[k])}</dt><dd>${SB.Ti(k)}</dd>`).join('')}</dl><p class="small"><a href="#evidence-defs">All definitions</a></p></details>`;
function pageFrame(sec, view) {
  if (!sec || sec.dataset.framed) return; sec.dataset.framed = '1';
  const first = sec.querySelector(':scope > .block');
  if (!first) return;
  const lead = first.classList.contains('lead');
  // a lead page (revision of 10 December 2026) keeps its question, answer and chart side by side; the definitions go under the answer
  if (lead) { if (view !== 'evidence') first.querySelector('.lead-t').insertAdjacentHTML('beforeend', SB.defsTop()); }
  else if (!first.classList.contains('opener')) {
    const ph = document.createElement('div'), L = document.createElement('div'), R = document.createElement('div');
    ph.className = 'ph'; L.className = 'ph-l'; R.className = 'ph-r';
    const titleOnly = !first.querySelector(':scope > .op-q');   // a page titled by name, not by a question: its answer sits under the title
    for (const k of [...first.children]) {
      if (k.matches('.op-kicker, h1') || (titleOnly && k.matches('.answer'))) L.appendChild(k);
      else if (k.matches('p, .prose, .st-note') && !k.querySelector('svg, figure')) R.appendChild(k);
      else break;
    }
    if (view !== 'evidence') R.insertAdjacentHTML('beforeend', SB.defsTop());
    ph.append(L, R); first.insertBefore(ph, first.firstChild);
  } else { const t = first.querySelector('.op-text'); if (t) t.insertAdjacentHTML('beforeend', SB.defsTop()); }
  const blocks = [...sec.querySelectorAll(':scope > .block[id]')].filter(b => b !== first && (SEC_LABEL[b.id] || b.querySelector(':scope > h2')));
  if (blocks.length < 2) return;
  const nav = document.createElement('nav'); nav.className = 'sec-index'; nav.setAttribute('aria-label', 'On this page');
  nav.innerHTML = `<div class="wrap-in"><span class="si-h">On this page</span>${blocks.map(b => `<a href="#${esc(b.id)}" data-sec="${esc(b.id)}">${esc(SEC_LABEL[b.id] || shortLabel(b.querySelector(':scope > h2').innerText))}</a>`).join('')}</div>`;
  // Home: under "Start here"; a lead page: under its lead chart, so the row never pushes the chart below the first screen
  if (view === 'home') (sec.querySelector(':scope > .home-start') || first).insertAdjacentElement('afterend', nav);
  else if (lead) first.insertAdjacentElement('afterend', nav);
  else { nav.classList.add('top'); first.insertAdjacentElement('beforebegin', nav); }
  nav.addEventListener('click', e => { const a = e.target.closest('a[data-sec]'); if (!a) return; e.preventDefault();
    const t = document.getElementById(a.dataset.sec); if (!t) return; const d = t.querySelector(':scope > details'); if (d && !d.open && t.id.endsWith('-defs')) d.open = true;
    t.scrollIntoView(); if (/^(rice|home|fish|other|mech|explore|evidence)-[\w-]+$/.test(t.id)) history.replaceState(null, '', '#' + t.id); });
}

// ---------- routing ----------
const VIEWS = ['home', 'rice', 'fish', 'other', 'mech', 'policies', 'explore', 'evidence'];
const built = {};
async function show(view, param) {
  if (!VIEWS.includes(view)) view = 'home';
  $$('section.view').forEach(s => s.classList.toggle('on', s.dataset.view === view));
  $$('#tabs a').forEach(a => { if (a.dataset.v === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  // phone: the tabs are one scrolling row (style.css, D27); keep the current tab in sight without moving the page
  const cur = $('#tabs a[aria-current="page"]'), row = $('#tabs');
  if (cur && row && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, cur.offsetLeft - row.offsetLeft - (row.clientWidth - cur.offsetWidth) / 2);
  navEdges();
  const sec = $('#v-' + view);
  if (!built[view] && SB.pages[view]) { built[view] = SB.pages[view](sec).catch(err => { console.error(err); sec.insertAdjacentHTML('beforeend', `<p class="small">This view could not be built: ${esc(err.message)}</p>`); }); }
  await built[view];
  pageFrame(sec, view);
  const t = {home: '', rice: 'Rice', fish: 'Fish', other: 'Other crops', mech: 'Mechanization and practices', policies: 'Policies', explore: 'Explore all', evidence: 'Evidence'}[view];
  document.title = (t ? t + ', ' : '') + SB.Tp('site-title') + ', working draft';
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
  if ((m = h.match(/^(rice|home|fish|other|mech|policies|explore|evidence)-([\w-]+)$/))) { await show(m[1]); const t = document.getElementById(h); if (t) {
    // charts above the target finish drawing after the first jump and push it down; land again once layout has settled, unless
    // the reader has scrolled meanwhile (final review: the breeder's link landed below the pedigree)
    t.scrollIntoView(); const y0 = scrollY; setTimeout(() => { if (Math.abs(scrollY - y0) < 4) t.scrollIntoView(); }, 450); } return; }
  const v = h || 'home';
  await show(v);
  if (VIEWS.includes(v)) scrollTo({top: 0});
}
SB.route = route;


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
    // under the cross mark, clear of the station labels at the top (it collided with "Trials" and "Seed Board" there)
    s += `<text x="236" y="174" >backcrossed to BRRI dhan29</text>`;
    s += `<path d="M252 132 L300 132" class="wire"/><rect x="300" y="110" width="240" height="44" class="box${named ? ' solid' : ''}"/>`;
    s += named ? `<text x="420" y="130" text-anchor="middle" class="inv" style="font-weight:650">BRRI dhan89</text><text x="420" y="146" text-anchor="middle" class="inv">${P('STORY_BREEDING_LINE')}</text>`
      : `<text x="420" y="136" text-anchor="middle" class="ink">${P('STORY_BREEDING_LINE')}</text>`;
    if (cur >= 1) s += `<text x="20" y="202">IRRI genebank (CGIAR), IRGC ${P('STORY_IRGC')}</text><path d="M170 175 L300 210" class="wire"/><text x="304" y="214" class="ink">CGIAR parent (register code ${P('STORY_REG_CODE')})</text>`;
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
      tags.forEach(([l, id], i) => s += `<path d="M${330 + i * 75} 154 L${330 + i * 75} 172" class="wire"/><rect x="${300 + i * 75}" y="172" width="70" height="34" class="box"/><text x="${335 + i * 75}" y="186" text-anchor="middle" style="font-size:11px">${esc(l)}</text><text x="${335 + i * 75}" y="200" text-anchor="middle" class="ink">${P(id)}</text>`);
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
        const L = pts[pts.length - 1]; s += `<text x="${X(L.year) - 6}" y="${Y(L.share) - 8}" text-anchor="end" class="ink">${esc(L.share)}, year may be shifted</text>`;
      }
    }
    if (cur === 5) {
      const lab = ['share of land', 'years kept', 'seed identity', 'impact'];
      lab.forEach((l, i) => s += `<path d="M${sx(5)} 30 L${300 + i * 0} ${y0 + 6 + i * 36}" class="wire dash"/><rect x="300" y="${y0 - 6 + i * 36}" width="200" height="26" class="box" style="stroke-dasharray:3 2"/><text x="310" y="${y0 + 11 + i * 36}" class="ink">${esc(l)}: not known</text>`);
      s += `<text x="20" y="${y0 + 10}">Nothing here is filled in.</text>`;
    }
    host.innerHTML = s + '</svg>';
  }
  // phone: no sticky drawing; each step gets its own small static drawing above its text, drawn at phone width so every
  // label is 12px on screen (the 560-wide drawing shrank its labels to under 8px)
  function phoneSvg(c) {
    const W = 340, named = c >= 3;
    let s = '', y = 0;
    s += `<rect x="0" y="0" width="150" height="34" class="box${c >= 1 ? ' solid' : ''}"/><text x="75" y="21" text-anchor="middle" class="${c >= 1 ? 'inv' : 'ink'}">BRRI dhan29</text>`;
    s += `<rect x="190" y="0" width="150" height="34" class="box${c >= 1 ? ' out' : ''}"/><text x="265" y="21" text-anchor="middle" class="ink" font-style="italic">Oryza rufipogon</text>`;
    s += `<path d="M75 34 L170 62 M265 34 L170 62" class="wire"/><text x="164" y="76" class="ink" style="font-size:16px">×</text><text x="184" y="74">backcrossed to BRRI dhan29</text>`;
    s += `<path d="M170 80 L170 92" class="wire"/><rect x="0" y="92" width="${W}" height="40" class="box${named ? ' solid' : ''}"/>`;
    s += named ? `<text x="170" y="109" text-anchor="middle" class="inv" style="font-weight:650">BRRI dhan89</text><text x="170" y="125" text-anchor="middle" class="inv">${P('STORY_BREEDING_LINE')}</text>`
      : `<text x="170" y="116" text-anchor="middle" class="ink">${P('STORY_BREEDING_LINE')}</text>`;
    y = 150;
    if (c >= 1) { s += `<text x="0" y="${y}">IRRI genebank (CGIAR), IRGC ${P('STORY_IRGC')}</text><text x="0" y="${y + 17}" class="ink">CGIAR parent (register code ${P('STORY_REG_CODE')})</text>`; y += 34; }
    y += 14;
    const line = (t, cls) => { s += `<text x="0" y="${y}"${cls ? ` class="${cls}"` : ''}>${t}</text>`; y += 17; };
    if (c === 0) { line('The cross: a popular Boro variety and a wild rice.'); line('The result carries a breeding line code until'); line('it is named.'); }
    if (c === 1) { line('A documented link to a CGIAR genebank, not proof'); line('that CGIAR caused the variety or its use.'); }
    if (c === 2) {
      const n = +hv('STORY_VCU_SITES') || 0, pitch = Math.min(22, W / Math.max(1, n));
      for (let i = 0; i < n; i++) s += `<rect x="${i * pitch}" y="${y - 12}" width="${pitch * 0.64}" height="${pitch * 0.64}" class="box out"/>`;
      y += pitch; line(`${P('STORY_VCU_SITES')} trial sites`); line(`${P('STORY_YIELD')} t/ha (trial)`, 'ink'); line(`${P('STORY_DURATION')} days (trial)`, 'ink'); line('trial figures, not farm results');
    }
    if (c === 3) {
      const d0 = new Date(hv('STORY_APPROVAL_DATE')), d1 = new Date(hv('STORY_GAZETTE_DATE'));
      const span = 2 * 365.25 * 864e5, X = d => 10 + (d - d0) / span * 320, yl = y + 24;
      s += `<text x="${X(d0)}" y="${y}" class="ink">Board approval, ${P('STORY_APPROVAL_DATE')}</text><line x1="${X(d0)}" x2="${X(d0)}" y1="${y + 6}" y2="${yl}" class="wire" style="stroke:var(--ink)"/>`;
      s += `<line x1="10" x2="330" y1="${yl}" y2="${yl}" class="wire"/>`;
      [d0.getFullYear() + 1, d0.getFullYear() + 2].forEach(yr => { const xd = X(new Date(yr + '-01-01')); if (xd <= 330) s += `<line x1="${xd}" x2="${xd}" y1="${yl - 4}" y2="${yl + 4}" class="wire"/><text x="${xd}" y="${yl + 18}" text-anchor="middle">${yr}</text>`; });
      const xg = X(d1), anc = xg > 230 ? 'end' : xg < 110 ? 'start' : 'middle';
      s += `<line x1="${xg}" x2="${xg}" y1="${yl}" y2="${yl + 30}" class="wire" style="stroke:var(--ink)"/><text x="${xg}" y="${yl + 44}" text-anchor="${anc}" class="ink">Gazette, ${P('STORY_GAZETTE_DATE')}</text>`;
      y = yl + 66;
    }
    if (c === 4) {
      const tags = [['BIHS 2024, farmer', 'STORY_CODE_BIHS2024_FARMER'], ['BIHS 2024, DNA', 'STORY_CODE_BIHS2024_DNA'], ['MIXTAPE 2026', 'STORY_CODE_MIXTAPE']];
      tags.forEach(([l, id]) => { s += `<text x="0" y="${y}">${esc(l)}:</text><text x="150" y="${y}" class="ink">${P(id)}</text>`; y += 17; });
      y += 8; line(`DNA, households (grade A): ${P('STORY_DNA_SHARE')} percent`, 'ink');
      if (s89) {
        const pts = s89.points.filter(p => p.share != null), L = pts[pts.length - 1], F = pts[0];
        line('BRRI tables, Boro area share (grade C):');
        line(`${esc(F.share)} in ${esc(F.year)}; ${esc(L.share)} in ${esc(L.year)}${L.year > shiftAfter ? ', year may be shifted' : ''}`, 'ink');
        line('The two are never on one axis.');
      }
    }
    if (c === 5) {
      ['share of land', 'years kept', 'seed identity', 'impact'].forEach(l => { s += `<rect x="0" y="${y - 14}" width="230" height="22" class="box" style="stroke-dasharray:3 2"/><text x="8" y="${y + 1}" class="ink">${esc(l)}: not known</text>`; y += 28; });
      line('Nothing here is filled in.');
    }
    return `<svg viewBox="0 0 ${W} ${y}" width="${W}" height="${y}" role="img" aria-label="Drawing for step ${c + 1}: ${names[c]}">${s}</svg>`;
  }
  const mq = matchMedia('(max-width:700px)');
  function layout() {
    $$('#steps .sdraw').forEach(e => e.parentNode.removeChild(e));
    if (mq.matches) $$('#steps .step').forEach(el => el.insertAdjacentHTML('afterbegin', `<div class="sdraw">${phoneSvg(+el.dataset.i)}</div>`));
  }
  draw(); layout();
  if (mq.addEventListener) mq.addEventListener('change', layout);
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
    $('#footer').innerHTML = `<p>${SB.Ti('site-footer')}</p>`;   // the draft notice is shown once, in the header (critic, 9 Dec)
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
