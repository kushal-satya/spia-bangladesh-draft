/* rice_concentration.js: how much of each season's rice area the largest BRRI-listed varieties held.
   window.VIZ.riceConcentration(container, data, options)
     data    rice_concentration.json (analysis/11_rice_turnover_metrics.R)
     options {seasons:['Boro','Aman','Aus'], shiftAfter:'2022-23' (optional), title (string, or null for none)}
   Per season: the top variety's and the top three's printed shares of national seasonal rice area, only for crop years
   with a BRRI table. Lines never cross a year without a table, and never cross the year the table expanded (the
   regime change), and the number of varieties each table lists is drawn underneath so the reader can condition on it.
   Shares within the listed total fall mechanically when the table grows; they are in the table only, not charted.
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

  VIZ.riceConcentration = function (container, data, options) {
    var o = Object.assign({seasons: ['Boro', 'Aman', 'Aus']}, options || {});
    css('vz-base-css', BASE_CSS);
    css('vz-conc-css', '.vz-conc .vz-panel{margin-top:12px}.vz-conc .vz-hit{fill:transparent;cursor:crosshair}');
    var CO = data, years = CO.meta.years, n = years.length, id = 'vzc' + (++uid);
    var host = typeof container === 'string' ? document.querySelector(container) : container;
    host.innerHTML = '';
    var fig = document.createElement('figure'); fig.className = 'vz vz-conc'; host.appendChild(fig);
    fig.innerHTML = (o.title === null ? '' : '<h3 class="vz-title"></h3>') + '<p class="vz-sub"></p><ul class="vz-key"></ul><div class="vz-plot"></div><p class="vz-src"></p><p class="vz-cav"></p>' +
      '<details class="vz-alt"><summary>Table of the values in this chart, with shares within the listed varieties</summary><div class="vz-tw"></div></details>';
    var Q = function (s) { return fig.querySelector(s); }, plot = Q('.vz-plot'), tip = tipper(fig);
    var by = {}; o.seasons.forEach(function (se) { by[se] = CO.rows.filter(function (r) { return r.season === se; }); });
    var yMax = Math.max(10, Math.ceil(Math.max.apply(null, CO.rows.filter(function (r) { return o.seasons.indexOf(r.season) >= 0; }).map(function (r) { return r.top3_pct; })) / 10) * 10);
    var nMax = Math.max.apply(null, CO.rows.map(function (r) { return r.n_listed; }));
    var reg = CO.meta.regimes || {};

    function panel(se, W, phone) {
      var rows = by[se], R = reg[se] || {}, ex = R.expansion_year, withT = R.years_with_table || rows.map(function (r) { return r.year; }), noT = years.filter(function (y) { return withT.indexOf(y) < 0; });
      var ml = 30, mr = phone ? 92 : 150, mt = phone ? 66 : 50, ph = phone ? 120 : 140, nh = 26, gap = 18, mb = 22, Hh = mt + ph + gap + nh + mb, pw = W - ml - mr, step = pw / n;
      var X = function (y) { return ml + (years.indexOf(y) + 0.5) * step; }, Y = function (v) { return mt + ph * (1 - v / yMax); }, yN0 = mt + ph + gap + nh;
      var shifted = function (r) { return r.boro_year_shift_rows > 0 && o.shiftAfter && r.year > o.shiftAfter; };
      var hid = id + '-h-' + se;
      var s = '<svg width="' + W + '" height="' + Hh + '" role="img" aria-label="' + esc(se + ': share of national ' + se + ' rice area held by the largest and the three largest BRRI-listed varieties, and the number of varieties each table lists; table below') + '">';
      s += '<defs><pattern id="' + hid + '" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" style="stroke:' + COL.hatch + ';stroke-width:1.1"/></pattern></defs>';
      s += '<text x="0" y="13" class="vz-lab" style="font-weight:650;font-size:13.5px">' + esc(se) + '</text><text x="' + (se.length * 9 + 10) + '" y="13">percent of national ' + esc(se) + ' rice area</text>';
      [0, yMax / 2, yMax].forEach(function (t) { s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(t) + '" y2="' + Y(t) + '" style="stroke:' + (t === 0 ? COL.ink3 : COL.grid) + '"/><text x="' + (ml - 5) + '" y="' + (Y(t) + 4) + '" text-anchor="end">' + esc(fmt(t, 0)) + '</text>'; });
      // no-table bands over both parts
      var runs = []; noT.forEach(function (y) { var i = years.indexOf(y), l = runs[runs.length - 1]; if (i < 0) return; if (l && l[1] === i - 1) l[1] = i; else runs.push([i, i]); });
      runs.forEach(function (r) { var xa = ml + r[0] * step, wd = (r[1] - r[0] + 1) * step; s += '<rect x="' + xa + '" y="' + mt + '" width="' + wd + '" height="' + (yN0 - mt) + '" style="fill:url(#' + hid + ');opacity:.5"><title>' + esc(years.slice(r[0], r[1] + 1).join(', ') + ': no BRRI ' + se + ' table, no value') + '</title></rect><text transform="translate(' + (xa + wd / 2 + 3.5) + ',' + (mt + 4) + ') rotate(90)" style="font-size:12px;fill:' + COL.ink2 + '">no table</text>'; });
      if (ex) { var xe = ml + years.indexOf(ex) * step; s += '<line x1="' + xe + '" x2="' + xe + '" y1="' + (mt - 14) + '" y2="' + yN0 + '" style="stroke:' + COL.ink3 + ';stroke-dasharray:3 2"/><text x="' + (xe - 4) + '" y="' + (mt - 16) + '" text-anchor="end" style="font-size:12px;fill:' + COL.ink2 + '">' + (phone ? 'table: ' + esc(R.rows_before) + ' then ' + esc(R.rows_at_expansion) + ' listed' : 'table lists ' + esc(R.rows_before) + ' then ' + esc(R.rows_at_expansion) + ' varieties: lines break') + '</text>'; }
      // lines: join consecutive crop years only, never across the expansion
      function line(key, style) {
        var out = '';
        for (var k = 1; k < rows.length; k++) {
          var a = rows[k - 1], b = rows[k];
          if (years.indexOf(b.year) !== years.indexOf(a.year) + 1 || a.table_regime !== b.table_regime || a[key] == null || b[key] == null) continue;
          out += '<line x1="' + X(a.year) + '" y1="' + Y(a[key]) + '" x2="' + X(b.year) + '" y2="' + Y(b[key]) + '" style="' + style + (shifted(b) ? ';stroke-dasharray:3 2' : '') + '"/>';
        }
        return out;
      }
      s += line('top3_pct', 'stroke:' + COL.ink2 + ';stroke-width:1.4');
      s += line('top1_pct', 'stroke:' + COL.rice + ';stroke-width:2');
      rows.forEach(function (r) {
        var small = r.n_with_share <= 3, sh = shifted(r);
        s += '<rect x="' + (X(r.year) - 2.4) + '" y="' + (Y(r.top3_pct) - 2.4) + '" width="4.8" height="4.8" style="' + (small || sh ? 'fill:' + COL.bg + ';stroke:' + COL.ink2 + ';stroke-width:1.2' : 'fill:' + COL.ink2) + '"/>';
        s += '<circle cx="' + X(r.year) + '" cy="' + Y(r.top1_pct) + '" r="' + (sh ? 3 : 2.4) + '" style="' + (sh ? 'fill:' + COL.bg + ';stroke:' + COL.rice + ';stroke-width:1.4' : 'fill:' + COL.rice) + '"/>';
      });
      // labels: peak and latest of the top-1 line, end labels for both lines
      var pk = rows.reduce(function (m, r) { return !m || r.top1_pct > m.top1_pct ? r : m; }, null), last = rows[rows.length - 1];
      if (pk && pk !== last) {
        s += '<circle cx="' + X(pk.year) + '" cy="' + Y(pk.top1_pct) + '" r="5.5" style="fill:none;stroke:' + COL.ink + ';stroke-width:1.2"/>';
        s += '<text x="0" y="30" style="fill:' + COL.ink + '">' + esc(phone ? 'Ringed: ' + pk.top1_variety_name + ' ' + fmt(pk.top1_pct, 1) + ', ' + pk.year : 'Ringed: largest at its peak, ' + pk.top1_variety_name + ', ' + fmt(pk.top1_pct, 1) + ' percent in ' + pk.year) + '</text>';
      }
      if (last) {
        var e1 = Y(last.top1_pct), e3 = Y(last.top3_pct); if (e1 - e3 < 14) { e3 = (e1 + e3) / 2 - 7; e1 = e3 + 14; }
        s += '<text x="' + (W - mr + 8) + '" y="' + (e3 + 4) + '" style="fill:' + COL.ink2 + '">top 3 ' + esc(fmt(last.top3_pct, 1)) + '</text>';
        s += '<text x="' + (W - mr + 8) + '" y="' + (e1 + 4) + '" style="fill:' + COL.rice + ';font-weight:600">' + esc(phone ? 'top ' + fmt(last.top1_pct, 1) : 'top variety ' + fmt(last.top1_pct, 1)) + '</text>';
        if (!phone) s += '<text x="' + (W - mr + 8) + '" y="' + (e1 + 17) + '" style="font-size:12px">' + esc(last.top1_variety_name + ', ' + last.year) + '</text>';
      }
      // table size strip
      s += '<text x="' + (ml - 5) + '" y="' + (yN0 - nh + 9) + '" text-anchor="end" style="font-size:12px">' + esc(fmt(nMax, 0)) + '</text>';
      rows.forEach(function (r) { var h = r.n_listed / nMax * nh; s += '<rect x="' + (X(r.year) - step * 0.35) + '" y="' + (yN0 - h) + '" width="' + (step * 0.7) + '" height="' + h + '" style="fill:' + COL.ink3 + ';fill-opacity:.55"/>'; });
      s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + yN0 + '" y2="' + yN0 + '" style="stroke:' + COL.ink3 + '"/><text x="' + (W - mr + 8) + '" y="' + (yN0 - 4) + '" style="font-size:12px">' + (phone ? 'varieties listed' : 'varieties in the table') + '</text>';
      var tstep = phone ? 10 : 5, lastI = n - 1;
      years.forEach(function (y, i) { if ((i % tstep === 0 && lastI - i >= tstep * 0.8) || i === lastI) s += '<text x="' + (ml + (i + 0.5) * step) + '" y="' + (Hh - 6) + '" text-anchor="' + (i === lastI ? 'end' : 'middle') + '"' + (i === lastI ? ' dx="' + (step / 2) + '"' : '') + '>' + esc(y) + '</text>'; });
      s += '<rect class="vz-hit" x="' + ml + '" y="' + mt + '" width="' + pw + '" height="' + (yN0 - mt) + '"/>';
      var div = document.createElement('div'); div.className = 'vz-panel'; div.innerHTML = s + '</svg>';
      var svg = div.firstChild, hit = svg.querySelector('.vz-hit');
      function at(e) {
        var bb = svg.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.floor((e.clientX - bb.left - ml) / step))), y = years[i], r = rows.filter(function (q) { return q.year === y; })[0];
        if (!r) return '<b>' + esc(se + ' ' + y) + '</b><br>No BRRI ' + esc(se) + ' table: no value.';
        return '<b>' + esc(se + ' ' + y) + '</b> (' + esc(r.table_regime) + ')<br>Top variety: ' + esc(r.top1_variety_name) + ', ' + esc(fmt(r.top1_pct)) + ' percent (' + esc(r.top1_estimate_id) + ')<br>Top 3: ' + esc(fmt(r.top3_pct)) + ' percent (' + esc(r.top3_variety_names.join(', ')) + ')<br>Varieties in the table: ' + esc(r.n_listed) + (r.n_blank ? ' (' + esc(r.n_blank) + ' printed blank)' : '') + (r.n_with_share <= 3 ? '<br>Top 3 is the whole table this year.' : '') + (shifted(r) ? '<br><span style="color:' + COL.warn + '">Year header may be shifted by one year.</span>' : '');
      }
      hit.addEventListener('mousemove', function (e) { tip.show(e, at(e)); });
      hit.addEventListener('click', function (e) { tip.show(e, at(e)); });
      hit.addEventListener('mouseleave', tip.hide);
      return div;
    }

    function draw() {
      var W = plot.clientWidth || 900, phone = W < 560;
      plot.innerHTML = '';
      o.seasons.forEach(function (se) { if (by[se] && by[se].length) plot.appendChild(panel(se, W, phone)); });
    }
    var se0 = o.seasons[0], r0 = by[se0] || [], pk0 = r0.reduce(function (m, r) { return !m || r.top1_pct > m.top1_pct ? r : m; }, null), l0 = r0[r0.length - 1];
    if (o.title !== null) Q('.vz-title').textContent = o.title || (pk0 && l0 ? 'The largest BRRI variety held ' + fmt(pk0.top1_pct) + ' percent of ' + se0 + ' rice area in ' + pk0.year + ' (' + pk0.top1_variety_name + '); in ' + l0.year + ' the largest (' + l0.top1_variety_name + ') held ' + fmt(l0.top1_pct) + ' percent' : 'Concentration among BRRI-listed varieties');
    Q('.vz-sub').textContent = 'Within the BRRI-listed varieties covered by the BRRI table, not all rice. For each crop year with a table: the share of national seasonal rice area held by the single largest listed variety and by the three largest together. Grey bars underneath: how many varieties that year\'s table lists.';
    Q('.vz-key').innerHTML = '<li><svg width="26" height="10" aria-hidden="true"><line x1="1" y1="5" x2="25" y2="5" style="stroke:' + COL.rice + ';stroke-width:2"/><circle cx="13" cy="5" r="2.4" style="fill:' + COL.rice + '"/></svg>largest listed variety</li>' +
      '<li><svg width="26" height="10" aria-hidden="true"><line x1="1" y1="5" x2="25" y2="5" style="stroke:' + COL.ink2 + ';stroke-width:1.4"/><rect x="10.6" y="2.6" width="4.8" height="4.8" style="fill:' + COL.ink2 + '"/></svg>three largest together</li>' +
      '<li><svg width="10" height="10" aria-hidden="true"><rect x="2.6" y="2.6" width="4.8" height="4.8" style="fill:' + COL.bg + ';stroke:' + COL.ink2 + ';stroke-width:1.2"/></svg>table lists three or fewer: top 3 is the whole table</li>' +
      '<li><svg width="14" height="12" aria-hidden="true"><pattern id="' + id + '-kh" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" style="stroke:' + COL.hatch + ';stroke-width:1.2"/></pattern><rect x="1" y="1" width="12" height="10" style="fill:url(#' + id + '-kh);stroke:' + COL.rule + '"/></svg>no BRRI table: no value</li>' +
      (o.shiftAfter ? '<li><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="3" style="fill:' + COL.bg + ';stroke:' + COL.rice + ';stroke-width:1.4"/></svg><span style="color:' + COL.warn + '">Boro: year may be shifted by one</span></li>' : '');
    Q('.vz-src').innerHTML = '<b>Source:</b> BRRI Agricultural Economics Division sample survey of area by variety, as transcribed in the rice register; shares computed for this site. Grade ' + esc(CO.meta.grade) + '.';
    var plain = function (t) { return String(t).replace(/\s*\((?:[a-z0-9]+_)+[a-z0-9]+\)/g, ''); };
    var regTxt = o.seasons.filter(function (se) { return reg[se]; }).map(function (se) { return se + ' ' + reg[se].rows_before + ' to ' + reg[se].rows_at_expansion + ' in ' + reg[se].expansion_year; }).join('; ');
    Q('.vz-cav').innerHTML = '<b>Caveat:</b> ' + esc(plain(CO.meta.caveats.join(' ')) + (regTxt ? ' Table size at the expansion: ' + regTxt + ' (' + (reg[se0] ? reg[se0].rule : '') + ').' : ''));
    // table
    var trs = '';
    o.seasons.forEach(function (se) { (by[se] || []).forEach(function (r) {
      trs += '<tr><td>' + esc(se) + '</td><td>' + esc(r.year) + (r.boro_year_shift_rows && o.shiftAfter && r.year > o.shiftAfter ? '*' : '') + '</td><td>' + esc(r.table_regime) + '</td><td class="r">' + esc(r.n_listed) + '</td><td class="r">' + esc(fmt(r.listed_total_pct)) + '</td><td>' + esc(r.top1_variety_name) + '</td><td class="r">' + esc(fmt(r.top1_pct)) + '</td><td class="r">' + esc(fmt(r.top3_pct)) + '</td><td class="r">' + esc(fmt(r.top1_within_listed_pct)) + '</td><td class="r">' + esc(fmt(r.top3_within_listed_pct)) + '</td><td>' + esc(r.top1_estimate_id) + '</td></tr>';
    }); });
    Q('.vz-tw').innerHTML = '<table><caption>Within the BRRI-listed varieties covered by the BRRI table, not all rice</caption><thead><tr><th>Season</th><th>Crop year</th><th>Table regime</th><th>Varieties listed</th><th>Listed total, percent of seasonal area</th><th>Top variety</th><th>Top variety, percent of seasonal area</th><th>Top 3, percent of seasonal area</th><th>Top variety, percent of listed total</th><th>Top 3, percent of listed total</th><th>Top variety estimate</th></tr></thead><tbody>' + trs + '</tbody></table><p class="vz-cav vz-plain">Shares of the listed total depend on how many varieties the table prints: compare them only within one table regime. ' + (o.shiftAfter ? '* Boro year header may be shifted by one year.' : '') + '</p><p class="vz-cav vz-plain">Files: ' + esc(CO.meta.source) + '; computed by ' + esc(CO.meta.built_by) + '.</p>';
    draw();
    observe(plot, draw);
    return {redraw: draw};
  };
})();
