/* window.VIZ.fish: the aquatic story, built from three separate kinds of evidence that are never put on one scale.
   Agent D, 9 Dec 2026. Hand-made SVG, no libraries.
     1. timeline(el, fm)       Strain and germplasm events by species lane, from the register (fm = fish_mech.json,
                               fish_timeline). Dated marks only where the register records a date; planned releases are
                               open dashed marks; undated strains are listed, not placed.
     2. levels(el, fm)         Evidence by level, kept in separate columns: hatchery, fry dissemination, household
                               purchase (2024), household practice and persistence. Each value keeps its own unit,
                               denominator, year and grade. No funnel, no shared axis.
     3. species(el, waves)     Pond, tilapia and carp shares by survey round (waves = verified_waves.json or
                               geo_indicators.json), dots with 95% intervals and no line between rounds.
   Tilapia here is species code 10 and is never labelled GIFT: no BIHS round before 2024 asks the strain.
   Household transitions (alluvial) are not drawn: there is no weighted, attrition-adjusted panel aggregate. */
(function () {
  'use strict';
  const VIZ = window.VIZ = window.VIZ || {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const fmt = (v, d = 1) => v == null || isNaN(v) ? '' : (+v).toFixed(d);
  // the site's grade label (letter plus what it means) when the site is loaded; the letter alone in the lab
  const grade = g => window.SB && window.SB.gradeLabel ? window.SB.gradeLabel(g) : 'grade ' + g;
  const ROLE = {'1': 'CGIAR line released directly', '2': 'CGIAR parent or earlier ancestor', '3': 'collaboration or funding only', '4': 'no CGIAR element', '5': 'unknown'};
  const LANES = [
    ['Tilapia', s => /tilapia|GIFT/i.test(s)],
    ['Rohu', s => /rohu/i.test(s)],
    ['Catla', s => /catla/i.test(s)],
    ['Silver carp', s => /silver carp/i.test(s)],
    ['Other species', () => true]
  ];
  const laneOf = t => LANES.findIndex(([, f]) => f((t.species || '') + ' ' + (t.name || '')));
  const short = t => (t.name || '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/^WorldFish /, 'WorldFish ').trim();

  VIZ.fish = {};

  // ---------- 1. timeline ----------
  VIZ.fish.timeline = function (root, fm, opt = {}) {
    root.classList.add('vz', 'vz-fish-tl', 'vz-full');
    const T = fm.fish_timeline;
    const cw = opt.width || root.clientWidth || 900, narrow = cw < 560;
    // revision cycle 4: on wide screens the timeline takes the content width (drawn at 1:1, so its text stays 12px)
    const y0 = 1992, y1 = 2028, W = narrow ? 360 : Math.max(960, Math.round(cw)), L = narrow ? 74 : 96, R = narrow ? 10 : 270, laneH = narrow ? 64 : 74, top = 30;
    const x = y => L + (W - L - R) * (y - y0) / (y1 - y0);
    const dated = T.filter(t => t.year != null), planned = T.filter(t => t.year == null && /planned/.test((t.status || '') + (t.flags || ''))),
      undated = T.filter(t => t.year == null && !planned.includes(t));
    // only lanes with an entry: an empty species row is not drawn
    const act = LANES.map((_, i) => i).filter(i => dated.some(t => laneOf(t) === i) || planned.some(t => laneOf(t) === i && (t.planned_year != null || !narrow)) || (!narrow && undated.some(t => laneOf(t) === i)));
    const H = top + laneH * act.length + 26;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Timeline of improved fish strains and WorldFish germplasm events by species, from the register; the table below lists every entry">`;
    // horizontal rules only (house rule): a time axis with short ticks, no vertical gridlines
    s += `<line x1="${L}" x2="${W - R}" y1="${H - 22}" y2="${H - 22}" class="vz-base"></line>`;
    for (let y = 1995; y <= 2025; y += 5) s += `<line x1="${x(y)}" x2="${x(y)}" y1="${H - 22}" y2="${H - 18}" class="vz-base"></line><text x="${x(y)}" y="${H - 6}" text-anchor="middle">${y}</text>`;
    // the household survey round the evidence comes from
    // revision cycle 4 (final review, issue 11): the rule is drawn after the labels are placed, in pieces that stop short of every
    // label it would cross, so it never cuts through a label; the placeholder keeps it behind the marks
    s += `<text x="${x(2024) - 3}" y="${top - 12}" text-anchor="end" class="vz-lab">SPIA-BIHS 2024 survey</text>@@RULE@@`;
    const ruleX = x(2024), gaps = [];
    act.forEach((i, pos) => {
      const name = LANES[i][0], yy = top + laneH * pos + laneH / 2;
      s += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" style="stroke:var(--mx-rule);stroke-width:1"></line><text x="${L - 8}" y="${yy + 4}" text-anchor="end" class="vz-lab-b">${esc(narrow && name === "Other species" ? "Other" : name)}</text>`;
      const items = dated.filter(t => laneOf(t) === i).sort((a, b) => a.year - b.year)
        .concat(planned.filter(t => laneOf(t) === i && t.planned_year != null).map(t => Object.assign({}, t, {year: t.planned_year, _planned: true})));
      // labels: greedy tiers (above 1, below 1, above 2, below 2) so neighbours never overlap
      const tiers = narrow ? [-10, 19, -22, 31] : [-11, 20, -25, 34], used = tiers.map(() => -1e9);
      items.forEach(t => {
        const cx = x(t.year);
        const txt = narrow ? String(t.year) : short(t) + (t._planned ? ' (planned)' : '') + ', ' + t.year;
        const tw = txt.length * 6.6;
        const anchor = cx + tw / 2 > W - 4 ? 'end' : (cx - tw / 2 < L ? 'start' : 'middle');
        const xs = anchor === 'end' ? cx - tw : anchor === 'start' ? cx : cx - tw / 2;
        let k = tiers.findIndex((_, i) => used[i] < xs - 8); if (k < 0) k = 0; used[k] = xs + tw;
        const ty = yy + tiers[k];
        if (xs - 3 <= ruleX && ruleX <= xs + tw + 3) gaps.push([ty - 13, ty + 5]);
        const tip = `${t.name}. ${t._planned ? 'Planned for ' + t.year + ' per the register note' : 'Date as recorded: ' + (t.date_as_recorded || t.year)}. ${ROLE[t.cgiar_role] || ''}${t.cgiar_center ? ', ' + t.cgiar_center : ''}. ${t.status || ''}`;
        const mark = t._planned ? `<circle cx="${cx}" cy="${yy}" r="5" style="fill:var(--mx-bg);stroke:var(--mx-fish);stroke-width:1.4;stroke-dasharray:2 1.5"></circle>`
          : t.kind === 'strain' ? `<rect x="${cx - 5}" y="${yy - 5}" width="10" height="10" style="fill:var(--mx-fish)"></rect>`
          : `<circle cx="${cx}" cy="${yy}" r="5" style="fill:var(--mx-fish)"></circle>`;
        s += `<g><title>${esc(tip)}</title>${mark}<text x="${cx}" y="${ty}" text-anchor="${anchor}" class="vz-lab vz-halo" style="font-size:12px">${esc(txt)}</text></g>`;
      });
      if (!narrow) {
        const pn = planned.filter(t => laneOf(t) === i && t.planned_year == null), un = undated.filter(t => laneOf(t) === i);
        const lines = pn.map(t => `${short(t)}: planned, no year`).concat(un.map(t => `${short(t)}: no date`));
        lines.slice(0, 3).forEach((ln, k) => { s += `<text x="${W - R + 12}" y="${yy - 8 + k * 13}" style="font-size:12px">${esc(ln.length > 54 ? ln.slice(0, 53) + '…' : ln)}</text>`; });
      }
    });
    { let a = top - 6; const b = top + laneH * act.length - 8, segs = [];
      gaps.sort((p, q) => p[0] - q[0]).forEach(([g0, g1]) => { if (g0 > a) segs.push([a, Math.min(g0, b)]); a = Math.max(a, g1); });
      if (a < b) segs.push([a, b]);
      s = s.replace('@@RULE@@', segs.filter(([p, q]) => q - p > 2).map(([p, q]) => `<line x1="${ruleX}" x2="${ruleX}" y1="${p}" y2="${q}" style="stroke:var(--mx-ink-2);stroke-width:1;stroke-dasharray:2 3"></line>`).join('')); }
    if (!narrow) s += `<text x="${W - R + 12}" y="${top - 12}" class="vz-lab-b">In the register, not placed (no date)</text>`;
    s += '</svg>';
    const key = `<ul class="mx-key"><li><svg width="12" height="12" aria-hidden="true"><rect x="1" y="1" width="10" height="10" style="fill:var(--mx-fish)"></rect></svg>Strain release, date in register</li>
      <li><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" style="fill:var(--mx-fish)"></circle></svg>WorldFish germplasm event</li>
      <li><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" style="fill:var(--mx-bg);stroke:var(--mx-fish);stroke-width:1.4;stroke-dasharray:2 1.5"></circle></svg>Planned, not yet released</li></ul>`;
    const rows = T.slice().sort((a, b) => (a.year || 9999) - (b.year || 9999)).map(t => `<tr><td>${esc(t.name)}</td><td>${esc(t.species || '')}</td><td>${esc(t.kind)}</td><td>${t.date_as_recorded ? esc(t.date_as_recorded) : (t.planned_year ? 'planned ' + t.planned_year : '<span class="vz-na">no date in register</span>')}</td><td>${esc(ROLE[t.cgiar_role] || 'unknown')}${t.cgiar_center ? ', ' + esc(t.cgiar_center) : ''}</td><td>${esc(t.status || '')}</td><td class="vz-na">${esc(t.flags || '')}</td></tr>`).join('');
    root.innerHTML = key + s + (narrow ? `<ul class="vz-note" style="padding-left:18px">${dated.slice().sort((a, b) => a.year - b.year).map(t => `<li>${t.year}: ${esc(t.name)}</li>`).join('')}${planned.filter(t => t.planned_year != null).map(t => `<li>${t.planned_year}, planned: ${esc(t.name)}</li>`).join('')}</ul><p class="vz-note">${undated.length} strains have no date in the register and ${planned.filter(t => t.planned_year == null).length} planned release states no year; all are in the table.</p>` : '') +
      `<details class="vz-alt"><summary>Table: all ${T.length} register entries (strains and events)</summary><div class="vz-tw"><table><thead><tr><th>Name</th><th>Species</th><th>Kind</th><th>Date as recorded</th><th>Register CGIAR code</th><th>Status</th><th>Register flags</th></tr></thead><tbody>${rows}</tbody></table></div></details>` +
      `<p class="vz-src">Source: Bangladesh Rice Variety Register, fish section (strains and germplasm events, read only). Dates are as the register records them; several are year-only or single-source (see the flags in the table).</p>`;
  };

  // ---------- 2. evidence by level ----------
  // opt.expert: rows from the local reach.csv (the stocktake workshop's expert estimate), passed in by the page; fish_mech.json
  // itself carries no stocktake data (design_decisions.md D20). opt.caveat replaces the default caveat (one per chart).
  VIZ.fish.levels = function (root, fm, opt = {}) {
    // one dot plot: every share on its own 0-100 track (a hatchery share, a household share, a village share are different
    // populations, so each row keeps its unit and no two rows are compared); counts of fry, hatcheries or farmers are
    // printed as text, never drawn. Bounds as printed ("less than", "over") and ranges keep their form.
    root.classList.add('vz', 'vz-fish-lv', 'vz-full');
    const L = fm.fish_levels;
    const GROUPS = [
      ['hatchery', 'Hatcheries: is the improved germplasm in supply? Not adoption.'],
      ['fingerling and fry dissemination', 'Fry and training handed out by projects: dissemination, never adoption.'],
      ['household purchase (2024)', 'Households that bought fingerlings of the strain, by their own report: lower bounds.'],
      ['household practice and persistence', 'Household practice and persistence: small indigenous species with carp.']
    ];
    const parse = v => {
      const t = String(v).trim(); let m;
      if (/^-?[\d.]+$/.test(t)) return {kind: 'exact', v: +t};
      if ((m = t.match(/^less than ([\d.]+)$/i))) return {kind: 'lt', v: +m[1]};
      if ((m = t.match(/^over ([\d.]+)$/i))) return {kind: 'gt', v: +m[1]};
      if ((m = t.match(/^([\d.]+)\s*-\s*([\d.]+)$/))) return {kind: 'range', lo: +m[1], hi: +m[2], v: +m[2]};
      return null;
    };
    const unitShort = u => String(u || '').replace(/\s*\(range\)\s*/, '');
    function track(r, p, W) {
      const x0 = 6, x1 = W - 92, X = v => x0 + Math.max(0, Math.min(100, v)) / 100 * (x1 - x0), y = 13;
      let s = `<svg width="${W}" height="26" role="img" aria-label="${esc(r.label + ', ' + r.year + ': ' + r.value + ' ' + r.unit)}"><title>${esc(r.metric + ': ' + r.value + ' ' + r.unit + ' (' + r.year + ')')}</title>`;
      s += `<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" style="stroke:var(--mx-rule);stroke-width:1"></line>`;
      [0, 50, 100].forEach(t => { s += `<line x1="${X(t)}" x2="${X(t)}" y1="${y - 4}" y2="${y + 4}" class="vz-base"></line>`; });
      let xl;
      if (p.kind === 'exact') { s += `<circle cx="${X(p.v)}" cy="${y}" r="5" style="fill:var(--mx-fish)"></circle>`; xl = X(p.v) + 9; }
      else if (p.kind === 'range') { s += `<line x1="${X(p.lo)}" x2="${X(p.hi)}" y1="${y}" y2="${y}" style="stroke:var(--mx-fish);stroke-width:5"></line>`; xl = X(p.hi) + 8; }
      else {
        const dir = p.kind === 'lt' ? -1 : 1, xv = X(p.v);
        s += `<circle cx="${xv}" cy="${y}" r="5" style="fill:var(--mx-bg);stroke:var(--mx-fish);stroke-width:1.6"></circle><path d="M${xv + dir * 9} ${y - 4} L${xv + dir * 13} ${y} L${xv + dir * 9} ${y + 4}" style="fill:none;stroke:var(--mx-fish);stroke-width:1.4"></path>`;
        xl = dir > 0 ? xv + 18 : xv + 9;
      }
      s += `<text x="${xl}" y="${y + 4}" class="vz-lab vz-halo">${esc(r.value)} percent</text>`;
      return s + '</svg>';
    }
    function draw() {
      // revision cycle 4: on wide screens the four groups sit in two columns, so the tracks fill the page instead of a narrow strip
      const cw = root.clientWidth || 760, two = cw >= 1000;
      const W = two ? Math.floor((cw - 48) / 2) : Math.max(280, Math.min(cw, 760));
      let h = `<p class="vz-note" style="margin:0 0 6px">Each track runs from none to all of its own population, named in the row. Open dot and arrow: a bound as SPIA prints it ("less than", "over"); a bar: a printed range. Counts are written out, not drawn.</p>`;
      GROUPS.forEach(([k, head]) => {
        const rows = L.filter(r => r.level === k); if (!rows.length) return;
        h += `<div class="lv-g"><h4 class="lv-h">${esc(head)}</h4>`;
        rows.forEach(r => {
          const p = parse(r.value), pct = /percent/.test(r.unit) && p;
          const lb = /lower bound/i.test(r.flags || '') ? '; lower bound' : '';
          h += `<div class="lv-row"><p class="lv-t"><b>${esc(r.label)}</b>, ${esc(r.year)}: ${esc(r.metric)}${pct ? ` <span class="lv-u">(${esc(unitShort(r.unit))}${lb})</span>` : ''}</p>` +
            (pct ? track(r, p, W) : `<p class="lv-c">${esc(r.value)}${String(r.value).toLowerCase().includes(String(r.unit).toLowerCase()) ? '' : ` <span class="lv-u">(${esc(r.unit)})</span>`}${lb}</p>`) + `</div>`;
        });
        h += '</div>';
      });
      h = h.replace(/(<div class="lv-g">[\s\S]*<\/div>)/, `<div class="lv-grid" style="display:grid;grid-template-columns:${two ? '1fr 1fr' : '1fr'};gap:0 48px;align-items:start">$1</div>`);
      const ex = opt.expert || [];
      if (ex.length) h += `<p class="vz-note"><b>${esc(opt.expertLabel || 'Expert estimate, kept apart and never plotted with survey values:')}</b> ${ex.map(r => `${esc(r.source_innovation_label || r.label || '')}: ${esc(r.value)} ${esc(r.unit)} (${esc(r.year)}; ${esc(grade(r.evidence_grade))}).`).join(' ')}</p>`;
      h += `<p class="vz-cav">${opt.caveat || 'Each row answers a different question about a different population (hatcheries, project fry, rohu or tilapia farmers, aquaculture households); rows are never compared on one scale.'}</p>
        <p class="vz-src">${opt.source || 'Source: SPIA 2025 report, each value with its page or table in the table below.'}</p>
        <details class="vz-alt"><summary>Table: every value, with its grade, page and ledger row</summary><div class="vz-tw"><table><thead><tr><th>Level</th><th>What</th><th>Value as printed</th><th>Unit</th><th>Year</th><th>Grade</th><th>Page or table</th><th>Estimate</th></tr></thead><tbody>${L.map(r => `<tr><td>${esc(r.level)}</td><td>${esc(r.label)}: ${esc(r.metric)}</td><td class="r">${esc(r.value)}</td><td>${esc(r.unit)}</td><td>${esc(r.year)}</td><td>${esc(grade(r.evidence_grade))}</td><td>${esc(r.page_or_table)}</td><td>${esc(r.estimate_id)}</td></tr>`).join('')}</tbody></table></div></details>`;
      root.innerHTML = h;
    }
    draw();
    let lastW = root.clientWidth;
    new ResizeObserver(() => { if (root.clientWidth !== lastW) { lastW = root.clientWidth; draw(); } }).observe(root);
  };

  // ---------- 3. species and practice by round ----------
  VIZ.fish.species = function (root, waves, opt = {}) {
    root.classList.add('vz', 'vz-fish-sp');
    const meta = id => (waves.indicators || {})[id] || ((waves.meta || {}).indicators || {})[id] || {label: id};
    const rounds = (waves.meta && waves.meta.rounds) || Object.keys(waves.rounds);
    const SETS = {
      agri: {lab: 'Of agricultural households', ids: ['POND', 'TILAPIA', 'CARP_ANY', 'CARP_POLY']},
      pond: {lab: 'Of households with a pond', ids: ['TILAPIA_P', 'CARP_POLY_P']}
    };
    let mode = opt.mode || 'agri';
    function draw() {
      const ids = SETS[mode].ids.filter(id => rounds.some(r => ((waves.rounds[r] || {}).national || {})[id]));
      const vals = []; ids.forEach(id => rounds.forEach(r => { const c = waves.rounds[r].national[id]; if (c && c.value != null) vals.push(c.value + 1.96 * (c.se || 0)); }));
      const max = Math.ceil(Math.max(...vals) / 10) * 10;
      const cw = root.clientWidth || 900, cols = cw < 700 ? 2 : Math.min(ids.length, 4), W = Math.max(150, Math.floor((cw - (cols - 1) * 16) / cols)), H = 176, Lm = 30, Rm = 26, B = 28, T = 26;
      const y = v => T + (H - T - B) * (1 - v / max), step = (W - Lm - Rm) / rounds.length, x = j => Lm + step * (j + 0.5);
      const rl = r => step < 52 ? String(r).slice(0, 4) : r;   // narrow panels name a round by its first year
      const panels = ids.map(id => {
        const m = meta(id);
        let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(m.label)} by round; values in the table below">`;
        s += `<text x="0" y="12" class="vz-lab-b">${esc(m.short || m.label)}</text>`;
        [0, max / 2, max].forEach(t => { s += `<line x1="${Lm}" x2="${W}" y1="${y(t)}" y2="${y(t)}" class="${t === 0 ? 'vz-base' : 'vz-grid'}"></line><text x="${Lm - 5}" y="${y(t) + 4}" text-anchor="end">${t}</text>`; });
        // the 2024 instrument is a different questionnaire: mark the break
        const j24 = rounds.indexOf('2024');
        if (j24 > 0) s += `<line x1="${(x(j24 - 1) + x(j24)) / 2}" x2="${(x(j24 - 1) + x(j24)) / 2}" y1="${T - 4}" y2="${H - B}" style="stroke:var(--mx-ink-3);stroke-width:1;stroke-dasharray:3 3"></line>`;
        rounds.forEach((r, j) => {
          const c = waves.rounds[r].national[id];
          s += `<text x="${x(j)}" y="${H - 10}" text-anchor="middle" style="font-size:12px">${esc(rl(r))}</text>`;
          if (!c || c.value == null) { s += `<text x="${x(j)}" y="${y(0) - 6}" text-anchor="middle" class="vz-na" style="font-size:12px">${c && c.suppressed_reason ? 'fewer than 10 households' : 'no est.'}</text>`; return; }
          if (c.se != null) s += `<line x1="${x(j)}" x2="${x(j)}" y1="${y(Math.max(0, c.value - 1.96 * c.se))}" y2="${y(c.value + 1.96 * c.se)}" style="stroke:var(--mx-fish);stroke-width:1.3"></line>`;
          s += `<circle cx="${x(j)}" cy="${y(c.value)}" r="4.2" style="fill:var(--mx-fish)"></circle>`;
          // first and last values, set beside their dots and clear of the dashed 2024 rule
          if (j === 0 || j === rounds.length - 1) s += `<text x="${x(j) + 8}" y="${y(c.value) + 4}" text-anchor="start" class="vz-lab vz-halo">${fmt(c.value, 0)}</text>`;
        });
        return `<figure style="margin:0;min-width:0">${s}</svg></figure>`;
      }).join('');
      const table = `<details class="vz-alt"><summary>Table: national values, percent ± 95% interval (n households)</summary><div class="vz-tw"><table><thead><tr><th>Indicator</th>${rounds.map(r => `<th class="r">${esc(r)}</th>`).join('')}</tr></thead><tbody>${ids.map(id => `<tr><td>${esc(meta(id).label)}</td>${rounds.map(r => { const c = waves.rounds[r].national[id]; return c && c.value != null ? `<td class="r">${fmt(c.value)} <span class="vz-na">± ${fmt(1.96 * (c.se || 0))} (${c.n})</span></td>` : '<td class="r vz-na">no estimate</td>'; }).join('')}</tr>`).join('')}</tbody></table></div></details>`;
      root.innerHTML = `<div class="vz-seg" role="group" aria-label="Denominator">${Object.entries(SETS).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="${k === mode}">${esc(v.lab)}</button>`).join('')}</div>
        <div class="vz-sm" style="--n:${Math.min(ids.length, 4)}">${panels}</div>
        <p class="vz-note">Dot: weighted share; line: 95% interval. Dashed rule: the 2024 round is a different questionnaire (SPIA's water-body roster) from the BIHS pond roster of earlier rounds.${rounds.some(r => rl(r) !== r) ? ' Rounds are named by their first year.' : ''} Tilapia is the species, not GIFT: no round before 2024 asks the strain.</p>${table}
        <p class="vz-src">${opt.source ? esc(opt.source) : `Source: ${esc((waves.meta && (waves.meta.built_by || waves.meta.source)) || 'verified aggregates')} on the verified SPIA agricultural frame; any pond matches SPIA Figure 10 in all four rounds.`}</p>`;
      root.querySelectorAll('.vz-seg button').forEach(b => b.onclick = () => { mode = b.dataset.k; draw(); });
    }
    draw();
    let lw0 = root.clientWidth;
    new ResizeObserver(() => { if (root.clientWidth !== lw0) { lw0 = root.clientWidth; draw(); } }).observe(root);
  };
})();
