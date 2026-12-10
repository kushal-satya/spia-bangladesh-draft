/* pedigree.js: rice pedigree explorer for the SPIA Bangladesh draft site.
   window.VIZ.pedigree(container, data, options) -> {setMode, setFocus, getState, destroy}
   data    = site/data/pedigree.json (analysis/12_pedigree_data.R), built from the Bangladesh Rice Variety Register
             v1.3.0 lineage graph (CC BY 4.0). Every node, edge, label and code shown here is read from that file.
   options = {mode: 'ancestry' | 'descendants', focus: id, ancestor: id, layout: 'chrono' | 'outline' | 'bowtie',
              narrow: px below which the phone layout is used (default 700), onChange: fn(state), idPrefix}
   Hand-made SVG and HTML, no libraries. Colours and type come from site/assets/tokens.css (--mx-*), with fallbacks. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const REG = 'https://kushal-satya.github.io/bgd-rice-variety-register/';
  const ROLE_ORDER = {female: 0, recurrent: 1, male: 2, donor: 3, mutant_source: 4, somaclone_source: 5, selection_source: 6, unknown: 7};
  const KIND_TEXT = {approved: 'approved variety', line: 'breeding line', named: 'named variety', landrace: 'landrace',
    wild: 'wild species accession', wild_unstated: 'wild species, accession not stated', group: 'group name, not one variety',
    unnamed: 'unnamed germplasm', local_type: 'local type name, not one line'};
  const VAGUE_TEXT = {group: 'The source prints a group or class name, not one variety; the exact parent cannot be identified.',
    unnamed: 'The source does not name this parent.', wild_unstated: 'The source names the species only, not the accession used.',
    local_type: 'A local type name; it cannot be traced to one released variety.'};
  const GEN_WORD = g => g === 0 ? 'mutant or selection source' : g === 1 ? 'parent' : g === 2 ? 'grandparent' : g === 3 ? 'great-grandparent' : g + ' generations back';
  const DESC_WORD = g => g === 0 ? 'mutant or selection' : g === 1 ? 'child' : g === 2 ? 'grandchild' : g === 3 ? 'great-grandchild' : g + ' generations on';
  const BAND_WORD = g => g === 0 ? 'Mutants, somaclones, selections' : g === 1 ? 'Children' : g === 2 ? 'Grandchildren' : g === 3 ? 'Great-grandchildren' : g + ' generations on';
  const genCount = (g, k) => k + ' ' + (g === 0 ? (k === 1 ? 'mutant or selection' : 'mutants or selections') : g === 1 ? (k === 1 ? 'child' : 'children') : g === 2 ? (k === 1 ? 'grandchild' : 'grandchildren') : g === 3 ? (k === 1 ? 'great-grandchild' : 'great-grandchildren') : (k === 1 ? 'descendant ' : 'descendants ') + g + ' generations on');
  const viaF1 = g => g === 2 ? 'via unnamed F1' : g > 2 ? `via ${g - 1} unnamed crosses` : '';
  const NUMW = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const num = n => n <= 10 ? NUMW[n] : String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const bn = s => /[ঀ-৿]/.test(s || '');
  const S = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs || {}) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const H = (tag, attrs, html) => { const e = document.createElement(tag); for (const k in attrs || {}) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; };
  const tw = (s, px) => String(s || '').length * (px || 12.5) * 0.56;   // text width estimate, system sans
  const permalink = n => n.register_id ? REG + '#' + n.register_id : REG + '#L-' + encodeURIComponent(n.id);
  let uid = 0;

  // ---------------------------------------------------------------- style (scoped, injected once)
  const CSS = `
.pd{--pd-teal:var(--mx-teal,#07555F);--pd-teal-d:var(--mx-teal-dark,#054047);--pd-ink:var(--mx-ink,#14201C);--pd-ink2:var(--mx-ink-2,#4E5B56);--pd-ink3:var(--mx-ink-3,#5F6B66);
  --pd-rule:var(--mx-rule,#DCE3E0);--pd-rule2:var(--mx-rule-2,#EEF2F0);--pd-bg:var(--mx-bg,#fff);--pd-grid:var(--mx-grid,#E4E9E7);--pd-hover:var(--mx-hover,rgba(7,85,95,.07));--pd-warn:var(--mx-warn,#9A5B13);
  font-family:var(--mx-font,-apple-system,"Segoe UI",system-ui,Inter,Roboto,Arial,sans-serif);color:var(--pd-ink);font-size:15px;line-height:1.5}
.pd *{box-sizing:border-box}
.pd a{color:var(--pd-teal);text-underline-offset:2px}
.pd-controls{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px 28px;margin:0 0 14px}
.pd-seg{display:flex;gap:0 22px;border-bottom:1px solid var(--pd-rule)}
.pd-seg button{all:unset;cursor:pointer;font-size:14.5px;color:var(--pd-ink2);padding:9px 0 8px;border-bottom:2px solid transparent;margin-bottom:-1px}
.pd-seg button[aria-pressed="true"]{color:var(--pd-ink);font-weight:650;border-bottom-color:var(--pd-teal)}
.pd-seg button:focus-visible,.pd button:focus-visible,.pd a:focus-visible,.pd input:focus-visible,.pd [tabindex]:focus-visible{outline:2px solid var(--pd-teal);outline-offset:2px}
.pd-search{display:flex;flex-direction:column;gap:3px;font-size:12.5px;color:var(--pd-ink2)}
.pd-search span{display:block}
.pd-search .pd-row{display:flex;gap:6px}
.pd-search input{font:inherit;font-size:14px;color:var(--pd-ink);background:var(--pd-bg);border:1px solid var(--pd-ink3);border-radius:0;padding:7px 8px;min-height:38px;width:19em;max-width:100%}
.pd-search button,.pd-btn{font:inherit;font-size:13.5px;color:var(--pd-ink);background:var(--pd-bg);border:1px solid var(--pd-ink3);border-radius:0;padding:7px 12px;min-height:38px;cursor:pointer}
.pd-search button:hover,.pd-btn:hover{border-color:var(--pd-teal)}
.pd-try{font-size:13px;color:var(--pd-ink2);margin:-4px 0 12px}
.pd-try button{all:unset;cursor:pointer;color:var(--pd-teal);text-decoration:underline;text-underline-offset:2px;margin:0 2px}
.pd-title{font-size:var(--mx-fs-chart,16.5px);line-height:1.35;font-weight:650;margin:0 0 4px;max-width:72ch;text-wrap:balance}
.pd-sub{font-size:13.5px;color:var(--pd-ink2);margin:0 0 8px;max-width:84ch}
.pd-key{display:flex;flex-wrap:wrap;gap:4px 20px;font-size:13px;color:var(--pd-ink2);margin:6px 0 10px;padding:0;list-style:none}
.pd-key li{display:inline-flex;align-items:center;gap:6px}
.pd-key svg{flex:none;overflow:visible}
.pd-body{display:grid;grid-template-columns:minmax(0,1fr);gap:18px 32px;align-items:start}
.pd-wide .pd-body{grid-template-columns:minmax(0,1fr) 300px}
.pd-left{min-width:0}
.pd-chart{min-width:0;position:relative}
.pd-chart > svg{display:block;width:100%;height:auto;overflow:visible}
.pd-panel h4 svg,.pd-mk svg,.pd-di svg{display:inline-block;width:auto;height:auto}
.pd svg text{font-family:inherit}
.pd-ax text{fill:var(--pd-ink3);font-size:12px}
.pd-ax line,.pd-ax path{stroke:var(--pd-ink3);stroke-width:1;shape-rendering:crispEdges;fill:none}
.pd-band{stroke:var(--pd-grid);stroke-width:1;shape-rendering:crispEdges}
.pd-bandlab{fill:var(--pd-ink2);font-size:12px}
.pd-e{fill:none;stroke:var(--pd-ink3);stroke-width:1.2}
.pd-e.cg{stroke:var(--pd-teal);stroke-width:1.8}
.pd-e.inf{stroke-dasharray:1.5 3.5;stroke-linecap:round;stroke-width:1.6}
.pd-fan{fill:none;stroke:var(--pd-ink3);stroke-width:1;opacity:.45}
.pd-fan.inf{stroke-dasharray:1.5 3;stroke-linecap:round}
.pd-ann{fill:var(--pd-ink2);font-size:12px;font-style:italic}
.pd-halo{paint-order:stroke;stroke:var(--pd-bg);stroke-width:3.5px;stroke-linejoin:round}
.pd-n{cursor:pointer}
.pd-n:focus{outline:none}
.pd-n:focus-visible .pd-ring,.pd-n.sel .pd-ring{stroke:var(--pd-ink);stroke-width:1.5;fill:none}
.pd-n .pd-ring{stroke:none;fill:none}
.pd-n .pd-hit{fill:transparent}
.pd-lab{fill:var(--pd-ink);font-size:12.5px;font-weight:600}
.pd-lab.line{font-weight:500}
.pd-lab.cg{fill:var(--pd-teal-d)}
.pd-lab.vague{font-style:italic;fill:var(--pd-ink2);font-weight:400}
.pd-lab.focus{font-size:15px;font-weight:700}
.pd-meta{fill:var(--pd-ink3);font-size:12px}
.pd-meta.cg{fill:var(--pd-teal)}
.has-sel .pd-e:not(.on),.has-sel .pd-fan:not(.on){opacity:.18}
.has-sel .pd-n:not(.on):not(.sel){opacity:.4}
.has-sel .pd-ann:not(.on){opacity:.3}
.pd-fan.on{opacity:1;stroke:var(--pd-ink);stroke-width:1.4}
.pd-panel{font-size:13.5px;line-height:1.5;border-top:1px solid var(--pd-ink);padding-top:10px;min-width:0}
.pd-panel h4{font-size:15px;margin:0 0 2px;font-weight:700}
.pd-panel .pd-pm{color:var(--pd-ink2);margin:0 0 8px}
.pd-panel dl{margin:0;display:grid;grid-template-columns:minmax(0,1fr);gap:0}
.pd-panel dt{font-size:12px;color:var(--pd-ink2);margin-top:8px}
.pd-panel dd{margin:0;overflow-wrap:anywhere}
.pd-panel ul{margin:2px 0 0;padding:0 0 0 1.1em}
.pd-panel li{margin:2px 0}
.pd-panel .pd-acts{display:flex;flex-wrap:wrap;gap:8px 14px;margin:12px 0 0}
.pd-panel a,.pd-list a,.pd-tbl a{color:var(--pd-teal);text-underline-offset:2px}
.pd-panel .pd-q{font-size:13px;color:var(--pd-ink);border-left:2px solid var(--pd-rule);padding-left:8px;margin:2px 0}
.pd-panel .pd-hint{color:var(--pd-ink3);font-size:12.5px}
.pd-mono{font-family:var(--mx-font-num,ui-monospace,Consolas,monospace);font-size:12.5px}
.pd-src{font-size:12.5px;color:var(--pd-ink3);margin:12px 0 0;max-width:100ch}
.pd-cav{font-size:12.5px;color:var(--pd-ink2);margin:4px 0 0;max-width:100ch}
.pd-cav b{font-weight:650}
.pd-empty{font-size:14px;color:var(--pd-ink2);border-top:1px solid var(--pd-rule);padding:12px 0;max-width:72ch}
.pd-tblwrap{margin:16px 0 0}
.pd-tblwrap summary{cursor:pointer;font-size:13.5px;color:var(--pd-ink);padding:8px 0;min-height:38px}
.pd-tw{overflow-x:auto;border-top:1px solid var(--pd-ink);border-bottom:1px solid var(--pd-rule)}
.pd-tbl{border-collapse:collapse;width:100%;font-size:13px}
.pd-tbl th{text-align:left;font-weight:650;font-size:12px;color:var(--pd-ink2);padding:7px 9px;border-bottom:1px solid var(--pd-rule);vertical-align:bottom}
.pd-tbl td{padding:6px 9px;border-bottom:1px solid var(--pd-rule2);vertical-align:top}
/* outline (indented lineage list): desktop alternative and the phone layout */
.pd-tree,.pd-tree ul{list-style:none;margin:0;padding:0}
.pd-tree ul{margin-left:11px;padding-left:16px;border-left:1px solid var(--pd-rule)}
.pd-tree li{margin:0}
.pd-oi{all:unset;box-sizing:border-box;display:grid;grid-template-columns:16px minmax(0,1fr);column-gap:8px;width:100%;min-height:44px;padding:5px 4px;cursor:pointer}
.pd-oi:hover{background:var(--pd-hover)}
.pd-oi[aria-selected="true"]{background:var(--pd-hover);box-shadow:inset 2px 0 0 var(--pd-ink)}
.pd-oi .pd-mk{grid-row:1/span 3;padding-top:3px}
.pd-oi .pd-ol{font-weight:600;font-size:15px}
.pd-oi .pd-ol.line{font-weight:500}
.pd-oi .pd-ol.cg{color:var(--pd-teal-d)}
.pd-oi .pd-ol.vague{font-style:italic;font-weight:400;color:var(--pd-ink2)}
.pd-oi .pd-om{font-size:12.5px;color:var(--pd-ink2)}
.pd-oi .pd-oe{font-size:12.5px;color:var(--pd-ink3);font-style:italic}
.pd-oi .pd-oe.inf{color:var(--pd-warn)}
.pd-tree .pd-panel{margin:4px 0 10px 24px}
/* descendants list */
.pd-list{margin:14px 0 0}
.pd-dec{margin:0 0 10px}
.pd-dec li{break-inside:avoid}
.pd-dec h5{break-after:avoid;font-size:12.5px;font-weight:650;color:var(--pd-ink2);margin:0;padding:4px 0 3px;border-bottom:1px solid var(--pd-rule)}
.pd-dec ul{list-style:none;margin:0;padding:0}
.pd-di{all:unset;box-sizing:border-box;display:grid;grid-template-columns:38px 14px minmax(0,1fr);column-gap:6px;width:100%;padding:3px 2px;cursor:pointer;font-size:13.5px;line-height:1.35}
.pd-di:hover,.pd-di[aria-selected="true"]{background:var(--pd-hover)}
.pd-di .pd-dy{font-variant-numeric:tabular-nums;color:var(--pd-ink2)}
.pd-di .pd-dn{font-weight:600}
.pd-di .pd-dn.cg{color:var(--pd-teal-d)}
.pd-di .pd-dv{display:block;font-size:12px;color:var(--pd-ink3)}
.pd-di .pd-dv.inf{color:var(--pd-warn)}
.pd-wide .pd-list .pd-cols{column-width:290px;column-gap:28px}
.pd-narrow .pd-di{min-height:44px;padding:6px 2px}
.pd-narrow .pd-search input{min-height:44px;font-size:16px;width:100%}
.pd-narrow .pd-search{width:100%}
.pd-narrow .pd-search button,.pd-narrow .pd-btn{min-height:44px}
.pd-narrow .pd-seg button{min-height:44px;padding:12px 0 10px}
.pd-narrow .pd-try button{display:inline-block;min-height:32px;padding:6px 0}
@media (prefers-color-scheme:dark){.pd .pd-lab.cg{fill:var(--pd-teal)}}
`;
  function injectStyle() {
    if (document.getElementById('pd-style')) return;
    const st = document.createElement('style'); st.id = 'pd-style'; st.textContent = CSS; document.head.appendChild(st);
  }

  // ---------------------------------------------------------------- model
  function buildModel(data) {
    const N = new Map(), P = new Map(), K = new Map(), O = new Map();
    const push = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
    data.nodes.forEach(n => N.set(n.id, n));
    data.edges.forEach(e => { push(P, e.child, e); push(K, e.parent, e); });
    (data.approved_without_links || []).forEach(o => O.set(o.id, Object.assign({kind: 'approved', register_id: o.id, outside: true}, o)));
    const byRole = (a, b) => (ROLE_ORDER[a.role] - ROLE_ORDER[b.role]) || (a.generation - b.generation);
    P.forEach(l => l.sort(byRole));
    K.forEach(l => l.sort((a, b) => ((N.get(a.child).year || 9999) - (N.get(b.child).year || 9999)) || N.get(a.child).label.localeCompare(N.get(b.child).label)));
    return {N, P, K, O, meta: data.meta || {}};
  }
  // shortest distance in generations (edge.generation: 1 parent, 2 parent of an unnamed F1, 0 mutant or selection source)
  function walk(M, start, up) {
    const dist = new Map([[start, 0]]); let changed = true, guard = 0;
    while (changed && guard++ < 50) {
      changed = false;
      dist.forEach((d, id) => ((up ? M.P : M.K).get(id) || []).forEach(e => {
        const nx = up ? e.parent : e.child, nd = d + e.generation;
        if (!dist.has(nx) || nd < dist.get(nx)) { dist.set(nx, nd); changed = true; }
      }));
    }
    return dist;
  }
  function ancestry(M, focus) {
    const dist = walk(M, focus, true), ids = [...dist.keys()];
    const edges = []; ids.forEach(id => (M.P.get(id) || []).forEach(e => { if (dist.has(e.parent)) edges.push(e); }));
    return {focus, dist, ids, edges};
  }
  function descendants(M, root) {
    const dist = walk(M, root, false), pred = new Map();
    dist.forEach((d, id) => {
      if (id === root) return;
      const c = (M.P.get(id) || []).filter(e => dist.has(e.parent) && dist.get(e.parent) + e.generation === d && e.parent !== id);
      c.sort((a, b) => (a.status === 'documented' ? 0 : 1) - (b.status === 'documented' ? 0 : 1) || (M.N.get(a.parent).kind === 'approved' ? 0 : 1) - (M.N.get(b.parent).kind === 'approved' ? 0 : 1) || M.N.get(a.parent).label.localeCompare(M.N.get(b.parent).label));
      if (c.length) pred.set(id, c[0]);
    });
    const route = id => { const r = []; let x = id, g = 0; while (x !== root && pred.has(x) && g++ < 20) { const e = pred.get(x); r.unshift(e); x = e.parent; } return r; };
    const D = [...dist.keys()].filter(id => id !== root && M.N.get(id).kind === 'approved')
      .map(id => { const r = route(id); return {id, n: M.N.get(id), g: dist.get(id), route: r, inferred: r.some(e => e.status === 'inferred'),
        via: r.slice(0, -1).map(e => M.N.get(e.child)), drawnParent: (() => { for (let i = r.length - 1; i >= 0; i--) { const p = r[i].parent; if (p === root || M.N.get(p).kind === 'approved') return p; } return root; })()}; })
      .sort((a, b) => (a.n.year - b.n.year) || a.n.label.localeCompare(b.n.label, 'en', {numeric: true}));
    return {root, dist, pred, D};
  }

  // ---------------------------------------------------------------- shared text
  const kindMeta = n => {
    if (n.kind === 'approved') return [n.year, n.developer_group].filter(Boolean).join(' · ');
    if (n.cgiar) return n.kind === 'wild' ? 'wild accession · CGIAR genebank' : 'CGIAR line' + (n.cgiar_centre ? ' · ' + n.cgiar_centre : '');
    return KIND_TEXT[n.kind] || n.parent_type || 'parent outside the register';
  };
  const edgeNote = (e, M) => {
    const bits = [];
    if (e.role === 'recurrent') bits.push('recurrent' + (e.backcross_dose ? ' ×' + e.backcross_dose : ''));
    else if (e.role === 'donor') bits.push('donor');
    else if (e.role === 'mutant_source') bits.push('mutant');
    else if (e.role === 'somaclone_source') bits.push('somaclone');
    else if (e.role === 'selection_source') bits.push('selection');
    else if (e.role === 'unknown') bits.push('role not stated');
    if (e.generation >= 2) bits.push(viaF1(e.generation));
    if (e.status === 'inferred') bits.push('inferred');
    return bits.join(', ');
  };
  const roleText = (M, e) => ((M.meta.role_text || {})[e.role] || e.role);
  function edgeEvidence(M, e) {
    const p = M.N.get(e.parent), c = M.N.get(e.child);
    const printed = e.parent_label_as_printed && e.parent_label_as_printed !== p.label ? ` Printed as <q>${esc(e.parent_label_as_printed)}</q>.` : '';
    const dose = e.backcross_dose ? ` Backcross dose ${esc(e.backcross_dose)}.` : '';
    const gen = e.generation >= 2 ? ` Parent of an unnamed F1 inside a composite cross (generation ${e.generation}).` : '';
    const st = e.status === 'documented'
      ? `Documented: read from ${esc(e.source_column || 'the pedigree')}${e.note ? '; ' + esc(e.note) : ''}.`
      : `Inferred by the register: ${esc(e.basis.replace(/^inferred: /, ''))}${e.copied_from ? '; parents copied from ' + esc(e.copied_from) : ''}.`;
    return `<b>${esc(p.label)}</b> → <b>${esc(c.label)}</b>: ${esc(roleText(M, e))}.${printed}${dose}${gen} ${st}`;
  }

  // ---------------------------------------------------------------- glyphs
  function glyph(g, n, x, y, big, small) {
    if (n.kind === 'approved') {
      const s = big ? 14 : small ? 7 : 10;
      S('rect', {x: x - s / 2, y: y - s / 2, width: s, height: s, fill: n.cgiar ? 'var(--pd-teal)' : 'var(--pd-ink)'}, g);
      return s / 2;
    }
    const r = big ? 7 : small ? 3.5 : 5;
    if (n.cgiar) S('circle', {cx: x, cy: y, r, fill: 'var(--pd-teal)'}, g);
    else S('circle', {cx: x, cy: y, r, fill: 'var(--pd-bg)', stroke: n.vague ? 'var(--pd-ink3)' : 'var(--pd-ink2)', 'stroke-width': 1.3, 'stroke-dasharray': n.vague ? '1.2 2' : null}, g);
    return r;
  }
  function glyphHTML(n, size) {
    const s = size || 12, h = s / 2;
    const inner = n.kind === 'approved'
      ? `<rect x="${h - 4.5}" y="${h - 4.5}" width="9" height="9" fill="${n.cgiar ? 'var(--pd-teal)' : 'var(--pd-ink)'}"/>`
      : n.cgiar ? `<circle cx="${h}" cy="${h}" r="4.5" fill="var(--pd-teal)"/>`
        : `<circle cx="${h}" cy="${h}" r="4.3" fill="var(--pd-bg)" stroke="${n.vague ? 'var(--pd-ink3)' : 'var(--pd-ink2)'}" stroke-width="1.3"${n.vague ? ' stroke-dasharray="1.2 2"' : ''}/>`;
    return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true" focusable="false">${inner}</svg>`;
  }
  const labClass = n => 'pd-lab' + (n.kind !== 'approved' ? ' line' : '') + (n.cgiar ? ' cg' : '') + (n.vague ? ' vague' : '');
  const olClass = n => 'pd-ol' + (n.kind !== 'approved' ? ' line' : '') + (n.cgiar ? ' cg' : '') + (n.vague ? ' vague' : '');
  const ariaNode = n => `${n.label}, ${n.kind === 'approved' ? 'approved ' + (n.year || '') : KIND_TEXT[n.kind] || n.parent_type}${n.cgiar ? ', CGIAR germplasm' : ''}`;

  // ================================================================ main
  function pedigree(container, data, options) {
    injectStyle();
    const opt = Object.assign({mode: 'ancestry', focus: 'RICE-BRRI_DHAN89', ancestor: 'RICE-IR20', layout: 'chrono', narrow: 700}, options || {});
    const M = buildModel(data), id0 = 'pd' + (++uid);
    const state = {mode: opt.mode, focusA: opt.focus, focusD: opt.ancestor, sel: null, layout: opt.layout};
    if (!M.N.has(state.focusA) && !M.O.has(state.focusA)) state.focusA = 'RICE-BRRI_DHAN89';
    if (!M.K.has(state.focusD)) state.focusD = 'RICE-IR20';
    container.innerHTML = '';
    const root = H('div', {class: 'pd'}); container.appendChild(root);

    // controls
    const controls = H('div', {class: 'pd-controls'});
    const seg = H('div', {class: 'pd-seg', role: 'group', 'aria-label': 'View'});
    const bA = H('button', {type: 'button'}, 'Ancestry'), bD = H('button', {type: 'button'}, 'Descendants');
    seg.append(bA, bD);
    const form = H('form', {class: 'pd-search', role: 'search'});
    const inId = id0 + '-q', dlId = id0 + '-dl';
    form.innerHTML = `<label for="${inId}"><span></span></label><div class="pd-row"><input id="${inId}" list="${dlId}" autocomplete="off" spellcheck="false"><button type="submit">Show</button></div><datalist id="${dlId}"></datalist>`;
    controls.append(seg, form);
    const tryLine = H('p', {class: 'pd-try'});
    const head = H('div', {}), body = H('div', {class: 'pd-body'}), chart = H('div', {class: 'pd-chart'});
    const panel = H('div', {class: 'pd-panel', 'aria-live': 'polite'});
    // source and coverage sit under the chart, beside the panel, so a short chart leaves no empty band under it
    const foot = H('div', {}), left = H('div', {class: 'pd-left'});
    left.append(chart, foot);
    body.append(left, panel);
    root.append(controls, tryLine, head, body);

    // search options: every node and every approved variety without links
    const opts = []; const seenLab = new Map();
    const addOpt = (id, label, extra) => { let v = label; if (seenLab.has(v)) v = `${label} (${id})`; seenLab.set(v, id); opts.push({v, id, extra}); };
    M.N.forEach(n => addOpt(n.id, n.label, n.kind === 'approved' ? String(n.year) : KIND_TEXT[n.kind]));
    M.O.forEach(o => addOpt(o.id, o.label, o.year + ', no parent links'));
    opts.sort((a, b) => a.v.localeCompare(b.v, 'en', {numeric: true}));
    form.querySelector('datalist').innerHTML = opts.map(o => `<option value="${esc(o.v)}">${esc(o.extra || '')}</option>`).join('');
    const resolve = q => {
      const t = q.trim().toLowerCase(); if (!t) return null;
      const ex = opts.find(o => o.v.toLowerCase() === t || o.id.toLowerCase() === t);
      if (ex) return ex.id;
      const norm = s => s.toLowerCase().replace(/[\s\-_.]+/g, '');
      const tn = norm(t);
      const hit = opts.find(o => norm(o.v) === tn) || opts.find(o => norm(o.v).startsWith(tn)) || opts.find(o => norm(o.v).includes(tn));
      return hit ? hit.id : null;
    };
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const q = form.querySelector('input').value, id = resolve(q);
      if (!id) { head.innerHTML = `<p class="pd-empty">No variety or line called “${esc(q)}” is in the register’s pedigree data. Try the official name, for example BRRI dhan29 or Binadhan-7.</p>`; return; }
      if (state.mode === 'ancestry') state.focusA = id; else state.focusD = id;
      state.sel = null; render(true);
    });
    bA.addEventListener('click', () => { state.mode = 'ancestry'; state.sel = null; render(true); });
    bD.addEventListener('click', () => { state.mode = 'descendants'; state.sel = null; render(true); });

    let narrow = false, wide = false, lastW = 0;
    function render(changed) {
      const W = Math.round(root.getBoundingClientRect().width) || 900; lastW = W;
      narrow = W < opt.narrow; wide = W >= 1060 && state.layout !== 'outline';
      root.classList.toggle('pd-narrow', narrow); root.classList.toggle('pd-wide', wide && !narrow);
      bA.setAttribute('aria-pressed', state.mode === 'ancestry'); bD.setAttribute('aria-pressed', state.mode === 'descendants');
      form.querySelector('label span').textContent = state.mode === 'ancestry' ? 'Variety or line whose ancestors to show' : 'Ancestor whose descendants to show';
      form.querySelector('input').placeholder = state.mode === 'ancestry' ? 'e.g. BRRI dhan29' : 'e.g. IR8';
      const cur = state.mode === 'ancestry' ? state.focusA : state.focusD;
      const cn = M.N.get(cur) || M.O.get(cur); form.querySelector('input').value = cn ? cn.label : '';
      const tries = state.mode === 'ancestry' ? ['RICE-BRRI_DHAN89', 'RICE-BRRI_DHAN28', 'RICE-BRRI_DHAN84', 'RICE-BINADHAN7', 'RICE-BR11'] : ['RICE-IR20', 'RICE-IR8', 'RICE-BRRI_DHAN29', 'L:Peta', 'L:BG90-2'];
      tryLine.innerHTML = 'Try: ' + tries.filter(t => M.N.has(t)).map(t => `<button type="button" data-id="${esc(t)}">${esc(M.N.get(t).label)}</button>`).join(', ');
      tryLine.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (state.mode === 'ancestry') state.focusA = b.dataset.id; else state.focusD = b.dataset.id; state.sel = null; render(true); }));
      chart.innerHTML = ''; head.innerHTML = ''; foot.innerHTML = '';
      if (narrow) { body.appendChild(panel); }
      if (state.mode === 'ancestry') renderAncestry(W); else renderDescendants(W);
      renderPanel();
      if (changed && typeof opt.onChange === 'function') opt.onChange(getState());
    }

    // ------------------------------------------------------------ key and footer
    function keyHTML(mode) {
      const sq = c => `<svg width="12" height="12" aria-hidden="true"><rect x="1.5" y="1.5" width="9" height="9" fill="${c}"/></svg>`;
      const ci = (f, s, d) => `<svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill="${f}" ${s ? `stroke="${s}" stroke-width="1.3"` : ''} ${d ? 'stroke-dasharray="1.2 2"' : ''}/></svg>`;
      const ln = (d, c, w) => `<svg width="26" height="10" aria-hidden="true"><line x1="1" x2="25" y1="5" y2="5" stroke="${c}" stroke-width="${w}" ${d ? 'stroke-dasharray="1.5 3.5" stroke-linecap="round"' : ''}/></svg>`;
      const items = [
        `${sq('var(--pd-ink)')}Approved in Bangladesh (register record)`,
        `${sq('var(--pd-teal)')}${ci('var(--pd-teal)')}CGIAR germplasm, register’s coding`,
        `${ci('var(--pd-bg)', 'var(--pd-ink2)')}Line, landrace or variety not approved here`,
        `${ci('var(--pd-bg)', 'var(--pd-ink3)', true)}<i>Group name or unnamed parent</i>`];
      if (mode === 'ancestry') items.push(`${ln(false, 'var(--pd-ink3)', 1.2)}Printed in a pedigree`, `${ln(true, 'var(--pd-ink3)', 1.6)}Inferred by the register (sister line)`);
      else items.push(`${ln(true, 'var(--pd-ink3)', 1.4)}Route uses a link the register infers`);
      return `<ul class="pd-key" aria-label="Key">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
    }
    function footHTML(extra) {
      const c = M.meta.coverage || {}, bt = {}; (c.by_rice_type || []).forEach(r => bt[r.rice_type] = r);
      const inb = bt.inbred || {}, hyb = bt.hybrid || {};
      return `<p class="pd-src">Source: Bangladesh Rice Variety Register v1.3.0, lineage graph and pedigree links, CC BY 4.0. Year is the National Seed Board approval year; lines, landraces and other parents have no year in the register${state.mode === 'ancestry' && state.layout === 'chrono' && !narrow ? ' and sit just left of the variety they were crossed into, so their position is not a date' : ''}.</p>` +
        `<p class="pd-cav"><b>Coverage:</b> ${c.n_varieties_with_parent_links} of ${c.n_register_varieties} approved varieties have any parent link (${inb.n_with_parents} of ${inb.n_varieties} inbreds, ${hyb.n_with_parents} of ${hyb.n_varieties} hybrids, whose registrations do not publish parent lines). A missing parent means none was published, not that there was none. ${c.n_edges_inferred} of ${c.n_edges} links are the register’s own inferences from sister lines and line designations. CGIAR germplasm is the register’s coding, not a measure of genetic share or of adoption.${extra || ''}</p>`;
    }
    function tableHTML(rows, caption) {
      return `<details class="pd-tblwrap"><summary>Table of the ${rows.length} link${rows.length === 1 ? '' : 's'} shown</summary><div class="pd-tw"><table class="pd-tbl"><caption class="pd-src" style="caption-side:bottom;text-align:left">${esc(caption)}</caption><thead><tr><th>Child</th><th>Parent (register label)</th><th>Printed as</th><th>Relation</th><th>Documented or inferred</th><th>Source in the register</th></tr></thead><tbody>` +
        rows.map(e => { const p = M.N.get(e.parent), c = M.N.get(e.child);
          return `<tr><td><a href="${permalink(c)}">${esc(c.label)}</a></td><td><a href="${permalink(p)}">${esc(p.label)}</a>${p.cgiar ? ' (CGIAR)' : ''}</td><td>${esc(e.parent_label_as_printed || '')}</td><td>${esc(roleText(M, e))}${e.backcross_dose ? ', dose ' + esc(e.backcross_dose) : ''}${e.generation >= 2 ? ', ' + viaF1(e.generation) : ''}</td><td>${e.status === 'documented' ? 'documented' : 'inferred: ' + esc(e.basis.replace(/^inferred: /, ''))}</td><td>${esc(e.source_column || (e.copied_from ? 'copied from ' + e.copied_from : ''))}</td></tr>`; }).join('') +
        `</tbody></table></div></details>`;
    }

    // ------------------------------------------------------------ ancestry
    let view = null;   // {kind, pos:Map id->{x,y}, edges, nodeEls:Map}
    function renderAncestry(W) {
      const f = state.focusA, fn = M.N.get(f) || M.O.get(f);
      if (!M.N.has(f) || !(M.P.get(f) || []).length) {
        const why = !fn ? '' : fn.outside || !M.N.has(f)
          ? (fn.pedigree_parse_status === 'statement_only' ? `The register holds only a statement of origin: <q>${esc(fn.pedigree_printed)}</q>.`
            : fn.rice_type === 'hybrid' ? 'It is a hybrid; its registration does not publish the parent lines.' : 'No pedigree has been published for it.')
          : (fn.kind === 'approved' ? (fn.pedigree_parse_status === 'statement_only' ? `The register holds only a statement of origin: <q>${esc(fn.pedigree_printed)}</q>.` : 'The register records no parents for it.') : 'The register records no parents for this line.');
        head.innerHTML = `<h3 class="pd-title">${esc(fn ? fn.label : f)}: no parent links in the register</h3>`;
        chart.innerHTML = `<p class="pd-empty">${why} This does not mean it has no parents.${M.K.has(f) ? ` It is itself a parent: <button type="button" class="pd-btn" data-desc="${esc(f)}">show its descendants</button>` : ''} ${fn && fn.register_id ? `<a href="${permalink(fn)}">Open its register record</a>.` : ''}</p>`;
        const b = chart.querySelector('[data-desc]'); if (b) b.addEventListener('click', () => { state.mode = 'descendants'; state.focusD = f; state.sel = null; render(true); });
        foot.innerHTML = footHTML(); view = null; state.sel = state.sel || null; return;
      }
      const A = ancestry(M, f);
      const anc = A.ids.filter(x => x !== f), maxG = Math.max(...anc.map(x => A.dist.get(x)));
      const cg = anc.filter(x => M.N.get(x).cgiar), nearest = cg.length ? Math.min(...cg.map(x => A.dist.get(x))) : null;
      const nearestIds = cg.filter(x => A.dist.get(x) === nearest);
      const dated = anc.filter(x => M.N.get(x).year).map(x => M.N.get(x).year);
      const fnn = M.N.get(f);
      let title = `${fnn.label}${fnn.year ? ' (' + fnn.year + ')' : ''} has ${num(anc.length)} recorded ancestor${anc.length === 1 ? '' : 's'} over ${num(maxG || 1)} generation${(maxG || 1) === 1 ? '' : 's'}`;
      title += cg.length ? `; ${num(cg.length)} ${cg.length === 1 ? 'is' : 'are'} CGIAR germplasm, the nearest ${nearest === 0 ? 'its direct source' : nearest === 1 ? 'a parent' : nearest === 2 ? 'a grandparent' : nearest + ' generations back'}` : '; none is CGIAR germplasm';
      const sub = `${cap(nearestIds.length ? 'Nearest CGIAR germplasm: ' + nearestIds.map(x => M.N.get(x).label).join(', ') + '. ' : '')}${dated.length ? `Oldest dated ancestor approved in ${Math.min(...dated)}. ` : ''}${fnn.pedigree_printed ? `Pedigree as printed: <span class="pd-mono">${esc(fnn.pedigree_printed)}</span>` : ''}`;
      head.innerHTML = `<h3 class="pd-title">${esc(title)}</h3><p class="pd-sub">${sub}</p>` + keyHTML('ancestry');
      const lay = narrow || state.layout === 'outline' ? 'outline' : state.layout;
      if (lay === 'outline') outlineAncestry(A);
      else if (lay === 'bowtie') bowtie(A, W);
      else chronoAncestry(A, wide ? W - 332 : W);
      foot.innerHTML = footHTML() + tableHTML(A.edges, 'Every link drawn above, as recorded in the register.');
      if (!state.sel) state.sel = null;
    }

    function chronoAncestry(A, W) {
      const f = A.focus, rows = new Map(); let slot = 0; const done = new Set();
      (function visit(id) {
        if (done.has(id)) return; done.add(id);
        const ps = (M.P.get(id) || []).filter(e => A.dist.has(e.parent));
        const fresh = ps.filter(e => !done.has(e.parent)); fresh.forEach(e => visit(e.parent));
        const ys = fresh.map(e => rows.get(e.parent)).filter(v => v != null);
        rows.set(id, ys.length ? (Math.min(...ys) + Math.max(...ys)) / 2 : slot++);
      })(f);
      const ids = [...rows.keys()], rowH = 50, top = 40, Hh = top + Math.max(1, slot) * rowH + 8;
      const fl = M.N.get(f).label, rightPad = Math.max(120, tw(fl, 15) + 26), leftPad = 12, STEP = 128;
      const years = ids.filter(id => M.N.get(id).year).map(id => M.N.get(id).year);
      let y0 = Math.min(...years), y1 = Math.max(...years); if (y1 - y0 < 8) y0 = y1 - 8;
      let x0 = leftPad + 20, x1 = W - rightPad, pos;
      for (let pass = 0; pass < 3; pass++) {
        const xs = yr => x0 + (yr - y0) / (y1 - y0) * (x1 - x0);
        pos = new Map();
        ids.forEach(id => { const n = M.N.get(id); if (n.year) pos.set(id, {x: xs(n.year), y: top + rows.get(id) * rowH + rowH / 2, dated: true}); });
        const order = ids.slice().sort((a, b) => A.dist.get(a) - A.dist.get(b));
        for (let it = 0; it < 6; it++) order.forEach(id => {
          if (M.N.get(id).year) return;
          const kids = (M.K.get(id) || []).filter(e => pos.has(e.child) && rows.has(e.child));
          if (!kids.length) return;
          // revision cycle 4 (final review, issue 11): an undated node also sits far enough left that its own label and second
          // line end before the vertical part of its link (child x - 18), so the link never runs through its label
          const n0 = M.N.get(id), lw = Math.max(tw(n0.label, 12.5), tw(kindMeta(n0) + ' · no date', 11)) + 5 + 7 + 10;
          const x = Math.min(...kids.map(e => Math.min(pos.get(e.child).x - STEP * Math.max(1, e.generation), pos.get(e.child).x - 18 - lw)));
          pos.set(id, {x, y: top + rows.get(id) * rowH + rowH / 2, dated: false});
        });
        const minX = Math.min(...[...pos.values()].map(p => p.x));
        if (minX >= leftPad + 6) { pos.xs = xs; break; }
        x0 += (leftPad + 6 - minX); pos.xs = xs;
        if (x1 - x0 < 160) { x1 = x0 + 160; }
      }
      const svgW = Math.max(W, Math.max(...[...pos.values()].map(p => p.x)) + rightPad);
      const svg = S('svg', {viewBox: `0 0 ${svgW} ${Hh}`, role: 'group', 'aria-label': `Ancestry of ${fl}, laid out by approval year`}, chart);
      // axis: decades, dated span only
      const ax = S('g', {class: 'pd-ax', 'aria-hidden': 'true'}, svg), xs = pos.xs;
      S('line', {x1: xs(y0), x2: xs(y1), y1: 22, y2: 22}, ax);
      S('text', {x: xs(y1), y: 36, 'text-anchor': 'end'}, ax).textContent = 'approval year';
      for (let d = Math.ceil(y0 / 10) * 10; d <= y1; d += 10) { S('line', {x1: xs(d), x2: xs(d), y1: 18, y2: 22}, ax); S('text', {x: xs(d), y: 13, 'text-anchor': 'middle'}, ax).textContent = d; }
      const undated = [...pos.entries()].filter(([, p]) => !p.dated);
      if (undated.length) { const ux = Math.min(...undated.map(([, p]) => p.x)); if (ux < xs(y0) - 30) S('text', {x: ux - 4, y: 13}, ax).textContent = 'no date'; }
      // edges
      const eg = S('g', {}, svg), ng = S('g', {}, svg), edgeEls = [];
      A.edges.forEach(e => {
        const a = pos.get(e.parent), b = pos.get(e.child); if (!a || !b) return;
        const pn = M.N.get(e.parent), xb = b.x - 18; let d;
        if (xb > a.x + 8) d = `M${a.x},${a.y}H${xb}V${b.y}H${b.x - 6}`;
        else d = `M${a.x},${a.y}C${a.x + 30},${a.y} ${b.x - 30},${b.y} ${b.x - 6},${b.y}`;
        const el = S('path', {d, class: 'pd-e' + (pn.cgiar ? ' cg' : '') + (e.status === 'inferred' ? ' inf' : '')}, eg);
        S('title', {}, el).textContent = `${pn.label} → ${M.N.get(e.child).label}: ${roleText(M, e)}${e.status === 'inferred' ? ' (inferred)' : ''}`;
        const note = edgeNote(e, M); let an = null;
        if (note && xb > a.x + 8) {
          const room = xb - (a.x + 9 + tw(pn.label, 12.5)), roomB = xb - (a.x + 9 + tw(kindMeta(pn) + (a.dated ? '' : ' · no date'), 11));
          if (room > tw(note, 11) + 8) an = S('text', {x: xb - 4, y: a.y - 5, 'text-anchor': 'end', class: 'pd-ann pd-halo'}, eg);
          else if (roomB > tw(note, 11) + 8) an = S('text', {x: xb - 4, y: a.y + 13, 'text-anchor': 'end', class: 'pd-ann pd-halo'}, eg);
          if (an) an.textContent = note;
        }
        edgeEls.push({e, el, an});
      });
      const nodeEls = new Map();
      [...pos.keys()].forEach(id => {
        const n = M.N.get(id), p = pos.get(id), isF = id === f;
        const g = S('g', {class: 'pd-n', tabindex: 0, role: 'button', 'aria-label': ariaNode(n) + (isF ? ', selected variety' : `, ${GEN_WORD(A.dist.get(id))}`), 'data-id': id}, ng);
        const r = glyph(g, n, p.x, p.y, isF);
        S('rect', {class: 'pd-ring', x: p.x - r - 3, y: p.y - r - 3, width: 2 * r + 6, height: 2 * r + 6}, g);
        const lab = S('text', {x: p.x + r + 5, y: p.y - 6, class: labClass(n) + ' pd-halo' + (isF ? ' focus' : '')}, g); lab.textContent = n.label;
        // shorten the second line when another node sits close to the right on a neighbouring row
        const near = [...pos.entries()].filter(([k, q]) => k !== id && q.x > p.x + 2 && Math.abs(q.y - p.y) < 36).map(([, q]) => q.x);
        const avail = near.length ? Math.min(...near) - p.x - r - 14 : Infinity;
        let mtxt = kindMeta(n) + (p.dated ? '' : ' · no date');
        if (tw(mtxt, 11) > avail) mtxt = n.kind === 'approved' ? String(n.year) : (n.cgiar ? (n.kind === 'wild' ? 'wild, CGIAR' : 'CGIAR line') : (KIND_TEXT[n.kind] || 'line').split(',')[0]) + ' · no date';
        const mt = S('text', {x: p.x + r + 5, y: p.y + 14, class: 'pd-meta pd-halo' + (n.cgiar ? ' cg' : '')}, g); mt.textContent = mtxt;
        const bw = Math.max(tw(n.label, isF ? 15 : 12.5), tw(mtxt, 11)) + r + 8;
        S('rect', {class: 'pd-hit', x: p.x - r - 4, y: p.y - 22, width: bw + 6, height: 42}, g).parentNode.insertBefore(g.lastChild, g.firstChild);
        nodeEls.set(id, g);
      });
      view = {kind: 'anc', pos, edgeEls, nodeEls, svg, A};
      wireNodes(nodeEls, id => state.sel = id, A);
    }

    function wireNodes(nodeEls, onSel, A) {
      const order = [...nodeEls.keys()].sort((a, b) => { const pa = view.pos.get(a), pb = view.pos.get(b); return (pa.y - pb.y) || (pa.x - pb.x); });
      nodeEls.forEach((g, id) => {
        const act = () => { onSel(id); renderPanel(); highlight(); };
        g.addEventListener('click', act);
        g.addEventListener('keydown', ev => {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(); return; }
          let to = null;
          if (A && ev.key === 'ArrowLeft') { const e = (M.P.get(id) || []).find(e => nodeEls.has(e.parent)); to = e && e.parent; }
          if (A && ev.key === 'ArrowRight') { const e = (M.K.get(id) || []).find(e => nodeEls.has(e.child)); to = e && e.child; }
          if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { const i = order.indexOf(id) + (ev.key === 'ArrowDown' ? 1 : -1); to = order[i]; }
          if (to && nodeEls.has(to)) { ev.preventDefault(); nodeEls.get(to).focus(); }
        });
      });
      highlight();
    }

    function highlight() {
      if (!view || !view.svg) return;
      const s = state.sel; view.svg.classList.toggle('has-sel', !!s);
      view.nodeEls.forEach((g, id) => { g.classList.toggle('sel', id === s); g.classList.remove('on'); });
      if (view.kind === 'anc' || view.kind === 'bow') {
        (view.edgeEls || []).forEach(x => { x.el.classList.remove('on'); if (x.an) x.an.classList.remove('on'); });
        if (!s) return;
        const down = new Set([s]), q = [s];   // the selection and the route from it down to the selected variety
        if (view.kind === 'anc') while (q.length) { const x = q.shift(); (M.K.get(x) || []).forEach(e => { if (view.nodeEls.has(e.child) && !down.has(e.child)) { down.add(e.child); q.push(e.child); } }); }
        const ups = new Set((M.P.get(s) || []).map(e => e.parent).filter(p => view.nodeEls.has(p)));
        down.forEach(id => view.nodeEls.get(id).classList.add('on')); ups.forEach(id => view.nodeEls.get(id).classList.add('on'));
        (view.edgeEls || []).forEach(x => { const on = (down.has(x.e.parent) && down.has(x.e.child)) || (x.e.child === s && ups.has(x.e.parent));
          x.el.classList.toggle('on', on); if (x.an) x.an.classList.toggle('on', on); });
      } else if (view.kind === 'fan') {
        view.fanEls.forEach(x => x.el.classList.remove('on'));
        if (!s) return;
        const chain = new Set([view.Dd.root]); let x = s, g = 0;
        while (x && x !== view.Dd.root && g++ < 20) { chain.add(x); const e = view.Dd.pred.get(x); x = e && e.parent; }
        chain.forEach(id => view.nodeEls.has(id) && view.nodeEls.get(id).classList.add('on'));
        view.fanEls.forEach(y => y.el.classList.toggle('on', chain.has(y.child) && chain.has(y.parent)));
      }
    }
    // ------------------------------------------------------------ outline (desktop alternative, phone layout)
    function outlineAncestry(A) {
      const ul = H('ul', {class: 'pd-tree', role: 'tree', 'aria-label': `Ancestry of ${M.N.get(A.focus).label}`});
      const shown = new Set(), items = new Map();
      const item = (id, e, depth) => {
        const n = M.N.get(id), li = H('li', {role: 'treeitem', 'aria-level': depth + 1});
        const again = shown.has(id); shown.add(id);
        const en = e ? `${roleText(M, e)}${e.backcross_dose ? ', dose ' + e.backcross_dose : ''}${e.generation >= 2 ? ', ' + viaF1(e.generation) : ''}${e.parent_label_as_printed && e.parent_label_as_printed !== n.label ? `, printed as “${e.parent_label_as_printed}”` : ''}` : 'Selected variety';
        const b = H('button', {type: 'button', class: 'pd-oi', 'data-id': id, 'aria-selected': 'false'},
          `<span class="pd-mk">${glyphHTML(n, 14)}</span><span class="${olClass(n)}">${esc(n.label)}</span><span class="pd-om">${esc(kindMeta(n))}${n.cgiar && n.kind === 'approved' ? ' · CGIAR germplasm' : ''}</span><span class="pd-oe${e && e.status === 'inferred' ? ' inf' : ''}">${esc(cap(en))}${e && e.status === 'inferred' ? '; inferred by the register' : ''}${again ? '; shown above' : ''}</span>`);
        li.appendChild(b); items.set(b, id);
        const ps = again ? [] : (M.P.get(id) || []).filter(x => A.dist.has(x.parent));
        if (ps.length) { const sub = H('ul', {role: 'group'}); ps.forEach(x => sub.appendChild(item(x.parent, x, depth + 1))); li.appendChild(sub); }
        return li;
      };
      ul.appendChild(item(A.focus, null, 0)); chart.appendChild(ul);
      view = {kind: 'outline', tree: ul};
      ul.querySelectorAll('.pd-oi').forEach(b => b.addEventListener('click', () => { state.sel = b.dataset.id === state.sel ? null : b.dataset.id; state.selEl = b; renderPanel(); }));
    }

    // ------------------------------------------------------------ bowtie (prototype alternative): ancestors left, descendants right, generation columns
    function bowtie(A, W) {
      const f = A.focus, Dd = descendants(M, f);
      const colsA = []; A.ids.forEach(id => { if (id === f) return; const g = Math.max(1, A.dist.get(id)); (colsA[g] = colsA[g] || []).push(id); });
      const colsD = []; Dd.D.forEach(d => { const g = Math.max(1, d.g); (colsD[g] = colsD[g] || []).push(d.id); });
      const nA = colsA.length - 1 > 0 ? colsA.length - 1 : 0, nD = colsD.length - 1 > 0 ? colsD.length - 1 : 0;
      const cols = []; for (let g = nA; g >= 1; g--) cols.push({g: -g, ids: colsA[g] || []}); cols.push({g: 0, ids: [f]}); for (let g = 1; g <= nD; g++) cols.push({g, ids: colsD[g] || []});
      const colW = Math.max(132, W / cols.length), MAXN = 12, rowH = 40, svgW = colW * cols.length;
      const maxRows = Math.max(...cols.map(c => Math.min(MAXN, c.ids.length) + (c.ids.length > MAXN ? 1 : 0)));
      const Hh = 34 + maxRows * rowH + 10;
      const svg = S('svg', {viewBox: `0 0 ${svgW} ${Hh}`, role: 'group', 'aria-label': `Ancestors and descendants of ${M.N.get(f).label} by generation`}, chart);
      const pos = new Map();
      cols.forEach((c, j) => {
        const shown = c.ids.slice(0, MAXN), y0 = 34 + (Hh - 44 - shown.length * rowH) / 2;
        shown.forEach((id, i) => pos.set(id, {x: j * colW + 14, y: y0 + i * rowH + rowH / 2}));
        S('text', {x: j * colW + 14, y: 14, class: 'pd-bandlab'}, svg).textContent = c.g === 0 ? 'Selected' : c.g < 0 ? cap(GEN_WORD(-c.g)) + 's' : BAND_WORD(c.g);
        if (c.ids.length > MAXN) S('text', {x: j * colW + 14, y: y0 + shown.length * rowH + 14, class: 'pd-meta'}, svg).textContent = `+${c.ids.length - MAXN} more`;
      });
      const eg = S('g', {}, svg), edgeEls = [];
      const link = (pa, ch, e, inf) => { const a = pos.get(pa), b = pos.get(ch); if (!a || !b || a.x >= b.x) return;
        const x1 = a.x + 112, mx = (x1 + b.x - 8) / 2;
        const el = S('path', {d: `M${x1},${a.y}C${mx},${a.y} ${mx},${b.y} ${b.x - 8},${b.y}`, class: 'pd-e' + (M.N.get(pa).cgiar ? ' cg' : '') + (inf ? ' inf' : '')}, eg); edgeEls.push({e, el}); };
      A.edges.forEach(e => link(e.parent, e.child, e, e.status === 'inferred'));
      Dd.D.forEach(d => link(d.drawnParent, d.id, {parent: d.drawnParent, child: d.id}, d.inferred));
      const ng = S('g', {}, svg), nodeEls = new Map();
      pos.forEach((p, id) => { const n = M.N.get(id), g = S('g', {class: 'pd-n', tabindex: 0, role: 'button', 'aria-label': ariaNode(n), 'data-id': id}, ng);
        S('rect', {class: 'pd-hit', x: p.x - 8, y: p.y - 18, width: 124, height: 36}, g);
        const r = glyph(g, n, p.x, p.y, id === f); S('rect', {class: 'pd-ring', x: p.x - r - 3, y: p.y - r - 3, width: 2 * r + 6, height: 2 * r + 6}, g);
        const t = S('text', {x: p.x + r + 5, y: p.y - 3, class: labClass(n) + ' pd-halo'}, g); t.textContent = n.label.length > 16 ? n.label.slice(0, 15) + '…' : n.label;
        S('text', {x: p.x + r + 5, y: p.y + 11, class: 'pd-meta pd-halo' + (n.cgiar ? ' cg' : '')}, g).textContent = kindMeta(n).slice(0, 22);
        nodeEls.set(id, g); });
      view = {kind: 'bow', pos, edgeEls, nodeEls, svg};
      wireNodes(nodeEls, id => state.sel = id, null);
    }

    // ------------------------------------------------------------ descendants
    function renderDescendants(W) {
      const r = state.focusD, rn = M.N.get(r) || M.O.get(r);
      if (!M.N.has(r) || !M.K.has(r)) {
        head.innerHTML = `<h3 class="pd-title">${esc(rn ? rn.label : r)}: no descendants among approved varieties in the register</h3>`;
        chart.innerHTML = `<p class="pd-empty">No approved variety names it as a parent in a published pedigree. ${M.N.has(r) && (M.P.get(r) || []).length ? `<button type="button" class="pd-btn" data-anc="${esc(r)}">Show its ancestry</button>` : ''}</p>`;
        const b = chart.querySelector('[data-anc]'); if (b) b.addEventListener('click', () => { state.mode = 'ancestry'; state.focusA = r; state.sel = null; render(true); });
        foot.innerHTML = footHTML(); view = null; return;
      }
      const Dd = descendants(M, r), D = Dd.D;
      const byG = {}; D.forEach(d => byG[d.g] = (byG[d.g] || 0) + 1);
      const first = D.length ? D[0].n.year : null, last = D.length ? D[D.length - 1].n.year : null;
      const nInf = D.filter(d => d.inferred).length;
      const regN = rn.n_descendants;
      head.innerHTML = `<h3 class="pd-title">${D.length} approved ${D.length === 1 ? 'variety descends' : 'varieties descend'} from ${esc(rn.label)}${rn.year ? ' (approved ' + rn.year + ')' : ''} in the register’s pedigrees, approved ${first}${last !== first ? ' to ' + last : ''}</h3>` +
        `<p class="pd-sub">${Object.keys(byG).sort((a, b) => a - b).map(g => genCount(+g, byG[g])).join(', ')}. Each is placed at its shortest documented route${nInf ? `; ${nInf} of these routes pass through a link the register infers` : ''}.${regN != null && regN !== D.length ? ` The register’s founders table counts ${regN}.` : ''}</p>` + keyHTML('descendants');
      if (!narrow && state.layout !== 'outline') fan(Dd, wide ? W - 332 : W);
      list(Dd);
      const shownEdges = []; const seen = new Set(); D.forEach(d => d.route.forEach(e => { const k = e.parent + '>' + e.child + '>' + e.role; if (!seen.has(k)) { seen.add(k); shownEdges.push(e); } }));
      foot.innerHTML = footHTML() + tableHTML(shownEdges, 'The links on the shortest route from the ancestor to each approved descendant.');
    }

    function fan(Dd, W) {
      const r = Dd.root, rn = M.N.get(r), D = Dd.D;
      const gens = [...new Set(D.map(d => d.g))].sort((a, b) => a - b);
      const ys = D.map(d => d.n.year); const y0 = Math.min(...ys, rn.year || Infinity) - 1, y1 = Math.max(...ys) + 1;
      const labW = 150, x0 = labW + 30, x1 = W - 16, xs = yr => x0 + (yr - y0) / (y1 - y0) * (x1 - x0);
      // same year and generation: dots stack upward, 9px apart
      const stack = {}; D.forEach(d => { const k = d.g + '|' + d.n.year; d.k = (stack[k] = (stack[k] || 0) + 1) - 1; });
      const bandH = {}; gens.forEach(g => { const mx = Math.max(...D.filter(d => d.g === g).map(d => d.k + 1)); bandH[g] = Math.max(40, mx * 9 + 30); });
      const top = 20, rootH = 40; let yy = top + rootH; const bandY = {}; gens.forEach(g => { bandY[g] = yy; yy += bandH[g]; });
      const Hh = yy + 26, svg = S('svg', {viewBox: `0 0 ${W} ${Hh}`, role: 'group', 'aria-label': `Approved descendants of ${rn.label} by approval year and generation`}, chart);
      const pos = new Map();
      D.forEach(d => pos.set(d.id, {x: xs(d.n.year), y: bandY[d.g] + bandH[d.g] - 12 - d.k * 9}));
      const rootPos = {x: rn.year ? xs(rn.year) : x0 - 14, y: top + rootH / 2 + 2}; pos.set(r, rootPos);
      S('text', {x: 0, y: top + 16, class: 'pd-bandlab'}, svg).textContent = rn.year ? 'Ancestor' : 'Ancestor (no date)';
      gens.forEach(g => { S('line', {class: 'pd-band', x1: 0, x2: W, y1: bandY[g], y2: bandY[g]}, svg);
        S('text', {x: 0, y: bandY[g] + 16, class: 'pd-bandlab'}, svg).textContent = `${BAND_WORD(g)} (${D.filter(d => d.g === g).length})`; });
      S('line', {class: 'pd-band', x1: 0, x2: W, y1: yy, y2: yy}, svg);
      const ax = S('g', {class: 'pd-ax', 'aria-hidden': 'true'}, svg);
      for (let d = Math.ceil(y0 / 10) * 10; d <= y1; d += 10) { S('line', {x1: xs(d), x2: xs(d), y1: yy, y2: yy + 4}, ax); S('text', {x: xs(d), y: yy + 17, 'text-anchor': 'middle'}, ax).textContent = d; }
      const fg = S('g', {}, svg), fanEls = [];
      const drawnKids = {}; D.forEach(d => drawnKids[d.drawnParent] = (drawnKids[d.drawnParent] || 0) + 1);
      D.forEach(d => { const a = pos.get(d.drawnParent), b = pos.get(d.id); if (!a || !b) return;
        const mx = a.x + Math.max(10, (b.x - a.x) * 0.55);
        const el = S('path', {d: `M${a.x},${a.y}C${mx},${a.y} ${b.x - Math.min(24, (b.x - a.x) * 0.3)},${b.y} ${b.x},${b.y}`, class: 'pd-fan' + (d.inferred ? ' inf' : '')}, fg);
        fanEls.push({el, parent: d.drawnParent, child: d.id}); });
      // labels: the ancestor, then descendants that are themselves drawn parents (largest first), skipping any that would collide
      const boxes = [], free = bx => !boxes.some(o => bx.x < o.x + o.w && o.x < bx.x + bx.w && bx.y < o.y + o.h && o.y < bx.y + bx.h);
      D.forEach(d => { const p = pos.get(d.id); boxes.push({x: p.x - 4, y: p.y - 4, w: 8, h: 8}); });
      const ng = S('g', {}, svg), nodeEls = new Map();
      const node = (id, p, big) => { const n = M.N.get(id), g = S('g', {class: 'pd-n', tabindex: 0, role: 'button', 'data-id': id,
          'aria-label': ariaNode(n) + (id === r ? ', ancestor' : `, ${DESC_WORD(Dd.dist.get(id))}`)}, ng);
        S('circle', {class: 'pd-hit', cx: p.x, cy: p.y, r: 7}, g);
        const rr = glyph(g, n, p.x, p.y, big, !big); S('rect', {class: 'pd-ring', x: p.x - rr - 3, y: p.y - rr - 3, width: 2 * rr + 6, height: 2 * rr + 6}, g);
        S('title', {}, g).textContent = `${n.label}${n.year ? ', approved ' + n.year : ''}`;
        nodeEls.set(id, g); return g; };
      const label = (id, big) => { const n = M.N.get(id), p = pos.get(id), g = nodeEls.get(id), t = n.label + (big && n.year ? ' (' + n.year + ')' : ''), w = tw(t, big ? 15 : 12.5) + 4, h = big ? 16 : 14;
        const colTop = Math.min(...D.filter(o => o.g === Dd.dist.get(id) && o.n.year === n.year).map(o => pos.get(o.id).y), p.y);
        const tries = [[p.x + 7, p.y - 5, 'start'], [p.x + 7, p.y + 13, 'start'], [p.x - 7, p.y - 5, 'end'], [p.x - 7, p.y + 13, 'end'], [p.x + 5, colTop - 7, 'start'], [p.x - 5, colTop - 7, 'end']];
        for (const [x, y, an] of tries) { const bx = {x: an === 'start' ? x : x - w, y: y - h + 3, w, h};
          if (bx.x < labW + 4 || bx.x + bx.w > W) continue;
          if (big || free(bx)) { boxes.push(bx); S('text', {x, y, 'text-anchor': an, class: labClass(n) + ' pd-halo' + (big ? ' focus' : '')}, g).textContent = t; return; } } };
      D.forEach(d => node(d.id, pos.get(d.id), false)); node(r, rootPos, true);
      label(r, true);
      D.filter(d => (drawnKids[d.id] || 0) >= 2).sort((a, b) => drawnKids[b.id] - drawnKids[a.id]).forEach(d => label(d.id, false));
      view = {kind: 'fan', pos, nodeEls, fanEls, svg, Dd};
      wireNodes(nodeEls, id => state.sel = id, null);
    }

    function list(Dd) {
      const wrap = H('div', {class: 'pd-list'}), cols = H('div', {class: 'pd-cols'});
      const dec = {}; Dd.D.forEach(d => { const k = Math.floor(d.n.year / 10) * 10; (dec[k] = dec[k] || []).push(d); });
      Object.keys(dec).sort().forEach(k => {
        const sec = H('section', {class: 'pd-dec'}); sec.appendChild(H('h5', {}, `${k}s · ${dec[k].length}`));
        const ul = H('ul', {});
        dec[k].forEach(d => {
          const e0 = d.route[d.route.length - 1] || {}, f1 = d.route.some(e => e.generation >= 2);
          const how = {mutant_source: 'mutant', somaclone_source: 'somaclone', selection_source: 'selection'}[e0.role];
          const via = (d.via.length ? 'via ' + d.via.map(n => n.label).join(' › ') : how ? how + ' of ' + M.N.get(Dd.root).label : 'named in its pedigree') + (f1 ? ', through an unnamed F1' : '');
          const gw = d.g === 0 ? (how || 'mutant or selection') : DESC_WORD(d.g);
          const li = H('li', {}), b = H('button', {type: 'button', class: 'pd-di', 'data-id': d.id, 'aria-selected': 'false'},
            `<span class="pd-dy">${d.n.year}</span><span>${glyphHTML(d.n, 12)}</span><span><span class="pd-dn${d.n.cgiar ? ' cg' : ''}">${esc(d.n.label)}</span> <span class="pd-dv${d.inferred ? ' inf' : ''}" style="display:inline">${esc(gw)}</span><span class="pd-dv${d.inferred ? ' inf' : ''}">${esc(via)}${d.inferred ? '; route uses an inferred link' : ''}</span></span>`);
          li.appendChild(b); ul.appendChild(li);
          b.addEventListener('click', () => { state.sel = d.id === state.sel ? null : d.id; state.selEl = b; renderPanel(); highlight(); });
          b.addEventListener('mouseenter', () => { if (view && view.kind === 'fan') { const keep = state.sel; state.sel = d.id; highlight(); state.sel = keep; } });
          b.addEventListener('mouseleave', () => highlight());
        });
        sec.appendChild(ul); cols.appendChild(sec);
      });
      wrap.appendChild(cols); chart.appendChild(wrap);
      if (!view || view.kind !== 'fan') view = {kind: 'list'};
      view.list = wrap;
    }

    // ------------------------------------------------------------ evidence panel
    function renderPanel() {
      const s = state.sel;
      // in list layouts the panel sits under the chosen item
      const host = (narrow || (view && (view.kind === 'outline' || view.kind === 'list'))) && s && state.selEl && chart.contains(state.selEl) ? state.selEl.parentElement : null;
      chart.querySelectorAll('[aria-selected]').forEach(b => b.setAttribute('aria-selected', b.dataset.id === s ? 'true' : 'false'));
      if (host) host.appendChild(panel); else if (panel.parentElement !== body) body.appendChild(panel);
      if (!s) {
        const cur = state.mode === 'ancestry' ? state.focusA : state.focusD;
        const show = M.N.has(cur) && !!view;
        panel.innerHTML = show ? panelHTML(cur, true) : ''; if (show) wirePanel();
        panel.hidden = !show;
        return;
      }
      panel.hidden = false; panel.innerHTML = panelHTML(s, false); wirePanel();
    }
    function wirePanel() {
      panel.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
        const [m, id] = b.dataset.go.split('|');
        if (m === 'a') { state.mode = 'ancestry'; state.focusA = id; } else { state.mode = 'descendants'; state.focusD = id; }
        state.sel = null; render(true); root.scrollIntoView({block: 'start'});
      }));
      const c = panel.querySelector('[data-clear]'); if (c) c.addEventListener('click', () => { state.sel = null; renderPanel(); highlight(); });
    }
    function panelHTML(id, isDefault) {
      const n = M.N.get(id); if (!n) return '';
      const rows = [];
      const meta = n.kind === 'approved'
        ? `Approved ${esc(n.approval_date || n.year)} · ${esc(n.developer_group || '')} · ${esc(n.rice_type || '')}`
        : `${esc(cap(KIND_TEXT[n.kind] || n.parent_type))}; not an approved variety in Bangladesh, so no register record and no year`;
      if (n.register_id) rows.push(['Register id', `<span class="pd-mono">${esc(n.register_id)}</span>`]);
      if (n.kind === 'approved') rows.push(['Pedigree as printed', n.pedigree_printed ? `<span class="pd-mono">${esc(n.pedigree_printed)}</span>` : 'None published. This does not mean it has no parents.']);
      if (n.breeding_line) rows.push(['Breeding line', `<span class="pd-mono">${esc(n.breeding_line)}</span>`]);
      if (n.vague) rows.push(['Parent type', esc(VAGUE_TEXT[n.kind] || n.parent_type)]);
      if (n.cgiar) rows.push(['CGIAR germplasm', esc(n.cgiar_basis || '') + (n.cgiar_centre ? ` Centre: ${esc(n.cgiar_centre)}.` : '')]);
      if (n.kind === 'approved') {
        const code = n.cgiar_role || '5';
        rows.push([`CGIAR link (register code ${esc(code)})`, esc((M.meta.cgiar_role_text || {})[code] || '') + (n.cgiar_derivation ? `; ${esc(n.cgiar_derivation)}` : '') + (n.depth_to_cgiar ? (+n.depth_to_cgiar === 0 ? (n.nearest_cgiar_ancestor === n.label ? '. It is itself the CGIAR line' : `. Direct source: ${esc(n.nearest_cgiar_ancestor)}, a CGIAR line`) : `. Nearest CGIAR line: ${esc(n.nearest_cgiar_ancestor)}, ${esc(GEN_WORD(+n.depth_to_cgiar))}`) : '') + '.']);
        if (n.cgiar_lineage) rows.push(['Register’s CGIAR lineage', '<ul>' + n.cgiar_lineage.split(' | ').map(x => `<li>${esc(x)}</li>`).join('') + '</ul>']);
        if (n.cgiar_evidence_quote || n.cgiar_evidence) {
          const q = n.cgiar_evidence_quote || n.cgiar_evidence;
          rows.push(['Evidence quoted by the register', `<p class="pd-q"${bn(q) ? ' lang="bn"' : ''}>${esc(q)}</p>${n.cgiar_evidence_source && !/[.](pdf|csv|json|xlsx?|md|docx?)\b|[/\\]/i.test(n.cgiar_evidence_source) ? `<span class="pd-hint">${esc(n.cgiar_evidence_source)}</span>` : ''}${n.cgiar_evidence_url ? ` <a href="${esc(n.cgiar_evidence_url)}" rel="noopener">source document</a>` : ''}`]);
        }
        if (n.pedigree_parse_status && n.pedigree_parse_status !== 'parsed' && n.pedigree_parse_status !== 'none') rows.push(['Parse status', esc(n.pedigree_parse_status === 'parsed_untraced_lines' ? 'parsed; some parent lines cannot be traced in the register' : n.pedigree_parse_status === 'statement_only' ? 'only a statement of origin' : n.pedigree_parse_status)]);
      }
      // how it enters the current picture
      if (state.mode === 'ancestry' && view && view.kind !== 'list') {
        const A = ancestry(M, state.focusA);
        const out = (M.K.get(id) || []).filter(e => A.dist.has(e.child));
        if (out.length) rows.push([out.length > 1 ? 'Links in this tree' : 'Link in this tree', '<ul>' + out.map(e => `<li>${edgeEvidence(M, e)}</li>`).join('') + '</ul>']);
      }
      if (state.mode === 'descendants' && id !== state.focusD) {
        const Dd = descendants(M, state.focusD), d = Dd.D.find(x => x.id === id);
        if (d) rows.push([`Route from ${esc(M.N.get(state.focusD).label)} (${esc(DESC_WORD(d.g))})`, '<ul>' + d.route.map(e => `<li>${edgeEvidence(M, e)}</li>`).join('') + '</ul>']);
      }
      const ps = M.P.get(id) || [];
      if (ps.length && !(state.mode === 'ancestry' && id === state.focusA && isDefault)) rows.push(['Its parents in the register', '<ul>' + ps.map(e => `<li>${esc(M.N.get(e.parent).label)}: ${esc(roleText(M, e))}${e.status === 'inferred' ? ' (inferred)' : ''}</li>`).join('') + '</ul>']);
      if (n.n_descendants) rows.push(['Approved descendants', `${n.n_descendants} (register’s founders count)`]);
      const acts = [];
      acts.push(`<a href="${permalink(n)}" rel="noopener">${n.register_id ? 'Open the register record' : 'Open in the register’s lineage view'}</a>`);
      if (ps.length && !(state.mode === 'ancestry' && id === state.focusA)) acts.push(`<button type="button" class="pd-btn" data-go="a|${esc(id)}">Show its ancestry</button>`);
      if (M.K.has(id) && !(state.mode === 'descendants' && id === state.focusD)) acts.push(`<button type="button" class="pd-btn" data-go="d|${esc(id)}">Show its descendants</button>`);
      if (!isDefault) acts.push(`<button type="button" class="pd-btn" data-clear="1">Close</button>`);
      return `${isDefault ? '<p class="pd-hint" style="margin:0 0 6px">Select any name in the chart for its evidence.</p>' : ''}<h4><span style="margin-right:6px">${glyphHTML(n, 13)}</span>${esc(n.label)}</h4><p class="pd-pm">${meta}</p><dl>${rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl><div class="pd-acts">${acts.join('')}</div>`;
    }

    function getState() { return {mode: state.mode, focus: state.focusA, ancestor: state.focusD, layout: state.layout}; }
    let ro = null, rt = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { const w = Math.round(root.getBoundingClientRect().width); if (Math.abs(w - lastW) > 24) render(false); }, 120); });
      ro.observe(root);
    }
    render(false);
    return {
      setMode(m) { state.mode = m === 'descendants' ? 'descendants' : 'ancestry'; state.sel = null; render(true); },
      setFocus(id, m) { if (m) state.mode = m; if (state.mode === 'ancestry') state.focusA = id; else state.focusD = id; state.sel = null; render(true); },
      setLayout(l) { state.layout = l; state.sel = null; render(false); },
      select(id) { state.sel = id; state.selEl = chart.querySelector(`button[data-id="${CSS && CSS.escape ? CSS.escape(id) : id}"]`); renderPanel(); highlight(); },
      getState,
      destroy() { if (ro) ro.disconnect(); container.innerHTML = ''; }
    };
  }

  window.VIZ = window.VIZ || {};
  window.VIZ.pedigree = pedigree;
})();
