/* window.VIZ.districtMap: survey-round small multiples on one ramp, hand-made SVG, no libraries.
   Agent D, 9 Dec 2026. Reads:
     geo   site/data/geo_districts.json   (analysis/13_geo_data.R)
     data  site/data/verified_waves.json  (analysis/14_verified_aggregates.R) or, until it exists,
           site/data/geo_indicators.json  (same schema: rounds -> national|division|district -> indicator ->
           {value, se, n, n_villages?, suppressed_reason, flags?}; indicator meta in data.indicators or data.meta.indicators)
   Rules kept: one ramp and one set of breaks for every round and both levels; missing or withheld cells are hatched and
   say why, never drawn as zero; division (the sampling stratum) is the default; districts are "indicative only";
   rounds are separate cross-sections, so the history chart draws no line between them; a table carries every value.
   Usage: VIZ.districtMap(el, {geo, data, indicator:'POND', level:'division', view:'map'|'dots', source:'...', caveat:'...'}) */
(function () {
  'use strict';
  const VIZ = window.VIZ = window.VIZ || {};
  const NS = 'http://www.w3.org/2000/svg';
  let UID = 0;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const flagsOf = c => (c && c.flags) ? [].concat(c.flags) : [];
  const fmt = (v, d = 1) => v == null || isNaN(v) ? '' : (+v).toFixed(d);
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs || {}) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const KX = Math.cos(23.7 * Math.PI / 180);

  function indMeta(data, id) {
    return (data.indicators || {})[id] || ((data.meta || {}).indicators || {})[id] || {id, label: id};
  }
  function roundsOf(data) { return (data.meta && data.meta.rounds) || Object.keys(data.rounds); }
  function cell(data, r, level, unit, ind) {
    const R = data.rounds[r]; if (!R) return null;
    if (level === 'national') return (R.national || {})[ind] || null;
    return ((R[level] || {})[unit] || {})[ind] || null;
  }
  function classOf(v, breaks) { let c = 0; for (const b of breaks) if (v >= b) c++; return Math.min(c, 5); }
  function rampLabels(breaks) {
    const b = breaks; const out = [`under ${b[0]}`];
    for (let i = 0; i < b.length - 1; i++) out.push(`${b[i]} to ${b[i + 1]}`);
    out.push(`${b[b.length - 1]} or more`); return out;
  }

  function bounds(geo) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const k in geo.districts) for (const poly of geo.districts[k].coords) for (const p of poly[0]) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    return {x0, x1, y0, y1};
  }
  function projector(bb, W) {
    const s = W / ((bb.x1 - bb.x0) * KX); const H = (bb.y1 - bb.y0) * s;
    return {W, H, f: p => [((p[0] - bb.x0) * KX * s).toFixed(1), ((bb.y1 - p[1]) * s).toFixed(1)]};
  }
  function pathOf(coords, pr) {
    let d = '';
    for (const poly of coords) for (const ring of poly) { d += 'M' + ring.map(p => pr.f(p).join(',')).join('L') + 'Z'; }
    return d;
  }


  /* Adapter: analysis/14_verified_aggregates.R writes level -> indicator -> round -> unit -> {share, se, n, reason,
     numerator_lt10}. Turn it into the rounds-first shape used here. idMap renames its ids to the ids used on the page;
     fallback (geo_indicators.json) supplies short labels where the verified file has none. Breaks are recomputed from
     division values with the same rule as analysis/13_geo_data.R. */
  VIZ.normalizeWaves = function (v, idMap, fallback) {
    if (v.rounds && !Array.isArray(v.rounds) && Object.values(v.rounds)[0] && Object.values(v.rounds)[0].national) return v;
    const I = Array.isArray(v.indicators) ? Object.fromEntries(v.indicators.map(i => [i.id, i])) : (v.indicators || {});
    const rounds = (Object.keys((v.meta && v.meta.rounds) || {}).length ? Object.keys(v.meta.rounds) : Object.keys(v.national[Object.keys(v.national)[0]])).slice().sort();
    const out = {meta: {rounds, built_by: (v.meta && v.meta.script) || 'verified_waves.json', source: 'verified_waves.json'}, indicators: {}, rounds: {}};
    rounds.forEach(r => { out.rounds[r] = {national: {}, division: {}, district: {}}; });
    const conv = c => {
      if (!c) return null;
      const o = {value: c.share == null ? null : c.share, se: c.se == null ? null : c.se, n: c.n, suppressed_reason: c.reason || c.suppressed || (c.share == null && c.numerator_lt10 ? 'fewer than 10 households' : null)};
      if (c.numerator_lt10) o.flags = ['fewer than 10 adopting households: very imprecise'];
      return o;
    };
    const steps = [0.5, 1, 2, 2.5, 5, 10, 15, 20];
    for (const [vid, id] of Object.entries(idMap)) {
      const meta = I[vid]; if (!meta || !v.national[vid]) continue;
      const fb = ((fallback || {}).indicators || {})[id] || {};
      const levels = ['national'].concat(['division', 'district'].filter(l => v[l] && v[l][vid]));
      let hi = 0;
      rounds.forEach(r => {
        out.rounds[r].national[id] = conv(v.national[vid][r]);
        ['division', 'district'].forEach(l => {
          const U = ((v[l] || {})[vid] || {})[r] || {};
          for (const u in U) { (out.rounds[r][l][u] = out.rounds[r][l][u] || {})[id] = conv(U[u]); if (l === 'division' && U[u].share != null) hi = Math.max(hi, U[u].share); }
        });
      });
      const ok = steps.filter(x => x * 5 <= hi); const st = ok.length ? Math.max(...ok) : 0.5;
      const def = meta.definition && typeof meta.definition === 'object' ? Object.entries(meta.definition).filter(([, t]) => t).map(([r, t]) => r + ': ' + t).join(' ') : meta.definition;
      out.indicators[id] = {id, source_id: vid, label: meta.label || fb.label || id, short: fb.short || meta.label || id, definition: def,
        denominator: meta.denominator, unit: 'percent of households', levels, rounds, breaks: [1, 2, 3, 4, 5].map(k => k * st),
        comparability: [meta.comparability_note].concat(Object.entries(meta.not_comparable || {}).map(([r, t]) => r + ': ' + t)).filter(Boolean),
        district_note: (v.meta && v.meta.district_note) || fb.district_note};
    }
    return out;
  };


  /* VIZ.roundDots: national value by round for a few indicators from verified_waves.json (raw shape), one small panel
     per group, dots with 95% intervals, no lines. Rounds flagged not comparable are hollow and say so. Used for
     measurement contrasts (e.g. rice hybrid by self-report vs by variety code). groups = [{title, ids:[...], note}] */
  VIZ.roundDots = function (root, v, groups) {
    root.classList.add('vz');
    const I = Array.isArray(v.indicators) ? Object.fromEntries(v.indicators.map(i => [i.id, i])) : v.indicators;
    const shade = ['var(--mx-ink)', 'var(--mx-teal)'];
    const W = 340, H = 170, L = 30, B = 30, T = 14;
    root.innerHTML = `<div class="vz-sm vz-rd">` + groups.map(g => {
      const rounds = Object.keys(v.national[g.ids[0]]).sort();
      let hi = 0; g.ids.forEach(id => rounds.forEach(r => { const c = v.national[id][r]; if (c && c.share != null) hi = Math.max(hi, c.share + 1.96 * (c.se || 0)); }));
      const max = Math.ceil(hi / 10) * 10, y = q => T + (H - T - B) * (1 - q / max), step = (W - L - 6) / rounds.length, x = j => L + step * (j + 0.5);
      let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:420px" role="img" aria-label="${esc(g.title)}; values in the table below">`;
      [0, max / 2, max].forEach(t => { s += `<line x1="${L}" x2="${W}" y1="${y(t)}" y2="${y(t)}" class="${t === 0 ? 'vz-base' : 'vz-grid'}"></line><text x="${L - 5}" y="${y(t) + 4}" text-anchor="end">${t}</text>`; });
      rounds.forEach((r, j) => {
        s += `<text x="${x(j)}" y="${H - 12}" text-anchor="middle" style="font-size:12px">${esc(r)}</text>`;
        g.ids.forEach((id, k) => {
          const c = v.national[id][r], dx = (k - (g.ids.length - 1) / 2) * 9, nc = ((I[id] || {}).not_comparable || {})[r];
          // a suppressed cell is written out, never drawn as a mark and never as zero
          if (c && c.share == null && (c.suppressed || c.reason || c.numerator_lt10)) { s += `<text transform="translate(${x(j) + dx + 4},${y(0) - 4}) rotate(-90)" class="vz-na" style="font-size:12px">fewer than 10 households</text>`; return; }
          if (!c || c.share == null) return;
          s += `<line x1="${x(j) + dx}" x2="${x(j) + dx}" y1="${y(Math.max(0, c.share - 1.96 * (c.se || 0)))}" y2="${y(c.share + 1.96 * (c.se || 0))}" style="stroke:${shade[k]};stroke-width:1.2"></line>`;
          s += `<circle cx="${x(j) + dx}" cy="${y(c.share)}" r="4" style="${nc ? `fill:var(--mx-bg);stroke:${shade[k]};stroke-width:1.6` : `fill:${shade[k]}`}"><title>${esc((I[id] || {}).label || id)}, ${r}: ${fmt(c.share)}%${nc ? '. Not comparable: ' + nc : ''}</title></circle>`;
          if (j === rounds.length - 1 || (g.label_all)) s += `<text x="${x(j) + dx + (k ? 7 : -7)}" y="${y(c.share) + 4}" text-anchor="${k ? 'start' : 'end'}" class="vz-lab vz-halo" style="font-size:12px">${fmt(c.share, 1)}</text>`;
        });
      });
      s += '</svg>';
      const key = g.ids.length > 1 ? `<ul class="mx-key">${g.ids.map((id, k) => `<li><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="4" style="fill:${shade[k]}"></circle></svg>${esc(g.names ? g.names[k] : (I[id] || {}).label)}</li>`).join('')}</ul>` : '';
      const rows = g.ids.map(id => `<tr><td>${esc((I[id] || {}).label || id)}</td>${rounds.map(r => { const c = v.national[id][r]; const nc = ((I[id] || {}).not_comparable || {})[r]; return `<td class="r">${c && c.share != null ? fmt(c.share) + ` <span class="vz-na">± ${fmt(1.96 * (c.se || 0))} (n ${c.n})</span>` : '<span class="vz-na">no estimate</span>'}${nc ? `<br><span class="vz-flag">${esc(nc)}</span>` : ''}</td>`; }).join('')}</tr>`).join('');
      return `<figure style="margin:0;min-width:0"><h4 style="font-size:14px;margin:0 0 2px">${esc(g.title)}</h4>${key}${s}<p class="vz-note">Hollow: round flagged not comparable. ${esc(g.note || '')}</p>
        <details class="vz-alt"><summary>Table</summary><div class="vz-tw"><table><thead><tr><th>Indicator</th>${rounds.map(r => `<th class="r">${esc(r)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></details></figure>`;
    }).join('') + `</div><p class="vz-src">Source: site/data/verified_waves.json (analysis/14_verified_aggregates.R); denominators: frame households growing rice in the season.</p>`;
  };

  VIZ.districtMap = function (root, opt) {
    const geo = opt.geo, data = opt.data;
    const S = {indicator: opt.indicator || 'POND', level: opt.level || 'division', view: opt.view || 'map', sel: null};
    const uid = 'vzdm' + (++UID);
    const bb = bounds(geo);
    const rounds = opt.rounds || roundsOf(data);
    root.classList.add('vz', 'vz-dm');
    root.innerHTML = '';

    // shared defs: hatch (no estimate) and stipple (indicative, very few adopters)
    const defs = el('svg', {width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute'}, root);
    const d0 = el('defs', {}, defs);
    const ph = el('pattern', {id: uid + '-hatch', patternUnits: 'userSpaceOnUse', width: 4, height: 4, patternTransform: 'rotate(45)'}, d0);
    el('rect', {width: 4, height: 4, style: 'fill:var(--mx-map-nodata)'}, ph);
    el('line', {x1: 0, y1: 0, x2: 0, y2: 4, style: 'stroke:var(--mx-hatch);stroke-width:1.3'}, ph);
    const pd = el('pattern', {id: uid + '-dots', patternUnits: 'userSpaceOnUse', width: 4, height: 4}, d0);
    el('circle', {cx: 2, cy: 2, r: 0.9, style: 'fill:var(--mx-bg)'}, pd);

    const ctr = document.createElement('div'); ctr.className = 'vz-row'; root.appendChild(ctr);
    const key = document.createElement('div'); root.appendChild(key);
    const body = document.createElement('div'); root.appendChild(body);
    const det = document.createElement('div'); det.className = 'vz-detail'; root.appendChild(det);
    const alt = document.createElement('details'); alt.className = 'vz-alt'; root.appendChild(alt);
    const foot = document.createElement('div'); root.appendChild(foot);
    const tip = document.createElement('div'); tip.className = 'vz-tip'; tip.hidden = true; root.appendChild(tip);

    function meta() { return indMeta(data, S.indicator); }
    function levels() { return meta().levels || ['national', 'division', 'district']; }
    function units() {
      if (S.level === 'division') return Object.keys(geo.divisions).sort();
      return Object.keys(geo.districts).sort((a, b) => geo.districts[a].name.localeCompare(geo.districts[b].name));
    }
    function uname(u) { return S.level === 'division' ? u : (geo.districts[u] ? geo.districts[u].name : u); }

    function controls() {
      const canDist = levels().includes('district') && opt.allowDistrict !== false;
      ctr.innerHTML = '';
      const seg = document.createElement('div'); seg.className = 'vz-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Geographic level');
      [['division', 'Division (sampling stratum)'], ['district', 'District (indicative only)']].forEach(([v, t]) => {
        if (v === 'district' && !canDist) return;
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', String(S.level === v));
        b.onclick = () => { S.level = v; S.sel = null; render(); }; seg.appendChild(b);
      });
      if (canDist) ctr.appendChild(seg);
      const lab = document.createElement('label'); lab.className = 'vz-l';
      lab.innerHTML = `<span>Show the history of one ${S.level}</span>`;
      const sel = document.createElement('select'); sel.className = 'vz-pick';
      sel.innerHTML = `<option value="">Choose a ${S.level}</option>` + units().map(u => `<option value="${esc(u)}"${u === S.sel ? ' selected' : ''}>${esc(uname(u))}</option>`).join('');
      sel.onchange = () => select(sel.value || null);
      lab.appendChild(sel); ctr.appendChild(lab);
    }

    function legend(m) {
      // six boxes, numbers at the boundaries between them (no "x to y" strings to collide)
      const bw = 38, b = m.breaks;
      let r = `<svg width="${bw * 6 + 30}" height="30" aria-hidden="true">`;
      for (let i = 0; i < 6; i++) r += `<rect x="${i * bw}" y="2" width="${bw}" height="11" style="fill:var(--mx-seq-${i + 1})"></rect>`;
      b.forEach((v, i) => { r += `<line x1="${(i + 1) * bw}" x2="${(i + 1) * bw}" y1="2" y2="17" style="stroke:var(--mx-ink-3)"></line><text x="${(i + 1) * bw}" y="28" text-anchor="middle">${v}</text>`; });
      r += `<text x="0" y="28">0</text></svg>`;
      const lb = rampLabels(b);
      key.innerHTML = `<p class="vz-legend-title">${esc(m.short || m.label)}, ${esc(m.unit || 'percent of households')}. Same classes in every round.</p>
        <ul class="mx-key"><li aria-label="colour classes: ${esc(lb.join(', '))}">${r}</li>
        <li><span class="sw sw-hatch" aria-hidden="true"></span>No estimate: fewer than 10 households, 1 to 9 adopters, or not sampled</li>
        ${S.level === 'district' && anyFlag() ? '<li><span class="sw sw-dots" aria-hidden="true"></span>From 1 or 2 sample villages: very imprecise</li>' : ''}</ul>`;
    }

    function anyFlag() { return rounds.some(r => Object.keys(geo.districts).some(u => isFlagged(cell(data, r, 'district', u, S.indicator)))); }
    function fillFor(c, m) {
      if (!c || c.value == null) return `url(#${uid}-hatch)`;
      return `var(--mx-seq-${classOf(c.value, m.breaks) + 1})`;
    }
    function isFlagged(c) { return c && c.value != null && flagsOf(c).some(f => /village/.test(f)); }

    function mapPanel(fig, r, m, W, focusable) {
      const pr = projector(bb, W);
      const svg = el('svg', {viewBox: `0 0 ${W} ${pr.H.toFixed(0)}`, width: '100%', role: 'img',
        'aria-label': `${m.label}, ${r}, by ${S.level}. Values are in the table below.`}, fig);
      const g = el('g', {}, svg);
      if (S.level === 'division') {
        for (const u of Object.keys(geo.divisions)) {
          const c = cell(data, r, 'division', u, S.indicator);
          const p = el('path', {d: pathOf(geo.divisions[u].coords, pr), 'fill-rule': 'evenodd', class: 'vz-unit' + (u === S.sel ? ' is-sel' : ''),
            style: `fill:${fillFor(c, m)};stroke:var(--mx-map-edge);stroke-width:1`, 'data-u': u}, g);
          wire(p, u, r, c, focusable);
        }
        // direct labels: value at the division's interior point
        for (const u of Object.keys(geo.divisions)) {
          const c = cell(data, r, 'division', u, S.indicator); const xy = pr.f(geo.divisions[u].centroid);
          const t = el('text', {x: xy[0], y: +xy[1] + 5, 'text-anchor': 'middle', class: 'vz-lab vz-halo', 'pointer-events': 'none', style: `font-size:${Math.max(15, 12.5 * W / (svg.getBoundingClientRect().width || W)).toFixed(1)}px`}, svg);   // at least 12.5px on screen, phones included
          t.textContent = c && c.value != null ? fmt(c.value, 0) : c && c.suppressed_reason ? 'fewer than 10 households' : 'no est.';
          if (c && c.value == null && c.suppressed_reason) t.style.fontSize = '12px';
        }
      } else {
        for (const u of Object.keys(geo.districts)) {
          const c = cell(data, r, 'district', u, S.indicator);
          const p = el('path', {d: pathOf(geo.districts[u].coords, pr), 'fill-rule': 'evenodd', class: 'vz-unit' + (u === S.sel ? ' is-sel' : ''),
            style: `fill:${fillFor(c, m)};stroke:var(--mx-map-edge);stroke-width:.6`, 'data-u': u}, g);
          wire(p, u, r, c, focusable);
          if (isFlagged(c)) el('path', {d: p.getAttribute('d'), 'fill-rule': 'evenodd', style: `fill:url(#${uid}-dots);pointer-events:none`}, svg);
        }
        for (const u of Object.keys(geo.divisions))
          el('path', {d: pathOf(geo.divisions[u].coords, pr), style: 'fill:none;stroke:var(--mx-ink-2);stroke-width:.9;pointer-events:none'}, svg);
      }
      if (S.sel) { const s = g.querySelector(`[data-u="${CSS.escape(S.sel)}"]`); if (s) g.appendChild(s); }
    }

    function wire(p, u, r, c, focusable) {
      const lab = `${uname(u)}, ${r}: ${c && c.value != null ? fmt(c.value) + ' percent' : 'no estimate'}`;
      if (focusable) { p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.setAttribute('aria-label', lab + '. Press Enter for its history.'); }
      p.addEventListener('click', () => select(u));
      p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(u, true); } });
      p.addEventListener('mousemove', e => {
        tip.hidden = false;
        tip.innerHTML = `<b>${esc(uname(u))}</b>, ${esc(r)}<br>${c && c.value != null ? `${fmt(c.value)}% <span class="vz-na">(n = ${c.n} households${c.n_villages != null ? ', ' + c.n_villages + ' villages' : ''})</span>` : `<span class="vz-na">no estimate: ${esc((c && c.suppressed_reason) || 'not available')}</span>`}${S.level === 'district' ? '<br><span class="vz-flag">indicative only</span>' : ''}`;
        tip.style.left = Math.min(e.clientX + 12, window.innerWidth - 290) + 'px'; tip.style.top = (e.clientY + 12) + 'px';
      });
      p.addEventListener('mouseleave', () => { tip.hidden = true; });
    }

    function dots(m) {
      // Encoding C: one row per division, a dot per round, 95% interval as a hairline; no lines between rounds.
      const us = units(); const W = Math.max(320, Math.min(760, root.clientWidth || 640)), rowH = 26, top = 26, L = W < 500 ? 92 : 128, R = 16;
      let hi = 0; rounds.forEach(r => { const N = cell(data, r, 'national', null, S.indicator); if (N && N.value != null) hi = Math.max(hi, N.value + 1.96 * (N.se || 0));
        us.forEach(u => { const c = cell(data, r, S.level, u, S.indicator); if (c && c.value != null) hi = Math.max(hi, c.value + 1.96 * (c.se || 0)); }); });
      const st = m.breaks[0]; const max = Math.ceil(hi / st) * st;
      const x = v => L + (W - L - R) * Math.min(v, max) / max;
      const svg = el('svg', {viewBox: `0 0 ${W} ${top + rowH * (us.length + 1) + 10}`, width: '100%', role: 'img', 'aria-label': `${m.label} by ${S.level} and round; values in the table below.`}, body);
      const ticks = [0]; for (let t = m.breaks[0] * (max / m.breaks[0] > 8 ? 2 : 1); t <= max; t += m.breaks[0] * (max / m.breaks[0] > 8 ? 2 : 1)) ticks.push(+t.toFixed(2));
      for (const t of ticks) { el('line', {x1: x(t), x2: x(t), y1: top - 6, y2: top + rowH * (us.length + 1), class: t === 0 ? 'vz-base' : 'vz-grid'}, svg); const tt = el('text', {x: x(t), y: top - 10, 'text-anchor': 'middle'}, svg); tt.textContent = t; }
      const shade = ['var(--mx-seq-2)', 'var(--mx-seq-3)', 'var(--mx-seq-4)', 'var(--mx-seq-6)'];
      const rowsU = ['__national__'].concat(us);
      rowsU.forEach((u, i) => {
        const y = top + rowH * i + rowH / 2;
        const lt = el('text', {x: L - 8, y: y + 4, 'text-anchor': 'end', class: i === 0 ? 'vz-lab-b' : 'vz-lab'}, svg); lt.textContent = i === 0 ? 'Bangladesh' : uname(u);
        rounds.forEach((r, j) => {
          const c = i === 0 ? cell(data, r, 'national', null, S.indicator) : cell(data, r, S.level, u, S.indicator);
          const yy = y + (j - 1.5) * 4;
          if (!c || c.value == null) return;
          if (c.se != null) el('line', {x1: x(Math.max(0, c.value - 1.96 * c.se)), x2: x(c.value + 1.96 * c.se), y1: yy, y2: yy, style: `stroke:${shade[j]};stroke-width:1.2`}, svg);
          el('circle', {cx: x(c.value), cy: yy, r: 3.6, style: `fill:${shade[j]};stroke:var(--mx-bg);stroke-width:.8`}, svg);
        });
      });
      key.innerHTML = `<ul class="mx-key">${rounds.map((r, j) => `<li><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="4" style="fill:${shade[j]}"></circle></svg>${esc(r)}</li>`).join('')}<li>Hairline: 95% interval</li></ul>`;
    }

    function history() {
      const m = meta();
      if (!S.sel) { det.innerHTML = `<div><h4>Pick a ${esc(S.level)}</h4><p class="vz-note">Click or tab to a ${esc(S.level)} on the latest map, or use the list above, to see its value in each round beside Bangladesh as a whole.</p></div>`; return; }
      const W = 420, H = 190, L = 34, B = 26, T = 12;
      const vals = []; rounds.forEach(r => { const a = cell(data, r, S.level, S.sel, S.indicator), b = cell(data, r, 'national', null, S.indicator); [a, b].forEach(c => { if (c && c.value != null) vals.push(c.value + 1.96 * (c.se || 0)); }); });
      const max = Math.max(m.breaks[m.breaks.length - 1] * 0.6, ...vals) * 1.08;
      const y = v => T + (H - T - B) * (1 - v / max); const step = (W - L - 10) / rounds.length; const x = j => L + step * (j + 0.5);
      let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="History of ${esc(uname(S.sel))}; values in the table below">`;
      const tk = [0, max / 2, max].map(v => Math.round(v));
      tk.forEach(t => { s += `<line x1="${L}" x2="${W - 6}" y1="${y(t)}" y2="${y(t)}" class="${t === 0 ? 'vz-base' : 'vz-grid'}"></line><text x="${L - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`; });
      rounds.forEach((r, j) => {
        s += `<text x="${x(j)}" y="${H - 8}" text-anchor="middle">${esc(r)}</text>`;
        const a = cell(data, r, S.level, S.sel, S.indicator), n = cell(data, r, 'national', null, S.indicator);
        if (n && n.value != null) s += `<circle cx="${x(j) + 12}" cy="${y(n.value)}" r="3" style="fill:var(--mx-bg);stroke:var(--mx-ink-3);stroke-width:1.2"></circle>`;
        if (a && a.value != null) {
          if (a.se != null) s += `<line x1="${x(j) - 4}" x2="${x(j) - 4}" y1="${y(Math.max(0, a.value - 1.96 * a.se))}" y2="${y(a.value + 1.96 * a.se)}" style="stroke:var(--mx-c,var(--mx-teal));stroke-width:1.3"></line>`;
          s += `<circle cx="${x(j) - 4}" cy="${y(a.value)}" r="4.2" style="fill:var(--mx-c,var(--mx-teal))"></circle><text x="${x(j) - 12}" y="${y(a.value) + 4}" text-anchor="end" class="vz-lab vz-halo">${fmt(a.value, 0)}</text>`;
        } else {
          s += `<rect x="${x(j) - 11}" y="${y(0) - 16}" width="14" height="14" style="fill:url(#${uid}-hatch);stroke:var(--mx-ev-unknown)"></rect>`;
        }
      });
      s += '</svg>';
      const notes = rounds.map(r => { const a = cell(data, r, S.level, S.sel, S.indicator); if (!a) return `${r}: no estimate`; if (a.value == null) return `${r}: no estimate (${a.suppressed_reason || 'not available'})`; return `${r}: ${fmt(a.value)}% ± ${fmt(1.96 * (a.se || 0))}, n = ${a.n}${a.n_villages != null ? ', ' + a.n_villages + ' villages' : ''}${flagsOf(a).length ? '; ' + flagsOf(a).join('; ') : ''}`; });
      det.innerHTML = `<div><h4>${esc(uname(S.sel))}${S.level === 'district' ? ' <span class="vz-flag">indicative only</span>' : ''}</h4>
        <p class="vz-note">Filled dot with 95% interval: ${esc(uname(S.sel))}. Open circle: Bangladesh. Each round is its own sample; no line is drawn between rounds.</p>${s}</div>
        <div><h4>Per round</h4><ul class="vz-note" style="padding-left:18px">${notes.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
    }

    function table(m) {
      const us = units();
      const head = `<tr><th>${S.level === 'division' ? 'Division' : 'District'}</th>${rounds.map(r => `<th class="r">${esc(r)}</th>`).join('')}</tr>`;
      const row = (name, get) => `<tr><td>${esc(name)}</td>${rounds.map(r => { const c = get(r); return c && c.value != null ? `<td class="r">${fmt(c.value)}${c.se != null ? ` <span class="vz-na">± ${fmt(1.96 * c.se)}</span>` : ''}<br><span class="vz-na">n ${c.n}</span>${flagsOf(c).length ? '<br><span class="vz-flag">' + esc(flagsOf(c).join('; ')) + '</span>' : ''}</td>` : `<td class="r vz-na">no estimate${c && c.suppressed_reason ? ': ' + esc(c.suppressed_reason) : ''}</td>`; }).join('')}</tr>`;
      alt.innerHTML = `<summary>Table: ${esc(m.label)} by ${esc(S.level)} and round (percent, ± 95% interval, n households)</summary>
        <div class="vz-tw"><table><thead>${head}</thead><tbody>${row('Bangladesh', r => cell(data, r, 'national', null, S.indicator))}${us.map(u => row(uname(u), r => cell(data, r, S.level, u, S.indicator))).join('')}</tbody></table></div>`;
    }

    function render() {
      const m = meta();
      if (!levels().includes(S.level)) S.level = 'division';
      controls();
      body.innerHTML = '';
      if (S.view === 'dots') dots(m);
      else {
        legend(m);
        const grid = document.createElement('div'); grid.className = 'vz-sm'; body.appendChild(grid);
        rounds.forEach((r, i) => {
          const fig = document.createElement('figure'); grid.appendChild(fig);
          const n = cell(data, r, 'national', null, S.indicator);
          fig.innerHTML = `<figcaption><b>${esc(r)}</b>${n && n.value != null ? ` Bangladesh ${fmt(n.value)}%` : ''}</figcaption>`;
          mapPanel(fig, r, m, 240, i === rounds.length - 1);
        });
      }
      table(m); history();
      foot.innerHTML = `${S.level === 'district' ? `<p class="vz-cav">${esc(m.district_note || 'District values are indicative only: the survey is designed for divisions, not districts.')}</p>` : ''}
        ${opt.caveat ? `<p class="vz-cav">${opt.caveat}</p>` : ''}${opt.source ? `<p class="vz-src">${opt.source}</p>` : ''}`;
    }
    function select(u, kb) {
      S.sel = u; render();
      if (kb && u) { const figs = body.querySelectorAll('.vz-sm figure'); const p = figs.length && figs[figs.length - 1].querySelector(`[data-u="${CSS.escape(u)}"]`); if (p) p.focus(); }
    }

    render();
    return {
      setLevel(l) { S.level = l; S.sel = null; render(); },
      setIndicator(i) { S.indicator = i; render(); },
      setView(v) { S.view = v; render(); },
      select
    };
  };
})();
