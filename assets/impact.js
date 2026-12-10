/* Impact synthesis (revision of 9 December 2026; design_decisions.md D25). Built from data/impact_studies_found.csv
   (evidence/impact_studies_found.csv: one row per study and outcome, with SPIA's rating where SPIA publishes one) and
   the ledger (reach.csv: the IMP- rows that carry the same results, and SPIA's listed causal studies whose findings are
   not transcribed). Causal results only; null and harmful results shown like any other; nothing pooled. The chart draws
   an estimate with plus and minus two standard errors only where the study reports a standard error and only for rows
   in the same unit; everything else stays in the table. Used on the Evidence page (#evidence-impact) and, for wheat,
   on the Other crops page. */
(function () {
'use strict';
const SB = window.SB, {esc} = SB;
const num = v => { const m = String(v == null ? '' : v).trim().match(/^[+-]?\d*\.?\d+$/); return m ? +m[0] : null; };
const seOf = s => { const m = String(s || '').match(/\bSE\s*([\d.]+)/i); return m ? +m[1] : null; };
const ratingOf = s => { const m = String(s || '').match(/^\s*([A-Za-z]+)/); return m && !/^(not|none|no)$/i.test(m[1]) ? m[1] : 'not published'; };
const refereed = s => /not peer reviewed|draft|working paper|job market/i.test((s.notes || '') + ' ' + (s.source_citation || '')) ? 'not peer reviewed'
  : /webpage/i.test(s.source_citation || '') ? 'SPIA webpage statement; underlying study not found' : 'unknown';

SB.impact = {};
// rows: impact_studies_found.csv joined to the ledger IMP- row with the same outcome
SB.impact.load = async function () {
  const [S, R] = await Promise.all([SB.csv('impact_studies_found.csv'), SB.csv('reach.csv')]);
  const imp = R.filter(r => /^IMP-/.test(r.estimate_id));
  const rows = S.map(s => {
    const led = imp.find(r => r.metric === s.outcome) || null;
    const est = num(s.value), se = seOf(s.se_or_ci);
    const verdict = est == null ? (/depletion|harm|unintended/i.test(s.exact_quote || '') ? 'harmful, as SPIA states it; no estimate published' : 'no estimate published')
      : se == null ? 'no standard error in the source' : Math.abs(est) < 2 * se ? 'not distinguishable from zero' : (est < 0 ? 'negative' : 'positive');
    return Object.assign({}, s, {est, se, lo: se != null && est != null ? est - 2 * se : null, hi: se != null && est != null ? est + 2 * se : null,
      rating: ratingOf(s.spia_rating), refereed: refereed(s), verdict, ledger: led, innovation_id: led ? led.innovation_id : ''});
  });
  const readIds = new Set(rows.map(r => r.innovation_id).filter(Boolean));
  const listed = R.filter(r => r.stage === 'impact' && /^SPIA-/.test(r.estimate_id) && !readIds.has(r.innovation_id));
  return {rows, listed};
};

// estimate with plus and minus two standard errors, one row per outcome, for rows that share one unit (an HTML row
// chart, so it reflows on a phone); the reference line is no effect
SB.impact.chart = function (rows, opt = {}) {
  const P = rows.filter(r => r.lo != null);
  if (!P.length) return '';
  const m = Math.max(...P.map(r => Math.max(Math.abs(r.lo), Math.abs(r.hi)))), mx = Math.ceil(m * 10) / 10;
  const sg = t => (t > 0 ? '+' : '') + (t === 0 ? '0' : t.toFixed(2));
  return `<div class="impchart">${SB.rowChart(P.map(r => { const lab = opt.labelOf ? opt.labelOf(r) : [r.outcome, '']; return {label: `${esc(lab[0])}: <b>${esc(r.value)}</b><small>${esc(lab[1] || '')}</small>`, tall: true,
    marks: [{v: r.est, ci: [r.lo, r.hi], cls: 'sq', tip: `${r.study_id}: ${r.value} (SE ${r.se}); interval ${r.lo.toFixed(2)} to ${r.hi.toFixed(2)}`, ciTip: `plus and minus two standard errors: ${r.lo.toFixed(2)} to ${r.hi.toFixed(2)}`}],
    right: r.ledger ? SB.evLink(r.ledger.estimate_id) : esc(r.study_id)}; }),
    {min: -mx, max: mx, ticks: [-mx, -mx / 2, 0, mx / 2, mx], fmt: sg, ref: 0, lw: opt.lw ? opt.lw + 'px' : '230px', rw: '86px',
      axis: opt.axis || 'effect in log points against pure-control villages; square: estimate; whiskers: plus and minus two standard errors; vertical line: no effect'})}</div>`;
};

// a table on wide screens, one record per study and outcome on a phone (nine columns do not fit 390px)
SB.impact.table = function (rows) {
  const src = r => `${esc(r.source_citation)}, ${esc(r.page_or_table)}${r.ledger ? '; ledger ' + SB.evLink(r.ledger.estimate_id) : ''}${SB.safeUrl && SB.safeUrl(r.url_or_doi) ? ` <a href="${esc(SB.safeUrl(r.url_or_doi))}" target="_blank" rel="noopener">link</a>` : ''}`;
  const list = `<ul class="implist narrow-only">${rows.map(r => `<li><p><b>${esc(r.innovation)}</b>: ${esc(r.outcome)}</p><dl class="dl">
    <dt>Estimate</dt><dd>${esc(r.value)}${r.est != null ? ' ' + esc(r.unit) : ''}</dd><dt>Interval (two standard errors)</dt><dd>${esc(r.lo != null ? r.lo.toFixed(2) + ' to ' + r.hi.toFixed(2) : (r.se_or_ci || 'none given'))}</dd>
    <dt>Reading</dt><dd>${esc(r.verdict)}</dd><dt>Design and sample</dt><dd>${esc(r.design)}; ${esc(r.sample_n)}</dd><dt>Where and when</dt><dd>${esc(r.geography)}; ${esc(r.years)}</dd>
    <dt>SPIA rating</dt><dd>${esc(r.rating)}</dd><dt>Status</dt><dd>${esc(r.refereed)}</dd><dt>Source</dt><dd>${src(r)}</dd></dl></li>`).join('')}</ul>`;
  return list + `<div class="wide-only">` + SB.table(['Study and outcome', 'Estimate', 'Interval (two standard errors)', 'Reading', 'Design and sample', 'Where and when', 'SPIA rating', 'Status', 'Source'],
    rows.map(r => [{h: `<b>${esc(r.innovation)}</b><br>${esc(r.outcome)}`}, {h: `${esc(r.value)} <span class="muted">${esc(r.unit)}</span>`},
      r.lo != null ? `${r.lo.toFixed(2)} to ${r.hi.toFixed(2)}` : (r.se_or_ci || 'none given'), r.verdict, `${r.design}; ${r.sample_n}`, `${r.geography}; ${r.years}`, r.rating, r.refereed,
      {h: src(r)}])) + `</div>`;
};

// the Evidence page block
SB.impact.render = async function (host) {
  const {rows, listed} = await SB.impact.load();
  const wl = rows.filter(r => r.lo != null);
  const lp = wl.find(r => /profit/i.test(r.outcome)), lr = wl.find(r => /revenue/i.test(r.outcome));
  const zeroIn = wl.every(r => r.lo <= 0 && r.hi >= 0);
  host.innerHTML = `<h2>${SB.Ti('evidence-impact-title')}</h2><div class="prose">${SB.T('evidence-impact-intro')}</div>
    ${SB.chart({id: 'impchart', title: zeroIn && lp && lr ? SB.tpl('evidence-impact-chart-title', {p: lp.value, r: lr.value}) : SB.Ti('evidence-impact-title'),
      sub: 'Causal estimates with a reported standard error, all in log points; one study (a randomized trial of free wheat seed).',
      body: SB.impact.chart(wl, {labelOf: r => [r.innovation.replace(/\s*\(.*$/, ''), r.outcome.replace(/,.*$/, '')]}),
      cap: `<p class="mx-caveat">${SB.Ti('evidence-impact-caveat')}</p>`})}
    <h3 style="margin-top:22px">Every causal result read, one row per study and outcome</h3>
    <div class="tw imptw">${SB.impact.table(rows)}</div>
    <p class="small" style="margin-top:10px">${SB.tpl('evidence-impact-listed', {k: listed.length})}</p>
    <div class="tw">${SB.table(['Ledger row', 'Innovation', 'Where SPIA lists it', 'Result'], listed.map(r => [{h: SB.evLink(r.estimate_id)}, r.source_innovation_label, r.page_or_table, 'not transcribed']))}</div>
    <p class="small">Source: the studies named in each row, read from the files and pages given, and the impact rows of the ledger.</p><details class="plain"><summary>Files and methods</summary><p class="small">One row per study and outcome: evidence/impact_studies_found.csv; the same results in the ledger carry ids starting IMP-.</p></details>`;
};
})();
