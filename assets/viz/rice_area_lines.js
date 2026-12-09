/* rice_area_lines.js: BRRI area share by variety, one small multiple per season, focus and context.
   window.VIZ.riceAreaLines(container, data, options)
     data    {brri: rice_area_brri.json, register: register_rice.json (optional)}
     options {seasons:['Boro','Aman','Aus'], topN:3, shiftAfter:'2022-23' (optional; else read from the Boro flag text),
              registerUrl, title (string, or null for none), context:true, controls:true}
   Focus lines (the topN by peak share in each season, plus any the reader adds) are drawn in the rice colour and
   labelled directly; every other BRRI variety in that season is a faint context line. Lines join only consecutive crop
   years that both have a table and list the variety: never across a missing table year, never through "not listed".
   One shared y scale. Every number from the data at runtime. Text escaped. No globals beyond window.VIZ. */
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
    '.vz svg text{font-family:inherit;font-size:11.5px;fill:var(--mx-ink-3,#5F6B66)}',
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
  function stepMax(v, st) { return Math.max(st, Math.ceil(v / st) * st); }
  function niceMax(v) { if (!(v > 0)) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }

  function facts(BR, season, shiftAfterOpt) {
    var S = BR.meta.seasons[season], withT = S.years_with_table, rpy = S.rows_per_year, ex = null, rise = -Infinity;
    for (var i = 1; i < withT.length; i++) { var d = rpy[withT[i]] - rpy[withT[i - 1]]; if (d > rise) { rise = d; ex = {year: withT[i], before: rpy[withT[i - 1]], after: rpy[withT[i]], prevYear: withT[i - 1]}; } }
    var ser = BR.series.filter(function (s) { return s.season === season; }), flagText = null, nFlagRows = 0, nFlagPts = 0;
    ser.forEach(function (s) { var any = false; s.points.forEach(function (p) { if (p.boro_year_shift) { any = true; nFlagPts++; if (!flagText && p.flag) flagText = p.flag; } }); if (any) nFlagRows++; });
    var shiftAfter = shiftAfterOpt || null;
    if (!shiftAfter && flagText) { var m = /years after (\d{4}-\d{2})/.exec(flagText); if (m) shiftAfter = m[1]; }
    return {S: S, withT: withT, noTable: BR.meta.years.filter(function (y) { return withT.indexOf(y) < 0; }), ex: ex, ser: ser, shiftAfter: shiftAfter,
      nFlagRows: nFlagRows, nFlagPts: nFlagPts, flagText: flagText ? String(flagText).split(';').slice(0, 2).join(';') : null, last: withT[withT.length - 1]};
  }
  function peakOf(s) { var pk = null; s.points.forEach(function (p) { if (p.share != null && (!pk || p.share > pk.share)) pk = p; }); return pk; }
  function lastOf(s) { var l = null; s.points.forEach(function (p) { if (p.share != null) l = p; }); return l; }

  VIZ.riceAreaLines = function (container, data, options) {
    var o = Object.assign({seasons: ['Boro', 'Aman', 'Aus'], topN: 3, registerUrl: REG_URL, context: true, controls: true}, options || {});
    css('vz-base-css', BASE_CSS);
    css('vz-lines-css', '.vz-lines .vz-panel{margin-top:10px}.vz-lines .vz-hit{fill:transparent;cursor:crosshair}.vz-lines .vz-ctx{stroke:var(--mx-hatch,#8C9792);stroke-opacity:.42;stroke-width:1;fill:none}.vz-lines .vz-ctx.hi{stroke:var(--mx-ink-2,#4E5B56);stroke-width:1.5}');
    var BR = data.brri, years = BR.meta.years, n = years.length, id = 'vza' + (++uid);
    var host = typeof container === 'string' ? document.querySelector(container) : container;
    host.innerHTML = '';
    var fig = document.createElement('figure'); fig.className = 'vz vz-lines'; host.appendChild(fig);
    fig.innerHTML = (o.title === null ? '' : '<h3 class="vz-title"></h3>') + '<p class="vz-sub"></p>' +
      (o.controls ? '<div class="vz-ctl"><label>Add any BRRI variety<input type="search" list="' + id + '-dl" placeholder="type a name"></label><datalist id="' + id + '-dl"></datalist><button type="button" class="vz-btn" data-act="add">Add</button><button type="button" class="vz-link" data-act="reset">Back to the largest</button></div>' : '') +
      '<p class="vz-sel" aria-live="polite"></p><ul class="vz-key"></ul><div class="vz-plot"></div><p class="vz-src"></p><p class="vz-cav"></p>' +
      '<details class="vz-alt"><summary>Table of the values in this chart (highlighted varieties)</summary><div class="vz-tw"></div></details>';
    var Q = function (s) { return fig.querySelector(s); }, plot = Q('.vz-plot'), tip = tipper(fig), added = {}, removed = {};
    var link = function (vid) { return o.registerUrl + '#' + encodeURIComponent(vid); };
    var names = {}; BR.series.forEach(function (s) { names[s.variety_id] = s.variety_name; });
    var F = {}; o.seasons.forEach(function (se) { F[se] = facts(BR, se, o.shiftAfter); });
    var yMax = stepMax(Math.max.apply(null, BR.series.filter(function (s) { return o.seasons.indexOf(s.season) >= 0; }).map(function (s) { var p = peakOf(s); return p ? p.share : 0; })), 10);
    function focusOf(se) {
      var ranked = F[se].ser.slice().sort(function (a, b) { return (peakOf(b) || {share: -1}).share - (peakOf(a) || {share: -1}).share; });
      return ranked.filter(function (s, k) { return !removed[s.variety_id] && (k < o.topN || added[s.variety_id]); });
    }

    function panel(se, W, phone) {
      var f = F[se], foc = focusOf(se), focIds = {}; foc.forEach(function (s) { focIds[s.variety_id] = true; });
      var Hh = phone ? 214 : 206, ml = 30, mr = phone ? 96 : 150, mt = phone ? 60 : 48, mb = 24, pw = W - ml - mr;
      var X = function (i) { return ml + (i + 0.5) * pw / n; }, Y = function (v) { return mt + (Hh - mt - mb) * (1 - v / yMax); }, step = pw / n;
      var shifted = function (y) { return f.nFlagRows && f.shiftAfter && y > f.shiftAfter; };
      var hid = id + '-h-' + se;
      var s = '<svg width="' + W + '" height="' + Hh + '" role="img" aria-label="' + esc(se + ': share of national ' + se + ' rice area by crop year for ' + foc.map(function (x) { return x.variety_name; }).join(', ') + ' and, in grey, the other BRRI varieties; table below') + '">';
      s += '<defs><pattern id="' + hid + '" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" style="stroke:' + COL.hatch + ';stroke-width:1.1"/></pattern></defs>';
      s += '<text x="0" y="13" class="vz-lab" style="font-weight:650;font-size:13.5px">' + esc(se) + '</text><text x="' + (se.length * 9 + 10) + '" y="13">percent of national ' + esc(se) + ' rice area</text>';
      // gridlines (horizontal only)
      [0, yMax / 2, yMax].forEach(function (t) { s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(t) + '" y2="' + Y(t) + '" style="stroke:' + (t === 0 ? COL.ink3 : COL.grid) + '"/><text x="' + (ml - 5) + '" y="' + (Y(t) + 4) + '" text-anchor="end">' + esc(fmt(t, 0)) + '</text>'; });
      // no-table bands
      var runs = []; f.noTable.forEach(function (y) { var i = years.indexOf(y), l = runs[runs.length - 1]; if (l && l[1] === i - 1) l[1] = i; else runs.push([i, i]); });
      runs.forEach(function (r) {
        var xa = ml + r[0] * step, wd = (r[1] - r[0] + 1) * step;
        s += '<rect x="' + xa + '" y="' + mt + '" width="' + wd + '" height="' + (Y(0) - mt) + '" style="fill:url(#' + hid + ');opacity:.5"><title>' + esc(years.slice(r[0], r[1] + 1).join(', ') + ': no BRRI ' + se + ' table') + '</title></rect>';
        s += '<text transform="translate(' + (xa + wd / 2 + 3.5) + ',' + (mt + 4) + ') rotate(90)" style="font-size:10px;fill:' + COL.ink2 + '">no table</text>';
      });
      // table expansion
      if (f.ex) { var xe = ml + years.indexOf(f.ex.year) * step; s += '<line x1="' + xe + '" x2="' + xe + '" y1="' + (mt - 14) + '" y2="' + Y(0) + '" style="stroke:' + COL.ink3 + ';stroke-dasharray:3 2"/><text x="' + (xe - 4) + '" y="' + (mt - 16) + '" text-anchor="end" style="font-size:10.5px;fill:' + COL.ink2 + '">table lists ' + esc(f.ex.before) + ' then ' + esc(f.ex.after) + ' varieties</text>'; }
      // Boro shift note
      if (f.nFlagRows && f.shiftAfter) { var si = years.indexOf(f.shiftAfter); if (si >= 0 && si < n - 1) s += '<text x="' + (W - mr) + '" y="' + (phone ? 29 : 13) + '" text-anchor="end" class="vz-warn" style="font-size:10.5px">open points: year may be shifted by one</text>'; }
      // lines
      function segs(sr, cls, style) {
        var P = sr.points.filter(function (p) { return p.share != null; }), out = '';
        for (var k = 1; k < P.length; k++) {
          var i0 = years.indexOf(P[k - 1].year), i1 = years.indexOf(P[k].year);
          if (i1 === i0 + 1) out += '<line x1="' + X(i0) + '" y1="' + Y(P[k - 1].share) + '" x2="' + X(i1) + '" y2="' + Y(P[k].share) + '"' + (cls ? ' class="' + cls + '"' : '') + ' style="' + style + (shifted(P[k].year) ? ';stroke-dasharray:3 2' : '') + '"/>';
        }
        return {svg: out, P: P};
      }
      if (o.context) f.ser.forEach(function (sr) {
        if (focIds[sr.variety_id]) return;
        var g = segs(sr, 'vz-ctx', ''), iso = '';
        g.P.forEach(function (p, k) { var i = years.indexOf(p.year), prev = g.P[k - 1], next = g.P[k + 1]; var joined = (prev && years.indexOf(prev.year) === i - 1) || (next && years.indexOf(next.year) === i + 1); if (!joined) iso += '<circle cx="' + X(i) + '" cy="' + Y(p.share) + '" r="1.4" style="fill:' + COL.hatch + ';fill-opacity:.42"/>'; });
        s += '<g data-v="' + esc(sr.variety_id) + '">' + g.svg + iso + '</g>';
      });
      var ends = [], peakBoxes = [];
      foc.forEach(function (sr) {
        var g = segs(sr, '', 'stroke:' + COL.rice + ';stroke-width:2;fill:none');
        s += g.svg;
        g.P.forEach(function (p) { var i = years.indexOf(p.year); s += '<circle cx="' + X(i) + '" cy="' + Y(p.share) + '" r="' + (shifted(p.year) ? 3 : 2.3) + '" style="' + (shifted(p.year) ? 'fill:' + COL.bg + ';stroke:' + COL.rice + ';stroke-width:1.4' : 'fill:' + COL.rice) + '"/>'; });
        var pk = peakOf(sr), L = lastOf(sr);
        if (pk && L && pk.year !== L.year) {
          var pt = sr.variety_name + ' ' + fmt(pk.share, 2), px = X(years.indexOf(pk.year)), pw2 = pt.length * 5.6, box = [px - pw2 / 2, Y(pk.share) - 17, px + pw2 / 2, Y(pk.share) - 4];
          var clash = peakBoxes.some(function (q) { return !(box[2] < q[0] || box[0] > q[2] || box[3] < q[1] || box[1] > q[3]); });
          if (clash) { pt = fmt(pk.share, 2); pw2 = pt.length * 5.6; box = [px - pw2 / 2, box[1], px + pw2 / 2, box[3]]; }
          peakBoxes.push(box);
          s += '<text x="' + Math.max(ml + pw2 / 2, Math.min(W - mr - pw2 / 2, px)) + '" y="' + (Y(pk.share) - 6) + '" text-anchor="middle" style="font-size:10.5px;fill:' + COL.ink + '">' + esc(pt) + '</text>';
        }
        if (L) ends.push({y0: Y(L.share), y: Y(L.share), x: X(years.indexOf(L.year)), name: sr.variety_name, id: sr.variety_id, v: L.share, vp: L.value_printed, yr: L.year, latest: L.year === f.last});
      });
      ends.sort(function (a, b) { return a.y - b.y; });
      for (var k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 14) ends[k].y = ends[k - 1].y + 14;
      var yBot = Y(0) - 2; if (ends.length && ends[ends.length - 1].y > yBot) { ends[ends.length - 1].y = yBot; for (k = ends.length - 2; k >= 0; k--) if (ends[k + 1].y - ends[k].y < 14) ends[k].y = ends[k + 1].y - 14; }
      ends.forEach(function (e) {
        s += '<line x1="' + (e.x + 4) + '" x2="' + (W - mr + 5) + '" y1="' + e.y0 + '" y2="' + e.y + '" style="stroke:' + COL.grid + '"/>';
        s += '<a href="' + esc(link(e.id)) + '" target="_blank" rel="noopener"><text x="' + (W - mr + 8) + '" y="' + (e.y + 4) + '" class="vz-lab">' + esc(e.name) + '</text></a>';
        if (!phone) s += '<text x="' + (W - mr + 8 + e.name.length * 6.6 + 6) + '" y="' + (e.y + 4) + '" style="fill:' + COL.ink + '">' + esc(e.v < 0.01 ? e.vp : fmt(e.v, 2)) + (e.latest ? '' : ' in ' + esc(e.yr)) + '</text>';
      });
      if (!foc.length) s += '<text x="' + (ml + 10) + '" y="' + (mt + 30) + '">None of the highlighted varieties is listed in ' + esc(se) + '.</text>';
      // axis years
      var tstep = phone ? 10 : 5, lastI = n - 1;
      years.forEach(function (y, i) { if ((i % tstep === 0 && lastI - i >= tstep * 0.8) || i === lastI) s += '<text x="' + X(i) + '" y="' + (Hh - 6) + '" text-anchor="' + (i === lastI ? 'end' : 'middle') + '"' + (i === lastI ? ' dx="' + (step / 2) + '"' : '') + '>' + esc(y) + '</text>'; });
      s += '<line class="vz-hair" x1="0" x2="0" y1="' + mt + '" y2="' + Y(0) + '" style="stroke:' + COL.ink3 + ';display:none"/><rect class="vz-hit" x="' + ml + '" y="' + mt + '" width="' + pw + '" height="' + (Y(0) - mt) + '"/>';
      var div = document.createElement('div'); div.className = 'vz-panel'; div.innerHTML = s + '</svg>';
      var svg = div.firstChild, hit = svg.querySelector('.vz-hit'), hair = svg.querySelector('.vz-hair'), hiG = null;
      function at(e) {
        var bb = svg.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.floor((e.clientX - bb.left - ml) / step))), y = years[i], vy = e.clientY - bb.top;
        hair.setAttribute('x1', X(i)); hair.setAttribute('x2', X(i)); hair.style.display = '';
        var t = '<b>' + esc(se + ' ' + y) + '</b>';
        if (shifted(y)) t += '<br><span style="color:' + COL.warn + '">Year header may be shifted by one year.</span>';
        if (f.noTable.indexOf(y) >= 0) return t + '<br>No BRRI ' + esc(se) + ' table for this year.';
        t += foc.map(function (sr) { var p = sr.points.filter(function (q) { return q.year === y; })[0]; return '<br>' + esc(sr.variety_name) + ': ' + (p ? (p.share == null ? 'printed blank' : esc(fmt(p.share)) + ' percent (' + esc(p.estimate_id) + ')') : 'not listed'); }).join('');
        // nearest context variety at this year
        var best = null; f.ser.forEach(function (sr) { if (focIds[sr.variety_id]) return; var p = sr.points.filter(function (q) { return q.year === y && q.share != null; })[0]; if (p) { var d = Math.abs(Y(p.share) - vy); if (!best || d < best.d) best = {d: d, sr: sr, p: p}; } });
        if (hiG) { Array.prototype.forEach.call(hiG.querySelectorAll('line'), function (l) { l.classList.remove('hi'); }); hiG = null; }
        if (best && best.d < 12) { t += '<br>Grey line: ' + esc(best.sr.variety_name) + ' ' + esc(fmt(best.p.share)) + ' percent (' + esc(best.p.estimate_id) + ')'; hiG = svg.querySelector('g[data-v="' + CSS.escape(best.sr.variety_id) + '"]'); if (hiG) Array.prototype.forEach.call(hiG.querySelectorAll('line'), function (l) { l.classList.add('hi'); }); }
        return t;
      }
      hit.addEventListener('mousemove', function (e) { tip.show(e, at(e)); });
      hit.addEventListener('click', function (e) { tip.show(e, at(e)); });
      hit.addEventListener('mouseleave', function () { hair.style.display = 'none'; tip.hide(); if (hiG) Array.prototype.forEach.call(hiG.querySelectorAll('line'), function (l) { l.classList.remove('hi'); }); });
      return div;
    }

    function draw() {
      var W = plot.clientWidth || 900, phone = W < 560;
      plot.innerHTML = '';
      o.seasons.forEach(function (se) { plot.appendChild(panel(se, W, phone)); });
      var se0 = o.seasons[0], r0 = F[se0].ser.slice().sort(function (a, b) { return (peakOf(b) || {share: -1}).share - (peakOf(a) || {share: -1}).share; });
      if (o.title !== null) {
        var a = r0[0], b = r0[1], pa = a && peakOf(a), pb = b && peakOf(b), la = a && lastOf(a), lb = b && lastOf(b);
        Q('.vz-title').textContent = o.title || (pa && pb && la && lb && la.year === lb.year ? a.variety_name + ' and ' + b.variety_name + ' peaked at ' + fmt(pa.share) + ' and ' + fmt(pb.share) + ' percent of ' + se0 + ' rice area and still held ' + fmt(la.share) + ' and ' + fmt(lb.share) + ' percent in ' + la.year + ', by BRRI\'s survey' : 'Share of seasonal rice area by BRRI variety');
      }
      Q('.vz-sub').textContent = 'One panel per season, on one scale. Highlighted: the ' + o.topN + ' largest varieties of each season by peak share' + (Object.keys(added).length ? ', plus those you added' : '') + '; grey lines are the other BRRI varieties in that season\'s tables. Lines join only consecutive crop years with a table in which the variety is listed.';
      var fl = o.seasons.filter(function (se) { return F[se].nFlagRows; });
      Q('.vz-key').innerHTML = '<li><svg width="26" height="10" aria-hidden="true"><line x1="1" y1="5" x2="25" y2="5" style="stroke:' + COL.rice + ';stroke-width:2"/><circle cx="13" cy="5" r="2.3" style="fill:' + COL.rice + '"/></svg>highlighted variety, labelled at its last listed year</li>' +
        '<li><svg width="26" height="10" aria-hidden="true"><line x1="1" y1="5" x2="25" y2="5" style="stroke:' + COL.hatch + ';stroke-opacity:.6;stroke-width:1"/></svg>other BRRI varieties</li>' +
        '<li><svg width="14" height="12" aria-hidden="true"><pattern id="' + id + '-kh" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" style="stroke:' + COL.hatch + ';stroke-width:1.2"/></pattern><rect x="1" y="1" width="12" height="10" style="fill:url(#' + id + '-kh);stroke:' + COL.rule + '"/></svg>no BRRI table that year: the line breaks</li>' +
        '<li>a break with a table on both sides: the variety was not listed that year (not zero)</li>' +
        (fl.length ? '<li><svg width="26" height="10" aria-hidden="true"><line x1="1" y1="5" x2="25" y2="5" style="stroke:' + COL.rice + ';stroke-width:2;stroke-dasharray:3 2"/><circle cx="13" cy="5" r="3" style="fill:' + COL.bg + ';stroke:' + COL.rice + ';stroke-width:1.4"/></svg><span style="color:' + COL.warn + '">' + esc(fl.join(', ')) + ': year may be shifted by one</span></li>' : '');
      Q('.vz-src').innerHTML = '<b>Source:</b> ' + esc(BR.meta.source) + '. Grade ' + esc(BR.meta.grade) + '. Names open the register record.';
      var cav = [BR.meta.caveats[0], BR.meta.caveats[1], BR.meta.caveats[3]];
      o.seasons.forEach(function (se) { var f = F[se]; if (f.ex) cav.push(se + ': the table lists ' + f.ex.before + ' varieties in ' + f.ex.prevYear + ' and ' + f.ex.after + ' in ' + f.ex.year + ', so more grey lines start there.'); });
      fl.forEach(function (se) { cav.push('All ' + F[se].nFlagRows + ' ' + se + ' rows (' + F[se].nFlagPts + ' values) carry the register flag: ' + F[se].flagText + '.'); });
      Q('.vz-cav').innerHTML = '<b>Caveat:</b> ' + esc(cav.join(' '));
      // chosen list
      var chosen = []; o.seasons.forEach(function (se) { focusOf(se).forEach(function (sr) { if (chosen.indexOf(sr.variety_id) < 0) chosen.push(sr.variety_id); }); });
      Q('.vz-sel').innerHTML = 'Highlighted: ' + chosen.map(function (vid) { return '<a href="' + esc(link(vid)) + '" target="_blank" rel="noopener">' + esc(names[vid]) + '</a>' + (o.controls ? ' <button type="button" class="vz-link" data-rm="' + esc(vid) + '" aria-label="Remove ' + esc(names[vid]) + '">remove</button>' : ''); }).join(', ');
      Array.prototype.forEach.call(fig.querySelectorAll('[data-rm]'), function (b) { b.addEventListener('click', function () { var v = b.getAttribute('data-rm'); delete added[v]; removed[v] = true; draw(); }); });
      // table
      var rows = '';
      o.seasons.forEach(function (se) {
        var f = F[se];
        focusOf(se).forEach(function (sr) {
          rows += '<tr><td><a href="' + esc(link(sr.variety_id)) + '" target="_blank" rel="noopener">' + esc(sr.variety_name) + '</a></td><td>' + esc(se) + '</td>' + years.map(function (y) {
            if (f.noTable.indexOf(y) >= 0) return '<td class="na">no table</td>';
            var p = sr.points.filter(function (q) { return q.year === y; })[0];
            if (!p) return '<td class="na">not listed</td>'; if (p.share == null) return '<td class="na">blank as printed</td>';
            return '<td class="r" title="' + esc(p.estimate_id) + '">' + esc(p.value_printed) + (f.nFlagRows && f.shiftAfter && y > f.shiftAfter ? '*' : '') + '</td>';
          }).join('') + '</tr>';
        });
      });
      Q('.vz-tw').innerHTML = '<table><caption>Percent of national seasonal rice area, as printed</caption><thead><tr><th scope="col">Variety</th><th scope="col">Season</th>' + years.map(function (y) { return '<th scope="col">' + esc(y) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table>' + (fl.length ? '<p class="vz-cav">* year header may be shifted by one year (' + esc(fl.join(', ')) + ' flag). Hover a value for its ledger id.</p>' : '');
      if (o.controls) Q('#' + id + '-dl').innerHTML = Object.keys(names).map(function (k) { return names[k]; }).sort(function (a, b) { return a.localeCompare(b, undefined, {numeric: true}); }).map(function (nm) { return '<option value="' + esc(nm) + '"></option>'; }).join('');
    }
    if (o.controls) {
      var inp = Q('.vz-ctl input');
      var add = function () {
        var q = inp.value.trim().toLowerCase(); if (!q) return;
        var ids = Object.keys(names), hit = ids.filter(function (k) { return names[k].toLowerCase() === q; })[0] || ids.filter(function (k) { return names[k].toLowerCase().replace(/\s+/g, '').indexOf(q.replace(/\s+/g, '')) >= 0; })[0];
        if (hit) { added[hit] = true; delete removed[hit]; inp.value = ''; draw(); } else Q('.vz-sel').textContent = 'No BRRI series matches "' + inp.value + '".';
      };
      Q('[data-act="add"]').addEventListener('click', add);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
      inp.addEventListener('change', add);
      Q('[data-act="reset"]').addEventListener('click', function () { added = {}; removed = {}; draw(); });
    }
    draw();
    observe(plot, draw);
    return {redraw: draw};
  };
})();
