/* rice_timeline.js: how fast a leading rice variety is replaced. Approvals above, BRRI area-share lifecycles below.
   Integrated from docs/prototypes/concept_c (revision of 9 December 2026), with the design critic's fixes: the two panels
   are spaced apart, the area panel runs the full width on the approvals' time axis, the grey notes are folded into one
   caption line, the end-of-series labels are stacked so they never overlap, and the Boro year-shift caveat has one
   encoding (hollow points, with a marker and a footnote) instead of three.
   window.VIZ.riceTimeline(container, data, options)
     data    {brri: rice_area_brri.json, register: register_rice.json}
     options {season:'Boro', seasons:['Boro','Aman'], controls:true, compact:false, title (string, or null for none),
              lastYear, lastDate (the register's partial last year and the date its approvals run to, for the label),
              shiftAfter:'2022-23' (crop year after which Boro headers may be shifted; headline RICE_BORO_SHIFT_AFTER),
              onSeason: fn(season, info)}
   Returns {info(season)} so a page can write its own sentence from the same numbers.
   Rules: register approvals and BRRI area shares are two universes with their own scales; lines join only adjacent crop
   years that both have a table and a value; a year without a table is hatched, a variety not listed is a break; nothing
   is interpolated or shown as zero; BRRI varieties only, never a full composition; every number read at run time. */
(function () {
  'use strict';
  var VIZ = window.VIZ = window.VIZ || {};
  var NS = 'http://www.w3.org/2000/svg';
  var REG_URL = 'https://kushal-satya.github.io/bgd-rice-variety-register/';
  var uid = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function fmt(v, d) { if (v == null || v === '' || isNaN(+v)) return 'unknown'; return (+v).toLocaleString('en-GB', {maximumFractionDigits: d == null ? 2 : d}); }
  function css(id, text) { if (document.getElementById(id)) return; var st = document.createElement('style'); st.id = id; st.textContent = text; document.head.appendChild(st); }
  function sv(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function cy0(y) { return +String(y).slice(0, 4); }
  function tCrop(y) { return cy0(y) + 1; }      // crop year 1990-91 sits on the 1990/91 boundary
  function tCal(y) { return +y + 0.5; }         // an approval year sits mid-year
  function short(n) { return String(n).replace(/^BRRI dhan/, 'dhan'); }

  var CSS = [
    '.vz-tl{position:relative;margin:24px 0 0;max-width:none;min-width:0;font-family:var(--mx-font,-apple-system,"Segoe UI",system-ui,sans-serif);color:var(--mx-ink,#14201C)}',
    '.vz-tl .vz-title{font-weight:650;font-size:var(--mx-fs-chart,16.5px);line-height:1.35;margin:0 0 4px;max-width:72ch}',
    '.vz-tl .vz-sub{font-size:13.5px;color:var(--mx-ink-2,#4E5B56);margin:0 0 6px;max-width:80ch;line-height:1.45}',
    '.vz-tl .vz-seg{display:flex;flex-wrap:wrap;gap:0 22px;border-bottom:1px solid var(--mx-rule,#DCE3E0);margin:2px 0 10px}',
    '.vz-tl .vz-seg button{all:unset;cursor:pointer;font-size:14.5px;color:var(--mx-ink-2,#4E5B56);padding:8px 0 7px;border-bottom:2px solid transparent;margin-bottom:-1px}',
    '.vz-tl .vz-seg button[aria-pressed="true"]{color:var(--mx-ink,#14201C);font-weight:650;border-bottom-color:var(--mx-teal,#07555F)}',
    '.vz-tl .vz-seg button:focus-visible{outline:2px solid var(--mx-teal,#07555F);outline-offset:2px}',
    '.vz-tl .vz-plot{position:relative;width:100%;min-width:0}',
    '.vz-tl svg{display:block;overflow:visible}',
    '.vz-tl svg text{font-family:inherit;font-size:12px;fill:var(--mx-ink-3,#5F6B66)}',
    '.vz-tl svg .tl-pt{font-size:12.5px;font-weight:650;fill:var(--mx-ink,#14201C)}',
    '.vz-tl svg .tl-lab{font-size:12.5px;font-weight:650}',
    '.vz-tl svg .tl-val{font-size:12px;fill:var(--mx-ink-2,#4E5B56)}',
    '.vz-tl svg .tl-ctx{font-size:12px;fill:var(--mx-ink-3,#5F6B66)}',
    '.vz-tl svg .tl-halo{paint-order:stroke;stroke:var(--mx-bg,#fff);stroke-width:3px;stroke-linejoin:round}',
    '.vz-tl svg .tl-grid{stroke:var(--mx-grid,#E4E9E7);stroke-width:1;shape-rendering:crispEdges}',
    '.vz-tl svg .tl-base{stroke:var(--mx-ink-3,#5F6B66);stroke-width:1;shape-rendering:crispEdges}',
    '.vz-tl svg .tl-tick{fill:var(--mx-ink-3,#5F6B66);opacity:.38}',
    '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .vz-tl svg .tl-tick{opacity:.62}}',
    ':root[data-theme="dark"] .vz-tl svg .tl-tick{opacity:.62}',
    '.vz-tl svg .tl-hot{fill:transparent;cursor:crosshair}',
    '.vz-tl .vz-src{font-size:12.5px;color:var(--mx-ink-3,#5F6B66);margin:10px 0 0;max-width:110ch;line-height:1.45;overflow-wrap:anywhere}',
    '.vz-tl .vz-cav{font-size:12.5px;color:var(--mx-ink-2,#4E5B56);margin:4px 0 0;max-width:110ch;line-height:1.45}',
    '.vz-tl .vz-cav b{font-weight:650}',
    '.vz-tl .vz-alt{margin-top:8px;font-size:13px}',
    '.vz-tl .vz-alt summary{cursor:pointer;color:var(--mx-teal,#07555F);padding:6px 0}',
    '.vz-tl .vz-tw{overflow-x:auto;border-top:1px solid var(--mx-ink,#14201C);border-bottom:1px solid var(--mx-rule,#DCE3E0);max-width:100%;margin-top:4px;max-height:480px}',
    '.vz-tl .vz-tw table{border-collapse:collapse;font-size:12.5px;font-variant-numeric:tabular-nums}',
    '.vz-tl .vz-tw th{text-align:right;font-weight:650;font-size:12px;color:var(--mx-ink-2,#4E5B56);padding:6px 8px;border-bottom:1px solid var(--mx-rule,#DCE3E0);white-space:nowrap;position:sticky;top:0;background:var(--mx-bg,#fff)}',
    '.vz-tl .vz-tw td{padding:5px 8px;border-bottom:1px solid var(--mx-rule-2,#EEF2F0);white-space:nowrap;text-align:right}',
    '.vz-tl .vz-tw th:first-child,.vz-tl .vz-tw td:first-child,.vz-tl .vz-tw th:nth-child(2),.vz-tl .vz-tw td:nth-child(2){text-align:left}',
    '.vz-tl .vz-tw td.na{color:var(--mx-ink-3,#5F6B66);font-style:italic}',
    '.vz-tl .vz-tip{position:fixed;pointer-events:none;background:var(--mx-surface,#fff);color:var(--mx-ink,#14201C);border:1px solid var(--mx-ink-3,#5F6B66);padding:6px 9px;font-size:12.5px;line-height:1.45;max-width:300px;z-index:60;display:none}',
    '@media (max-width:700px){.vz-tl .vz-seg button{min-height:44px;box-sizing:border-box;padding:12px 0 10px}.vz-tl .vz-alt summary{min-height:44px;box-sizing:border-box;padding:12px 0}}'
  ].join('\n');
  // series colours: the two largest peaks in ink and in the rice colour, the latest leader in teal (the homepage rings
  // BRRI dhan89 in teal too); everything else is context in ink-3
  var HI = ['var(--mx-ink,#14201C)', 'var(--mx-rice,#4F7B22)', 'var(--mx-teal,#07555F)'];
  var CTX = 'var(--mx-ink-3,#5F6B66)';

  function placer(W) {
    var boxes = [];
    function hit(b) { return boxes.some(function (o) { return b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y; }); }
    return {
      block: function (b) { boxes.push(b); },
      place: function (cands, w, h) {
        for (var i = 0; i < cands.length; i++) { var c = cands[i]; var b = {x: c.anchor === 'end' ? c.x - w : c.anchor === 'middle' ? c.x - w / 2 : c.x, y: c.y - h + 3, w: w, h: h};
          if (b.x >= -1 && (!W || b.x + b.w <= W + 1) && b.y >= -2 && !hit(b)) { boxes.push(b); return c; } }
        return null;
      }
    };
  }
  function tw(s, px) { return String(s).length * px; }
  function peakOf(s) { return s.points.reduce(function (m, p) { return p.share != null && (m == null || p.share > m.share) ? p : m; }, null); }
  function latestOf(s) { var P = s.points.filter(function (p) { return p.share != null; }); return P[P.length - 1] || null; }

  VIZ.riceTimeline = function (container, data, opts) {
    var o = Object.assign({season: 'Boro', seasons: ['Boro', 'Aman'], controls: true, compact: false}, opts || {});
    css('vz-tl-css', CSS);
    var BR = data.brri, RR = data.register;
    var shiftAfter = o.shiftAfter || '2022-23';
    var host = typeof container === 'string' ? document.querySelector(container) : container;
    var id = 'vztl' + (++uid), season = o.season;
    host.innerHTML = '';
    var fig = document.createElement('figure'); fig.className = 'vz-tl' + (o.compact ? ' compact' : ''); fig.id = id; host.appendChild(fig);
    fig.innerHTML = (o.title === null ? '' : '<h3 class="vz-title"></h3>') + '<p class="vz-sub"></p>' +
      (o.controls ? '<div class="vz-seg" role="group" aria-label="Season in the lower panel">' + o.seasons.map(function (se) { return '<button type="button" data-s="' + esc(se) + '" aria-pressed="' + (se === season) + '">' + esc(se) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="vz-plot"></div><p class="vz-src"></p><p class="vz-cav"></p>' +
      '<details class="vz-alt"><summary>Table of the values in the lower panel</summary><div class="vz-tw"></div></details><div class="vz-tip" role="status"></div>';
    var Q = function (s) { return fig.querySelector(s); };
    var tipEl = Q('.vz-tip');
    function showTip(e, html) { tipEl.innerHTML = html; tipEl.style.display = 'block'; var r = tipEl.getBoundingClientRect(); var x = e.clientX + 14, y = e.clientY + 14; if (x + r.width > innerWidth - 6) x = e.clientX - r.width - 14; if (y + r.height > innerHeight - 6) y = e.clientY - r.height - 14; tipEl.style.left = Math.max(4, x) + 'px'; tipEl.style.top = Math.max(4, y) + 'px'; }
    function hideTip() { tipEl.style.display = 'none'; }

    function info(sea) {
      var meta = BR.meta.seasons[sea], withT = meta.years_with_table;
      var missing = BR.meta.years.filter(function (y) { return withT.indexOf(y) < 0; });
      var ser = BR.series.filter(function (s) { return s.season === sea && s.points.some(function (p) { return p.share != null; }); });
      var latestYear = withT[withT.length - 1];
      var byPeak = ser.slice().sort(function (a, b) { return peakOf(b).share - peakOf(a).share; });
      var atLatest = function (s) { var p = s.points.find(function (q) { return q.year === latestYear; }); return p && p.share != null ? p.share : -1; };
      var leader = ser.slice().sort(function (a, b) { return atLatest(b) - atLatest(a); })[0];
      var hi = [byPeak[0], byPeak[1]].filter(Boolean);
      if (leader && hi.indexOf(leader) < 0) hi.push(leader);
      var ctx = ser.filter(function (s) { return hi.indexOf(s) < 0 && peakOf(s).share >= 5; });
      return {meta: meta, withT: withT, missing: missing, ser: ser, latestYear: latestYear, hi: hi, ctx: ctx, leader: leader, peakOf: peakOf, latestOf: latestOf};
    }

    function draw() {
      var box = Q('.vz-plot'); box.innerHTML = ''; hideTip();
      var I = info(season), W = Math.max(300, box.clientWidth || 900), phone = W < 560, cp = o.compact;
      var tMin = 1965, tMax = 2027;
      var reg = RR.rows.filter(function (r) { return r.approval_year && !isNaN(+r.approval_year); });
      var noYear = RR.rows.length - reg.length;
      var byYear = {}; reg.forEach(function (r) { (byYear[+r.approval_year] = byYear[+r.approval_year] || []).push(r); });
      var maxC = Math.max.apply(null, Object.keys(byYear).map(function (k) { return byYear[k].length; }));
      var maxY = +Object.keys(byYear).find(function (k) { return byYear[k].length === maxC; });
      var hiIds = I.hi.map(function (s) { return s.variety_id; });
      var colOf = function (vid) { var i = hiIds.indexOf(vid); return i < 0 ? null : HI[i]; };
      var pk = Math.max.apply(null, I.ser.map(function (s) { return peakOf(s).share; }));
      var vmax = Math.ceil(pk / 10) * 10, vstep = vmax > 50 ? 20 : 10;
      var mr = phone ? 84 : 136;
      var T0 = phone ? 0 : 4, T1 = W - mr;
      // each panel runs the full width on its own time axis (critic: the area lines sat in the right half when they
      // shared the approvals' axis, which starts decades before the first BRRI table)
      var T = function (t) { return T0 + (t - tMin) / (tMax - tMin) * (T1 - T0); };
      var tStart = tCrop(BR.meta.years[0]) - 0.5, tEnd = tCrop(I.latestYear) + 0.5;
      var ml = phone ? 28 : 34;
      var Tb = function (t) { return ml + (t - tStart) / (tEnd - tStart) * (T1 - ml); };
      var yrW = Math.abs(T(1) - T(0));
      // vertical layout: approvals strip, a clear gap, then the area panel
      var barH = cp ? 44 : (phone ? 52 : 64), u = barH / maxC;
      var lane = 18;                                       // label lane between the panel title and the tallest column
      var A0 = 34 + lane + barH;                           // approvals baseline
      var gapTop = A0 + 22 + 30;                           // 30px between the decade labels and the next title
      var P0 = gapTop + 22, ph = cp ? 170 : (phone ? 200 : 230), P1 = P0 + ph, H = P1 + 24;
      var svg = sv('svg', {width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': id + 't ' + id + 'd'});
      sv('title', {id: id + 't'}, svg).textContent = 'Rice varieties approved per year (register), and ' + season + ' area share of leading BRRI varieties (BRRI survey)';
      sv('desc', {id: id + 'd'}, svg).textContent = 'Two panels. The values of the lower panel are in the table under the chart.';
      var defs = sv('defs', {}, svg);
      var pat = sv('pattern', {id: id + 'h', width: 5, height: 5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)'}, defs);
      sv('line', {x1: 0, y1: 0, x2: 0, y2: 5, stroke: 'var(--mx-hatch,#8C9792)', 'stroke-width': 1, opacity: 0.55}, pat);
      var L = placer(W);
      function text(x, y, s, cls, anchor, fill) { var e = sv('text', {x: x, y: y, class: cls || null, 'text-anchor': anchor || 'start'}, svg); if (fill) e.style.fill = fill; e.textContent = s; return e; }
      function line(x1, y1, x2, y2, a) { return sv('line', Object.assign({x1: x1, y1: y1, x2: x2, y2: y2}, a || {}), svg); }

      // ---- panel 1: approvals, one mark per variety ----
      text(0, 13, phone ? 'Approved each year, national register' : 'Rice varieties approved each year, national register, one mark per variety (' + reg.length + ' with a year' + (noYear ? ', ' + noYear + ' without' : '') + ')', 'tl-pt');
      L.block({x: 0, y: 0, w: phone ? 260 : 620, h: 16});
      for (var d = 1970; d <= 2020; d += 10) { line(T(d), A0 + 1, T(d), A0 + 5, {class: 'tl-base'}); text(T(d) + 2, A0 + 16, phone ? String(d) : d + 's', null, 'start'); }
      line(T(tMin), A0 + 0.5, T(tMax), A0 + 0.5, {class: 'tl-base'});
      var bw = Math.max(1.5, yrW - (phone ? 1 : 2.5));
      Object.keys(byYear).sort().forEach(function (y) {
        var list = byYear[y].slice().sort(function (a, b) { return (colOf(b.variety_id) ? 1 : 0) - (colOf(a.variety_id) ? 1 : 0); });
        list.forEach(function (r, i) {
          var c = colOf(r.variety_id), tc = T(tCal(y));
          var rc = sv('rect', {x: tc - bw / 2, y: A0 - (i + 1) * u + 0.4, width: bw, height: Math.max(0.6, u - 0.6), class: c ? null : 'tl-tick'}, svg);
          if (c) rc.style.fill = c;
          rc.addEventListener('mousemove', function (ev) { showTip(ev, '<b>' + esc(r.variety_name) + '</b><br>approved ' + esc(r.approval_date || r.approval_year) + '<br>' + esc(r.developer_std || '') + (r.season_std ? ', ' + esc(r.season_std) : '')); });
          rc.addEventListener('mouseleave', hideTip);
        });
      });
      var topV = A0 - maxC * u;
      // every column is an obstacle for labels
      Object.keys(byYear).forEach(function (y) { var tc = T(tCal(y)); L.block({x: tc - bw / 2 - 1, y: A0 - byYear[y].length * u - 2, w: bw + 2, h: byYear[y].length * u + 2}); });
      var maxLab = maxC + ' in ' + maxY + (o.lastYear && String(o.lastYear) === String(maxY) && o.lastDate ? ', to ' + o.lastDate : '');
      var ay = {}; I.hi.forEach(function (s, i) { (ay[s.approval_year] = ay[s.approval_year] || []).push([s, i]); });
      Object.keys(ay).forEach(function (y) {
        var n = byYear[y] ? byYear[y].length : 0, tc = T(tCal(y)), yTop = A0 - n * u;
        var names = ay[y].map(function (e) { return short(e[0].variety_name); }).join(' and ');
        var s = names + ', ' + y, col = HI[ay[y][0][1]];
        var yl = topV - 5, c = L.place([{x: tc, y: yTop - 8, anchor: 'middle'}, {x: tc - 6, y: yTop - 8, anchor: 'end'}, {x: tc + 6, y: yTop - 8, anchor: 'start'}, {x: tc, y: yl, anchor: 'middle'}, {x: tc - 6, y: yl, anchor: 'end'}, {x: tc + 6, y: yl, anchor: 'start'}, {x: tc - 6, y: yl - 17, anchor: 'end'}, {x: tc + 6, y: yl - 17, anchor: 'start'}], tw(s, 7.2), 15);
        if (c) { line(tc, yTop - 1, tc, c.y + 2, {stroke: col, 'stroke-width': 1}); text(c.x, c.y - 2, s, 'tl-lab tl-halo', c.anchor, col); L.block({x: tc - 2, y: c.y, w: 4, h: Math.max(0, yTop - c.y)}); }
      });
      // the count over the tallest column is placed after the named labels and their leader lines, so it never crosses them
      var xm = T(tCal(maxY)) + bw / 2, wm = tw(maxLab, 6.4) + 4;
      var cm = L.place([{x: xm, y: topV - 5, anchor: 'end'}, {x: xm, y: topV - 22, anchor: 'end'}, {x: xm, y: topV - 39, anchor: 'end'}], wm, 15);
      if (!cm) cm = {x: xm, y: topV - 5, anchor: 'end'};
      text(cm.x, cm.y, maxLab, 'tl-ctx', 'end');

      // ---- panel 2: area share ----
      text(0, gapTop + 2, phone ? season + ' area share, percent, BRRI varieties' : 'Share of national ' + season + ' rice area by variety, percent, BRRI sample survey, BRRI varieties only (grade C)', 'tl-pt');
      L.block({x: 0, y: gapTop - 14, w: phone ? 260 : 640, h: 18});
      var Vp = function (v) { return P1 - v / vmax * (P1 - P0); };
      for (var v = 0; v <= vmax; v += vstep) {
        line(Tb(tStart), Vp(v), Tb(tEnd), Vp(v), {class: v === 0 ? 'tl-base' : 'tl-grid'});
        text(Tb(tStart) - 5, Vp(v) + 4, String(v), null, 'end');
      }
      // years without a table: hatched, labelled once per run
      var runs = []; I.missing.forEach(function (y) { var t = tCrop(y), last = runs[runs.length - 1]; if (last && Math.abs(last[1] - (t - 1)) < 0.01) last[1] = t; else runs.push([t, t]); });
      runs.forEach(function (r) {
        sv('rect', {x: Tb(r[0] - 0.5), y: P0, width: Math.max(1, Tb(r[1] + 0.5) - Tb(r[0] - 0.5)), height: P1 - P0, fill: 'url(#' + id + 'h)'}, svg);
        var tx = sv('text', {x: 0, y: 0, class: 'tl-ctx', 'text-anchor': 'end', transform: 'translate(' + (Tb((r[0] + r[1]) / 2) + 4) + ',' + (P0 + 2) + ') rotate(-90)'}, svg); tx.textContent = 'no table';
        L.block({x: Tb((r[0] + r[1]) / 2) - 7, y: P0, w: 14, h: 50});
      });
      // decade ticks under the area panel
      var xLatest = Tb(tCrop(I.latestYear));
      for (var d2 = 1990; d2 <= 2020; d2 += 10) { if (Tb(d2) < Tb(tStart) - 1 || Math.abs(Tb(d2) - xLatest) < (phone ? 44 : 30)) continue; line(Tb(d2), P1, Tb(d2), P1 + 4, {class: 'tl-base'}); text(Tb(d2), P1 + 16, String(d2), null, 'middle'); }
      // Boro year-shift flag: hollow points for the shifted years, and one marker over them; the count is in the caption
      var flagged = function (p) { return season === 'Boro' && p.boro_year_shift && p.year > shiftAfter; };
      var flagYears = season === 'Boro' ? I.withT.filter(function (y) { return y > shiftAfter; }) : [];
      flagYears.forEach(function (y) { var x = Tb(tCrop(y)); line(x, P0 - 4, x, P1, {stroke: 'var(--mx-warn,#9A5B13)', 'stroke-width': 1, 'stroke-dasharray': '1 3'}); text(x, P0 - 7, '*', 'tl-lab', 'middle', 'var(--mx-warn,#9A5B13)'); L.block({x: x - 5, y: P0 - 18, w: 10, h: 14}); });

      var yIdx = {}; BR.meta.years.forEach(function (y, i) { yIdx[y] = i; });
      function drawSeries(s, col, w, r, isHi) {
        var pts = s.points.filter(function (p) { return p.share != null; });
        var g = sv('g', {}, svg);
        for (var i = 1; i < pts.length; i++) {
          var p = pts[i - 1], q = pts[i];
          if (yIdx[q.year] - yIdx[p.year] === 1 && I.withT.indexOf(p.year) >= 0 && I.withT.indexOf(q.year) >= 0) {
            var e = sv('line', {x1: Tb(tCrop(p.year)), y1: Vp(p.share), x2: Tb(tCrop(q.year)), y2: Vp(q.share), 'stroke-width': w, 'stroke-linecap': 'round', opacity: isHi ? 1 : 0.5}, g); e.style.stroke = col;
          }
        }
        pts.forEach(function (p) {
          var x = Tb(tCrop(p.year)), y = Vp(p.share), hollow = flagged(p);
          var c = sv('circle', {cx: x, cy: y, r: hollow ? r + 0.6 : r, 'stroke-width': hollow ? 1.4 : 0, opacity: isHi ? 1 : 0.6}, g);
          c.style.fill = hollow ? 'var(--mx-bg,#fff)' : col; c.style.stroke = col;
          var hot = sv('circle', {cx: x, cy: y, r: 7, class: 'tl-hot'}, g);
          hot.addEventListener('mousemove', function (ev) { showTip(ev, '<b>' + esc(s.variety_name) + '</b>, ' + esc(season) + ' ' + esc(p.year) + '<br>' + fmt(p.share) + ' percent of ' + esc(season) + ' area<br>' + esc(p.estimate_id) + ', grade C' + (hollow ? '<br>year may be shifted by one' : '')); });
          hot.addEventListener('mouseleave', hideTip);
        });
        return pts;
      }
      I.ctx.forEach(function (s) { drawSeries(s, CTX, 1, 1.3, false); });
      var hiPts = I.hi.map(function (s, i) { return drawSeries(s, HI[i], 2.2, 2.4, true); });
      I.hi.forEach(function (s, i) { hiPts[i].forEach(function (p) { L.block({x: Tb(tCrop(p.year)) - 3, y: Vp(p.share) - 3, w: 6, h: 6}); }); });

      // end labels: every highlighted series is named at its latest value, stacked so labels never overlap
      var ends = [];
      I.hi.forEach(function (s, i) { var lt = latestOf(s); if (!lt) return; ends.push({s: s, i: i, p: lt, y0: Vp(lt.share), y: Vp(lt.share), x: Tb(tCrop(lt.year))}); });
      ends.sort(function (a, b) { return a.y0 - b.y0; });
      for (var k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 15) ends[k].y = ends[k - 1].y + 15;
      var yBot = P1 - 2; if (ends.length && ends[ends.length - 1].y > yBot) { ends[ends.length - 1].y = yBot; for (var k2 = ends.length - 2; k2 >= 0; k2--) if (ends[k2 + 1].y - ends[k2].y < 15) ends[k2].y = ends[k2 + 1].y - 15; }
      var xl = T1 + 10;
      ends.forEach(function (e) {
        var col = HI[e.i], nm = phone ? short(e.s.variety_name) : e.s.variety_name, lx = e.p.year === I.latestYear ? xl : e.x + 8;
        if (lx === xl) line(e.x + 4, e.y0, xl - 3, e.y, {stroke: 'var(--mx-ink-3,#5F6B66)', 'stroke-width': 0.8});
        var t1 = text(lx, e.y + 4, '', 'tl-lab tl-halo', 'start', col);
        t1.textContent = nm + ' ';
        var ts = sv('tspan', {class: 'tl-val'}, t1); ts.textContent = fmt(e.p.share) + (flagged(e.p) ? '*' : '');
        L.block({x: lx, y: e.y - 9, w: tw(nm + ' 00.00', 6.8), h: 13});
      });
      // peak labels for the highlighted series whose peak is not their latest value
      I.hi.forEach(function (s, i) {
        var p = peakOf(s), lt = latestOf(s); if (!p || (lt && lt.year === p.year)) return;
        var x = Tb(tCrop(p.year)), y = Vp(p.share), s2 = 'peak ' + fmt(p.share) + ', ' + p.year, wv = Math.max(tw(s.variety_name, 7), tw(s2, 6)) + 4;
        var c = L.place([{x: x, y: y - 8, anchor: 'middle'}, {x: x + 8, y: y - 4, anchor: 'start'}, {x: x - 8, y: y - 4, anchor: 'end'}, {x: x + 8, y: y + 26, anchor: 'start'}, {x: x - 8, y: y + 26, anchor: 'end'}], wv, 28);
        if (!c) return;
        text(c.x, c.y - 14, phone ? short(s.variety_name) : s.variety_name, 'tl-lab tl-halo', c.anchor, HI[i]);
        text(c.x, c.y, s2, 'tl-ctx tl-halo', c.anchor);
      });
      if (!cp && !phone) I.ctx.forEach(function (s) {
        var p = peakOf(s); if (p.share < 8) return;
        var x = Tb(tCrop(p.year)), y = Vp(p.share), nm = short(s.variety_name);
        var c = L.place([{x: x, y: y - 6, anchor: 'middle'}, {x: x + 5, y: y + 4, anchor: 'start'}, {x: x - 5, y: y + 4, anchor: 'end'}, {x: x, y: y + 15, anchor: 'middle'}], tw(nm, 5.8), 12);
        if (c) text(c.x, c.y, nm, 'tl-ctx tl-halo', c.anchor);
      });
      text(Tb(tCrop(I.latestYear)), P1 + 16, I.latestYear, null, phone ? 'end' : 'middle');
      box.appendChild(svg);

      // words under the chart
      var a = I.hi[0], b = I.hi[1];
      if (o.title !== null) Q('.vz-title').textContent = o.title || (a && b && latestOf(a) && latestOf(b)
        ? a.variety_name + ' and ' + short(b.variety_name) + ', approved in ' + (a.approval_year === b.approval_year ? a.approval_year : a.approval_year + ' and ' + b.approval_year) + ', peaked at ' + fmt(peakOf(a).share) + ' and ' + fmt(peakOf(b).share) + ' percent of ' + season + ' area and still held ' + fmt(latestOf(a).share) + ' and ' + fmt(latestOf(b).share) + ' percent in ' + latestOf(a).year + (season === 'Boro' && latestOf(a).boro_year_shift ? ' (a Boro year that may be shifted by one)' : '')
        : season + ': area share of the leading BRRI varieties');
      Q('.vz-sub').textContent = 'Top: approvals in the national register, all developers. Bottom: share of national ' + season + ' rice area, BRRI varieties only, crop years ' + BR.meta.years[0] + ' to ' + I.latestYear + '. Each panel has its own time axis.';
      var nFlag = BR.series.reduce(function (acc, s) { return acc + s.points.filter(function (p) { return p.boro_year_shift; }).length; }, 0);
      Q('.vz-src').textContent = 'Sources: Bangladesh Rice Variety Register (approval year); BRRI sample survey of area by variety, as transcribed in the register (grade C). Coloured: the two largest peaks and the largest share in ' + I.latestYear + '; grey: ' + I.ctx.length + ' other varieties that reached 5 percent.';
      Q('.vz-cav').innerHTML = '<b>Caveat:</b> BRRI varieties only, so the lines never add up to all rice; hatched years had no table, and a break means the variety was not listed, never zero.' +
        (season === 'Boro' && flagYears.length ? ' * Hollow points: BRRI\'s Boro year headers after ' + esc(shiftAfter) + ' may be shifted by one year (the register flags all ' + esc(nFlag) + ' Boro rows).' : '');
      // table of the lower panel
      var ys = BR.meta.years, rows = I.hi.concat(I.ctx);
      Q('.vz-tw').innerHTML = '<table><thead><tr><th scope="col">Variety</th><th scope="col">Approved</th>' + ys.map(function (y) { return '<th scope="col">' + esc(y) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (s) { return '<tr><td><a href="' + REG_URL + '#' + encodeURIComponent(s.variety_id) + '" target="_blank" rel="noopener">' + esc(s.variety_name) + '</a></td><td>' + esc(s.approval_year) + '</td>' + ys.map(function (y) {
          if (I.withT.indexOf(y) < 0) return '<td class="na">no table</td>';
          var p = s.points.find(function (q) { return q.year === y; });
          if (!p) return '<td class="na">not listed</td>';
          if (p.share == null) return '<td class="na">blank</td>';
          return '<td title="' + esc(p.estimate_id) + '">' + fmt(p.share) + (flagged(p) ? '*' : '') + '</td>';
        }).join('') + '</tr>'; }).join('') + '</tbody></table>';
      if (o.onSeason) o.onSeason(season, I);
    }
    if (o.controls) fig.querySelectorAll('.vz-seg button').forEach(function (bt) { bt.addEventListener('click', function () {
      season = bt.dataset.s; fig.querySelectorAll('.vz-seg button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === bt)); }); draw(); }); });
    draw();
    var lastW = -1, rt; new ResizeObserver(function () { var w = Q('.vz-plot').clientWidth; if (w === lastW) return; lastW = w; clearTimeout(rt); rt = setTimeout(draw, 80); }).observe(Q('.vz-plot'));
    return {info: info, redraw: draw};
  };
})();
