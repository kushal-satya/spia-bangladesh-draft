/* window.VIZ.mech: owning a machine, using one, and using a hired one are three different questions.
   Agent D, 9 Dec 2026. Hand-made SVG, no libraries. Reads fish_mech.json (analysis/13_geo_data.R).
     access(el, fm)  Paired dots per machine and round on one 0 to 100 axis: owns one (asset roster), used one
                     (technology module), used a rented or hired one (same module). One base per round. The three
                     overlap and are not parts of one whole, so nothing is stacked. SPIA's published use (Figure 33,
                     a different base) is a thin tick for reference. Item wording changes travel with each machine.
     awd(el, fm)     Alternate wetting and drying as a partial-adoption explainer: at least one plot dried vs all plots
                     dried (same households, same denominator), the IRRI pipe (zero, as SPIA reports it), and the pipes
                     distributed (dissemination, grade D), with SPIA's caveat that the CGIAR link is not established. */
(function () {
  'use strict';
  const VIZ = window.VIZ = window.VIZ || {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const fmt = (v, d = 1) => v == null || isNaN(v) ? '' : (+v).toFixed(d);
  const grade = g => window.SB && window.SB.gradeLabel ? window.SB.gradeLabel(g) : 'grade ' + g;   // C and D values carry their label
  VIZ.mech = {};

  const MK = {
    own: (x, y) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" style="fill:var(--mx-bg);stroke:var(--mx-ink);stroke-width:1.4"></rect>`,
    use: (x, y) => `<circle cx="${x}" cy="${y}" r="5" style="fill:var(--mx-mech)"></circle>`,
    rent: (x, y) => `<circle cx="${x}" cy="${y}" r="7.5" style="fill:none;stroke:var(--mx-mech);stroke-width:1.5"></circle>`,
    spia: (x, y) => `<line x1="${x}" x2="${x}" y1="${y - 8}" y2="${y + 8}" style="stroke:var(--mx-ink-3);stroke-width:1.2"></line>`
  };

  VIZ.mech.access = function (root, fm, opt = {}) {
    root.classList.add('vz', 'vz-mech');
    const M = fm.machines, items = opt.machines || Object.keys(M.items);
    const narrow = (opt.width || root.clientWidth || 900) < 560;
    const W = narrow ? 360 : 860, L = narrow ? 112 : 230, R = narrow ? 12 : 30, rowH = 30, gap = 16, top = 30;
    const x = v => L + (W - L - R) * v / 100;
    const spiaYear = {'2015': '2015', '2018-19': '2018', '2024': '2024'};
    let rows = [];
    items.forEach(k => { const it = M.items[k]; Object.keys(it.rounds).sort().forEach(r => rows.push({k, r, it, c: it.rounds[r]})); });
    let H = top + 10, y = top; const ys = [];
    let last = null;
    rows.forEach(rw => { if (last && last !== rw.k) y += gap; ys.push(y + rowH / 2); y += rowH; last = rw.k; });
    H = y + 26;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px" role="img" aria-label="Ownership, use and hired use of five machines by survey round; the table below holds every value">`;
    [0, 25, 50, 75, 100].forEach(t => { s += `<line x1="${x(t)}" x2="${x(t)}" y1="${top - 6}" y2="${H - 22}" class="${t === 0 ? 'vz-base' : 'vz-grid'}"></line><text x="${x(t)}" y="${H - 6}" text-anchor="middle">${t}${t === 100 ? '%' : ''}</text>`; });
    last = null;
    rows.forEach((rw, i) => {
      const yy = ys[i], c = rw.c;
      if (rw.k !== last) {
        s += `<text x="0" y="${yy - rowH / 2 - 3}" class="vz-lab-b">${esc(rw.it.label)}</text>`;
        if (!/^Same machine/i.test(rw.it.wording)) s += `<text x="${W - R}" y="${yy - rowH / 2 - 3}" text-anchor="end" style="font-size:12px;fill:var(--mx-warn)">${narrow ? 'wording changes' : 'item wording changes between rounds'}</text>`;
      }
      last = rw.k;
      s += `<text x="${L - 8}" y="${yy + 4}" text-anchor="end">${esc(rw.r)}${c.own_roster ? '' : (narrow ? ' (use)' : ', use only')}</text><line x1="${x(0)}" x2="${x(100)}" y1="${yy}" y2="${yy}" style="stroke:var(--mx-rule-2);stroke-width:1"></line>`;
      const sp = (M.spia_fig33[rw.k] || []).find(o => String(o.year) === spiaYear[rw.r]);
      if (sp) s += `<g><title>SPIA Figure 33, ${rw.r}: ${sp.value}% (SPIA's base)</title>${MK.spia(x(sp.value), yy)}</g>`;
      if (c.own_roster) s += `<g><title>Owns one (asset roster), ${rw.r}: ${fmt(c.own_roster.value)}%</title>${MK.own(x(c.own_roster.value), yy)}</g>`;
      if (c.use) s += `<g><title>Used one, ${rw.r}: ${fmt(c.use.value)}% (n ${c.use.n})</title>${MK.use(x(c.use.value), yy)}</g>`;
      if (c.use_rented) s += `<g><title>Used a rented or hired one, ${rw.r}: ${fmt(c.use_rented.value)}%</title>${MK.rent(x(c.use_rented.value), yy)}</g>`;
      if (c.use) s += `<text x="${Math.min(x(c.use.value) + 11, W - 2)}" y="${yy + 4}" text-anchor="${x(c.use.value) > W - 60 ? 'end' : 'start'}" class="vz-lab vz-halo" style="font-size:12px">${fmt(c.use.value, 0)}</text>`;
    });
    s += '</svg>';
    const key = `<ul class="mx-key"><li><svg width="16" height="16" aria-hidden="true">${MK.use(8, 8)}</svg>Used one</li><li><svg width="18" height="18" aria-hidden="true">${MK.rent(9, 9)}</svg>Used a rented or hired one</li><li><svg width="12" height="12" aria-hidden="true">${MK.own(6, 6)}</svg>Owns one (asset roster)</li><li><svg width="8" height="18" aria-hidden="true">${MK.spia(4, 9)}</svg>SPIA Figure 33 (its own base)</li></ul>`;
    const tr = rows.map(rw => { const c = rw.c, f = o => o ? `${fmt(o.value)} <span class="vz-na">± ${fmt(1.96 * o.se)}</span>` : '<span class="vz-na">not asked</span>'; const sp = (M.spia_fig33[rw.k] || []).find(o => String(o.year) === spiaYear[rw.r]);
      return `<tr><td>${esc(rw.it.label)}</td><td>${esc(rw.r)}</td><td class="r">${f(c.own_roster)}</td><td class="r">${f(c.use)}</td><td class="r">${f(c.use_rented)}</td><td class="r">${f(c.use_owned)}</td><td class="r">${sp ? sp.value : '<span class="vz-na">none</span>'}</td><td class="r">${c.use ? c.use.n : ''}</td></tr>`; }).join('');
    const words = items.map(k => `<li><b>${esc(M.items[k].label)}:</b> ${esc(M.items[k].wording)}</li>`).join('');
    root.innerHTML = key + s +
      `<p class="vz-note">${esc(M.not_exclusive)}</p>
      <details class="vz-alt"><summary>Table: percent of agricultural households ± 95% interval, by machine and round</summary><div class="vz-tw"><table><thead><tr><th>Machine</th><th>Round</th><th class="r">Owns (roster)</th><th class="r">Used</th><th class="r">Used, rented or hired</th><th class="r">Used, own machine</th><th class="r">SPIA Fig. 33</th><th class="r">n</th></tr></thead><tbody>${tr}</tbody></table></div></details>
      <details class="vz-alt"><summary>How each machine was asked, round by round</summary><ul class="vz-note" style="padding-left:18px">${words}<li>${esc(M.owner_rule)}</li></ul></details>
      <p class="vz-cav">Base: ${esc(M.base)}. 2015 asked use only, with no rented-or-owned question and no comparable asset roster. SPIA's Figure 33 drops aquaculture-only households and, in 2024, households not matched to 2018-19, so its ticks sit a few points away. Power tillers are not counted in SPIA's CGIAR reach; the axial flow pump's CGIAR link is weak or contested per SPIA.</p>
      <p class="vz-src">Source: BIHS 2015 and 2018-19 module I5 and 2018-19 D2; SPIA-BIHS 2024 modules D1 (machinery) and a5_6; aggregated by analysis/13_geo_data.R. SPIA ticks: SPIA 2025 Figure 33 as reproduced in the Stata replication.</p>`;
  };


  /* verified(el, v): use (SPIA Figure 33 items) against ownership (asset roster), by machine and round, straight from
     verified_waves.json (analysis/14_verified_aggregates.R). Rounds a source flags as not comparable get a hollow mark
     and the flag text. The two shares have different denominators (use: crop households answering I5, or 2024 households
     linked to 2018-19; ownership: all agricultural households), so they are paired, never subtracted. */
  VIZ.mech.verified = function (root, v, opt = {}) {
    root.classList.add('vz', 'vz-mech', 'vz-full');
    const I = Array.isArray(v.indicators) ? Object.fromEntries(v.indicators.map(i => [i.id, i])) : v.indicators;
    const PAIRS = opt.pairs || [['Two-wheel power tiller', 'mech_use_ptiller2', 'own_ptiller2'], ['Four-wheel tiller or tractor', 'mech_use_ptiller4', 'own_tractor4'],
      ['Axial flow pump', 'mech_use_afp', 'own_afp'], ['Mechanical reaper', 'mech_use_reaper', 'own_reaper'], ['Combine harvester or thresher', 'mech_use_combine', 'own_combine']];
    const rounds = Object.keys(v.national[PAIRS[0][1]]).sort();
    // revision cycle 4 (PI: "why so much empty space"): one small panel per machine, side by side on wide screens, so the chart
    // fills the content width and is a third as tall; one column on phones. Each panel has its own 0 to 100 percent axis.
    const CW = root.clientWidth || 860, ncol = CW >= 1100 ? 3 : CW >= 740 ? 2 : 1;
    const W = ncol === 1 ? Math.max(320, Math.min(860, CW)) : Math.floor((CW - (ncol - 1) * 36) / ncol), nar = W < 560;
    const L = ncol > 1 ? 64 : nar ? 70 : 200, R = nar || ncol > 1 ? 34 : 30, rowH = 36, top = 24;
    const x = q => L + (W - L - R) * q / 100;
    const nc = (id, r) => ((I[id] || {}).not_comparable || {})[r];
    // a national cell withheld for fewer than 10 households is written out, never drawn and never shown as zero
    const supp = c => c && c.share == null && (c.suppressed || c.numerator_lt10);
    const vfmt = q => fmt(q, q < 0.1 ? 2 : q < 1 ? 1 : 0);
    const rows = []; PAIRS.forEach(p => rounds.forEach(r => rows.push({p, r})));
    const lab = (q, yy, cls, extra) => { const t = vfmt(q) + (extra || ''), xx = x(q) + 9, end = xx + t.length * 6.6 > W - 2; return `<text x="${end ? x(q) - 9 : xx}" y="${yy + 4}" text-anchor="${end ? 'end' : 'start'}" class="${cls} vz-halo" style="font-size:12px">${t}</text>`; };
    const panel = p => {
      const [name, uid, oid] = p, H = top + 18 + rounds.length * rowH + 26;
      let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%;height:auto" role="img" aria-label="${esc(name)}: use and ownership by round; the table below holds every value">`;
      // horizontal rules only (house rule): the zero baseline and short ticks on the axis, no vertical grid
      s += `<line x1="${x(0)}" x2="${x(100)}" y1="${H - 22}" y2="${H - 22}" class="vz-base"></line>`;
      [0, 25, 50, 75, 100].forEach(t => { s += `<line x1="${x(t)}" x2="${x(t)}" y1="${H - 22}" y2="${H - 18}" class="vz-base"></line>` + `<text x="${x(t)}" y="${H - 6}" text-anchor="middle">${t}${t === 100 ? '%' : ''}</text>`; });
      s += `<text x="0" y="${top - 6}" class="vz-lab-b vz-halo">${esc(name)}</text>`;
      rounds.forEach((r, i) => {
        const yy = top + 18 + i * rowH + rowH / 2, u = v.national[uid][r] || {}, o = v.national[oid][r] || {};
        const yu = yy - 8, yo = yy + 8;   // use on the upper lane, ownership on the lower lane: the two never overprint
        const flag = nc(uid, r);
        s += `<text x="${L - 8}" y="${yy + 4}" text-anchor="end">${esc(r)}</text><line x1="${x(0)}" x2="${x(100)}" y1="${yy + 17}" y2="${yy + 17}" style="stroke:var(--mx-rule-2);stroke-width:1"></line><line x1="${x(0)}" x2="${x(0)}" y1="${yy - 18}" y2="${yy + 18}" class="vz-base"></line>`;
        if (u.share != null) {
          s += `<g><title>Used one, ${r}: ${fmt(u.share)}% (n ${u.n})${flag ? '. Not comparable: ' + flag : ''}</title>` +
            (flag ? `<circle cx="${x(u.share)}" cy="${yu}" r="5" style="fill:var(--mx-bg);stroke:var(--mx-mech);stroke-width:1.8"></circle>` : MK.use(x(u.share), yu)) + '</g>';
          s += lab(u.share, yu, 'vz-lab');
        } else if (supp(u)) s += `<text x="${x(0) + 6}" y="${yu + 4}" class="vz-na" style="font-size:12px">use: fewer than 10 households</text>`;
        else s += `<text x="${x(0) + 6}" y="${yu + 4}" class="vz-na" style="font-size:12px">use not asked</text>`;
        if (o.share != null) {
          s += `<g><title>Owns one, ${r}: ${fmt(o.share)}% of agricultural households${o.numerator_lt10 ? '; fewer than 10 owning households in the sample' : ''}</title>${MK.own(x(o.share), yo)}</g>`;
          s += lab(o.share, yo, 'vz-own', o.numerator_lt10 ? ', fewer than 10 owners' : '');
        } else if (supp(o)) s += `<text x="${x(0) + 6}" y="${yo + 4}" class="vz-na" style="font-size:12px">ownership: fewer than 10 households</text>`;
        else s += `<text x="${x(0) + 6}" y="${yo + 4}" class="vz-na" style="font-size:12px">${ncol > 1 ? 'not in the roster' : 'ownership not in the roster'}</text>`;
      });
      return s + '</svg>';
    };
    let s = `<div class="vz-mgrid" style="display:grid;grid-template-columns:repeat(${ncol},minmax(0,1fr));gap:18px 36px">` + PAIRS.map(p => `<div>${panel(p)}</div>`).join('') + '</div>';
    const flagged = [...new Set(PAIRS.flatMap(p => rounds.filter(r => nc(p[1], r))))];
    const cellTxt = c => c && c.share != null ? `${fmt(c.share)} <span class="vz-na">± ${fmt(1.96 * (c.se || 0))}${c.numerator_lt10 ? '; fewer than 10 households' : ''}</span>` : `<span class="vz-na">${esc(supp(c) ? 'fewer than 10 households' : (c && c.reason) || 'no estimate')}</span>`;
    const tr = rows.map(rw => `<tr><td>${esc(rw.p[0])}</td><td>${esc(rw.r)}</td><td class="r">${cellTxt(v.national[rw.p[2]][rw.r])}</td><td class="r">${cellTxt(v.national[rw.p[1]][rw.r])}</td><td class="vz-na">${esc(nc(rw.p[1], rw.r) || nc(rw.p[2], rw.r) || '')}</td></tr>`).join('');
    const notes = [...new Set(PAIRS.map(p => (I[p[1]] || {}).comparability_note).filter(Boolean))];
    root.innerHTML = `<ul class="mx-key"><li><svg width="12" height="12" aria-hidden="true">${MK.use(6, 6)}</svg>Used one</li><li><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" style="fill:var(--mx-bg);stroke:var(--mx-mech);stroke-width:1.8"></circle></svg>Used one, ${esc(flagged.join(', ') || 'flagged round')}: module, sample and item wording changed, so not compared with earlier rounds</li><li><svg width="12" height="12" aria-hidden="true">${MK.own(6, 6)}</svg>Owns one (asset roster)</li></ul>${s}
      <details class="vz-alt"><summary>Table: owns and uses, percent ± 95% interval, with the comparability flags</summary><div class="vz-tw"><table><thead><tr><th>Machine</th><th>Round</th><th class="r">Owns (agricultural households)</th><th class="r">Used</th><th>Flag</th></tr></thead><tbody>${tr}</tbody></table></div></details>
      <p class="vz-cav">${opt.caveat || esc(notes[0] || '')}</p>
      ${opt.caveat ? '' : '<p class="vz-note">Use and ownership have different denominators and come from different questions, so the gap between a dot and a square is not a share of anything. Use was not asked in 2011-12.</p>'}
      <p class="vz-src">${opt.source || 'Source: site/data/verified_waves.json (analysis/14_verified_aggregates.R): use reproduces SPIA Figure 33 exactly; ownership from the BIHS D2 roster (2011-12 to 2018-19) and SPIA a5_6 (2024).'}</p>
      ${opt.caveat ? `<details class="vz-alt"><summary>Files and methods</summary><ul class="vz-note" style="padding-left:18px">${notes.map(n => `<li>${esc(n)}</li>`).join('')}<li>Values: site/data/verified_waves.json, built by analysis/14_verified_aggregates.R. Use reproduces SPIA Figure 33 (checks in evidence/verified_waves_check.csv); ownership comes from the BIHS D2 asset roster and the SPIA a5_6 equipment roster and has no published figure to check against.</li></ul></details>` : ''}`;
  };

  VIZ.mech.awd = function (root, fm) {
    root.classList.add('vz', 'vz-awd');
    const A = {}; fm.awd.forEach(r => { A[r.estimate_id] = r; });
    const one = +A['SPIA-0214'].value, all = +A['SPIA-0217'].value, gapv = one - all;
    const W = Math.max(320, Math.min(780, root.clientWidth || 780)), nar = W < 560;
    const L = nar ? 112 : 200, R = nar ? 44 : 210, x = v => L + (W - L - R) * v / 25;
    const lab = nar ? ['At least one plot', 'All plots', 'IRRI pipe'] : ['Dried at least one Boro plot', 'Dried all of their Boro plots', 'Used the IRRI perforated pipe'];
    let s = `<svg viewBox="0 0 ${W} 150" width="100%" style="max-width:${W}px" role="img" aria-label="Alternate wetting and drying, 2024: ${one} percent dried at least one plot, ${all} percent dried all plots, no household reported the pipe">`;
    s += `<line x1="${x(0)}" x2="${x(25)}" y1="118" y2="118" class="vz-base"></line>`;
    [0, 5, 10, 15, 20, 25].forEach(t => { if (nar && t % 10 && t !== 25) return; s += (t === 0 ? `<line x1="${x(t)}" x2="${x(t)}" y1="10" y2="118" class="vz-base"></line>` : `<line x1="${x(t)}" x2="${x(t)}" y1="118" y2="122" class="vz-base"></line>`) + `<text x="${x(t)}" y="134" text-anchor="middle">${t}${t === 25 ? '%' : ''}</text>`; });
    s += `<text x="${L - 8}" y="32" text-anchor="end" class="vz-lab">${lab[0]}</text><rect x="${x(0)}" y="22" width="${x(one) - x(0)}" height="14" style="fill:var(--mx-mech)"></rect><text x="${x(one) + 6}" y="33" class="vz-lab-b">${fmt(one, 2)}</text>`;
    s += `<text x="${L - 8}" y="66" text-anchor="end" class="vz-lab">${lab[1]}</text><rect x="${x(0)}" y="56" width="${x(all) - x(0)}" height="14" style="fill:var(--mx-mech)"></rect>
      <rect x="${x(all)}" y="56" width="${x(one) - x(all)}" height="14" style="fill:none;stroke:var(--mx-mech);stroke-width:1.2;stroke-dasharray:3 2"></rect>
      <text x="${x(all) - 6}" y="67" text-anchor="end" class="vz-lab-b" style="fill:var(--mx-bg)">${fmt(all, 2)}</text>${nar ? '' : `<text x="${x(one) + 6}" y="67" class="vz-lab">${fmt(gapv, 2)} points: some plots only</text>`}`;
    s += `<text x="${L - 8}" y="100" text-anchor="end" class="vz-lab">${lab[2]}</text><line x1="${x(0)}" x2="${x(0)}" y1="90" y2="106" style="stroke:var(--mx-ink);stroke-width:2.5"></line><text x="${x(0) + 8}" y="102" class="vz-lab-b">0</text><text x="${x(0) + 20}" y="102" style="font-size:12px">no household${nar ? '' : ", in SPIA's words"}</text>`;
    s += '</svg>';
    root.innerHTML = `${s}
      <p class="vz-note">Same households, same denominator (${esc(A['SPIA-0214'].denominator || 'rice-growing households that irrigated in Boro')}), ${esc(A['SPIA-0214'].year)}. SPIA counts a household as practising AWD if it dried a plot for at least 5 days; that is not the IRRI pipe method. The dashed segment (${fmt(gapv, 2)} points) is partial adoption: drying some plots but not all. ${esc(A['SPIA-0227'].value)} ${esc(A['SPIA-0227'].unit)} were distributed (${esc(A['SPIA-0227'].year)}, ${esc(grade(A['SPIA-0227'].evidence_grade))}): dissemination, never adoption.</p>
      <p class="vz-cav">SPIA states that its analysis cannot establish the link between these farmers and CGIAR's promotion of AWD (PDF p.97). These shares are SPIA's upper bound for AWD reach, not CGIAR-attributed adoption.</p>
      <details class="vz-alt"><summary>Table: the four AWD rows</summary><div class="vz-tw"><table><thead><tr><th>Id</th><th>Measure</th><th class="r">Value</th><th>Unit</th><th>Year</th><th>Grade</th><th>Where</th></tr></thead><tbody>${fm.awd.map(r => `<tr><td>${esc(r.estimate_id)}</td><td>${esc(r.metric)}</td><td class="r">${esc(r.value)}</td><td>${esc(r.unit)}</td><td>${esc(r.year)}</td><td>${esc(grade(r.evidence_grade))}</td><td>${esc(r.page_or_table)}</td></tr>`).join('')}</tbody></table></div></details>
      <p class="vz-src">Source: SPIA 2025, Table 24 (PDF p.78) and its text on PDF p.75 and p.97; the ledger rows are in the table above.</p>`;
  };
})();
