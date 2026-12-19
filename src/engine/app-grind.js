/* ---------- GRIND MODE: endless exercises with new values ----------
   Optional practice under an exam type: every exercise is generated, the student types the result, and another one
   follows for as long as they want. It never counts for a type to be ready and is never a task of the plan.
   Generic: a course supplies generators with STUDY.grinds (see README, Grind Mode). A grind:
     { id, skill, name: 'descida do gradiente' (as in "não mexes em …"), vars: [{ id, label, gen: R => exercise }] }
   An exercise: { q: statement, d: diagram (or a list, one per line), res: [results], e: worked solution }. A result is one of
     { name, ans: [numbers], alt: [other right answers], miss: [{ v, m }] }   boxes, one per number (alt: a vector with either sign)
     { name, f: net => value, out: net => output, as: 'the formula as text', miss: [{ f, m }] }   a formula, typed
     { pick: [lines], a: index, say: 'verdict' }             choose one; without say, it is the line with the mistake
   - Variants come mixed, the ones that went wrong more often; after a mistake the next one is of the same kind.
   - Right means right at the first check. A wrong result can be fixed, or the solution opened.
   - Spacing: the home shows a small optional strip ("Há 9 dias que não mexes em …") when a trained type was left alone
     for GR_GAP[level] days. The first GR_ROUND exercises of a day move the level: up with at most one wrong, else to 0.
   S.grind[id] = { n: done, ok: right, last: ms, lv: level, d: day the level last moved, v: { variant: extra weight 0–3 } }.
   It travels in the progress key, without v. */
const GR_GAP = [2, 5, 12, 21], GR_ROUND = 3, GR_ENOUGH = 5, GR_TOL = 0.011, GR_XP = 5;
const GR = window.GRIND;
let gr = null;   // the grind on screen: { g, only: variant or '', ex, v: variant, first: was the last check the first, … }

const grindAll = () => { const pt = partTopics(); return (C.grinds || []).filter(g => SKBYID[g.skill] && pt.includes(SKBYID[g.skill].t)); };
const grindOf = k => (C.grinds || []).find(g => g.skill === k) || null;
const grindRec = g => (S.grind || {})[g.id] || { n: 0, ok: 0, last: 0, lv: 0, d: '', v: {} };
const grindAgo = ms => { const d = daysSince(ms); return d <= 0 ? 'hoje' : d === 1 ? 'ontem' : `há ${d} dias`; };

/* ---------- which exercise ---------- */
function grindNew(v) {
  const g = gr.g, w = grindRec(g).v || {};
  // mixed: a variant that went wrong weighs more, and the same one does not come twice in a row
  let V = g.vars.find(x => x.id === (v || gr.only));
  if (!V) { const pool = g.vars.length > 1 ? g.vars.filter(x => x.id !== gr.v) : g.vars, W = pool.map(x => 1 + (w[x.id] || 0)); let r = Math.random() * W.reduce((a, b) => a + b, 0);
    V = pool.find((x, i) => (r -= W[i]) < 0) || pool[0]; }
  let ex; for (let i = 0; i < 5; i++) { ex = V.gen(GR.rng(Math.floor(Math.random() * 2 ** 32))); if (ex.q !== gr.lastQ) break; }
  Object.assign(gr, { v: V.id, ex, lastQ: ex.q, t0: Date.now(), tries: 0, done: null, msg: '', focus: 'first',
    res: ex.res.map(r => ({ r, vals: r.ans ? r.ans.map(() => '') : [''], ok: false, marks: null, msg: '' })) });
}
// want: how many were asked for (from the home strip); 0 = until they leave
function grindStart(id, from, want = 0) {
  const g = (C.grinds || []).find(x => x.id === id); if (!g) return;
  gr = { g, only: '', v: '', from, want, n: 0, ok: 0, run: 0 }; grindNew(); go('grind');
}

/* ---------- checking ---------- */
function grindTree(t) { try { return GR.parse(t); } catch { return null; } }
function grindCheck() {
  if (!gr || gr.done) return;
  const todo = gr.res.filter(x => !x.ok);
  const bad = todo.find(x => x.r.ans ? x.vals.some(v => pbParse(v) === null) : !grindTree(x.vals[0]));
  if (bad) { gr.msg = bad.r.ans ? 'Preenche todas as caixas com números. Aceita vírgula, ponto e frações (2/3).' : bad.vals[0].trim() ? 'Não percebi a fórmula. Vê se falta um parêntese ou um número.' : 'Escreve a fórmula.'; gr.focus = 'empty'; renderView(); return; }
  gr.msg = '';
  for (const x of todo) {
    const r = x.r; let miss;
    if (r.ans) { const got = x.vals.map(pbParse), tol = r.tol || GR_TOL; const mk = A => got.map((v, i) => Math.abs(v - A[i]) <= tol), all = [r.ans, ...(r.alt || [])].map(mk); x.marks = all.find(m => m.every(Boolean)) || all[0]; x.ok = x.marks.every(Boolean);
      miss = (r.miss || []).find(m => m.v.every((v, i) => Math.abs(v - got[i]) <= tol)); }
    else { const T = grindTree(x.vals[0]); x.ok = GR.same(T, r.f, r.out); x.marks = [x.ok]; miss = (r.miss || []).find(m => GR.same(T, m.f, r.out)); }
    x.msg = x.ok ? '' : miss ? miss.m : 'Ainda não.';
  }
  gr.tries++;
  if (gr.res.every(x => x.ok)) grindDone(gr.tries === 1 ? 'ok' : 'fixed'); else { gr.focus = 'bad'; renderView(); }
}
// the mistake variant: one tap answers
function grindPick(i) { if (!gr || gr.done) return; gr.tries++; gr.picked = i; grindDone(i === gr.res[0].r.a ? 'ok' : 'shown'); }
function grindDone(how) {
  const ok = how === 'ok', g = gr.g, now = Date.now(), td = todayStr(); gr.done = how; gr.focus = 'next'; gr.n++; if (ok) { gr.ok++; gr.run++; } else gr.run = 0;
  if (!S.grind) S.grind = {}; const r = S.grind[g.id] = Object.assign({ lv: 0, d: '', v: {} }, grindRec(g)); r.v = r.v || {};
  r.n++; if (ok) r.ok++; r.last = now; r.v[gr.v] = Math.max(0, Math.min(3, (r.v[gr.v] || 0) + (ok ? -1 : 1)));
  // the first few of the day say how well it is remembered
  if (gr.n === GR_ROUND && r.d !== td) { r.lv = gr.ok >= GR_ROUND - 1 ? Math.min(GR_GAP.length - 1, r.lv + 1) : 0; r.d = td; }
  if (ok) S.xp += GR_XP;
  planLog(gr.n >= GR_ROUND ? 'grind' : null, Math.min(now - gr.t0, 240e3), 1, 0, true);
  save(); renderView();
}

/* ---------- the screen ---------- */
function grindBoxes(x, j) {
  const r = x.r, off = x.ok || gr.done ? 'disabled' : '', cl = i => x.marks ? (x.marks[i] ? 'good' : 'bad') : '';
  if (r.ans) return `<div class="pb-res"><div class="pb-answer"><span class="pb-name mono">${esc(r.name)} =</span><div class="pb-mat v"><div class="pb-gr">${r.ans.map((_, i) =>
    `<input class="pb-cell ${cl(i)}" data-gv="${j},${i}" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" value="${esc(x.vals[i])}" aria-label="${esc(r.name)}${r.ans.length > 1 ? `, componente ${i + 1}` : ''}" ${off}>`).join('')}</div></div></div>${x.msg && !gr.done ? `<p class="pb-msg" role="status">${md(x.msg)}</p>` : ''}</div>`;
  const keys = ['net', '²', 'exp(', 'ln(', 'tanh(', 'σ(', '√(', '(', ')', '/'];
  return `<div class="pb-res"><div class="pb-answer gr-f"><span class="pb-name mono">${esc(r.name)} =</span><input class="pb-cell gr-expr ${cl(0)}" data-gv="${j},0" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="por exemplo 5net + 1" value="${esc(x.vals[0])}" aria-label="${esc(r.name)}, fórmula" ${off}></div>
    ${off ? '' : `<div class="gr-keys" aria-label="Símbolos">${keys.map(k => `<button type="button" class="btn small" data-gr="key" data-k="${k}">${k}</button>`).join('')}</div>`}
    <p class="gr-read muted mono" id="grRead${j}">${grindRead(x.vals[0])}</p>${x.msg && !gr.done ? `<p class="pb-msg" role="status">${md(x.msg)}</p>` : ''}</div>`;
}
// how the app understood the formula, so a missing bracket shows before checking
const grindRead = t => { const T = t.trim() && grindTree(t); return T ? `lido como ${esc(GR.show(T))}` : '&nbsp;'; };
function Grind() {
  if (!gr) return Ready();
  const g = gr.g, s = SKBYID[g.skill], T = TOPICS[s.t], x = gr.ex, pick = gr.res[0].r.pick, V = g.vars.find(y => y.id === gr.v), ok = gr.done === 'ok';
  const count = gr.want && (gr.n < gr.want || (gr.n === gr.want && gr.done)) ? `${Math.min(gr.n + (gr.done ? 0 : 1), gr.want)}/${gr.want}` : gr.n ? `${gr.ok}/${gr.n} certos` : '';
  const head = `<div class="qhead"><button class="btn small" data-gr="quit" aria-label="Sair do Grind Mode">←</button><span class="badge" style="--c:${T.c}"><span class="sw"></span>${T.short}</span><span class="badge kind">Grind Mode</span><span class="spacer"></span>${gr.run > 1 ? `<span class="mono gr-run">${gr.run} seguidas</span>` : ''}<span class="mono muted">${count}</span></div>`;
  const sel = `<label class="gr-sel">Variante <select data-gr-var>${[['', 'Misturadas'], ...g.vars.map(y => [y.id, y.label])].map(([k, l]) => `<option value="${esc(k)}" ${gr.only === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  const body = pick ? `<div class="gr-lines" role="group" aria-label="Opções">${pick.map((l, i) => { const c = !gr.done ? '' : i === gr.res[0].r.a ? 'good' : i === gr.picked ? 'bad' : '';
      return `<button class="gr-line ${c}" data-gr="pick" data-i="${i}" ${gr.done ? 'disabled' : ''}><span class="mono muted">${i + 1}</span><span>${md(l)}</span></button>`; }).join('')}</div>`
    : gr.res.map(grindBoxes).join('');
  let end = '';
  if (gr.done) {
    const title = ok ? pickOne(['Certo.', 'Exatamente.', 'Limpinho.', 'Isso mesmo.']) : gr.done === 'fixed' ? 'Corrigido. Vê a resolução e faz outro parecido.' : pick ? esc(gr.res[0].r.say || `O erro está na linha ${gr.res[0].r.a + 1}.`) : 'Vê como se faz e tenta outro parecido.';
    const tip = gr.want && gr.n === gr.want ? `${gr.want} feitas, ${gr.ok} à primeira. Por hoje chega, se quiseres.` : ok && gr.run === GR_ENOUGH ? `${GR_ENOUGH} seguidas: isto já está. Vai grindar outro tema, ou continua se te apetecer.` : '';
    end = `<div class="feedback ${ok ? 'ok' : 'ko'}" aria-live="polite"><div class="verdict">${title}</div>
      ${ok ? `<details class="lesson-peek"><summary>Ver a resolução</summary><p class="explain">${md(x.e)}</p></details>` : `<p class="explain">${md(x.e)}</p>`}</div>${tip ? `<p class="key">${tip}</p>` : ''}`;
  }
  const last = gr.want && gr.n === gr.want;
  const act = gr.done
    ? `${last ? '<button class="btn primary" data-gr="quit" id="grNext">Início</button><button class="btn" data-gr="next">Continuar</button>' : `<button class="btn primary" data-gr="${ok ? 'next' : 'again'}" id="grNext">${ok ? 'Outro →' : 'Outro parecido →'}</button>${ok || gr.only ? '' : '<button class="btn" data-gr="next">Outra variante</button>'}`}`
    : pick ? `<span class="muted" style="font-size:13.5px">${gr.res[0].r.say ? 'Escolhe uma.' : 'Toca na linha.'}</span>`
    : `<button class="btn primary" data-gr="check">Verificar</button>${gr.res.some(y => y.r.ans) ? '<button class="btn pb-sign" data-gr="sign" aria-label="Trocar o sinal da caixa ativa">±</button>' : ''}<span class="spacer"></span><button class="btn ghost small" data-gr="show">Não sei</button>`;
  return `${head}<article class="card pb-step gr-card" id="grCard"><div class="row gr-top"><span class="eyebrow">${esc(V.label)}</span><span class="spacer"></span>${sel}</div>
    <p class="qtext" style="margin-top:6px">${md(x.q)}</p>${x.d ? `<div class="diagram gr-d">${[].concat(x.d).map(renderD).join('')}</div>` : ''}
    ${body}${gr.msg ? `<p class="pb-msg" role="status">${md(gr.msg)}</p>` : ''}
    ${gr.done ? '' : cabPeek(g.skill, 'gr:' + g.id)}${end}
    <div class="pb-actions">${act}</div></article>`;
}
function afterGrindRender() {
  if (!gr) return; const f = gr.focus; gr.focus = null; if (!f) return;
  const cells = [...document.querySelectorAll('#grCard input[data-gv]')].filter(c => !c.disabled);
  if (f === 'next') { const b = document.getElementById('grNext'); if (b) b.focus({ preventScroll: true });
    // the verdict must be in sight: with a mistake, the solution from its first line
    const v = document.querySelector('#grCard .feedback'); if (v) v.scrollIntoView({ block: gr.done === 'ok' ? 'nearest' : v.getBoundingClientRect().bottom > innerHeight - 90 ? 'start' : 'nearest' }); return; }
  const t = f === 'bad' ? cells.find(c => c.classList.contains('bad')) : cells.find(c => !c.value) || cells[0];
  // on a phone the keyboard would cover the statement before it was read: the first box is focused only with a mouse
  if (t && (f !== 'first' || !coarse())) { t.focus({ preventScroll: true }); if (f === 'bad') t.select(); }
}

/* ---------- where it shows ---------- */
// under its type, in the checklist
function grindRow(k) {
  const g = grindOf(k); if (!g) return ''; const r = grindRec(g);
  return `<div class="sk-grind"><span class="sk-g-t"><b>Grind Mode</b> <span class="muted">${r.n ? `${r.n} feito${r.n === 1 ? '' : 's'} · última vez ${grindAgo(r.last)}` : `${g.vars.length} variante${g.vars.length === 1 ? '' : 's'}`}</span></span><button class="btn small" data-gr="go" data-k="${esc(g.id)}">Grind</button></div>`;
}
const grindBtn = k => { const g = grindOf(k); return g ? `<button class="btn" data-gr="go" data-k="${esc(g.id)}">Grind Mode</button>` : ''; };
/* On the home: the trained type left alone for longest past its gap. One a day at most, and "Hoje não" hides it. Near the
   test the gaps shrink, so everything comes by at least once more. */
function grindDue() {
  if (!SKILLS.length || noCalcNow() || planToday().did.includes('grind')) return null; const dl = daysLeft();
  const L = grindAll().map(g => { if (readiness(g.skill).state === 'todo') return null; const r = grindRec(g);
    const last = Math.max(r.last || 0, ...skillQs(g.skill).map(q => peek(q.id).last || 0)); if (!last) return null;
    let gap = GR_GAP[r.lv] || GR_GAP[0]; if (dl !== null && dl > 0) gap = Math.min(gap, Math.max(1, Math.ceil(dl / 3)));
    return { g, days: daysSince(last), over: daysSince(last) / gap }; }).filter(x => x && x.over >= 1).sort((a, b) => b.over - a.over);
  return L[0] || null;
}
function grindStrip() {
  const x = grindDue(); if (!x) return '';
  return `<div class="plan-extra"><div class="pe-t"><b>Grind Mode</b> <span class="muted">· opcional</span><span class="muted pe-w">Há ${x.days} dia${x.days === 1 ? '' : 's'} que não mexes em ${esc(x.g.name)}. ${GR_ROUND} rápidas?</span></div>
    <div class="row"><button class="btn small primary" data-gr="go" data-k="${esc(x.g.id)}" data-n="${GR_ROUND}">Bora</button><button class="btn ghost small" data-act="rcSkip" data-k="grind">Hoje não</button></div></div>`;
}

/* ---------- events ---------- */
const grindInput = () => { const a = document.activeElement; return a && a.dataset && a.dataset.gv !== undefined ? a : gr && gr.cell && document.querySelector(`input[data-gv="${gr.cell}"]`); };
function grindType(el, text, pos) { el.value = text; if (pos !== undefined) el.setSelectionRange(pos, pos); el.dispatchEvent(new Event('input', { bubbles: true })); el.focus(); }
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-gr]'); if (!b) return; const a = b.dataset.gr;
  if (a === 'go') { grindStart(b.dataset.k, view.name, +b.dataset.n || 0); return; }
  if (!gr || view.name !== 'grind') return;
  if (a === 'quit') { const to = gr.from === 'ready' ? 'ready' : 'home'; gr = null; ses = null; go(to); }
  else if (a === 'next') { grindNew(); go('grind'); }
  else if (a === 'again') { grindNew(gr.v); go('grind'); }
  else if (a === 'check') grindCheck();
  else if (a === 'show') grindDone('shown');
  else if (a === 'pick') grindPick(+b.dataset.i);
  else if (a === 'sign') { const el = grindInput(); if (el && !el.classList.contains('gr-expr')) grindType(el, /^[−-]/.test(el.value) ? el.value.slice(1) : '−' + el.value); }
  else if (a === 'key') { const el = b.closest('.pb-res').querySelector('input'), k = b.dataset.k, s = el.selectionStart ?? el.value.length, e = el.selectionEnd ?? s; grindType(el, el.value.slice(0, s) + k + el.value.slice(e), s + k.length); }
});
document.addEventListener('change', ev => { if (gr && ev.target.matches && ev.target.matches('[data-gr-var]')) { gr.only = ev.target.value; grindNew(); go('grind'); } });
document.addEventListener('input', ev => { const t = ev.target; if (!gr || !t.dataset || t.dataset.gv === undefined) return;
  const [j, i] = t.dataset.gv.split(',').map(Number), x = gr.res[j]; x.vals[i] = t.value; t.classList.remove('bad');
  if (!x.r.ans) { const p = document.getElementById('grRead' + j); if (p) p.innerHTML = grindRead(t.value); } });
document.addEventListener('focusin', ev => { if (gr && ev.target.dataset && ev.target.dataset.gv !== undefined) gr.cell = ev.target.dataset.gv; });
// the symbol buttons must not take the focus away from the box they write in
document.addEventListener('pointerdown', ev => { if (ev.target.closest && ev.target.closest('[data-gr="key"],[data-gr="sign"]')) ev.preventDefault(); });
document.addEventListener('keydown', ev => {
  const t = ev.target; if (!gr || ev.key !== 'Enter' || !t.dataset || t.dataset.gv === undefined) return; ev.preventDefault();
  const cells = [...document.querySelectorAll('#grCard input[data-gv]')].filter(c => !c.disabled), n = cells.slice(cells.indexOf(t) + 1).find(c => !c.value) || cells.find(c => !c.value);
  if (n) n.focus(); else grindCheck();
});
