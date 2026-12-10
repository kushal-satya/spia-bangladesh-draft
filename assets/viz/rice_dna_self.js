/* rice_dna_self.js: what farmers report against what DNA shows, on the same plots, and what DNA found.
   window.VIZ.riceDnaSelf(container, data, options)
     data    {pairs: rice_dna_vs_self.json,
              dnaVarieties: optional array of ledger rows (reach.csv) with metric "share of households whose
                            DNA-fingerprinted Boro plot is this variety" (fields estimate_id, innovation_id,
                            source_innovation_label, value, unit, denominator, denominator_value, year, season, page_or_table)}
     options {title (string, or null for none), registerUrl}
   Paired comparison only where rice_dna_vs_self.json marks the pair comparable (same households, same plot).
   The two values are two marks, never joined. Million-household counts get their own axis. Pairs that are not
   comparable are listed in a table only. Unassigned DNA samples are shown explicitly as unknown when not printed.
   Every number from the data at runtime. Text escaped. No globals beyond window.VIZ. */
(function () {
  'use strict';
  var VIZ = window.VIZ = window.VIZ || {};
  var REG_URL = 'https://kushal-satya.github.io/bgd-rice-variety-register/';
  var uid = 0;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function fmt(v, d) { if (v == null || isNaN(v)) return 'unknown'; return (+v).toLocaleString('en-US', {maximumFractionDigits: d == null ? 2 : d}); }
  function css(id, text) { if (document.getElementById(id)) return; var st = document.createElement('style'); st.id = id; st.textContent = text; document.head.appendChild(st); }
  function observe(host, fn) { var w = -1, t; var ro = new ResizeObserver(function () { var nw = host.clientWidth; if (nw === w) return; w = nw; clearTimeout(t); t = setTimeout(fn, 60); }); ro.observe(host); return ro; }
  function tipper(fig) {
    var d = document.createElement('div'); d.className = 'vz-tip'; d.setAttribute('role', 'status'); fig.appendChild(d);
    return {show: function (e, html) { d.innerHTML = html; d.style.display = 'block'; var x = e.clientX + 14, y = e.clientY + 14; var r = d.getBoundingClientRect(); if (x + r.width > innerWidth - 6) x = e.clientX - r.width - 14; if (y + r.height > innerHeight - 6) y = e.clientY - r.height - 14; d.style.left = Math.max(4, x) + 'px'; d.style.top = Math.max(4, y) + 'px'; },
      hide: function () { d.style.display = 'none'; }};
  }
  var BASE_CSS = [
    '.vz{position:relative;margin:28px 0 0;max-width:var(--mx-w-chart,980px);min-width:0;font-family:var(--mx-font,-apple-system,"Segoe UI",system-ui,Inter,sans-serif);color:var(--mx-ink,#14201C)}',
    '.vz-title{font-weight:650;font-size:var(--mx-fs-chart,16.5px);line-height:1.35;margin:0 0 4px;max-width:72ch;text-align:left}',
    '.vz-sub{font-size:13.5px;color:var(--mx-ink-2,#4E5B56);margin:0 0 8px;max-width:80ch;line-height:1.45}',
    '.vz-key{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:12.5px;color:var(--mx-ink-2,#4E5B56);margin:6px 0 6px;padding:0;list-style:none;line-height:1.35}',
    '.vz-key li{display:inline-flex;align-items:center;gap:6px}',
    '.vz-key svg{flex:none;overflow:visible}',
    '.vz-ctl{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:flex-end;margin:8px 0 6px}',
    '.vz-ctl label{display:flex;flex-direction:column;gap:3px;font-size:12.5px;color:var(--mx-ink-2,#4E5B56);min-width:min(300px,100%)}',
    '.vz-ctl input,.vz-ctl .vz-btn{font:inherit;font-size:14px;color:var(--mx-ink,#14201C);background:var(--mx-surface,#fff);border:1px solid var(--mx-ink-3,#5F6B66);border-radius:0;padding:6px 8px;min-height:36px;box-sizing:border-box}',
    '.vz-ctl .vz-btn{cursor:pointer;padding:6px 12px}',
    '.vz-link{all:unset;cursor:pointer;color:var(--mx-teal,#07555F);text-decoration:underline;text-underline-offset:2px;font-size:13px;padding:6px 0}',
    '.vz-seg{display:flex;flex-wrap:wrap;gap:0 22px;border-bottom:1px solid var(--mx-rule,#DCE3E0);margin:4px 0 6px}',
    '.vz-seg button{all:unset;cursor:pointer;font-size:14.5px;color:var(--mx-ink-2,#4E5B56);padding:8px 0 7px;border-bottom:2px solid transparent;margin-bottom:-1px}',
    '.vz-seg button[aria-pressed="true"]{color:var(--mx-ink,#14201C);font-weight:650;border-bottom-color:var(--mx-teal,#07555F)}',
    '.vz-seg button:focus-visible,.vz-link:focus-visible{outline:2px solid var(--mx-teal,#07555F);outline-offset:2px}',
    '.vz-sel{font-size:12.5px;color:var(--mx-ink-2,#4E5B56);margin:2px 0 6px;line-height:1.6}',
    '.vz-sel a{color:var(--mx-ink,#14201C)}',
    '.vz-plot{position:relative;width:100%;min-width:0}',
    '.vz-plot svg{display:block;overflow:visible}',
    '.vz svg text{font-family:inherit;font-size:12px;fill:var(--mx-ink-3,#5F6B66)}',
    '.vz svg .vz-lab{fill:var(--mx-ink,#14201C);font-size:12px}',
    '.vz svg a .vz-lab{text-decoration:underline;text-decoration-color:var(--mx-rule,#DCE3E0)}',
    '.vz svg a:hover .vz-lab,.vz svg a:focus .vz-lab{fill:var(--mx-teal,#07555F)}',
    '.vz svg .vz-warn{fill:var(--mx-warn,#9A5B13)}',
    '.vz-src{font-size:12.5px;color:var(--mx-ink-3,#5F6B66);margin:10px 0 0;max-width:96ch;overflow-wrap:anywhere;line-height:1.45}',
    '.vz-cav{font-size:12.5px;color:var(--mx-ink-2,#4E5B56);margin:4px 0 0;max-width:96ch;line-height:1.45}',
    '.vz-cav b,.vz-src b{font-weight:650}',
    '.vz-alt{margin-top:8px;font-size:13px}',
    '.vz-alt summary{cursor:pointer;color:var(--mx-teal,#07555F);padding:6px 0}',
    '.vz-tw{overflow-x:auto;border-top:1px solid var(--mx-ink,#14201C);border-bottom:1px solid var(--mx-rule,#DCE3E0);max-width:100%;margin-top:4px}',
    '.vz-tw table{border-collapse:collapse;font-size:12.5px;font-variant-numeric:tabular-nums;width:100%}',
    '.vz-tw caption{caption-side:top;text-align:left;font-weight:650;padding:6px 0}',
    '.vz-tw th{text-align:left;font-weight:650;font-size:12px;color:var(--mx-ink-2,#4E5B56);padding:6px 8px;border-bottom:1px solid var(--mx-rule,#DCE3E0);vertical-align:bottom;white-space:nowrap}',
    '.vz-tw td{padding:5px 8px;border-bottom:1px solid var(--mx-rule-2,#EEF2F0);vertical-align:top;white-space:nowrap}',
    '.vz-tw td.r{text-align:right}',
    '.vz-tw td.na{color:var(--mx-ink-3,#5F6B66);font-style:italic}',
    '.vz-tw td.wrap{white-space:normal;min-width:16ch}',
    '.vz-tip{position:fixed;pointer-events:none;background:var(--mx-surface,#fff);color:var(--mx-ink,#14201C);border:1px solid var(--mx-ink-3,#5F6B66);padding:6px 9px;font-size:12.5px;line-height:1.45;max-width:300px;z-index:60;display:none}',
    '@media (max-width:700px){.vz-ctl input,.vz-ctl .vz-btn{min-height:44px;font-size:16px}.vz-seg button{min-height:44px;box-sizing:border-box;padding:12px 0 10px}.vz-alt summary{min-height:44px;box-sizing:border-box;padding:12px 0}.vz-link{min-height:44px;box-sizing:border-box;padding:12px 0}}'
  ].join('\n');

  var COL = {ink: 'var(--mx-ink,#14201C)', ink2: 'var(--mx-ink-2,#4E5B56)', ink3: 'var(--mx-ink-3,#5F6B66)', grid: 'var(--mx-grid,#E4E9E7)',
    rule: 'var(--mx-rule,#DCE3E0)', warn: 'var(--mx-warn,#9A5B13)', rice: 'var(--mx-rice,#4F7B22)', hatch: 'var(--mx-hatch,#8C9792)', bg: 'var(--mx-bg,#fff)',
    seq: ['var(--mx-seq-1,#A5CED3)', 'var(--mx-seq-2,#70B3BC)', 'var(--mx-seq-3,#3D98A2)', 'var(--mx-seq-4,#047B86)', 'var(--mx-seq-5,#005F68)', 'var(--mx-seq-6,#00434A)']};
  function niceMax(v) { if (!(v > 0)) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
  var MEAS = 'var(--mx-measure,#07555F)';
  var METRIC_WORD = {
    'share of households growing the innovation': 'Share of DNA-sampled Boro households',
    'share of villages with at least one adopting household': 'Share of villages with at least one such household',
    'estimated number of adopting households': 'Households, millions (weighted count)'
  };

  VIZ.riceDnaSelf = function (container, data, options) {
    var o = Object.assign({registerUrl: REG_URL}, options || {});
    css('vz-base-css', BASE_CSS);
    css('vz-dna-css', '.vz-dna h4{font-size:14px;font-weight:650;margin:18px 0 2px;max-width:72ch}.vz-dna .vz-note{font-size:13px;color:var(--mx-ink-2,#4E5B56);margin:2px 0 6px;max-width:80ch;line-height:1.45}');
    var DV = data.pairs, host = typeof container === 'string' ? document.querySelector(container) : container, id = 'vzd' + (++uid);
    host.innerHTML = '';
    var fig = document.createElement('figure'); fig.className = 'vz vz-dna'; host.appendChild(fig);
    var comp = DV.pairs.filter(function (p) { return p.comparable === true; }), non = DV.pairs.filter(function (p) { return p.comparable !== true; });
    var pct = comp.filter(function (p) { return /^percent/.test(p.unit); }), cnt = comp.filter(function (p) { return !/^percent/.test(p.unit); });
    var rep = DV.meta.reproduction || {}, ci = (String(rep.se_or_ci || '').match(/CI ([\d.]+) to ([\d.]+)/) || []).slice(1).map(Number), se = (String(rep.se_or_ci || '').match(/SE ([\d.]+)/) || [])[1];
    var main = pct.filter(function (p) { return p.bound === 'lower' && /households growing/.test(p.metric); })[0] || pct[0];
    var upper = pct.filter(function (p) { return p.bound === 'upper' && main && p.metric === main.metric; })[0];
    var hasCI = function (p) { return ci.length === 2 && rep.value != null && p.dna.value === rep.value && p === main; };
    fig.innerHTML = (o.title === null ? '' : '<h3 class="vz-title"></h3>') + '<p class="vz-sub"></p><ul class="vz-key"></ul><div class="vz-plot vz-a"></div><div class="vz-b"></div><p class="vz-src"></p><p class="vz-cav"></p>' +
      '<details class="vz-alt"><summary>Table of the values in this chart</summary><div class="vz-tw vz-t1"></div></details>' +
      (non.length ? '<details class="vz-alt"><summary>Not comparable: ' + esc(non.length) + ' pairs from different years and samples (table only)</summary><div class="vz-tw vz-t2"></div></details>' : '');
    var Q = function (s) { return fig.querySelector(s); }, tip = tipper(fig);
    if (o.title !== null && main) Q('.vz-title').textContent = o.title || ('On the same ' + main.season + ' plots in ' + main.year + ', farmers\' reports give ' + fmt(main.self_report.value) + ' percent CGIAR-related and DNA gives ' + fmt(main.dna.value) + ' percent');
    Q('.vz-sub').textContent = 'Each row compares two measurements of the same thing on the same households and the same DNA-sampled plot: the DNA result (grade ' + (main ? main.dna.grade : 'unknown') + ') and the farmer\'s own report of that plot\'s variety (grade ' + (main ? main.self_report.grade : 'unknown') + '). The two marks are never joined: they are different methods, not a change over time.' +
      // final review, usability fix 5: the row labels "lower bound" and "upper bound" are defined where they are read
      (pct.some(function (p) { return p.bound === 'upper'; }) ? " CGIAR-related follows SPIA's rule: the lower bound counts varieties with an IRRI parent or grandparent, and the upper bound also counts lines taken from IRRI's INGER evaluation network." : '');
    Q('.vz-key').innerHTML = '<li><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" style="fill:' + MEAS + '"/></svg>DNA result</li><li><svg width="14" height="14" aria-hidden="true"><path d="M7 1 L13 7 L7 13 L1 7 Z" style="fill:' + COL.bg + ';stroke:' + COL.ink + ';stroke-width:1.5"/></svg>farmer\'s report</li>' +
      (ci.length === 2 ? '<li><svg width="26" height="12" aria-hidden="true"><path d="M2 2 V10 M2 6 H24 M24 2 V10" style="fill:none;stroke:' + MEAS + ';stroke-width:1.2"/></svg>95 percent interval from this project\'s reproduction</li>' : '');

    function rowsChart(list, max, unitWord, W, phone) {
      var lw = phone ? 0 : 230, rw = 20, rowH = phone ? 52 : 34, groups = [];
      list.forEach(function (p) { var g = groups.filter(function (x) { return x.m === p.metric; })[0]; if (!g) { g = {m: p.metric, items: []}; groups.push(g); } g.items.push(p); });
      var Hh = 8, layout = [];
      groups.forEach(function (g) { layout.push({head: g.m, y: Hh + 14}); Hh += 22; g.items.forEach(function (p) { layout.push({p: p, y: Hh}); Hh += rowH; }); Hh += 6; });
      Hh += 26;
      var x0 = phone ? 6 : lw, x1 = W - rw, X = function (v) { return x0 + v / max * (x1 - x0); };
      var s = '<svg width="' + W + '" height="' + Hh + '" role="img" aria-label="' + esc('DNA result and farmer\'s report, ' + unitWord + '; table below') + '">';
      var ticks = [0, max / 4, max / 2, 3 * max / 4, max];
      ticks.forEach(function (t) { s += '<line x1="' + X(t) + '" x2="' + X(t) + '" y1="' + (Hh - 24) + '" y2="' + (Hh - 20) + '" style="stroke:' + COL.ink3 + '"/><text x="' + X(t) + '" y="' + (Hh - 8) + '" text-anchor="middle">' + esc(fmt(t, 2)) + '</text>'; });
      s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + (Hh - 24) + '" y2="' + (Hh - 24) + '" style="stroke:' + COL.ink3 + '"/>';
      layout.forEach(function (L) {
        if (L.head) { s += '<text x="0" y="' + L.y + '" class="vz-lab" style="font-weight:650">' + esc(METRIC_WORD[L.head] || L.head) + '</text>'; return; }
        var p = L.p, yc = L.y + (phone ? 30 : 16), lab = p.bound + ' bound, ' + p.season + ' ' + p.year;
        s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + (yc + .5) + '" y2="' + (yc + .5) + '" style="stroke:' + COL.grid + '"/>';
        s += phone ? '<text x="' + x0 + '" y="' + (L.y + 12) + '">' + esc(lab) + '</text>' : '<text x="' + (lw - 12) + '" y="' + (yc + 4) + '" text-anchor="end">' + esc(lab) + '</text>';
        if (hasCI(p)) s += '<path d="M' + X(ci[0]) + ' ' + (yc - 7) + ' V' + (yc + 7) + ' M' + X(ci[0]) + ' ' + yc + ' H' + X(ci[1]) + ' M' + X(ci[1]) + ' ' + (yc - 7) + ' V' + (yc + 7) + '" style="fill:none;stroke:' + MEAS + ';stroke-width:1.2"><title>' + esc('Reproduction ' + rep.estimate_id + ': ' + rep.se_or_ci) + '</title></path>';
        var d = p.dna.value, r = p.self_report.value, dLeft = d <= r;
        s += '<circle cx="' + X(d) + '" cy="' + yc + '" r="5.5" style="fill:' + MEAS + '"><title>' + esc('DNA, grade ' + p.dna.grade + ': ' + d + ' (' + p.dna.estimate_id + ', ' + p.dna.page + ')') + '</title></circle>';
        s += '<path d="M' + X(r) + ' ' + (yc - 6.5) + ' L' + (X(r) + 6.5) + ' ' + yc + ' L' + X(r) + ' ' + (yc + 6.5) + ' L' + (X(r) - 6.5) + ' ' + yc + ' Z" style="fill:' + COL.bg + ';stroke:' + COL.ink + ';stroke-width:1.5"><title>' + esc('Farmer\'s report, grade ' + p.self_report.grade + ': ' + r + ' (' + p.self_report.estimate_id + ', ' + p.self_report.page + ')') + '</title></path>';
        var ci0 = hasCI(p), ly = ci0 ? (phone ? yc + 18 : yc - 10) : yc + 4, hi = Math.max(d, r), lo = Math.min(d, r);
        var dTxt = 'DNA ' + fmt(d), rTxt = 'report ' + fmt(r);
        if (X(hi) + 10 + (dLeft ? rTxt : dTxt).length * 6.2 > W) {
          // no room on the right: both labels to the left of the lower mark
          s += '<text x="' + (X(lo) - 10) + '" y="' + ly + '" text-anchor="end"><tspan style="fill:' + MEAS + ';font-weight:600">' + esc(dTxt) + '</tspan><tspan style="fill:' + COL.ink + '">, ' + esc(rTxt) + '</tspan></text>';
        } else {
          s += '<text x="' + (X(d) + (dLeft ? -9 : 9)) + '" y="' + ly + '" text-anchor="' + (dLeft ? 'end' : 'start') + '" style="fill:' + MEAS + ';font-weight:600">' + esc(dTxt) + '</text>';
          s += '<text x="' + (X(r) + (dLeft ? 10 : -10)) + '" y="' + ly + '" text-anchor="' + (dLeft ? 'start' : 'end') + '" style="fill:' + COL.ink + '">' + esc(rTxt) + '</text>';
        }
      });
      s += '<text x="' + x1 + '" y="' + (Hh - 24 - 4) + '" text-anchor="end" style="font-size:12px">' + esc(unitWord) + '</text>';
      return s + '</svg>';
    }

    function compBars(W, phone) {
      var out = '';
      // bar 1: DNA classes for the CGIAR-related rule
      if (main) {
        var lo = main.dna.value, up = upper ? upper.dna.value : null, x0 = 0, x1 = W - 2, X = function (v) { return x0 + v / 100 * (x1 - x0); }, bh = 22;
        var hid = id + '-h1';
        var s = '<svg width="' + W + '" height="' + (phone ? 120 : 92) + '" role="img" aria-label="' + esc('DNA-sampled ' + main.season + ' households by SPIA\'s CGIAR-related rule; table below') + '"><defs><pattern id="' + hid + '" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" style="stroke:' + COL.hatch + ';stroke-width:1.1"/></pattern></defs>';
        var y = 22;
        s += '<rect x="' + X(0) + '" y="' + y + '" width="' + (X(lo) - X(0)) + '" height="' + bh + '" style="fill:' + MEAS + '"/>';
        if (up != null && up > lo) s += '<rect x="' + X(lo) + '" y="' + y + '" width="' + Math.max(1, X(up) - X(lo)) + '" height="' + bh + '" style="fill:' + COL.bg + ';stroke:' + MEAS + '"><title>' + esc('Added by the upper bound (INGER entries): ' + fmt(up - lo) + ' points') + '</title></rect>';
        var rest = 100 - (up != null ? up : lo);
        s += '<rect x="' + X(up != null ? up : lo) + '" y="' + y + '" width="' + (X(100) - X(up != null ? up : lo)) + '" height="' + bh + '" style="fill:' + COL.grid + '"/>';
        s += '<text x="' + X(0) + '" y="' + (y - 6) + '" style="fill:' + MEAS + ';font-weight:600">' + (phone ? 'CGIAR-related ' : 'CGIAR-related, lower bound ') + esc(fmt(lo)) + '</text>';
        s += '<text x="' + X(100) + '" y="' + (y - 6) + '" text-anchor="end" style="fill:' + COL.ink + '">' + (phone ? 'not classed ' : 'not classed CGIAR-related ') + esc(fmt(rest)) + '</text>';   // short on phones, so the two labels never meet
        // the note sits under the upper-bound sliver: starting at it, or ending at it, or, on a narrow screen where neither fits,
        // kept inside the chart (revision cycle 4: at 360px it started 15px left of the screen)
        if (up != null) { var ut = 'upper bound adds ' + fmt(up - lo) + ' (INGER entries)', uw = ut.length * 6.4, ux = X(lo), ua = 'start';
          if (ux + uw > W) { if (ux - uw >= 0) ua = 'end'; else ux = Math.max(0, W - uw); }
          s += '<text x="' + ux + '" y="' + (y + bh + 14) + '" text-anchor="' + ua + '" style="font-size:12px">' + esc(ut) + '</text>'; }
        // the unassigned samples: unknown, drawn as a dashed empty box
        var yu = y + bh + (phone ? 34 : 24);
        s += '<rect x="' + X(0) + '" y="' + yu + '" width="34" height="14" style="fill:none;stroke:' + COL.ink3 + ';stroke-dasharray:3 2"/><text x="' + (X(0) + 42) + '" y="' + (yu + 11) + '" style="fill:' + COL.ink2 + '">' + (phone ? '<tspan>samples DNA could not assign: count not printed</tspan><tspan x="' + (X(0) + 42) + '" dy="14">(unknown)</tspan>' : 'samples DNA could not assign to a reference variety: count not printed by SPIA (unknown)') + '</text>';
        out += '<h4>What DNA found on the sampled plots, by SPIA\'s CGIAR-related rule</h4><p class="vz-note">' + esc(METRIC_WORD[main.metric] || main.metric) + ', ' + esc(main.season + ' ' + main.year) + '; percent of households, one plot each, adds to 100.</p>' + s + '</svg>';
      }
      // bar 2: the varieties SPIA names, and what it does not print
      var dv = (data.dnaVarieties || []).filter(function (r) { return r.value !== '' && !isNaN(+r.value); });
      if (dv.length) {
        var den = {}; dv.forEach(function (r) { den[r.denominator] = (den[r.denominator] || 0) + 1; });
        var dKey = Object.keys(den).sort(function (a, b) { return den[b] - den[a]; })[0];
        dv = dv.filter(function (r) { return r.denominator === dKey; }).sort(function (a, b) { return b.value - a.value; });
        var sum = dv.reduce(function (a, r) { return a + (+r.value); }, 0), W2 = W - 2, X2 = function (v) { return v / 100 * W2; }, hid2 = id + '-h2', y2 = 22, bh2 = 22;
        var s2 = '<svg width="' + W + '" height="' + (phone ? 100 : 76) + '" role="img" aria-label="' + esc('Varieties named in SPIA\'s DNA results and the part not printed; table below') + '"><defs><pattern id="' + hid2 + '" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" style="stroke:' + COL.hatch + ';stroke-width:1.1"/></pattern></defs>';
        var acc = 0, labelled = {};
        dv.forEach(function (r, k) {
          var a = X2(acc), w = X2(+r.value);
          s2 += '<rect x="' + a + '" y="' + y2 + '" width="' + Math.max(0.5, w - 1) + '" height="' + bh2 + '" style="fill:' + MEAS + ';fill-opacity:' + (k % 2 ? .72 : 1) + '"><title>' + esc(r.source_innovation_label + ': ' + r.value + ' percent (' + r.estimate_id + ')') + '</title></rect>';
          // label each segment where it fits: name and value, else the value alone (named in the note under the bar)
          var nm = r.source_innovation_label.replace(/\s*\(\d{4}\)\s*$/, ''), lt = nm + ' ' + fmt(+r.value), vt = fmt(+r.value);
          labelled[r.estimate_id] = w > lt.length * 6.8 + 8;
          if (labelled[r.estimate_id]) s2 += '<text x="' + (a + 4) + '" y="' + (y2 + 15) + '" style="fill:' + COL.bg + ';font-size:12px">' + esc(lt) + '</text>';
          else if (w > vt.length * 6.8 + 6) s2 += '<text x="' + (a + w / 2) + '" y="' + (y2 + 15) + '" text-anchor="middle" style="fill:' + COL.bg + ';font-size:12px">' + esc(vt) + '</text>';
          acc += +r.value;
        });
        s2 += '<rect x="' + X2(acc) + '" y="' + y2 + '" width="' + (X2(100) - X2(acc)) + '" height="' + bh2 + '" style="fill:url(#' + hid2 + ');stroke:' + COL.ink3 + '"/>';
        s2 += '<text x="' + X2(100) + '" y="' + (y2 - 6) + '" text-anchor="end" style="fill:' + COL.ink2 + '">not printed: ' + esc(fmt(100 - sum)) + '</text>';
        s2 += '<text x="0" y="' + (y2 - 6) + '" style="fill:' + MEAS + ';font-weight:600">' + esc(dv.length) + ' named varieties</text>';
        if (phone) s2 += '<text x="0" y="' + (y2 + bh2 + 30) + '" style="font-size:12px">Hatched: other varieties and any unassigned samples.</text>';
        var narrow = dv.filter(function (r) { return !labelled[r.estimate_id]; });
        var after = narrow.length ? '<p class="vz-note" style="margin-top:0">Left to right after the labelled ones: ' + narrow.map(function (r) { return esc(r.source_innovation_label.replace(/\s*\(\d{4}\)\s*$/, '')) + ' ' + esc(fmt(+r.value)); }).join(', ') + '.</p>' : '';
        out += '<h4>The varieties SPIA names in its DNA results, and the part it does not print</h4><p class="vz-note">' + esc(dKey) + (dv[0].denominator_value ? ' (' + esc(dv[0].denominator_value) + ' households, weighted)' : '') + '; percent of households, one plot each. Hatched: varieties SPIA does not print, together with any samples DNA could not assign, in unknown proportions. These are shares of households, not of area, and never sit on an area axis.</p>' + s2 + '</svg>' + after;
      }
      return out;
    }

    function draw() {
      var W = Q('.vz-a').clientWidth || 800, phone = W < 560;
      var pmax = 100, cmax = niceMax(Math.max.apply(null, cnt.map(function (p) { return Math.max(p.dna.value, p.self_report.value); }).concat([0])));
      Q('.vz-a').innerHTML = rowsChart(pct, pmax, 'percent', W, phone) + (cnt.length ? rowsChart(cnt, cmax, cnt[0].unit, W, phone) : '');
      Q('.vz-b').innerHTML = compBars(W, phone);
    }
    // source, caveat, tables (static)
    var srcPages = []; comp.forEach(function (p) { [p.dna.page, p.self_report.page].forEach(function (pg) { var t = String(pg).replace(/^.*\),\s*/, ''); if (srcPages.indexOf(t) < 0) srcPages.push(t); }); });
    var dvRows = (data.dnaVarieties || []);
    Q('.vz-src').innerHTML = '<b>Source:</b> SPIA 2025 report, ' + esc(srcPages.join(' and ')) + (dvRows.length ? '; ' + esc(dvRows[0].page_or_table.replace(/^.*\),\s*/, '')) + ' for the named varieties' : '') + '; ledger ids in the table. ' + esc(rep.note || '') + ' ' + esc(DV.meta.excluded || '');
    var cav = ['A difference between the two marks does not mean farmers are wrong. ' + (DV.meta.explain || '')];
    // M5 (revision of 9 Dec 2026): both measures are on the same households and plot, so the test is the paired difference
    // (this project's reproduction from SPIA-BIHS 2024 microdata, ledger row RPR-0002, passed in as o.paired), never the
    // margin interval of the DNA estimate alone.
    var pr = o.paired;
    if (main && pr && pr.diff != null) cav.push('On the households row, farmers\' reports exceed DNA by ' + esc(String(pr.diff)) + ' points on the same plots (95 percent confidence interval ' + esc(String(pr.lo)) + ' to ' + esc(String(pr.hi)) + ', design-based and paired within households), so the direction is measured: reports run higher than DNA. This is a difference between two measures of one plot, not a bias of farmers in general.');
    else if (main) cav.push('On the households row the report is ' + fmt(Math.abs(main.self_report.value - main.dna.value)) + ' points ' + (main.self_report.value >= main.dna.value ? 'above' : 'below') + ' DNA; the paired test is in the evidence ledger (RPR-0002).');
    cav = cav.concat(DV.meta.caveats || []);
    Q('.vz-cav').innerHTML = '<b>Caveat:</b> ' + esc(cav.join(' '));
    var t1 = '<table><caption>Comparable pairs (same households, same plot)</caption><thead><tr><th>What is measured</th><th>Bound</th><th>Season and year</th><th>DNA</th><th>DNA estimate</th><th>Farmer\'s report</th><th>Report estimate</th><th>Report minus DNA</th><th>Unit</th></tr></thead><tbody>' +
      comp.map(function (p) { return '<tr><td class="wrap">' + esc(p.metric) + '</td><td>' + esc(p.bound) + '</td><td>' + esc(p.season + ' ' + p.year) + '</td><td class="r">' + esc(fmt(p.dna.value)) + '</td><td>' + esc(p.dna.estimate_id) + ', grade ' + esc(p.dna.grade) + '</td><td class="r">' + esc(fmt(p.self_report.value)) + '</td><td>' + esc(p.self_report.estimate_id) + ', grade ' + esc(p.self_report.grade) + '</td><td class="r">' + esc(fmt(p.self_report.value - p.dna.value)) + '</td><td>' + esc(p.unit) + '</td></tr>'; }).join('') + '</tbody></table>';
    if (dvRows.length) t1 += '<table><caption>Varieties named in the DNA results</caption><thead><tr><th>Variety as printed</th><th>Percent of households</th><th>Denominator</th><th>Estimate</th></tr></thead><tbody>' + dvRows.slice().sort(function (a, b) { return b.value - a.value; }).map(function (r) { return '<tr><td><a href="' + esc(o.registerUrl + '#' + encodeURIComponent(r.innovation_id)) + '" target="_blank" rel="noopener">' + esc(r.source_innovation_label) + '</a></td><td class="r">' + esc(fmt(+r.value)) + '</td><td class="wrap">' + esc(r.denominator) + '</td><td>' + esc(r.estimate_id) + '</td></tr>'; }).join('') + '<tr><td>Not printed (other varieties and any unassigned samples)</td><td class="r">' + esc(fmt(100 - dvRows.reduce(function (a, r) { return a + (+r.value); }, 0))) + '</td><td class="wrap">computed: 100 minus the named varieties</td><td class="na">computed</td></tr><tr><td>Samples DNA could not assign</td><td class="na">unknown (not printed)</td><td></td><td></td></tr></tbody></table>';
    Q('.vz-t1').innerHTML = t1;
    if (non.length) Q('.vz-t2').innerHTML = '<table><thead><tr><th>Variety as printed</th><th>What is measured</th><th>Farmer\'s report</th><th>Year</th><th>DNA</th><th>Year</th><th>Why not comparable</th></tr></thead><tbody>' +
      non.map(function (p) { return '<tr><td>' + esc(p.label) + '</td><td class="wrap">' + esc(p.metric) + '</td><td class="r">' + esc(fmt(p.self_report.value)) + ' (' + esc(p.self_report.estimate_id) + ')</td><td>' + esc(p.self_report.year || 'unknown') + '</td><td class="r">' + esc(fmt(p.dna.value)) + ' (' + esc(p.dna.estimate_id) + ')</td><td>' + esc(p.dna.year || 'unknown') + '</td><td class="wrap">' + esc(p.comparability) + '</td></tr>'; }).join('') + '</tbody></table>';
    draw();
    observe(Q('.vz-a'), draw);
    void tip;
    return {redraw: draw};
  };
})();
