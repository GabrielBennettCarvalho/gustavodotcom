// Validates every course's content and keeps each course's ids.json (append-only).
// ids.json fixes each question's position forever: the progress key depends on it.
const fs = require('fs'), path = require('path'), vm = require('vm');
const [, , contentFile, coursesDir] = process.argv;
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(contentFile, 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(coursesDir, '..', 'engine', 'lib', 'grind.js'), 'utf8'), ctx); const GR = ctx.GRIND;   // the generators' maths
const GRIND_SEEDS = 400; const REG = ctx.STUDY; let errs = 0; const err = m => { console.error('ERROR ' + m); errs++; };
for (const id of REG.order) {
  const c = REG.courses[id];
  if (!c.topics) { err(`${id}: missing STUDY.course({...})`); continue; }
  const L = new Set(c.lessons.map(l => l.id)), seen = new Set();
  for (const l of c.lessons) if (!c.topics[l.t]) err(`${id}/${l.id}: unknown topic "${l.t}"`);
  // parts (1.º teste, 2.º teste…), exam problem types (skills) and past exams
  for (const p of c.parts || []) { if (!p.id || !p.label || !Array.isArray(p.topics)) err(`${id}: part needs id, label, topics`); (p.topics || []).forEach(t => { if (!c.topics[t]) err(`${id}: part ${p.id} has unknown topic "${t}"`); }); if (c.past) (p.past || []).forEach(k => { if (!c.past.includes(k)) err(`${id}: part ${p.id} lists "${k}", which is not in past`); }); }
  const SK = new Map(), lesSk = {};
  for (const s of c.skills || []) {
    if (!s.id || !s.label) err(`${id}: skill needs id and label`); if (SK.has(s.id)) err(`${id}: duplicate skill ${s.id}`); SK.set(s.id, s);
    if (!c.topics[s.t]) err(`${id}: skill ${s.id} has unknown topic "${s.t}"`);
    (s.les || []).forEach(l => { if (!L.has(l)) err(`${id}: skill ${s.id} lists missing lesson "${l}"`); if (lesSk[l]) err(`${id}: lesson ${l} is in skills ${lesSk[l]} and ${s.id}`); lesSk[l] = s.id; });
    if (c.past) (s.seen || []).forEach(k => { if (!c.past.includes(k)) err(`${id}: skill ${s.id} seen in "${k}", which is not in past`); });
  }
  // lessons split into cards (<!--card-->): every card should have at least one question for Aprender
  const cardsOf = lid => { const l = c.lessons.find(x => x.id === lid); return l ? (l.html || '').split(/<!--\s*card\s*-->/).length : 0; };
  for (const q of c.questions) {
    const tag = `${id}/${q.id}`;
    if (seen.has(q.id)) err(`${tag}: duplicate id`); seen.add(q.id);
    if (!c.topics[q.t]) err(`${tag}: unknown topic "${q.t}"`);
    if (![1, 2, 3, 4].includes(q.l)) err(`${tag}: invalid level`);
    if (!Array.isArray(q.o) || q.o.length < 2 || q.o.length > 6) err(`${tag}: options`);
    const a = Array.isArray(q.a) ? q.a : [q.a]; if (!a.length || a.some(i => !(i >= 0 && i < (q.o || []).length))) err(`${tag}: answer out of range`);
    if (!q.e) err(`${tag}: missing explanation`);
    if (q.les && !L.has(q.les)) err(`${tag}: lesson "${q.les}" does not exist`);
    if (q.card !== undefined) { const n = cardsOf(q.les); if (!Number.isInteger(q.card) || n < 2 || q.card < 1 || q.card > n) err(`${tag}: card ${q.card} does not exist in lesson "${q.les}" (${n < 2 ? 'it has no <!--card--> markers' : `it has ${n} cards`})`); }
    if (q.ctx && !L.has(q.ctx)) err(`${tag}: case "${q.ctx}" does not exist`);
    if (q.reserved && q.reserved !== 'exam') err(`${tag}: "reserved" can only be 'exam'`);
    if (q.calc !== undefined && typeof q.calc !== 'boolean') err(`${tag}: "calc" must be true/false`);
    if (q.code !== undefined && typeof q.code !== 'string') err(`${tag}: "code" must be text`);
    if (q.step !== undefined && typeof q.step !== 'string') err(`${tag}: "step" must be text like '2/3'`);
    if (q.k !== undefined && q.k !== '' && !SK.has(q.k)) err(`${tag}: skill "${q.k}" does not exist`);
    if (q.kind !== undefined && !['method', 'check'].includes(q.kind)) err(`${tag}: "kind" must be method or check`);
    if (q.d && c.render) { try { const s = c.render(q.d); if (!s || !String(s).includes('<svg')) err(`${tag}: empty diagram`); } catch (e) { err(`${tag}: diagram fails (${e.message})`); } }
  }
  // key problems (typed answers): every answer, mask and known mistake must have the same shape
  const flat = a => Array.isArray(a[0]) ? a.flat() : a, pbIds = new Set();
  for (const p of c.problems || []) {
    const ptag = `${id}/problem ${p.id}`;
    if (pbIds.has(p.id)) err(`${ptag}: duplicate id`); pbIds.add(p.id);
    if (!c.topics[p.t]) err(`${ptag}: unknown topic "${p.t}"`); if (p.skill && !SK.has(p.skill)) err(`${ptag}: skill "${p.skill}" does not exist`);
    if (!Array.isArray(p.stages) || !p.stages.length) { err(`${ptag}: needs stages`); continue; }
    for (const st of p.stages) {
      const stag = `${ptag}/${st.id}`;
      if (pbIds.has(st.id)) err(`${stag}: duplicate id`); pbIds.add(st.id);
      if (!['guided', 'half', 'alone'].includes(st.kind)) err(`${stag}: kind must be guided, half or alone`);
      if (st.kind === 'alone' && !st.alone) err(`${stag}: an "alone" stage needs alone: true`);
      if (!st.stmt) err(`${stag}: missing statement`);
      if (st.d && c.render) { try { if (!String(c.render(st.d)).includes('<svg')) err(`${stag}: empty diagram`); } catch (e) { err(`${stag}: diagram fails (${e.message})`); } }
      if (!(st.steps || []).length) err(`${stag}: needs steps`);
      for (const s of st.steps || []) {
        const t = `${stag}/${s.name}`, n = flat(s.ans || []).length;
        if (!s.ask || !s.name || !s.e) err(`${t}: needs ask, name and e`);
        if (!n || flat(s.ans).some(v => typeof v !== 'number' || isNaN(v))) err(`${t}: "ans" must be numbers`);
        if (s.show && flat(s.show).length !== n) err(`${t}: "show" has a different shape from "ans"`);
        if (s.show && flat(s.show).every(Boolean)) err(`${t}: nothing left to type`);
        if (!st.alone && !(s.hints || []).length) err(`${t}: needs hints`);
        if (s.les && !L.has(s.les)) err(`${t}: lesson "${s.les}" does not exist`);
        (s.qs || []).forEach(qid => { if (!seen.has(qid)) err(`${t}: qs names question "${qid}", which does not exist`); });
        for (const m of s.miss || []) { if (flat(m.v).length !== n) err(`${t}: a known mistake has a different shape`); if (!m.m) err(`${t}: a known mistake needs a message`); if (flat(m.v).every((v, i) => Math.abs(v - flat(s.ans)[i]) < 0.011)) err(`${t}: a known mistake equals the answer`); }
      }
    }
  }
  // diagram exercises (Oficina de diagramas): every part answerable, every piece it adds drawn in the solution
  const bdIds = new Set(), spanRe = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;
  for (const b of c.builds || []) {
    const btag = `${id}/build ${b.id}`;
    if (bdIds.has(b.id)) err(`${btag}: duplicate id`); bdIds.add(b.id);
    if (!c.topics[b.t]) err(`${btag}: unknown topic "${b.t}"`); if (b.skill && !SK.has(b.skill)) err(`${btag}: skill "${b.skill}" does not exist`);
    if (!b.title || !b.d || !(b.parts || []).length || !(b.uod || []).length) { err(`${btag}: needs title, uod, d and parts`); continue; }
    (b.les || []).forEach(l => { if (!L.has(l)) err(`${btag}: lesson "${l}" does not exist`); });
    // the pieces of the solution: every object with an id inside d (nodes, edges, lifelines, messages…)
    const pieces = new Set(); const walk = v => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (typeof v.id === 'string') pieces.add(v.id); Object.values(v).forEach(walk); } }; walk(b.d);
    const has = x => pieces.has(x) || pieces.has(String(x).split(':')[0]);
    if (c.render) { try { if (!String(c.render(Object.assign({}, b.d, { only: b.given || [], hi: [] }))).includes('<svg') || !String(c.render(b.d)).includes('<svg')) err(`${btag}: empty diagram`); } catch (e) { err(`${btag}: diagram fails (${e.message})`); } }
    (b.given || []).forEach(x => { if (!has(x)) err(`${btag}: given "${x}" is not in the diagram`); });
    const sents = new Set(b.uod.map(s => s.id).filter(Boolean)), spans = new Set(); b.uod.forEach(s => { if (s.t) for (const m of s.t.matchAll(spanRe)) { if (spans.has(m[2])) err(`${btag}: span "${m[2]}" twice`); spans.add(m[2]); } });
    const pIds = new Set(), used = new Set(b.given || []);
    for (const p of b.parts) {
      const t = `${btag}/${p.id}`; if (!p.id || pIds.has(p.id)) err(`${t}: needs a unique id`); pIds.add(p.id);
      if (!p.ask || !p.e) err(`${t}: needs ask and e`);
      (p.el || []).forEach(x => { if (!has(x)) err(`${t}: el "${x}" is not in the diagram`); used.add(x); });
      (p.from || []).forEach(x => { if (!sents.has(x)) err(`${t}: sentence "${x}" does not exist`); });
      const inR = (a, n) => Number.isInteger(a) && a >= 0 && a < n;
      if (p.kind === 'spans') { if (!(p.ans || []).length) err(`${t}: spans needs ans`); [...(p.ans || []), ...(p.opt || [])].forEach(x => { if (!spans.has(x)) err(`${t}: span "${x}" is not in the statement`); }); }
      else if (p.kind === 'pick') { if (!(p.o || []).length || !(p.a || []).length || p.a.some(a => !inR(a, p.o.length))) err(`${t}: pick needs o and a (indexes)`); }
      else if (p.kind === 'one') { const a = Array.isArray(p.a) ? p.a : [p.a]; if (!(p.o || []).length || a.some(x => !inR(x, p.o.length))) err(`${t}: one needs o and a (index)`); }
      else if (p.kind === 'rows') { if (!(p.rows || []).length || p.rows.some(r => !(r.o || []).length || (Array.isArray(r.a) ? r.a : [r.a]).some(x => !inR(x, r.o.length)))) err(`${t}: rows need o and a`); }
      else err(`${t}: kind must be spans, pick, one or rows`);
    }
    // every piece of the solution is added by some part (or given), so the diagram ends complete
    const usedBase = new Set([...used].map(x => String(x).split(':')[0]));
    const loose = [...pieces].filter(x => !usedBase.has(x) && !used.has(x)); if (loose.length && !b.loose) console.log(`WARN ${btag}: pieces no part adds: ${loose.join(', ')}`);
  }
  // open questions (app/open.js): a statement, a worked answer and what is marked
  const opIds = new Set();
  for (const o of c.opens || []) {
    const t = `${id}/open ${o.id}`; if (!o.id || opIds.has(o.id)) err(`${t}: needs a unique id`); opIds.add(o.id);
    if (!c.topics[o.t]) err(`${t}: unknown topic "${o.t}"`); if (o.skill && !SK.has(o.skill)) err(`${t}: skill "${o.skill}" does not exist`);
    if (!o.title || !o.q || !o.m || !(o.rub || []).length || !(o.pts > 0)) err(`${t}: needs title, q, m, rub and pts`);
    if (o.tbl && o.tbl.r.some(r => r.length !== o.tbl.h.length)) err(`${t}: a table row has a different number of cells from the head`);
    for (const d of [o.d, o.dm]) if (d && c.render) { try { if (!String(c.render(d)).includes('<svg')) err(`${t}: empty diagram`); } catch (e) { err(`${t}: diagram fails (${e.message})`); } }
  }
  // Grind Mode: every generator runs with many seeds. The answer must be finite and checkable, and a known mistake must never be right.
  const grIds = new Set();
  for (const g of c.grinds || []) {
    const gt = `${id}/grind ${g.id}`; if (!g.id || grIds.has(g.id)) err(`${gt}: needs a unique id`); grIds.add(g.id);
    if (!SK.has(g.skill)) err(`${gt}: skill "${g.skill}" does not exist`); if (!g.name || !(g.vars || []).length) err(`${gt}: needs name and vars`);
    for (const v of g.vars || []) { const t = `${gt}/${v.id}`, seen = new Set(); let bad = '';
      for (let seed = 1; seed <= GRIND_SEEDS && !bad; seed++) { try {
        const x = v.gen(GR.rng(seed * 7919)); seen.add(x.q + JSON.stringify([x.d, x.res.map(r => r.pick)])); const all = [x.q, x.e, ...x.res.flatMap(r => [...(r.pick || []), ...(r.miss || []).map(m => m.m)])].join(' ');
        if (!x.q || !x.e || !x.res.length) bad = 'needs q, e and res'; if (/NaN|undefined|Infinity|\d\.\d/.test(all)) bad = `bad text: ${all.match(/.{0,40}(NaN|undefined|Infinity|\d\.\d).{0,20}/)[0]}`;
        if (x.d && c.render && [].concat(x.d).some(d => !String(c.render(d)).includes('<svg'))) bad = 'empty diagram';
        for (const r of x.res) {
          if (r.pick) { if (!(r.a >= 0 && r.a < r.pick.length)) bad = 'pick needs a'; continue; }
          if (!r.name) bad = 'a result needs a name';
          if (r.ans) { if (!r.ans.length || [r.ans, ...(r.alt || [])].some(A => A.length !== r.ans.length || A.some(n => !Number.isFinite(n)))) bad = `${r.name}: the answer is not a number`; if ((r.miss || []).some(m => m.v.length !== r.ans.length || [r.ans, ...(r.alt || [])].some(A => m.v.every((n, i) => Math.abs(n - A[i]) <= (r.tol || 0.011))))) bad = `${r.name}: a known mistake is right, or has another size`; }
          else { if (!GR.same(GR.parse(r.as), r.f, r.out)) bad = `${r.name}: "${r.as}" is not the formula f`; if ((r.miss || []).some(m => [-1.7, 0.45, 1.6].every(p => Math.abs(m.f(p) - r.f(p)) < 1e-6))) bad = `${r.name}: a known mistake is right`; }
        } } catch (e) { bad = e.message; } if (bad) bad = `seed ${seed}: ${bad}`; }
      if (bad) err(`${t}: ${bad}`); else if (seen.size < GRIND_SEEDS / 20) console.log(`WARN ${t}: only ${seen.size} different exercises in ${GRIND_SEEDS}`); }
  }
  // formulas with a legend: {f:id} or {f:id|text} must name a formula of the course. Not in options, step names or
  // "also": those are shown as plain text or are buttons themselves.
  const FX = c.formulas || {};
  for (const [k, F] of Object.entries(FX)) {
    if (!/^[a-z0-9-]+$/.test(k)) err(`${id}: formula id "${k}" must be lowercase letters, digits or -`);
    if (!F.f || !F.name || !Array.isArray(F.legend) || !F.legend.length) err(`${id}: formula ${k} needs f, name and a legend`);
    if (F.t && !c.topics[F.t]) err(`${id}: formula ${k} has unknown topic "${F.t}"`);
    (F.legend || []).forEach(r => { if (!Array.isArray(r) || r.length !== 2 || !r[0] || !r[1]) err(`${id}: formula ${k}: each legend row is [symbol, meaning]`); });
  }
  const fxRefs = (where, txt) => { const s = String(txt ?? ''), all = (s.match(/\{f:/g) || []).length, ok = [...s.matchAll(/\{f:([a-z0-9-]+)(?:\|[^}]*)?\}/g)];
    if (all !== ok.length) err(`${where}: a formula tag is malformed (write {f:id} or {f:id|text})`);
    ok.forEach(m => { if (!FX[m[1]]) err(`${where}: formula "${m[1]}" does not exist`); }); };
  const noFx = (where, txt) => { if (/\{f:/.test(String(txt ?? ''))) err(`${where}: no formula tags here ({f:…}): this text is shown as plain text`); };
  for (const l of c.lessons) { fxRefs(`${id}/${l.id}`, l.html); fxRefs(`${id}/${l.id} key`, l.key); }
  for (const s of c.skills || []) fxRefs(`${id}: skill ${s.id} sheet`, s.sheet);
  for (const q of c.questions) { const tag = `${id}/${q.id}`; fxRefs(tag, q.q); fxRefs(tag, q.e); Object.values(q.w || {}).forEach(w => fxRefs(tag, w)); (q.o || []).forEach(o => noFx(`${tag} option`, o)); }
  for (const o of c.opens || []) [o.q, o.m, ...(o.rub || [])].forEach(x => fxRefs(`${id}/open ${o.id}`, x));
  for (const p of c.problems || []) for (const st of p.stages || []) {
    const stag = `${id}/${st.id}`; fxRefs(stag, st.stmt); if (st.sol) fxRefs(`${stag} sol`, st.sol.t);
    for (const s of st.steps || []) { const t = `${stag}/${s.name}`; [s.ask, s.e, ...(s.hints || []), ...(s.miss || []).map(m => m.m)].forEach(x => fxRefs(t, x)); noFx(`${t} name`, s.name); noFx(`${t} also`, s.also); }
  }
  // Warn when a problem of a past exam has steps with no source: they would not count as past-exam questions.
  const chains = {}; c.questions.forEach(q => { if (q.ch) (chains[q.ch] = chains[q.ch] || []).push(q); });
  const loose = Object.values(chains).filter(a => a.some(q => q.src)).flatMap(a => a.filter(q => !q.src));
  if (loose.length) console.log(`WARN ${id}: ${loose.length} step(s) of a past-exam problem have no src: ${loose.map(q => q.id).join(', ')}`);
  // Warn when the right answer gives itself away by being clearly the longest option.
  const tell = c.questions.filter(q => { if (Array.isArray(q.a) || !Array.isArray(q.o)) return false;
    const L = q.o.map(o => String(o).length), r = L[q.a], others = L.filter((_, i) => i !== q.a);
    return r > Math.max(...others) && r > 1.3 * others.reduce((x, y) => x + y, 0) / others.length; });
  // every question is shown on its own (shuffled, mock exam): it must not lean on the previous one
  const leans = c.questions.filter(q => /^(E |Mesm[oa] (problema|cenário|cache|sistema|caso|código|rede|tabela|sessão|captura|resposta|ligação)|No mesmo |Na mesma |No caso anterior|Nesse caso|Depois do padding|Com o mesmo )/i.test(q.q));
  const bare = c.lessons.filter(l => cardsOf(l.id) > 1).flatMap(l => Array.from({ length: cardsOf(l.id) }, (_, k) => k + 1).filter(k => !c.questions.some(q => q.les === l.id && q.card === k && !q.ch && q.reserved !== 'exam')).map(k => `${l.id}#${k}`));
  if (bare.length) console.log(`WARN ${id}: ${bare.length} lesson card(s) have no question of their own: ${bare.join(', ')}`);
  if (leans.length) console.log(`WARN ${id}: ${leans.length} question(s) refer to a previous question; give each one its own data: ${leans.map(q => q.id).join(', ')}`);
  if (tell.length) console.log(`WARN ${id}: in ${tell.length} question(s) the right answer is clearly the longest option: ${tell.map(q => q.id).join(', ')}`);
  const idsFile = path.join(coursesDir, id, 'ids.json');
  const ids = fs.existsSync(idsFile) ? JSON.parse(fs.readFileSync(idsFile, 'utf8')) : [];
  const known = new Set(ids); const added = c.questions.map(q => q.id).filter(x => !known.has(x));
  if (!errs && added.length) fs.writeFileSync(idsFile, JSON.stringify(ids.concat(added), null, 0).replace(/","/g, '",\n"') + '\n');
  const res = c.questions.filter(q => q.reserved === 'exam').length;
  // same rule as the engine's isCore: the type came up in a past exam, or the question comes from one
  const skOf = q => q.k !== undefined ? q.k : lesSk[q.les];
  const core = q => !SK.size || /^(exame|teste|map|mini|repescagem)/i.test(q.src || '') || !!(SK.get(skOf(q)) && (SK.get(skOf(q)).core || (SK.get(skOf(q)).seen || []).length));
  const pr = SK.size ? `, ${SK.size} problem types, ${c.questions.filter(core).length} priority / ${c.questions.filter(q => !core(q)).length} supplementary` : '';
  console.log(`${id}: ${c.lessons.length} lessons, ${c.questions.length} questions (${res} reserved for the exam), ${c.extras.length} extra(s)${(c.problems || []).length ? `, ${c.problems.length} key problem(s)` : ''}${(c.grinds || []).length ? `, ${c.grinds.length} grind(s)` : ''}${(c.opens || []).length ? `, ${c.opens.length} open question(s)` : ''}${(c.builds || []).length ? `, ${c.builds.length} diagram exercise(s)` : ''}${pr}${added.length ? `, +${added.length} new ids` : ''}`);
}
process.exit(errs ? 1 : 0);
