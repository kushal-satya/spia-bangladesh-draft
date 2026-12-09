/* rice_lifecycles.js: variety lifecycle strips for the BRRI area-share series.
   window.VIZ.riceLifecycles(container, data, options)
     data    {brri: rice_area_brri.json, register: register_rice.json (optional; approval years and links)}
     options {season:'Boro', seasons:['Boro','Aman','Aus'], topN:12, encoding:'shade' (default)|'bar'|'dot',
              shiftAfter:'2022-23' (optional; else read from the Boro flag text), registerUrl, title (string, or null for none),
              controls:true}
   One row per variety, one cell per crop year. Cell = observed share of national seasonal rice area.
   No BRRI table = hatched column with words; table but variety not listed = small open circle; never zero.
   Register approval year = vertical ink tick; first listed year = triangle under the strip (hollow when the
   variety was first listed in the year the tables expanded). Censoring is marked with chevrons.
   Every number comes from the data at runtime. Text is escaped. No globals beyond window.VIZ. */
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
  // shade classes (encoding 'shade' only): breaks in percent of national seasonal area
  var BREAKS = [1, 5, 10, 20, 40];

  function firstCal(y) { return +String(y).slice(0, 4); }
  function cropYearOf(cal, years) { for (var i = 0; i < years.length; i++) if (firstCal(years[i]) === cal) return i; return -1; }

  // per-season facts derived from the data
  function seasonFacts(BR, season, shiftAfterOpt) {
    var S = BR.meta.seasons[season], years = BR.meta.years;
    var withT = S.years_with_table, rpy = S.rows_per_year;
    // expansion year: the table year with the largest rise in printed rows over the previous table year
    var ex = null, rise = -Infinity;
    for (var i = 1; i < withT.length; i++) { var d = rpy[withT[i]] - rpy[withT[i - 1]]; if (d > rise) { rise = d; ex = {year: withT[i], before: rpy[withT[i - 1]], after: rpy[withT[i]], prevYear: withT[i - 1]}; } }
    var ser = BR.series.filter(function (s) { return s.season === season; });
    var nFlagRows = 0, nFlagPts = 0, flagText = null;
    ser.forEach(function (s) { var any = false; s.points.forEach(function (p) { if (p.boro_year_shift) { any = true; nFlagPts++; if (!flagText && p.flag) flagText = p.flag; } }); if (any) nFlagRows++; });
    var shiftAfter = shiftAfterOpt || null;
    if (!shiftAfter && flagText) { var m = /years after (\d{4}-\d{2})/.exec(flagText); if (m) shiftAfter = m[1]; }
    var flagShort = flagText ? String(flagText).split(';').slice(0, 2).join(';') : null;
    return {S: S, years: years, withT: withT, noTable: years.filter(function (y) { return withT.indexOf(y) < 0; }), ex: ex, ser: ser,
      nFlagRows: nFlagRows, nFlagPts: nFlagPts, flagText: flagShort, shiftAfter: shiftAfter, first: withT[0], last: withT[withT.length - 1]};
  }

  function rowFacts(s, F, regBy) {
    var pts = {}, peak = null, firstY = null, lastY = null, lastP = null;
    s.points.forEach(function (p) { pts[p.year] = p; if (firstY == null) firstY = p.year; lastY = p.year; if (p.share != null) { lastP = p; if (!peak || p.share > peak.share) peak = p; } });
    var reg = regBy && regBy[s.variety_id];
    var appr = reg && reg.approval_year ? +reg.approval_year : (s.approval_year != null ? +s.approval_year : null);
    return {id: s.variety_id, name: s.variety_name, s: s, pts: pts, peak: peak, firstY: firstY, lastY: lastY, lastP: lastP, appr: appr,
      flagged: s.points.some(function (p) { return p.boro_year_shift; }),
      leftCens: firstY === F.first,
      rightOpen: !!(peak && peak.year === F.last),
      coverage: !!(F.ex && firstY === F.ex.year && firstY !== F.first),
      beforeAppr: appr != null && firstCal(firstY) < appr,
      blank: s.points.filter(function (p) { return p.share == null; }),
      inLatest: lastY === F.last};
  }

  VIZ.riceLifecycles = function (container, data, options) {
    var o = Object.assign({season: 'Boro', seasons: ['Boro', 'Aman', 'Aus'], topN: 12, encoding: 'shade', registerUrl: REG_URL, controls: true}, options || {});
    css('vz-base-css', BASE_CSS);
    css('vz-life-css', '.vz-life .vz-hit{fill:transparent;cursor:crosshair}');
    var BR = data.brri, regBy = null;
    if (data.register && data.register.rows) { regBy = {}; data.register.rows.forEach(function (r) { regBy[r.variety_id] = r; }); }
    var id = 'vzl' + (++uid), season = o.season, showAll = false, added = {};
    var host = typeof container === 'string' ? document.querySelector(container) : container;
    host.innerHTML = '';
    var fig = document.createElement('figure'); fig.className = 'vz vz-life'; fig.id = id; host.appendChild(fig);
    fig.innerHTML = (o.title === null ? '' : '<h3 class="vz-title"></h3>') + '<p class="vz-sub"></p>' +
      (o.controls ? '<div class="vz-seg" role="group" aria-label="Season">' + o.seasons.map(function (se) { return '<button type="button" data-s="' + esc(se) + '" aria-pressed="' + (se === season) + '">' + esc(se) + '</button>'; }).join('') + '</div>' +
        '<div class="vz-ctl"><label>Add any BRRI variety in this season<input type="search" list="' + id + '-dl" placeholder="type a name, e.g. the first letters"></label><datalist id="' + id + '-dl"></datalist>' +
        '<button type="button" class="vz-btn" data-act="add">Add</button><button type="button" class="vz-link" data-act="all"></button><button type="button" class="vz-link" data-act="reset">Back to the largest</button></div>' : '') +
      '<p class="vz-sel" aria-live="polite"></p><ul class="vz-key"></ul><div class="vz-plot"></div><p class="vz-src"></p><p class="vz-cav"></p>' +
      '<details class="vz-alt"><summary>Table of the values in this chart</summary><div class="vz-tw"></div></details>';
    var Q = function (s) { return fig.querySelector(s); };
    var plot = Q('.vz-plot'), tip = tipper(fig);
    var link = function (vid) { return o.registerUrl + '#' + encodeURIComponent(vid); };

    function keyHTML(F) {
      var k = [];
      var lims = [0].concat(BREAKS), cls = lims.map(function (b, i) { return i < BREAKS.length ? fmt(b, 0) + ' to ' + fmt(BREAKS[i], 0) : fmt(b, 0) + ' or more'; });
      cls[0] = 'under ' + fmt(BREAKS[0], 0);
      var bar = o.encoding === 'shade' ? cls.map(function (t, i) { return '<span style="display:inline-flex;align-items:center;gap:3px;margin-right:6px"><svg width="13" height="12" aria-hidden="true"><rect x="0" y="1" width="13" height="10" style="fill:' + COL.seq[i] + '"/></svg>' + esc(t) + '</span>'; }).join('')
        : o.encoding === 'dot' ? '<svg width="26" height="12" aria-hidden="true"><circle cx="4" cy="6" r="2" style="fill:' + COL.rice + '"/><circle cx="17" cy="6" r="5" style="fill:' + COL.rice + '"/></svg>'
          : '<svg width="22" height="12" aria-hidden="true"><rect x="1" y="7" width="5" height="4" style="fill:' + COL.rice + '"/><rect x="8" y="2" width="5" height="9" style="fill:' + COL.rice + '"/><rect x="15" y="5" width="5" height="6" style="fill:' + COL.rice + '"/></svg>';
      k.push('<li style="flex-wrap:wrap">' + (o.encoding === 'shade' ? 'Percent of national seasonal rice area: ' : '') + bar + (o.encoding === 'shade' ? '' : o.encoding === 'dot' ? 'circle area = share of seasonal rice area' : 'bar height = share of national seasonal rice area, one scale for every row') + '</li>');
      k.push('<li><svg width="12" height="12" aria-hidden="true"><rect x="1" y="9" width="10" height="2" style="fill:' + COL.ink + '"/></svg>printed by BRRI as 0 or 0.00 (a measured value, not a gap)</li>');
      k.push('<li><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="8" r="1.8" style="fill:none;stroke:' + COL.ink3 + ';stroke-width:1"/></svg>table exists, variety not listed (not zero)</li>');
      k.push('<li><svg width="14" height="12" aria-hidden="true"><pattern id="' + id + '-kh" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" style="stroke:' + COL.hatch + ';stroke-width:1.2"/></pattern><rect x="1" y="1" width="12" height="10" style="fill:url(#' + id + '-kh);stroke:' + COL.rule + '"/></svg>no BRRI table that year</li>');
      k.push('<li><svg width="8" height="14" aria-hidden="true"><line x1="4" y1="0" x2="4" y2="14" style="stroke:' + COL.ink + ';stroke-width:1.5"/></svg>register approval year</li>');
      k.push('<li><svg width="10" height="10" aria-hidden="true"><path d="M1 9 L5 2 L9 9 Z" style="fill:' + COL.ink + '"/></svg>first listed by BRRI<svg width="10" height="10" aria-hidden="true" style="margin-left:6px"><path d="M1 9 L5 2 L9 9 Z" style="fill:' + COL.bg + ';stroke:' + COL.ink + ';stroke-width:1"/></svg>first listed when the table expanded</li>');
      k.push('<li><svg width="18" height="12" aria-hidden="true"><path d="M6 2 L2 6 L6 10 M16 2 L12 6 L16 10" style="fill:none;stroke:' + COL.ink2 + ';stroke-width:1.3"/></svg>already listed in the first table: the rise is not observed</li>');
      k.push('<li><svg width="18" height="12" aria-hidden="true"><path d="M2 2 L6 6 L2 10 M12 2 L16 6 L12 10" style="fill:none;stroke:' + COL.ink2 + ';stroke-width:1.3"/></svg>highest share is in the latest table: the peak may be ahead</li>');
      if (F.nFlagRows) k.push('<li><svg width="6" height="14" aria-hidden="true"><rect x="1" y="0" width="3" height="14" style="fill:' + COL.warn + '"/></svg>row carries the Boro year-shift flag</li>');
      return k.join('');
    }

    function draw() {
      var F = seasonFacts(BR, season, o.shiftAfter), years = F.years, n = years.length;
      var rows = F.ser.map(function (s) { return rowFacts(s, F, regBy); });
      var byPeak = rows.slice().sort(function (a, b) { return (b.peak ? b.peak.share : -1) - (a.peak ? a.peak.share : -1); });
      var top = {}; byPeak.slice(0, o.topN).forEach(function (r) { top[r.id] = true; });
      var shown = rows.filter(function (r) { return showAll || top[r.id] || added[r.id]; });
      shown.sort(function (a, b) { return years.indexOf(a.firstY) - years.indexOf(b.firstY) || (a.peak && b.peak ? years.indexOf(a.peak.year) - years.indexOf(b.peak.year) : 0) || a.name.localeCompare(b.name, undefined, {numeric: true}); });
      var scaleMax = Math.max.apply(null, rows.map(function (r) { return r.peak ? r.peak.share : 0; }));
      var leader = byPeak[0];

      // title, sub, key, source, caveat (all from data)
      if (o.title !== null) Q('.vz-title').textContent = o.title || (leader && leader.peak ? leader.name + ' held ' + fmt(leader.peak.share) + ' percent of ' + season + ' rice area at its peak in ' + leader.peak.year + (leader.lastP && leader.lastP.year !== leader.peak.year ? ' and ' + fmt(leader.lastP.share) + ' percent in ' + leader.lastP.year : '') + ', by BRRI\'s survey' : season + ': BRRI varieties by crop year');
      Q('.vz-sub').textContent = 'One row per BRRI variety in the ' + season + ' tables, ordered by the year BRRI first listed it. Showing ' + (showAll ? 'all ' + rows.length : 'the ' + Math.min(o.topN, rows.length) + ' largest by peak share of ' + rows.length + (Object.keys(added).length ? ', plus those you added' : '')) + '. Each cell is one crop year, ' + years[0] + ' to ' + years[n - 1] + '.';
      Q('.vz-key').innerHTML = keyHTML(F);
      Q('.vz-src').innerHTML = '<b>Source:</b> ' + esc(BR.meta.source) + '. Grade ' + esc(BR.meta.grade) + '. Approval years: Bangladesh Rice Variety Register; names open the register record.';
      var cav = [BR.meta.caveats[0], 'A variety absent from a year that has a table was not listed in it; it is drawn as an open circle, never as zero, and nothing is interpolated.'];
      if (F.ex) cav.push('The ' + season + ' table grew from ' + F.ex.before + ' listed varieties in ' + F.ex.prevYear + ' to ' + F.ex.after + ' in ' + F.ex.year + ', so a first listing in ' + F.ex.year + ' says when BRRI began printing the variety, not when farmers began growing it. First listed is not first adoption, and the distance from approval to first listing is not an adoption lag.');
      if (F.nFlagRows) cav.push('All ' + F.nFlagRows + ' ' + season + ' rows (' + F.nFlagPts + ' values) carry the register flag: ' + F.flagText + '.');
      Q('.vz-cav').innerHTML = '<b>Caveat:</b> ' + esc(cav.join(' '));
      if (o.controls) {
        Q('[data-act="all"]').textContent = showAll ? 'Show only the largest' : 'Show all ' + rows.length + ' varieties';
        Q('#' + id + '-dl').innerHTML = rows.slice().sort(function (a, b) { return a.name.localeCompare(b.name, undefined, {numeric: true}); }).map(function (r) { return '<option value="' + esc(r.name) + '"></option>'; }).join('');
      }
      var addedNames = Object.keys(added).map(function (k) { return rows.filter(function (r) { return r.id === k; })[0]; }).filter(Boolean);
      Q('.vz-sel').innerHTML = addedNames.length ? 'Added: ' + addedNames.map(function (r) { return '<a href="' + esc(link(r.id)) + '" target="_blank" rel="noopener">' + esc(r.name) + '</a> <button type="button" class="vz-link" data-rm="' + esc(r.id) + '" aria-label="Remove ' + esc(r.name) + '">remove</button>'; }).join(', ') : '';
      Array.prototype.forEach.call(fig.querySelectorAll('[data-rm]'), function (b) { b.addEventListener('click', function () { delete added[b.getAttribute('data-rm')]; draw(); }); });

      // geometry
      var W = plot.clientWidth || 900, phone = W < 560;
      var lw = phone ? 16 : 172, rw = phone ? 14 : 134, x0 = lw, x1 = W - rw, cw = (x1 - x0) / n;
      var sh = phone ? 22 : 26, nameH = phone ? 16 : 0, rowH = phone ? sh + nameH + 12 : sh + 12, hTop = 60, Hh = hTop + shown.length * rowH + 28;
      var cx = function (i) { return x0 + i * cw; };
      var hid = id + '-h';
      var s = '<svg width="' + W + '" height="' + Hh + '" role="img" aria-label="' + esc(season + ': share of national seasonal rice area by crop year for ' + shown.length + ' BRRI varieties; table below') + '">';
      s += '<defs><pattern id="' + hid + '" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" style="stroke:' + COL.hatch + ';stroke-width:1.1"/></pattern></defs>';
      // no-table columns, labelled once per run
      var runs = [];
      F.noTable.forEach(function (y) { var i = years.indexOf(y), l = runs[runs.length - 1]; if (l && l[1] === i - 1) l[1] = i; else runs.push([i, i]); });
      runs.forEach(function (r) {
        s += '<rect x="' + cx(r[0]) + '" y="' + (hTop - 8) + '" width="' + (cw * (r[1] - r[0] + 1)) + '" height="' + (Hh - hTop - 20) + '" style="fill:url(#' + hid + ');opacity:.9"><title>' + esc(years.slice(r[0], r[1] + 1).join(', ') + ': no BRRI ' + season + ' table') + '</title></rect>';
        var mid = cx(r[0]) + cw * (r[1] - r[0] + 1) / 2, single = r[0] === r[1];
        var first0 = single && r[0] === 0;
        s += '<text x="' + (first0 ? cx(0) : single ? cx(r[0]) - 3 : mid) + '" y="' + (hTop - 12) + '" text-anchor="' + (first0 ? 'start' : single ? 'end' : 'middle') + '" style="font-size:10.5px">no table</text>';
      });
      // expansion marker
      if (F.ex) {
        var xe = cx(years.indexOf(F.ex.year));
        s += '<line x1="' + xe + '" x2="' + xe + '" y1="' + (hTop - 36) + '" y2="' + (Hh - 22) + '" style="stroke:' + COL.ink3 + ';stroke-width:1;stroke-dasharray:3 2"/>';
        s += '<text x="' + (xe - 4) + '" y="' + (hTop - 30) + '" text-anchor="end" style="font-size:10.5px;fill:' + COL.ink2 + '">table lists ' + esc(F.ex.before) + ' then ' + esc(F.ex.after) + ' varieties</text>';
      }
      // Boro year-shift bracket over years after shiftAfter
      if (F.nFlagRows && F.shiftAfter) {
        var si = years.indexOf(F.shiftAfter);
        if (si >= 0 && si < n - 1) {
          var xs = cx(si + 1);
          s += '<line x1="' + xs + '" x2="' + x1 + '" y1="' + 10 + '" y2="10" style="stroke:' + COL.warn + ';stroke-width:1.5"/><line x1="' + xs + '" x2="' + xs + '" y1="10" y2="15" style="stroke:' + COL.warn + ';stroke-width:1.5"/><line x1="' + x1 + '" x2="' + x1 + '" y1="10" y2="15" style="stroke:' + COL.warn + ';stroke-width:1.5"/>';
          s += '<text x="' + (xs - 4) + '" y="13" text-anchor="end" class="vz-warn" style="font-size:10.5px">year may be shifted by one</text>';
        }
      }
      // rows
      shown.forEach(function (r, k) {
        var yTop = hTop + k * rowH + nameH, yb = yTop + sh;
        // light horizontal baseline (the only gridline)
        s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + (yb + .5) + '" y2="' + (yb + .5) + '" style="stroke:' + COL.grid + '"/>';
        if (r.flagged) s += '<rect x="' + (phone ? 0 : x0 - 7) + '" y="' + (phone ? yTop - nameH + 2 : yTop + 2) + '" width="3" height="' + (phone ? nameH + sh - 4 : sh - 2) + '" style="fill:' + COL.warn + '"><title>' + esc(r.name + ': carries the Boro year-shift flag') + '</title></rect>';
        // labels
        var apprTxt = r.appr != null ? 'approved ' + r.appr : 'approval year unknown';
        var pv = function (p) { return p.share < 0.01 ? p.value_printed : fmt(p.share); };
        var peakTxt = r.peak ? 'peak ' + pv(r.peak) + ', ' + r.peak.year : 'no printed share';
        var lastTxt = r.lastP && r.peak && r.lastP.year !== r.peak.year ? (r.inLatest ? 'latest ' : 'last listed ') + pv(r.lastP) + ', ' + r.lastP.year : (r.inLatest ? 'peak is the latest table' : 'not in the latest table');
        if (phone) {
          s += '<a href="' + esc(link(r.id)) + '" target="_blank" rel="noopener"><text x="' + (x0) + '" y="' + (yTop - 4) + '" class="vz-lab" style="font-weight:600">' + esc(r.name) + '</text></a>';
          s += '<text x="' + x1 + '" y="' + (yTop - 4) + '" text-anchor="end" style="font-size:10.5px">' + esc(apprTxt + '; ' + peakTxt) + '</text>';
        } else {
          s += '<a href="' + esc(link(r.id)) + '" target="_blank" rel="noopener"><text x="' + (x0 - 12) + '" y="' + (yTop + 11) + '" text-anchor="end" class="vz-lab" style="font-weight:600">' + esc(r.name) + '</text></a>';
          s += '<text x="' + (x0 - 12) + '" y="' + (yTop + 24) + '" text-anchor="end" style="font-size:10.5px">' + esc(apprTxt) + '</text>';
          s += '<text x="' + (x1 + 18) + '" y="' + (yTop + 11) + '" style="font-size:10.5px;fill:' + COL.ink + '">' + esc(peakTxt) + '</text>';
          s += '<text x="' + (x1 + 18) + '" y="' + (yTop + 24) + '" style="font-size:10.5px">' + esc(lastTxt) + '</text>';
        }
        // cells
        F.withT.forEach(function (y) {
          var i = years.indexOf(y), p = r.pts[y], c0 = cx(i), cm = c0 + cw / 2, gap = cw > 6 ? 1 : 0.5;
          if (!p) { s += '<circle cx="' + cm + '" cy="' + (yb - 3) + '" r="' + Math.min(1.8, cw / 3) + '" style="fill:none;stroke:' + COL.ink3 + ';stroke-width:.9"/>'; return; }
          if (p.share == null) { s += '<rect x="' + (c0 + gap) + '" y="' + (yb - sh + 1) + '" width="' + Math.max(1, cw - 2 * gap) + '" height="' + (sh - 1) + '" style="fill:none;stroke:' + COL.ink3 + ';stroke-dasharray:2 1.5"/>'; return; }
          if (p.share === 0) { s += '<rect x="' + (c0 + gap / 2) + '" y="' + (yb - 2) + '" width="' + Math.max(1, cw - gap) + '" height="2" style="fill:' + COL.ink + '"/>'; return; }
          if (o.encoding === 'shade') {
            var c = 0; BREAKS.forEach(function (b) { if (p.share >= b) c++; });
            s += '<rect x="' + (c0 + gap / 2) + '" y="' + (yb - sh) + '" width="' + Math.max(1, cw - gap) + '" height="' + sh + '" style="fill:' + COL.seq[c] + '"/>';
          } else if (o.encoding === 'dot') {
            var rr = Math.max(0.8, Math.sqrt(p.share / scaleMax) * Math.min(sh / 2 + 2, cw * 0.9));
            s += '<circle cx="' + cm + '" cy="' + (yb - sh / 2) + '" r="' + rr + '" style="fill:' + COL.rice + ';fill-opacity:.85"/>';
          } else {
            var h = Math.max(1, p.share / scaleMax * sh);
            s += '<rect x="' + (c0 + gap / 2) + '" y="' + (yb - h) + '" width="' + Math.max(1, cw - gap) + '" height="' + h + '" style="fill:' + COL.rice + '"/>';
          }
        });
        // approval tick
        if (r.appr != null) {
          var ia = cropYearOf(r.appr, years);
          if (ia >= 0) s += '<line x1="' + cx(ia) + '" x2="' + cx(ia) + '" y1="' + (yb - sh - 3) + '" y2="' + (yb + 3) + '" style="stroke:' + COL.ink + ';stroke-width:1.5"/>';
        }
        // first listed triangle
        var fi = years.indexOf(r.firstY), fm = cx(fi) + cw / 2;
        s += '<path d="M' + (fm - 3.2) + ' ' + (yb + 7.5) + ' L' + fm + ' ' + (yb + 2) + ' L' + (fm + 3.2) + ' ' + (yb + 7.5) + ' Z" style="' + (r.coverage ? 'fill:' + COL.bg + ';stroke:' + COL.ink + ';stroke-width:1' : 'fill:' + COL.ink) + '"/>';
        // censoring chevrons
        var ym = yb - sh / 2;
        if (r.leftCens) { var xl = cx(years.indexOf(F.first)) - 3; s += '<path d="M' + xl + ' ' + (ym - 4) + ' L' + (xl - 4) + ' ' + ym + ' L' + xl + ' ' + (ym + 4) + ' M' + (xl - 5) + ' ' + (ym - 4) + ' L' + (xl - 9) + ' ' + ym + ' L' + (xl - 5) + ' ' + (ym + 4) + '" style="fill:none;stroke:' + COL.ink2 + ';stroke-width:1.3"/>'; }
        if (r.rightOpen) { var xr = cx(years.indexOf(F.last)) + cw + 3; s += '<path d="M' + xr + ' ' + (ym - 4) + ' L' + (xr + 4) + ' ' + ym + ' L' + xr + ' ' + (ym + 4) + ' M' + (xr + 5) + ' ' + (ym - 4) + ' L' + (xr + 9) + ' ' + ym + ' L' + (xr + 5) + ' ' + (ym + 4) + '" style="fill:none;stroke:' + COL.ink2 + ';stroke-width:1.3"/>'; }
      });
      // year axis
      var step = phone ? 10 : 5, lastI = n - 1;
      years.forEach(function (y, i) {
        if ((i % step === 0 && lastI - i >= step * 0.8) || i === lastI) s += '<text x="' + (i === lastI ? cx(i) + cw : cx(i) + cw / 2) + '" y="' + (Hh - 8) + '" text-anchor="' + (i === lastI ? 'end' : 'middle') + '">' + esc(y) + '</text>';
      });
      s += '<rect class="vz-hit" x="' + x0 + '" y="' + (hTop - 8) + '" width="' + (x1 - x0) + '" height="' + (Hh - hTop - 20) + '"/>';
      plot.innerHTML = s + '</svg>';

      // hover: one tip per cell
      var svg = plot.firstChild, hit = svg.querySelector('.vz-hit');
      function at(e) {
        var bb = svg.getBoundingClientRect(), i = Math.floor((e.clientX - bb.left - x0) / cw), k = Math.floor((e.clientY - bb.top - hTop) / rowH);
        if (i < 0 || i >= n || k < 0 || k >= shown.length) return null;
        var y = years[i], r = shown[k], p = r.pts[y], shifted = F.shiftAfter && y > F.shiftAfter && r.flagged;
        var t = '<b>' + esc(r.name) + '</b>, ' + esc(season + ' ' + y) + '<br>';
        if (F.noTable.indexOf(y) >= 0) t += 'No BRRI ' + esc(season) + ' table for this year.';
        else if (!p) t += 'Not listed in this year\'s table (not zero).';
        else if (p.share == null) t += 'Printed cell left blank in the register (printed "' + esc(p.value_printed) + '"); share unknown. ' + esc(p.estimate_id);
        else if (p.share === 0) t += 'Printed as ' + esc(p.value_printed) + ': a measured value that rounds to zero, not a gap (' + esc(p.estimate_id) + ')';
        else t += esc(fmt(p.share)) + ' percent of national ' + esc(season) + ' rice area (' + esc(p.estimate_id) + ')';
        if (shifted) t += '<br><span style="color:' + COL.warn + '">Year header may be shifted by one year.</span>';
        if (r.appr != null && firstCal(y) === r.appr) t += '<br>Register approval year: ' + esc(r.appr);
        return t;
      }
      hit.addEventListener('mousemove', function (e) { var t = at(e); if (t) tip.show(e, t); else tip.hide(); });
      hit.addEventListener('mouseleave', tip.hide);
      hit.addEventListener('click', function (e) { var t = at(e); if (t) tip.show(e, t); });

      // table alternative
      var head = ['Variety', 'Approved (register)', 'First listed', 'Peak share (year)', 'Latest listed share (year)', 'Marks'].concat(years);
      var body = shown.map(function (r) {
        var marks = [];
        if (r.leftCens) marks.push('already listed in the first table');
        if (r.rightOpen) marks.push('highest share in the latest table');
        if (r.coverage) marks.push('first listed when the table expanded');
        if (r.beforeAppr) marks.push('listed before its approval year');
        if (r.flagged) marks.push('Boro year-shift flag');
        if (r.blank.length) marks.push(r.blank.length + ' printed cell left blank');
        return '<tr><td><a href="' + esc(link(r.id)) + '" target="_blank" rel="noopener">' + esc(r.name) + '</a></td><td>' + esc(r.appr != null ? r.appr : 'unknown') + '</td><td>' + esc(r.firstY) + '</td><td class="r">' + (r.peak ? esc(fmt(r.peak.share)) + ' (' + esc(r.peak.year) + ')' : 'unknown') + '</td><td class="r">' + (r.lastP ? esc(fmt(r.lastP.share)) + ' (' + esc(r.lastP.year) + ')' : 'unknown') + '</td><td class="wrap">' + esc(marks.join('; ')) + '</td>' +
          years.map(function (y) {
            if (F.noTable.indexOf(y) >= 0) return '<td class="na">no table</td>';
            var p = r.pts[y]; if (!p) return '<td class="na">not listed</td>'; if (p.share == null) return '<td class="na">blank as printed</td>';
            return '<td class="r" title="' + esc(p.estimate_id) + '">' + esc(p.value_printed) + (F.shiftAfter && y > F.shiftAfter && p.boro_year_shift ? '*' : '') + '</td>';
          }).join('') + '</tr>';
      }).join('');
      Q('.vz-tw').innerHTML = '<table><caption>' + esc(season) + ': percent of national ' + esc(season) + ' rice area, as printed</caption><thead><tr>' + head.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + body + '</tbody></table>' +
        (F.nFlagRows ? '<p class="vz-cav">* year header may be shifted by one year (Boro flag). Hover a value for its ledger id.</p>' : '<p class="vz-cav">Hover a value for its ledger id.</p>');
    }

    if (o.controls) {
      Array.prototype.forEach.call(fig.querySelectorAll('.vz-seg button'), function (b) { b.addEventListener('click', function () { season = b.getAttribute('data-s'); added = {}; Array.prototype.forEach.call(fig.querySelectorAll('.vz-seg button'), function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); }); });
      var inp = Q('.vz-ctl input');
      var add = function () {
        var q = inp.value.trim().toLowerCase(); if (!q) return;
        var ser = BR.series.filter(function (s) { return s.season === season; });
        var hit = ser.filter(function (s) { return s.variety_name.toLowerCase() === q; })[0] || ser.filter(function (s) { return s.variety_name.toLowerCase().replace(/\s+/g, '').indexOf(q.replace(/\s+/g, '')) >= 0; })[0];
        if (hit) { added[hit.variety_id] = true; inp.value = ''; draw(); }
        else Q('.vz-sel').textContent = 'No BRRI ' + season + ' series matches "' + inp.value + '".';
      };
      Q('[data-act="add"]').addEventListener('click', add);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
      inp.addEventListener('change', add);
      Q('[data-act="all"]').addEventListener('click', function () { showAll = !showAll; draw(); });
      Q('[data-act="reset"]').addEventListener('click', function () { showAll = false; added = {}; draw(); });
    }
    draw();
    observe(plot, draw);
    return {redraw: draw, setSeason: function (se) { season = se; draw(); }};
  };
})();
