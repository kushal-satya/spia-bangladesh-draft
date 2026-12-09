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
    root.classList.add('vz', 'vz-fish-tl');
    const T = fm.fish_timeline;
    const narrow = (opt.width || root.clientWidth || 900) < 560;
    const y0 = 1992, y1 = 2028, W = narrow ? 360 : 960, L = narrow ? 74 : 96, R = narrow ? 10 : 270, laneH = narrow ? 64 : 74, top = 30;
    const x = y => L + (W - L - R) * (y - y0) / (y1 - y0);
    const dated = T.filter(t => t.year != null), planned = T.filter(t => t.year == null && /planned/.test((t.status || '') + (t.flags || ''))),
      undated = T.filter(t => t.year == null && !planned.includes(t));
    const H = top + laneH * LANES.length + 26;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Timeline of improved fish strains and WorldFish germplasm events by species, from the register; the table below lists every entry">`;
    for (let y = 1995; y <= 2025; y += 5) s += `<line x1="${x(y)}" x2="${x(y)}" y1="${top - 4}" y2="${H - 22}" class="vz-grid"></line><text x="${x(y)}" y="${H - 6}" text-anchor="middle">${y}</text>`;
    // the household survey round the evidence comes from
    s += `<line x1="${x(2024)}" x2="${x(2024)}" y1="${top - 14}" y2="${H - 22}" style="stroke:var(--mx-ink-2);stroke-width:1;stroke-dasharray:2 3"></line><text x="${x(2024) - 3}" y="${top - 16}" text-anchor="end" class="vz-lab">SPIA-BIHS 2024 survey</text>`;
    LANES.forEach(([name], i) => {
      const yy = top + laneH * i + laneH / 2;
      s += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" style="stroke:var(--mx-rule);stroke-width:1"></line><text x="${L - 8}" y="${yy + 4}" text-anchor="end" class="vz-lab-b">${esc(narrow && name === "Other species" ? "Other" : name)}</text>`;
      const items = dated.filter(t => laneOf(t) === i).sort((a, b) => a.year - b.year)
        .concat(planned.filter(t => laneOf(t) === i && t.planned_year != null).map(t => Object.assign({}, t, {year: t.planned_year, _planned: true})));
      // labels: greedy tiers (above 1, below 1, above 2, below 2) so neighbours never overlap
      const tiers = narrow ? [-10, 19, -22, 31] : [-11, 20, -25, 34], used = tiers.map(() => -1e9);
      items.forEach(t => {
        const cx = x(t.year);
        const txt = narrow ? String(t.year) : short(t) + (t._planned ? ' (planned)' : '') + ', ' + t.year;
        const tw = txt.length * (narrow ? 5.6 : 6.3);
        const anchor = cx + tw / 2 > W - 4 ? 'end' : (cx - tw / 2 < L ? 'start' : 'middle');
        const xs = anchor === 'end' ? cx - tw : anchor === 'start' ? cx : cx - tw / 2;
        let k = tiers.findIndex((_, i) => used[i] < xs - 8); if (k < 0) k = 0; used[k] = xs + tw;
        const ty = yy + tiers[k];
        const tip = `${t.name}. ${t._planned ? 'Planned for ' + t.year + ' per the register note' : 'Date as recorded: ' + (t.date_as_recorded || t.year)}. ${ROLE[t.cgiar_role] || ''}${t.cgiar_center ? ', ' + t.cgiar_center : ''}. ${t.status || ''}`;
        const mark = t._planned ? `<circle cx="${cx}" cy="${yy}" r="5" style="fill:var(--mx-bg);stroke:var(--mx-fish);stroke-width:1.4;stroke-dasharray:2 1.5"></circle>`
          : t.kind === 'strain' ? `<rect x="${cx - 5}" y="${yy - 5}" width="10" height="10" style="fill:var(--mx-fish)"></rect>`
          : `<circle cx="${cx}" cy="${yy}" r="5" style="fill:var(--mx-fish)"></circle>`;
        s += `<g><title>${esc(tip)}</title>${mark}<text x="${cx}" y="${ty}" text-anchor="${anchor}" class="vz-lab vz-halo" style="font-size:${narrow ? 10.5 : 11.5}px">${esc(txt)}</text></g>`;
      });
      if (!narrow) {
        const pn = planned.filter(t => laneOf(t) === i && t.planned_year == null), un = undated.filter(t => laneOf(t) === i);
        const lines = pn.map(t => `${short(t)}: planned, no year`).concat(un.map(t => `${short(t)}: no date`));
        lines.slice(0, 3).forEach((ln, k) => { s += `<text x="${W - R + 12}" y="${yy - 8 + k * 13}" style="font-size:11px">${esc(ln.length > 54 ? ln.slice(0, 53) + '…' : ln)}</text>`; });
      }
    });
    if (!narrow) s += `<text x="${W - R + 12}" y="${top - 12}" class="vz-lab-b">In the register, not placed (no date)</text>`;
    s += '</svg>';
    const key = `<ul class="mx-key"><li><svg width="12" height="12" aria-hidden="true"><rect x="1" y="1" width="10" height="10" style="fill:var(--mx-fish)"></rect></svg>Strain release, date in register</li>
      <li><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" style="fill:var(--mx-fish)"></circle></svg>WorldFish germplasm event</li>
      <li><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" style="fill:var(--mx-bg);stroke:var(--mx-fish);stroke-width:1.4;stroke-dasharray:2 1.5"></circle></svg>Planned, not yet released</li></ul>`;
    const rows = T.slice().sort((a, b) => (a.year || 9999) - (b.year || 9999)).map(t => `<tr><td>${esc(t.name)}</td><td>${esc(t.species || '')}</td><td>${esc(t.kind)}</td><td>${t.date_as_recorded ? esc(t.date_as_recorded) : (t.planned_year ? 'planned ' + t.planned_year : '<span class="vz-na">no date in register</span>')}</td><td>${esc(ROLE[t.cgiar_role] || 'unknown')}${t.cgiar_center ? ', ' + esc(t.cgiar_center) : ''}</td><td>${esc(t.status || '')}</td><td class="vz-na">${esc(t.flags || '')}</td></tr>`).join('');
    root.innerHTML = key + s + (narrow ? `<ul class="vz-note" style="padding-left:18px">${dated.slice().sort((a, b) => a.year - b.year).map(t => `<li>${t.year}: ${esc(t.name)}</li>`).join('')}${planned.filter(t => t.planned_year != null).map(t => `<li>${t.planned_year}, planned: ${esc(t.name)}</li>`).join('')}</ul><p class="vz-note">${undated.length} strains have no date in the register and ${planned.filter(t => t.planned_year == null).length} planned release states no year; all are in the table.</p>` : '') +
      `<details class="vz-alt"><summary>Table: all ${T.length} register entries (strains and events)</summary><div class="vz-tw"><table><thead><tr><th>Name</th><th>Species</th><th>Kind</th><th>Date as recorded</th><th>Register CGIAR code</th><th>Status</th><th>Register flags</th></tr></thead><tbody>${rows}</tbody></table></div></details>` +
      `<p class="vz-src">Source: Bangladesh Rice Variety Register, fish section (bgd_fish_strains.csv, bgd_fish_events.csv; read only), built into fish_mech.json by analysis/13_geo_data.R. Dates are as the register records them; several are year-only or single-source (see flags).</p>`;
  };

  // ---------- 2. evidence by level ----------
  VIZ.fish.levels = function (root, fm) {
    root.classList.add('vz', 'vz-fish-lv');
    const L = fm.fish_levels;
    const COLS = [
      ['hatchery', 'Hatchery', 'Is the improved germplasm in hatcheries? Supply side, not adoption.'],
      ['fingerling and fry dissemination', 'Fry dissemination', 'Fry moved or farmers trained by projects. Dissemination, never adoption.'],
      ['household purchase (2024)', 'Household purchase, 2024', 'Farmers who bought fingerlings of the strain, by their own report. Lower bounds.'],
      ['household practice and persistence', 'Household practice and persistence', 'Small indigenous species with carp, and who kept it.']
    ];
    const num = v => { const m = String(v).match(/^-?[\d.]+$/); return m ? +v : null; };
    const item = r => {
      const v = num(r.value), pct = /percent/.test(r.unit) && v != null && v <= 100;
      const bar = pct ? `<svg viewBox="0 0 200 12" width="100%" height="12" aria-hidden="true"><line x1="0" x2="200" y1="6" y2="6" style="stroke:var(--mx-rule);stroke-width:2"></line><line x1="0" x2="${2 * v}" y1="6" y2="6" style="stroke:var(--mx-fish);stroke-width:4"></line><line x1="200" x2="200" y1="2" y2="10" class="vz-base"></line></svg>` : '';
      const lb = /lower bound/i.test(r.flags || '') ? ' <span class="vz-flag">lower bound</span>' : '';
      return `<div class="vz-ev"><div class="v">${esc(r.value)}${pct ? '%' : ''}</div>
        <div class="u">${esc(r.label)}: ${esc(r.metric)}${lb}</div>${bar}
        <div class="g">${esc(r.year)} · grade ${esc(r.evidence_grade)} · ${esc(r.estimate_id)} · ${esc(r.page_or_table)}</div></div>`;
    };
    let h = `<div class="vz-levels">`;
    COLS.forEach(([k, t, w]) => { h += `<section class="vz-level" aria-label="${esc(t)}"><h4>${esc(t)}</h4><p class="vz-what">${esc(w)}</p>${L.filter(r => r.level === k).map(item).join('')}</section>`; });
    h += `</div>`;
    const ex = L.filter(r => r.level === 'expert estimate');
    if (ex.length) h += `<p class="vz-note"><b>Expert estimate, kept apart:</b> ${ex.map(r => `${esc(r.label)}: ${esc(r.value)} (unit: ${esc(r.unit)}; ${esc(r.year)}, grade ${esc(r.evidence_grade)}, ${esc(r.estimate_id)}). Never plotted with survey values.`).join(' ')}</p>`;
    h += `<p class="vz-note">${esc(fm.meta.panel_note)}</p>`;
    h += `<p class="vz-cav">Each column answers a different question about a different population (hatcheries, project fry, rohu or tilapia farmers, aquaculture households). Bars run 0 to 100 within one row only; rows and columns are never on a shared scale. SPIA gives three different household counts for G3 rohu; see the Fish page.</p>
      <p class="vz-src">Source: evidence/reach.csv (SPIA 2025 report rows with page; stocktake row STW-0055), through fish_mech.json.</p>`;
    root.innerHTML = h;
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
      const W = 220, H = 170, Lm = 30, B = 28, T = 26;
      const y = v => T + (H - T - B) * (1 - v / max), step = (W - Lm - 6) / rounds.length, x = j => Lm + step * (j + 0.5);
      const panels = ids.map(id => {
        const m = meta(id);
        let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(m.label)} by round; values in the table below">`;
        s += `<text x="0" y="12" class="vz-lab-b">${esc(m.short || m.label)}</text>`;
        [0, max / 2, max].forEach(t => { s += `<line x1="${Lm}" x2="${W}" y1="${y(t)}" y2="${y(t)}" class="${t === 0 ? 'vz-base' : 'vz-grid'}"></line><text x="${Lm - 5}" y="${y(t) + 4}" text-anchor="end">${t}</text>`; });
        // the 2024 instrument is a different questionnaire: mark the break
        const j24 = rounds.indexOf('2024');
        if (j24 > 0) s += `<line x1="${(x(j24 - 1) + x(j24)) / 2}" x2="${(x(j24 - 1) + x(j24)) / 2}" y1="${T - 4}" y2="${H - B}" style="stroke:var(--mx-ink-3);stroke-width:1;stroke-dasharray:3 3"></line>`;
        rounds.forEach((r, j) => {
          const c = waves.rounds[r].national[id];
          s += `<text x="${x(j)}" y="${H - 10}" text-anchor="middle" style="font-size:10.5px">${esc(r)}</text>`;
          if (!c || c.value == null) { s += `<text x="${x(j)}" y="${y(0) - 6}" text-anchor="middle" class="vz-na" style="font-size:10px">no est.</text>`; return; }
          if (c.se != null) s += `<line x1="${x(j)}" x2="${x(j)}" y1="${y(Math.max(0, c.value - 1.96 * c.se))}" y2="${y(c.value + 1.96 * c.se)}" style="stroke:var(--mx-fish);stroke-width:1.3"></line>`;
          s += `<circle cx="${x(j)}" cy="${y(c.value)}" r="4.2" style="fill:var(--mx-fish)"></circle>`;
          if (j === 0 || j === rounds.length - 1) s += `<text x="${x(j) + (j === 0 ? 7 : -7)}" y="${y(c.value) - 7}" text-anchor="${j === 0 ? 'start' : 'end'}" class="vz-lab vz-halo">${fmt(c.value, 0)}</text>`;
        });
        return `<figure style="margin:0;min-width:0">${s}</svg></figure>`;
      }).join('');
      const table = `<details class="vz-alt"><summary>Table: national values, percent ± 95% interval (n households)</summary><div class="vz-tw"><table><thead><tr><th>Indicator</th>${rounds.map(r => `<th class="r">${esc(r)}</th>`).join('')}</tr></thead><tbody>${ids.map(id => `<tr><td>${esc(meta(id).label)}</td>${rounds.map(r => { const c = waves.rounds[r].national[id]; return c && c.value != null ? `<td class="r">${fmt(c.value)} <span class="vz-na">± ${fmt(1.96 * (c.se || 0))} (${c.n})</span></td>` : '<td class="r vz-na">no estimate</td>'; }).join('')}</tr>`).join('')}</tbody></table></div></details>`;
      root.innerHTML = `<div class="vz-seg" role="group" aria-label="Denominator">${Object.entries(SETS).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="${k === mode}">${esc(v.lab)}</button>`).join('')}</div>
        <div class="vz-sm" style="grid-template-columns:repeat(${Math.min(ids.length, 4)},minmax(0,1fr))">${panels}</div>
        <p class="vz-note">Dot: weighted share; line: 95% interval. Dashed rule: the 2024 round is a different questionnaire (SPIA e5 water-body roster) from the BIHS L1 pond roster of earlier rounds. Tilapia is the species, not GIFT: no round before 2024 asks the strain.</p>${table}
        <p class="vz-src">Source: ${esc((waves.meta && (waves.meta.built_by || waves.meta.source)) || 'verified aggregates')} on the verified SPIA agricultural frame; any pond matches SPIA Figure 10 in all four rounds.</p>`;
      root.querySelectorAll('.vz-seg button').forEach(b => b.onclick = () => { mode = b.dataset.k; draw(); });
    }
    draw();
  };
})();
