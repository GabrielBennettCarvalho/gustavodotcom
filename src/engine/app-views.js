let tick = null;
function startTimer() { clearInterval(tick); tick = setInterval(() => { if (!ses || ses.ended) { clearInterval(tick); return; } const left = ses.timeLimit - Math.floor((Date.now() - ses.startedAt) / 1000); const el = document.getElementById('timer'); if (el) { el.textContent = fmt(Math.max(0, left)); el.classList.toggle('hot', left <= 120); } if (left <= 0) finish(); }, 250); }
const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const curItem = () => ses.items[ses.i];
const qCount = () => ses.items.filter(x => x.kind === 'q').length;
const qIndex = () => ses.items.slice(0, ses.i + 1).filter(x => x.kind === 'q').length;

/* ---------- QUIZ ---------- */
function Quiz() {
  const it = curItem(), q = BYID[it.id]; const T = TOPICS[q.t]; const multi = isMulti(q);
  const isExam = ses.mode === 'exam';
  const prog = `<div class="progress" aria-hidden="true">${ses.items.filter(x => x.kind === 'q').map((x, i) => { const r = ses.results.find(rr => rr.item === x); const cur = x === it; return `<i class="${r ? (r.skipped ? 'sk' : isExam ? 'cur' : r.ok ? 'ok' : 'ko') : cur ? 'cur' : ''}"></i>`; }).join('')}</div>`;
  const skipBtn = `<button class="btn small skip" data-act="skip" title="${isExam ? 'Deixar em branco (não desconta)' : 'Saltar: fica na lista Saltadas para fazeres depois'}">${isExam ? 'Deixar em branco' : 'Saltar'} ⤼</button>`;
  const opts = it.order.map((oi, pos) => { let cls = ''; const isRight = Array.isArray(q.a) ? q.a.includes(oi) : q.a === oi; const chosen = ses.picked.has(oi);
    if (ses.answered && !isExam) { if (isRight) cls = 'right'; else if (chosen) cls = 'wrong'; } else if (chosen) cls = 'sel';
    return `<button class="opt ${cls}" data-act="opt" data-oi="${oi}" ${ses.answered ? 'disabled' : ''}><span class="k">${multi ? (chosen ? '✓' : pos + 1) : pos + 1}</span><span class="txt">${md(q.o[oi], true)}</span></button>`; }).join('');
  let fb = '';
  if (ses.answered && !isExam) fb = Feedback(q, it);
  const foot = ses.answered ? (isExam ? '' : `<div class="qfoot next-bar"><button class="btn primary" data-act="next" id="nextBtn">${ses.i >= ses.items.length - 1 ? 'Ver resultado' : 'Seguinte'} →</button><span class="kbd">Enter</span><span class="spacer"></span><button class="btn ghost small" data-act="quit">Terminar ronda</button></div>`)
    : `<div class="qfoot">${multi ? `<button class="btn primary" data-act="confirm" ${ses.picked.size ? '' : 'disabled'}>Confirmar</button>` : ''}${skipBtn}<span class="muted keys" style="font-size:12.5px">Teclas <span class="kbd">1</span>–<span class="kbd">${q.o.length}</span>${multi ? ' marcam, <span class="kbd">Enter</span> confirma' : ''} · <span class="kbd">S</span> ${isExam ? 'branco' : 'salta'}</span><span class="spacer"></span>${isExam ? `<button class="btn ghost small" data-act="finish">Entregar exame</button>` : `<button class="btn ghost small" data-act="quit">Terminar ronda</button>`}</div>`;
  const cabBtn = isExam && openBook() ? `<button class="btn small cab-btn" data-act="cabExam" aria-pressed="${!!ses.cab}">Cábula</button>` : '';
  return `${cabBtn ? `<div class="cab-bar">${cabBtn}<span class="muted">O tempo continua a contar.</span></div>` : ''}<div class="qhead"><button class="btn small" data-act="home" aria-label="Voltar ao início">←</button><span class="badge" style="--c:${T.c}"><span class="sw"></span>${T.short}</span><span class="badge">N${q.l}</span>${isExam && ses.items.indexOf(it) < (examCfg().heavy || 0) ? `<span class="badge">Vale o dobro</span>` : ''}${KINDS[q.kind] ? `<span class="badge kind">${KINDS[q.kind]}</span>` : ''}${q.calc ? `<span class="badge calc" title="Pergunta com contas">Contas${q.step && !isExam ? ` · ${esc(q.step)}` : ''}</span>` : ''}${it.rev && !isExam ? `<span class="badge rev" title="Já falhaste esta pergunta: sai da revisão quando a acertares ${TRAIN_CLEAR} vezes seguidas">↻ A rever</span>` : ''}${prog}${(isExam) ? `<span class="timer" id="timer">${fmt(ses.timeLimit - Math.floor((Date.now() - ses.startedAt) / 1000))}</span>` : ''}<span class="mono muted">${qIndex()}/${qCount()}</span></div>
    <article class="card" id="qcard">
      <span class="eyebrow">${it.recall ? 'Revisão rápida · cartões anteriores' : esc(qTitle(q))}</span>
      <p class="qtext" style="margin-top:6px">${md(q.q)}</p>
      ${multi ? '<div class="multi-note">Seleciona todas as corretas</div>' : ''}
      ${q.ctx && LBYID[q.ctx] ? `<details class="lesson-peek" style="margin-top:12px"><summary>Ler o caso: ${esc(LBYID[q.ctx].title)}</summary><div class="lbody lesson">${lessonBody(LBYID[q.ctx])}</div></details>` : ''}
      ${q.code ? codeBlock(q.code) : ''}
      ${q.lab && !isExam ? labQPad(q) : ''}
      ${q.d ? `<div class="diagram">${renderD(q.d)}</div>` : ''}
      ${!isExam && !ses.answered && ses.mode !== 'learn' ? cabPeek(skillOf(q), q.id) : ''}
      <div class="opts" role="group" aria-label="Opções">${opts}</div>
      ${fb}
      ${foot}
    </article>${isExam && ses.cab ? cabExam() : ''}`;
}
function Feedback(q, it) {
  const r = ses.results.find(rr => rr.item === it); const ok = r && r.ok;
  const wrongNotes = [...ses.picked].filter(oi => (Array.isArray(q.a) ? !q.a.includes(oi) : q.a !== oi) && q.w && q.w[oi]).map(oi => `<p class="why-wrong"><b>Porque não “${md(q.o[oi])}”:</b> ${md(q.w[oi])}</p>`).join('');
  const L = q.les && LBYID[q.les], toSheet = openBook() && !ok && SKBYID[skillOf(q)];
  return `<div class="feedback ${ok ? 'ok' : 'ko'}" aria-live="polite">
    <div class="verdict">${C.verdict ? `<span class="vtag">${esc(ok ? C.verdict.ok : C.verdict.ko)}</span>` : ''}${ok ? pickOne(['Certo.', 'Exatamente.', 'Na mouche.', 'Isso mesmo.']) : pickOne(['Ainda não.', 'Quase, mas não.', 'Falhou. Bora perceber porquê.'])}</div>
    <p class="explain">${md(q.e)}</p>
    ${wrongNotes}
    ${q.anim || labLink(q.les) ? `<div class="row anim-row">${q.anim ? `<button class="btn small anim-btn" data-gl="anim" data-id="${esc(q.id)}">▶ Ver a resolução animada</button>` : ''}${labPracticeBtn(q.les)}</div>` : ''}
    ${L ? `<details class="lesson-peek" ${ok ? '' : 'open'}><summary>Teoria: ${esc(L.title)}</summary><div class="lbody lesson">${lessonBody(L, q.card)}</div></details>` : ''}
    <div class="note-box"><label class="eyebrow" for="note-${esc(q.id)}">${toSheet ? 'Para a tua cábula: o que te faltou?' : 'A minha nota sobre esta pergunta'}</label><textarea id="note-${esc(q.id)}" data-act="note" data-id="${esc(q.id)}" placeholder="${toSheet ? 'A fórmula, o passo ou a armadilha que te escapou…' : 'O que queres lembrar…'}">${esc(S.notes[q.id] || '')}</textarea>${toSheet ? `<span class="cab-tip">Fica na tua cábula, em “${esc(SKBYID[skillOf(q)].label)}”.</span>` : ''}</div>
    ${SKBYID[skillOf(q)] ? `<span class="src">Tipo de problema: ${esc(SKBYID[skillOf(q)].label)}</span>` : ''}
    ${q.src ? `<span class="src">Fonte: ${esc(q.src)}</span>` : ''}
  </div>`;
}
// question kinds that train the open-book exam: which method, quick sanity check, find the wrong step
const KINDS = { method: 'Que método?', check: 'Verificação' };
// a problem type's session brings whole problems, whose other steps can be of other types: name each step by its own type
const qTitle = q => { const k = ses.skill && skillOf(q); return k && k !== ses.skill && SKBYID[k] ? SKBYID[k].label : ses.title; };
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const codeBlock = c => `<pre class="codeblk">${esc(c)}</pre>`;
// k: only card k of the lesson (the diagram and the key line belong to the last card)
function lessonBody(L, k) { const cs = lessonCards(L), one = k && cs.length > 1 && cs[k - 1] !== undefined, last = !one || k === cs.length;
  const h = one ? cs[k - 1] : (L.html || ''), body = L.trusted ? fxify(h) : md(h);
  return `${body}${L.d && last ? `<div class="diagram">${renderD(L.d)}</div>` : ''}${L.key && last ? `<p class="key">${L.trusted ? fxify(L.key) : md(L.key)}</p>` : ''}${last ? labLessonBtn(L.id) + bdLessonBtn(L.id) : ''}`; }
/* The cheat sheet while solving (open-book courses only). Opening it is free, as in the exam: it never counts as a hint.
   Not in Aprender, which is for learning, and not after answering, when the theory is already there. */
const sheetNotes = s => BANK.filter(q => skillOf(q) === s.id && S.notes[q.id]).map(q => `<li>${noteMd(S.notes[q.id])}</li>`).join('');
let cabOpen = '';   // the peek that is open (a question id or 'pb:<problem>'), so it stays open across re-renders
function cabPeek(sid, key) { const s = SKBYID[sid]; if (!openBook() || !s || !s.sheet) return ''; const n = sheetNotes(s);
  return `<details class="lesson-peek cab-peek" data-k="${esc(key)}" ${cabOpen === key ? 'open' : ''}><summary>Cábula: ${esc(s.label)}</summary><div class="lbody lesson">${fxify(s.sheet)}${n ? `<ul class="sheet-notes">${n}</ul>` : ''}</div></details>`; }
// Every type's entry, by topic. tools: the pin buttons and exam chips of the Cábula screen.
function sheetItems(sk, tools) {
  return Object.entries(TOPICS).map(([t, T]) => { const rows = sk.filter(s => s.t === t); if (!rows.length) return '';
    return `<h2 class="sheet-topic">${esc(T.label)}</h2>${rows.map(s => { const mine = sheetMine(s), notes = sheetNotes(s);
      return `<div class="sheet-item" style="--c:${T.c}"><div class="row"><b>${esc(s.label)}</b>${tools ? `<span class="spacer"></span><span class="no-print">${seenChips(s)}</span>
        <button class="btn ghost small no-print" data-act="pin" data-k="${esc(s.id)}" data-v="${mine ? 0 : 1}">${mine ? 'Tirar' : 'Pôr na cábula'}</button>` : ''}</div>
        <div class="lesson">${s.sheet ? fxify(s.sheet) : '<p class="muted">Sem resumo ainda.</p>'}</div>${notes ? `<ul class="sheet-notes">${notes}</ul>` : ''}</div>`; }).join('')}`; }).join('');
}
// The mock exam's sheet: the student's own, or every type while they have none yet
function cabExam() { const mine = partSkills().filter(sheetMine), sk = mine.length ? mine : partSkills();
  return `<section class="card cab-exam" aria-label="A tua cábula"><div class="row"><span class="eyebrow">${mine.length ? 'A tua cábula' : 'Cábula: todos os tipos'}</span><span class="spacer"></span><button class="btn ghost small" data-act="cabExam">Fechar</button></div>
    ${mine.length ? '' : '<p class="cab-tip">Ainda não tens cábula: vês os resumos de todos os tipos.</p>'}${sheetItems(sk, false)}</section>`; }
function afterQuizRender() { labQPadRestore(); const n = document.getElementById('nextBtn'); if (n) n.focus({ preventScroll: true }); }

function choose(oi) {
  if (!ses || ses.answered) return; const q = BYID[curItem().id];
  if (isMulti(q)) { ses.picked.has(oi) ? ses.picked.delete(oi) : ses.picked.add(oi); renderView(); return; }
  ses.picked = new Set([oi]); grade();
}
function grade() {
  record();
  if (ses.mode === 'exam') { next(); return; }
  renderView();
}
// marks the question on screen with the options picked
function record() {
  const it = curItem(), q = BYID[it.id]; const picked = [...ses.picked];
  const right = Array.isArray(q.a) ? q.a : [q.a], ok = picked.length === right.length && right.every(x => ses.picked.has(x));
  ses.answered = true; ses.results.push({ item: it, id: q.id, ok, picked }); sesKeep();
  const s = st(q.id); s.last = Date.now();
  if (S.skipped && S.skipped[q.id]) delete S.skipped[q.id];   // answered: leaves the "Saltadas" list
  if (ses.mode === 'exam') { if (ok) s.c++; else { s.ew++; s.eb = 0; } }           // exam mistake: goes to the exam review
  else if (ses.examGrading) { if (ok) { s.c++; s.eb++; } else { s.ew++; s.eb = 0; } }
  else if (ok) { s.c++; if (ses.mode !== 'recap') s.box = Math.min(5, s.box + 1); } else { s.w++; s.box = 0; if (S.warmK) delete S.warmK[q.id]; }   // the same day again proves no spacing
  if (ses.mode === 'final' && skillOf(q)) { if (!S.fin) S.fin = {}; S.fin[skillOf(q)] = [Date.now(), testDate()]; }   // this type is reviewed (app-plan.js)
  if (ses.mode !== 'exam') { const gain = ok ? XP[q.l] + (s.c === 1 && !s.w && !s.ew ? 5 : 0) : 0; S.xp += gain; ses.xp += gain; }
  save();
}
// Skip: in training it goes to the "Saltadas" list (not a mistake, no XP); in the mock exam it is a blank answer.
function skip() {
  if (!ses || ses.answered) return; const it = curItem(); if (!it || it.kind !== 'q') return;
  ses.results.push({ item: it, id: it.id, ok: false, skipped: true, picked: [] });
  if (ses.mode !== 'exam') { if (!S.skipped) S.skipped = {}; S.skipped[it.id] = Date.now(); save(); }
  ses.answered = true; next();
}
// The time on each card and answer feeds the student's pace (not the mock exam, which has a clock, nor the daily
// and final reviews, whose questions are already known). A skipped question says nothing.
const PACE_OFF = ['exam', 'warm', 'recap', 'final'];
function next() {
  if (!ses) return;
  { const it = curItem(), r = ses.results[ses.results.length - 1];
    if (ses.itemAt && !PACE_OFF.includes(ses.mode) && it && (it.kind === 'lesson' || (ses.answered && r && r.item === it && !r.skipped))) planSample(it, Date.now() - ses.itemAt); }
  ses.itemAt = Date.now();
  if (ses.i >= ses.items.length - 1) { finish(); return; }
  ses.i++; ses.picked = new Set(); ses.answered = false; sesKeep();
  go(viewOf(curItem()));
}
/* A round left half way (back to the start, the formulas, a closed tab) is kept in S.sesCur for 3 days; the home
   offers to carry on from the question where it stopped. The answers themselves were saved as they were given.
   Not for the mock exam, which has a clock. */
const SES_KEEP = 3 * 864e5;
function sesKeep() {
  if (!ses || ses.ended || ses.mode === 'exam') return;
  S.sesCur = { mode: ses.mode, title: ses.title, items: ses.items, i: ses.i, answered: ses.answered, results: ses.results, xp: ses.xp, planKey: ses.planKey,
    level: ses.level, stop: ses.stop, topic: ses.topic, skill: ses.skill, theme: ses.theme, examGrading: ses.examGrading, t0: ses.startedAt, at: Date.now() };
  save();
}
const sesSaved = () => { const K = S.sesCur; return K && Date.now() - K.at < SES_KEEP && K.items.every(x => x.kind !== 'q' || BYID[x.id]) ? K : null; };
function sesResume() {
  const K = sesSaved(); if (!K) { S.sesCur = null; save(); renderView(); return; }
  clearInterval(tick);
  ses = { mode: K.mode, title: K.title, items: K.items, i: K.i, results: K.results, xp: K.xp || 0, planKey: K.planKey, level: K.level, stop: K.stop, topic: K.topic,
    skill: K.skill, theme: K.theme, examGrading: K.examGrading, picked: new Set(), answered: false, timeLimit: 0, startedAt: Date.now() - Math.max(0, K.at - K.t0), itemAt: Date.now(), nextWasOpen: false, ended: false };
  if (K.answered) { if (ses.i >= ses.items.length - 1) { finish(); return; } ses.i++; }
  sesKeep(); go(viewOf(curItem()));
}
function sesStrip() {
  const K = sesSaved(); if (!K) return '';
  const nq = K.items.filter(x => x.kind === 'q').length, done = K.results.length;
  return `<div class="card ses-resume"><div><b>Ronda a meio</b> <span class="muted">· ${esc(K.title)}</span><p class="muted" style="margin-top:2px;font-size:13.5px">${done} de ${nq} pergunta${nq === 1 ? '' : 's'} feita${done === 1 ? '' : 's'}. As respostas já estão guardadas; continuas onde paraste.</p></div>
    <div class="row"><button class="btn primary small" data-act="sesResume">Continuar</button><button class="btn ghost small" data-act="sesDrop">Descartar</button></div></div>`;
}
function finish() {
  if (!ses || ses.ended) return;
  // the mock exam ends (time, handing in, leaving) with options ticked and not confirmed: they count, as on paper
  if (ses.mode === 'exam' && !ses.answered && ses.picked.size) record();
  ses.ended = true; clearInterval(tick); S.sesCur = null;
  if (ses.mode === 'exam') { const tot = ses.items.length, ok = ses.results.filter(r => r.ok).length; const X = examCfg();
    // real grading: a wrong answer costs 1/(number of options), or a fixed fraction (exam: { penalty: 1/3 }); blank is 0
    const cost = q => typeof X.penalty === 'number' ? X.penalty : 1 / q.o.length;
    const pen = X.penalty ? ses.results.filter(r => !r.ok && !r.skipped).reduce((a, r) => a + cost(BYID[r.id]), 0) : 0;
    ses.penalty = pen; ses.grade = Math.max(0, Math.round((ok - pen) / tot * 200) / 10); ses.rawGrade = Math.round(ok / tot * 200) / 10;
    if (X.partial) { ses.half = ses.results.filter(isHalf).length; ses.grade = ses.rawGrade = examPartial(ses.items, ses.results); }
    const g = ses.results.filter(r => r.ok).reduce((a, r) => a + XP[BYID[r.id].l], 0); S.xp += g; ses.xp = g; examKeep(); }
  if (ses.mode === 'theme' && ses.theme && ses.i >= ses.items.length - 1) themeFinish();   // to the end: the theme is reviewed
  if (ses.mode === 'route' && ses.stop) { if (!S.route) S.route = {}; S.route[ses.stop] = Date.now(); }
  S.rounds++; S.sessions.push({ m: ses.mode, d: Date.now(), n: ses.results.length, ok: ses.results.filter(r => r.ok).length }); if (S.sessions.length > 400) S.sessions = S.sessions.slice(-400);
  { const nl = new Set(ses.items.slice(0, ses.i + 1).filter(x => x.kind === 'lesson').map(x => x.id)).size, key = ses.planKey || (ses.mode === 'skill' ? 'skill:' + ses.skill : ses.mode === 'level' ? 'level:' + ses.level : ses.mode === 'route' ? 'route:' + ses.stop : ses.mode) + (!ses.planKey && noCalcNow() && ['skill', 'level', 'review', 'reviewExam'].includes(ses.mode) ? ':np' : '');   // as the plan names it without paper
    planLog(key, Date.now() - ses.startedAt, ses.results.length + 2 * nl, 0, ses.mode === 'exam'); }
  save(); go('results');
}

/* ---------- LESSON (inside learn session) ---------- */
function LessonScreen() {
  const it = curItem(), L = LBYID[it.id]; const T = TOPICS[L.t], k = it.card || 0, n = it.cards || 1;
  // the plan stops asking for theory already seen: a lesson in cards counts once its last card is reached
  if (!S.seenL) S.seenL = {}; if (!S.seenL[L.id] && (!k || k === n)) { S.seenL[L.id] = Date.now(); save(); }
  const ids = [...new Set(ses.items.filter(x => x.kind === 'lesson').map(x => x.id))], li = ids.indexOf(L.id) + 1;
  const dots = n > 1 ? `<div class="progress cards" aria-hidden="true">${Array.from({ length: n }, (_, j) => `<i class="${j + 1 < k ? 'ok' : j + 1 === k ? 'cur' : ''}"></i>`).join('')}</div>` : '';
  return `<div class="qhead"><button class="btn small" data-act="home" aria-label="Voltar ao início">←</button><span class="badge" style="--c:${T.c}"><span class="sw"></span>${T.short}</span>${dots}<span class="mono muted">${ids.length > 1 ? `lição ${li}/${ids.length}` : ''}${n > 1 ? `${ids.length > 1 ? ' · ' : ''}cartão ${k}/${n}` : ''}</span></div>
    <article class="card"><span class="eyebrow">${n > 1 ? `Teoria · cartão ${k} de ${n}` : 'Teoria'}</span><h2 style="margin:6px 0 12px">${esc(L.title)}</h2><div class="lesson">${lessonBody(L, k)}</div>
    <div class="qfoot next-bar"><button class="btn primary" data-act="next" id="nextBtn">${ses.items[ses.i + 1] && ses.items[ses.i + 1].kind === 'q' ? 'Testar-me →' : 'Continuar →'}</button><span class="kbd">Enter</span><span class="spacer"></span><button class="btn ghost small" data-act="quit">Terminar</button></div></article>`;
}

/* ---------- RESULTS ---------- */
function Results() {
  const r = ses.results; const ok = r.filter(x => x.ok).length; const skipped = r.filter(x => x.skipped); const tot = r.length - skipped.length; const wrong = r.filter(x => !x.ok && !x.skipped);
  const lvl = ses.level; const nowUnlocked = lvl && lvl < LEVELS.length && !ses.nextWasOpen && unlocked(lvl + 1);
  let big = `${ok}/${tot}`, sub = tot ? `${Math.round(ok / tot * 100)}% de acerto` : 'sem respostas';
  if (!ses.mode.startsWith('exam') && skipped.length) sub += ` · ${skipped.length} saltada${skipped.length === 1 ? '' : 's'}`;
  if (ses.mode === 'exam') { const blank = ses.items.length - tot; big = `${ses.grade.toFixed(1)}`;
    sub = `valores em 20 · ${ok} certas, ${ses.half ? `${ses.half} a metade, ` : ''}${wrong.length - (ses.half || 0)} erradas, ${blank} em branco${ses.penalty ? ` · os erros descontaram ${(ses.penalty / ses.items.length * 20).toFixed(1)} valores (sem desconto: ${ses.rawGrade.toFixed(1)})` : ''}`; }
  const list = wrong.map(x => { const q = BYID[x.id]; const ans = (Array.isArray(q.a) ? q.a : [q.a]).map(i => md(q.o[i])).join(' · ');
    return `<div class="review-item"><span class="badge" style="--c:${TOPICS[q.t].c};align-self:flex-start"><span class="sw"></span>${TOPICS[q.t].short} · N${q.l}</span><p class="q">${md(q.q)}</p>${q.code ? codeBlock(q.code) : ''}${q.d ? `<div class="diagram">${renderD(q.d)}</div>` : ''}<p class="a">Resposta: <b>${ans}</b></p><p class="x">${md(q.e)}</p></div>`; }).join('');
  return `<div class="qhead"><button class="btn small" data-act="home" aria-label="Voltar ao início">←</button><span class="eyebrow">${esc(ses.title)} · resultado</span></div>
    <article class="card stack">
      <div><div class="score-big">${big}</div><p class="muted">${sub}</p></div>
      <div class="result-grid"><div class="kpi"><b>+${ses.xp}</b><span>XP ganho</span></div><div class="kpi"><b>${wrong.length}</b><span>para rever</span></div>${ses.mode === 'exam' ? (ses.items.length - tot ? `<div class="kpi"><b>${ses.items.length - tot}</b><span>em branco</span></div>` : '') : skipped.length ? `<div class="kpi"><b>${skipped.length}</b><span>saltadas</span></div>` : ''}<div class="kpi"><b>${topLevel()}</b><span>nível mais alto aberto</span></div></div>
      ${nowUnlocked ? `<p class="key" style="margin:0">Nível ${lvl + 1} desbloqueado. O token avançou.</p>` : ''}
      ${ses.skill && SKBYID[ses.skill] ? (r_ => `<p class="muted" style="margin:0">${esc(SKBYID[ses.skill].label)}: <b style="color:var(--ink)">${STATE[r_.state] ? STATE[r_.state][1] : ''}</b> · ${r_.done}/${r_.need} perguntas${r_.pend ? `, ${r_.pend} por rever` : ''}${!r_.left && r_.pbLeft ? '. Falta resolver o problema-chave sozinho' : ''}.</p>`)(readiness(ses.skill)) : ''}
      ${ses.mode === 'final' ? finNote(r) : ''}
      <div class="row">${ses.rec ? `<button class="btn${ses.planKey ? '' : ' primary'}" data-act="examOpen" data-d="${ses.rec}">Rever o exame todo</button>` : ''}${planNextBtn(!!ses.planKey)}${wrong.length ? `<button class="btn${ses.planKey || ses.rec ? '' : ' primary'}" data-act="retryWrong">${wrong.length === 1 ? 'Repetir a errada' : `Repetir as ${wrong.length} erradas`}</button>` : ''}${skipped.length ? `<button class="btn${wrong.length || ses.planKey || ses.rec ? '' : ' primary'}" data-act="retrySkipped">${skipped.length === 1 ? `Tentar a ${ses.mode === 'exam' ? 'que ficou em branco' : 'saltada'} agora` : `Tentar as ${skipped.length} ${ses.mode === 'exam' ? 'em branco' : 'saltadas'} agora`}</button>` : ''}${ses.mode === 'route' ? routeNextBtn() : ''}${lvl ? `<button class="btn" data-act="level" data-n="${nowUnlocked ? lvl + 1 : lvl}">${nowUnlocked ? `Ir para o nível ${lvl + 1}` : `Outra ronda do nível ${lvl}`}</button>` : ''}${ses.skill ? `<button class="btn" data-act="skill" data-k="${esc(ses.skill)}">Outra ronda deste tipo</button>${grindBtn(ses.skill)}<button class="btn" data-act="mode" data-k="ready">Checklist</button>` : ''}<button class="btn" data-act="home">Início</button></div>
    </article>
    ${ses.mode === 'exam' && opList().length ? `<div class="card open-note"><p>${esc(examCfg().open || 'O exame real tem ainda perguntas abertas.')}</p><button class="btn small" data-act="mode" data-k="opens">Treinar uma aberta</button></div>` : ''}
    ${ses.rec && examRec(ses.rec) ? ThemeList(examRec(ses.rec), true) : ''}
    ${wrong.length ? `<div class="section"><h2>O que falhaste, explicado</h2>${list}</div>` : `<div class="section"><p class="muted">Sem erros nesta ronda.</p></div>`}`;
}

function routeNextBtn() { const st_ = C.route.stops; const i = st_.findIndex(x => x.id === ses.stop); const nx = st_[i + 1];
  return `${nx ? `<button class="btn" data-act="routeStop" data-k="${esc(nx.id)}">${esc(nx.part || 'Parte seguinte')}: ${esc(nx.title)} →</button>` : ''}<button class="btn" data-act="mode" data-k="route">Percurso</button>`; }

/* ---------- LIBRARY / READER ---------- */
function LearnPick() {
  return `<div class="qhead"><button class="btn small" data-act="home" aria-label="Voltar ao início">←</button><span class="eyebrow">Aprender</span></div>
  <h2 style="margin-bottom:6px">Escolhe um tema</h2><p class="muted" style="margin-bottom:14px">A teoria vem em partes curtas, cada uma com uma pergunta a seguir.</p>
  <div class="lesson-list">${Object.entries(TOPICS).filter(([k]) => partTopics().includes(k)).map(([k, t]) => { const n = LESSONS.filter(l => l.t === k).length; return n ? `<button class="lesson-item" style="--c:${t.c}" data-act="learn" data-k="${k}"><span class="sw"></span><span class="lt">${t.label}</span><span class="lc">${n} lições</span></button>` : ''; }).join('')}</div>`;
}
function Library() {
  return `<div class="qhead"><button class="btn small" data-act="home" aria-label="Voltar ao início">←</button><span class="eyebrow">Biblioteca de teoria</span></div>
  ${Object.entries(TOPICS).filter(([k]) => partTopics().includes(k)).map(([k, t]) => { const ls_ = LESSONS.filter(l => l.t === k); if (!ls_.length) return ''; return `<div class="section"><div class="section-h"><h2>${t.label}</h2></div><div class="lesson-list">${ls_.map(l => `<button class="lesson-item" style="--c:${t.c}" data-act="read" data-id="${esc(l.id)}"><span class="sw"></span><span class="lt">${esc(l.title)}</span><span class="lc">${BANK.filter(q => q.les === l.id && !isReserved(q)).length} perguntas</span></button>`).join('')}</div></div>`; }).join('')}`;
}
function Reader() {
  const L = LBYID[view.id]; if (!L) return Library(); const T = TOPICS[L.t]; const sib = LESSONS.filter(l => l.t === L.t); const idx = sib.indexOf(L);
  const qs = BANK.filter(q => q.les === L.id && !isReserved(q));
  return `<div class="qhead"><button class="btn small" data-act="library" aria-label="Voltar à biblioteca">←</button><span class="badge" style="--c:${T.c}"><span class="sw"></span>${T.short}</span><span class="mono muted">${idx + 1}/${sib.length}</span></div>
  <article class="card"><h2 style="margin-bottom:12px">${esc(L.title)}</h2><div class="lesson">${lessonBody(L)}</div>
  <div class="qfoot">${qs.length ? `<button class="btn primary" data-act="practice" data-id="${esc(L.id)}">Praticar ${qs.length} pergunta${qs.length === 1 ? '' : 's'} desta lição</button>` : ''}<span class="spacer"></span>${idx > 0 ? `<button class="btn small" data-act="read" data-id="${esc(sib[idx - 1].id)}">← Anterior</button>` : ''}${idx < sib.length - 1 ? `<button class="btn small" data-act="read" data-id="${esc(sib[idx + 1].id)}">Seguinte →</button>` : ''}</div></article>`;
}

/* ---------- FOR THE EXAM: readiness checklist, past exams, cheat sheet ---------- */
const STATE = { todo: ['○', 'Por começar'], training: ['◐', 'A treinar'], ready: ['●', 'Pronto'] };
const seenChips = s => (s.seen || []).map(k => `<span class="seen" title="${esc(k)}">${esc(shortPast(k))}</span>`).join('');
const nPast = () => pastList().length || pastGroups().length;
const BACK = `<button class="btn small" data-act="home" aria-label="Voltar ao início">←</button>`;
function Ready() {
  const RS = readySummary(); const n = k => RS.rows.filter(x => x.r.state === k).length;
  const tq = RS.rows.reduce((a, x) => a + x.r.total - x.r.bn, 0), nq = RS.rows.reduce((a, x) => a + x.r.need, 0);
  const groups = Object.entries(TOPICS).map(([t, T]) => {
    const rows = RS.rows.filter(x => x.s.t === t).sort((a, b) => b.w - a.w); if (!rows.length) return '';
    return `<div class="section"><div class="section-h"><h2>${esc(T.label)}</h2></div><div class="skill-list">${rows.map(({ s, r }) => `<div class="skill ${r.state}" style="--c:${T.c}">
      <span class="st" title="${STATE[r.state][1]}" aria-label="${STATE[r.state][1]}">${STATE[r.state][0]}</span>
      <div class="sk-main"><b>${esc(s.label)}</b><span class="sk-meta">${(s.seen || []).length ? `saiu em ${s.seen.length} de ${nPast()}` : s.core ? 'matéria de base' : 'ainda não saiu'} ${seenChips(s)}</span></div>
      <span class="sk-prog mono" title="Pronto com ${r.need} perguntas (todas as de exames anteriores e mais algumas)${r.bn ? ` e ${r.bn} diagrama${r.bn === 1 ? '' : 's'} feito${r.bn === 1 ? '' : 's'} no papel` : ''}${r.pb ? ' e o problema-chave resolvido sozinho' : ''}">${r.need ? `${r.done}/${r.need}` : ''}${r.bn ? `${r.need ? ' · ' : ''}✎ ${r.bd}/${r.bn}` : ''}${r.pb ? r.pbLeft ? ' · falta o problema' : ' · problema ✓' : ''}${r.pend ? ` · ${r.pend} por rever` : ''}</span>
      <button class="btn small${r.state === 'ready' ? '' : ' primary'}" ${r.state !== 'ready' && !r.left && r.bdLeft ? 'data-act="mode" data-k="builds"' : r.state !== 'ready' && !r.left && r.pbLeft ? `data-act="pbGo" data-k="${esc(r.pb.id)}"` : `data-act="skill" data-k="${esc(s.id)}"`}>${r.state === 'ready' ? 'Rever' : !r.left && r.bdLeft ? 'Diagramas' : !r.left && r.pbLeft ? 'Problema' : r.left <= SKILL_FOCUS ? `Fazer ${r.left}` : 'Treinar'}</button></div>${grindRow(s.id)}`).join('')}</div></div>`; }).join('');
  return `<div class="qhead">${BACK}<span class="eyebrow">Prontidão para ${esc(forWhat())}</span></div>
    <div class="result-grid" style="margin-bottom:10px"><div class="kpi"><b>${Math.round(RS.pct * 100)}%</b><span>pronto (pesa o que sai mais)</span></div><div class="kpi"><b>${n('ready')}</b><span>prontos</span></div><div class="kpi"><b>${n('training')}</b><span>a treinar</span></div><div class="kpi"><b>${n('todo')}</b><span>por começar</span></div></div>
    <p class="muted" style="font-size:13.5px">Os tipos de problema que saem nos exames, por tema, do mais frequente para o menos. Um tipo fica <b>pronto</b> quando acertaste as perguntas que conta (todas as de exames anteriores) e nenhuma está por rever${RS.rows.some(x => x.r.pb) ? ', e quando resolveste sozinho o seu problema-chave, se tiver um' : ''}${bdPartList().length ? ', e quando passaste no papel os seus exercícios da Oficina de diagramas (✎)' : ''}. Conta tudo, com e sem contas.${nq < tq ? ` No total, a checklist pede <b>${nq} das ${tq} perguntas</b>: as outras ${tq - nq} são prática extra, e aparecem nos níveis e nas rondas dos tipos já prontos.` : ''}${grindAll().length ? ' O <b>Grind Mode</b>, por baixo de um tipo, são exercícios sem fim, sempre com valores novos. É opcional.' : ''}</p>
    ${groups}`;
}
function Past() {
  const G_ = pastGroups();
  return `<div class="qhead">${BACK}<span class="eyebrow">Exames anteriores</span></div>
    <p class="muted" style="font-size:13.5px;margin-bottom:12px">As perguntas que vieram de cada exame, reescritas aqui e pela ordem original. Os problemas grandes estão partidos em passos e algumas perguntas foram adaptadas para escolha múltipla. Os enunciados originais estão na página da cadeira.</p>
    <div class="lesson-list">${G_.map(g => { const done = g.qs.filter(q => peek(q.id).c > 0).length; const ts = [...new Set(g.qs.map(q => (SKBYID[skillOf(q)] || q).t))];
      return `<button class="lesson-item" style="--c:${TOPICS[ts[0]].c}" data-act="pastx" data-k="${esc(g.key)}"><span class="sw"></span><span class="lt">${esc(g.key)}<span class="muted" style="font-weight:400;font-size:12.5px;display:block">${ts.map(t => TOPICS[t].short).join(' · ')}</span></span><span class="lc">${done}/${g.qs.length} certas</span></button>`; }).join('')}</div>`;
}
function Sheet() {
  const all = !!view.all; const sk = partSkills().filter(s => all || sheetMine(s));
  const noteOf = id => S.notes[id] ? `<li>${noteMd(S.notes[id])}</li>` : '';
  const items = sheetItems(sk, true);
  const loose = Object.keys(S.notes).filter(id => S.notes[id] && BYID[id] && !skillOf(BYID[id]));
  return `<div class="qhead no-print">${BACK}<span class="eyebrow">Cábula</span><span class="spacer"></span><button class="btn small" data-act="print">Imprimir</button></div>
    <div class="no-print" style="margin-bottom:12px"><div class="seg" role="group" aria-label="Que tipos mostrar"><button data-act="sheetAll" data-k="mine" aria-pressed="${!all}">A minha cábula</button><button data-act="sheetAll" data-k="all" aria-pressed="${all}">Todos os tipos</button></div>
    <p class="muted" style="font-size:13.5px;margin-top:8px">${openBook() ? 'O exame é com consulta. ' : ''}A tua cábula junta os tipos de problema onde já falhaste (e os que puseres à mão), com as tuas notas por baixo. ${openBook() ? 'Imprime-a ou copia-a para a tua folha. Também a abres enquanto treinas e no exame simulado.' : 'Serve para rever antes do exame.'}</p></div>
    ${items || `<p class="muted">${all ? 'Esta cadeira ainda não tem resumos.' : 'Ainda não falhaste nenhum tipo de problema. Quando falhares, ele aparece aqui; ou vê “Todos os tipos” e põe à mão os que quiseres.'}</p>`}
    ${loose.length ? `<h2 class="sheet-topic">Outras notas</h2><ul class="sheet-notes">${loose.map(noteOf).join('')}</ul>` : ''}`;
}

/* ---------- DAILY REVIEW, read mode (app-plan.js): the question, then its solution; nothing is graded ---------- */
function Recap() {
  if (!rc) return `<div class="qhead">${BACK}</div><p class="muted">Nada para rever agora.</p>`;
  const name = rc.k === 'warm' ? 'Aquecimento' : 'Resumo de hoje', n = rc.items.length;
  const head = `<div class="qhead">${BACK}<span class="eyebrow">${name} · ler</span><span class="spacer"></span><span class="mono muted">${Math.min(rc.i + 1, n)}/${n}</span></div>`;
  if (rc.done || rc.i >= n) return `${head}<div class="card"><h2>${rc.k === 'warm' ? 'Aquecido.' : 'Dia fechado.'}</h2><p class="muted" style="margin-top:6px">${rc.k === 'warm' ? 'O que marcaste como “Não sabia” volta amanhã, para fazeres.' : 'Amanhã, o que marcaste como “Não sabia” vem no aquecimento.'}</p><div class="row" style="margin-top:12px"><button class="btn primary" data-act="home">Voltar ao início</button></div></div>`;
  const it = rc.items[rc.i];
  if (it.kind === 'les') { const L = LBYID[it.id], T = TOPICS[L.t];
    return `${head}<article class="card rc-card"><span class="badge" style="--c:${T.c}"><span class="sw"></span>${esc(T.short)} · lição de hoje</span><h3 style="margin-top:8px">${esc(L.title)}</h3><p class="key">${L.trusted ? fxify(L.key) : md(L.key)}</p>
      <div class="row"><button class="btn primary" data-act="rcNext" data-k="">Seguinte →</button><button class="btn ghost small" data-act="read" data-id="${esc(L.id)}">Abrir a lição</button></div></article>`; }
  const q = BYID[it.id], T = TOPICS[q.t], A = Array.isArray(q.a) ? q.a : [q.a];
  const opts = q.o.map((o, i) => `<li class="rc-o${rc.shown && A.includes(i) ? ' ok' : ''}">${md(o)}</li>`).join('');
  const sol = rc.shown ? `<div class="feedback ok"><p class="explain">${md(q.e)}</p></div>
    <div class="row" style="margin-top:12px"><button class="btn primary" data-act="rcNext" data-k="yes">Sabia</button><button class="btn" data-act="rcNext" data-k="no">Não sabia</button></div>`
    : `<div class="row" style="margin-top:12px"><button class="btn primary" data-act="rcShow">Ver solução</button><button class="btn ghost small" data-act="rcNext" data-k="">Passar</button></div>`;
  return `${head}<article class="card rc-card"><span class="badge" style="--c:${T.c}"><span class="sw"></span>${esc(T.short)}</span>
    <p class="qtext" style="margin-top:8px">${md(q.q)}</p>${q.code ? codeBlock(q.code) : ''}${q.d ? `<div class="diagram">${renderD(q.d)}</div>` : ''}
    <ol class="rc-opts" type="A">${opts}</ol>${sol}</article>`;
}

/* ---------- FORMULAS: every formula of the course with what each symbol means ---------- */
const fxLegend = F => `<dl class="fx-legend">${(F.legend || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${md(v)}</dd>`).join('')}</dl>`;
function Formulas() {
  const all = Object.entries(C.formulas || {}), pt = partTopics();
  const groups = Object.entries(TOPICS).filter(([t]) => pt.includes(t)).map(([t, T]) => { const fs = all.filter(([, F]) => F.t === t); if (!fs.length) return '';
    return `<h2 class="sheet-topic">${esc(T.label)}</h2>${fs.map(([id, F]) => `<div class="sheet-item fx-item" id="fx-${esc(id)}" style="--c:${T.c}"><b>${esc(F.name)}</b><p class="fx-f">${esc(F.f)}</p>${fxLegend(F)}${F.note ? `<p class="muted fx-note">${md(F.note)}</p>` : ''}</div>`).join('')}`; }).join('');
  return `<div class="qhead no-print">${BACK}<span class="eyebrow">Formulário</span><span class="spacer"></span><button class="btn small" data-act="print">Imprimir</button></div>
    <p class="muted no-print" style="font-size:13.5px;margin-bottom:12px">Cada fórmula com o que quer dizer cada símbolo, na notação das aulas. Nas lições, na cábula e nos problemas, as fórmulas sublinhadas abrem este mesmo cartão.</p>
    ${groups || '<p class="muted">Esta cadeira ainda não tem formulário.</p>'}`;
}
// The card beside a formula: to the right of the content when there is room, under the formula otherwise, and as a
// sheet at the bottom of a phone screen.
function fxOpen(b) {
  const gl = b.dataset.gl, id = b.dataset.fx, F = gl ? (C && C.glossary && C.glossary[gl] !== undefined ? { name: gl } : null) : C && C.formulas && C.formulas[id]; if (!F) return;
  if (fxBtn === b) { fxClose(); return; }
  fxClose(); fxBtn = b; b.setAttribute('aria-expanded', 'true');
  const c = document.createElement('div'); c.id = 'fxcard'; c.className = 'fx-card'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', F.name);
  const head = `<div class="row"><span class="eyebrow">${esc(F.name)}</span><span class="spacer"></span><button type="button" class="btn ghost small" data-fxx aria-label="Fechar">✕</button></div>`;
  c.innerHTML = gl ? `${head}<p style="margin-top:6px">${md(C.glossary[gl], true)}</p>`
    : `${head}
    <p class="fx-f">${esc(F.f)}</p>${fxLegend(F)}${F.note ? `<p class="muted fx-note">${md(F.note)}</p>` : ''}${view.name !== 'formulas' ? `<button type="button" class="btn ghost small" data-fxall="${esc(id)}">Ver no formulário →</button>` : ''}`;
  document.body.appendChild(c); fxPlace(); c.querySelector('[data-fxx]').focus({ preventScroll: true });
}
function fxPlace() {
  const c = document.getElementById('fxcard'); if (!c || !fxBtn) return; if (!fxBtn.isConnected) { fxClose(); return; }
  if (innerWidth < 700) { c.classList.add('sheet'); c.style.left = c.style.top = c.style.width = ''; return; }
  c.classList.remove('sheet');
  const r = fxBtn.getBoundingClientRect(), col = (fxBtn.closest('.card, .sheet-item, .lesson, .review-item') || fxBtn).getBoundingClientRect(), room = innerWidth - col.right - 28;
  c.style.width = room >= 260 ? Math.min(340, room) + 'px' : '';   // beside the content when 260 px or more are free
  const w = c.offsetWidth, h = c.offsetHeight;
  let left, top;
  if (room >= 260) { left = col.right + 16; top = Math.min(Math.max(8, r.top - 10), innerHeight - h - 8); }
  else { left = Math.min(Math.max(8, r.left), innerWidth - w - 8); top = r.bottom + 6 + h > innerHeight - 8 ? Math.max(8, r.top - h - 6) : r.bottom + 6; }
  c.style.left = left + 'px'; c.style.top = top + 'px';
}
// capture phase: a tap on a formula must not also count as a tap on what holds it
document.addEventListener('click', ev => {
  const t = ev.target, b = t.closest && t.closest('.fx');
  if (b) { ev.preventDefault(); ev.stopPropagation(); fxOpen(b); return; }
  const c = document.getElementById('fxcard'); if (!c) return;
  const all = t.closest && t.closest('[data-fxall]');
  if (all) { ev.stopPropagation(); const id = all.dataset.fxall; fxClose(); go('formulas'); const e = document.getElementById('fx-' + id); if (e) { e.scrollIntoView({ block: 'center' }); e.classList.add('flash'); } return; }
  const x = t.closest && t.closest('[data-fxx]');
  if (x || !c.contains(t)) { const back = fxBtn; fxClose(); if (x && back) back.focus(); }
}, true);
window.addEventListener('scroll', fxPlace, { passive: true }); window.addEventListener('resize', fxPlace);
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && fxBtn) { const b = fxBtn; fxClose(); b.focus(); } });

/* ---------- NOTES ---------- */
function Notes() {
  const ids = Object.keys(S.notes).filter(k => S.notes[k] && BYID[k]);
  return `<div class="qhead"><button class="btn small" data-act="home" aria-label="Voltar ao início">←</button><span class="eyebrow">As minhas notas</span></div>
  ${ids.length ? ids.map(id => { const q = BYID[id]; return `<div class="review-item" style="margin-bottom:10px"><span class="badge" style="--c:${TOPICS[q.t].c};align-self:flex-start"><span class="sw"></span>${TOPICS[q.t].short} · N${q.l}</span><p class="q">${md(q.q)}</p><p class="a">Resposta: <b>${(Array.isArray(q.a) ? q.a : [q.a]).map(i => md(q.o[i])).join(' · ')}</b></p><p class="x" style="color:var(--ink)">📝 ${noteMd(S.notes[id])}</p></div>`; }).join('') : '<p class="muted">Ainda não escreveste notas.</p>'}`;
}

/* ---------- BANK / IMPORT ---------- */
function importPrompt() {
  const imp = C.importHelp || {};
  return `Gera perguntas de escolha múltipla para estudar ${C.code} (${C.name}, IST) sobre [TEMA].
Responde APENAS com JSON válido neste formato:
{"name":"Nome do pacote","questions":[{"id":"único-por-pergunta","t":"${Object.keys(TOPICS).join('|')}","l":1,"q":"enunciado","o":["opção A","opção B","opção C","opção D"],"a":0,"e":"explicação teórica de porque a resposta certa é a certa","w":{"1":"porque é que a opção B está errada"}}]}
Regras: "l" é o nível (1 = definições, 2 = distinguir conceitos, 3 = cenários/diagramas, 4 = armadilhas). "a" é o índice (começa em 0) da opção certa, ou uma lista de índices se houver várias certas. ${imp.notes || 'Explicações em português de Portugal.'} Opcional: "les" com o id da lição relacionada.`;
}
function Bank() {
  const counts = Object.keys(TOPICS).map(k => `<span class="chip static" style="--c:${TOPICS[k].c}"><span class="sw"></span>${TOPICS[k].short} ${BANK.filter(q => q.t === k).length}</span>`).join('');
  const all = packs.map((p, i) => ({ ...p, _i: i })).filter(p => p.course === C.id);
  return `<div class="qhead"><button class="btn small" data-act="home" aria-label="Voltar ao início">←</button><span class="eyebrow">Banco de perguntas</span></div>
  <div class="stack">
    <h2>${BANK.length} perguntas, ${LESSONS.length} lições</h2><div class="chips">${counts}</div>
    <div class="card stack">
      <h3>Acrescentar perguntas</h3>
      <p class="muted" style="font-size:14px">Cola um pacote JSON (ou escolhe um ficheiro .json).</p>
      <textarea class="code" id="importBox" spellcheck="false" placeholder='{"name":"…","questions":[…]}'>${esc(view.draft || '')}</textarea>
      <div class="row"><button class="btn primary" data-act="import">Importar</button><label class="btn" for="importFile">Escolher ficheiro</label><input type="file" id="importFile" accept=".json,application/json" hidden><span class="spacer"></span><button class="btn small" data-act="copyPrompt">Copiar prompt para gerar perguntas</button><button class="btn small" data-act="example">Ver exemplo</button></div>
      ${view.msg ? `<p class="msg ${view.msgOk ? 'ok' : 'ko'}">${esc(view.msg)}</p>` : ''}
      <details class="lesson-peek"><summary>Formato de cada pergunta</summary><div class="lbody" style="font-size:14px">
        <p><code class="mono">id</code> texto único · <code class="mono">t</code> tema (${Object.keys(TOPICS).join(', ')}) · <code class="mono">l</code> nível 1–4 · <code class="mono">q</code> enunciado · <code class="mono">o</code> 2 a 6 opções · <code class="mono">a</code> índice da certa (0 = primeira) ou lista de índices · <code class="mono">e</code> explicação · opcional <code class="mono">w</code> nota por opção errada, <code class="mono">les</code> lição, <code class="mono">src</code> fonte, <code class="mono">fixed</code> não baralhar opções.</p>
        <textarea class="code" readonly style="min-height:150px" id="promptBox">${esc(importPrompt())}</textarea></div></details>
    </div>
    <div class="stack"><h3>Pacotes importados</h3>
      ${all.length ? all.map(p => `<div class="pack"><b>${esc(p.name || 'Sem nome')}</b><span class="muted mono">${(p.questions || []).length} perguntas · neste browser</span><span class="spacer"></span>${view.confirmDel === p._i ? `<button class="btn small" style="color:var(--bad)" data-act="delPackYes" data-i="${p._i}">Confirmar remoção</button><button class="btn small" data-act="delPackNo">Cancelar</button>` : `<button class="btn small" data-act="delPack" data-i="${p._i}">Remover</button>`}</div>`).join('') : '<p class="muted">Ainda nenhum. As perguntas base estão sempre incluídas.</p>'}
    </div>
  </div>`;
}
function doImport(text) {
  let data; try { data = JSON.parse(text); } catch (e) { return go('bank', { msg: 'O texto não é JSON válido. Confirma as aspas e as vírgulas.', msgOk: false, draft: text }); }
  if (Array.isArray(data)) data = { name: 'Importado', questions: data };
  if (!data || !Array.isArray(data.questions)) return go('bank', { msg: 'Falta a lista "questions".', msgOk: false, draft: text });
  const bad = []; data.questions.forEach((q, i) => { const v = validateQ(q); if (!v.ok) bad.push(`pergunta ${i + 1}: ${v.why}`); });
  if (bad.length) return go('bank', { msg: `Corrige antes de importar — ${bad.slice(0, 3).join('; ')}${bad.length > 3 ? ` (+${bad.length - 3})` : ''}`, msgOk: false, draft: text });
  const pack = { course: C.id, name: String(data.name || 'Pacote importado').slice(0, 80), createdAt: Date.now(), questions: data.questions, lessons: Array.isArray(data.lessons) ? data.lessons : [] };
  packs.push(pack); ls.set(LS_PACKS, packs);
  rebuildBank(); go('bank', { msg: `${pack.questions.length} pergunta(s) importada(s) neste browser.`, msgOk: true, draft: '' });
}
async function copyText(text, fallbackId) {
  try { await navigator.clipboard.writeText(text); toast('Copiado.'); }
  catch { const el = document.getElementById(fallbackId); if (el) { el.closest('details') && (el.closest('details').open = true); el.focus(); el.select(); toast('Seleccionei o texto: copia com Ctrl/Cmd+C.'); } }
}

/* ---------- OTHER DEVICE (progress key) ----------
   Export: a key for all courses, as a link + QR (site) or text (local file), plus Share on phones.
   Import: paste a key/link, or open a #k= link; always merges, never overwrites. */
const KEY = window.PROGRESS_KEY;
const onWeb = /^https?:$/.test(location.protocol);
const touch = matchMedia('(pointer: coarse)').matches;
const keyLink = key => location.origin + location.pathname + '#k=' + key;
const hasProgress = () => Object.values(G.c).some(c => Object.values(c.stats || {}).some(s => s.c || s.w || s.ew));
function Sync() {
  const back = C ? 'home' : 'courses';
  const inc = view.incoming;
  const confirm = inc ? `<article class="card stack sync-confirm">
      <span class="eyebrow">${view.fromLink ? 'Abriste um link de progresso' : 'Chave lida'}</span>
      <h2>Juntar este progresso?</h2>
      <ul class="sync-list">${KEY.summary(inc).map(x => { const c = REG.courses[x.id]; return `<li><b>${esc(c.code)}</b> · ${x.answered} pergunta${x.answered === 1 ? '' : 's'} respondida${x.answered === 1 ? '' : 's'} (${x.mastered} já certas) · ${x.xp} XP${x.notes ? ` · ${x.notes} nota${x.notes === 1 ? '' : 's'}` : ''}</li>`; }).join('')}</ul>
      <p class="muted">Não apaga nada deste dispositivo: para cada pergunta fica o melhor dos dois lados.${inc.unknown ? ` ${inc.unknown} resposta(s) eram de perguntas que este site já não tem e ficam de fora.` : ''}</p>
      <div class="row"><button class="btn primary" data-act="mergeKey">Juntar ao meu progresso</button><button class="btn" data-act="cancelKey">Cancelar</button></div>
    </article>` : '';
  const exportHint = !onWeb ? 'Estás a usar o ficheiro HTML: o código dá o texto da chave. Copia-o e cola-o em “Trazer para aqui” no outro dispositivo.'
    : touch ? 'Carrega em Partilhar e envia para ti próprio (WhatsApp, email, notas). No outro dispositivo, abre o link.'
    : 'No telemóvel, aponta a câmara a este código e abre o link.';
  const exportCard = hasProgress() ? `<article class="card stack">
      <h3>${glyph('qr')} Levar daqui</h3>
      <p class="muted">${exportHint}</p>
      <div class="qr" id="qrBox" aria-label="Código QR com o teu progresso"><span class="muted">A gerar…</span></div>
      <label class="toggle"><input type="checkbox" id="includeNotes" ${view.notes ? 'checked' : ''}> Incluir as minhas notas <span class="muted" style="font-size:12.5px">(a chave fica maior)</span></label>
      <textarea class="code key" id="keyBox" readonly aria-label="${onWeb ? 'Link' : 'Chave'} de progresso"></textarea>
      <div class="row">
        <button class="btn primary" data-act="copyKey">${glyph('copy')} Copiar ${onWeb ? 'link' : 'chave'}</button>
        ${navigator.share ? `<button class="btn" data-act="shareKey">${glyph('share')} Partilhar</button>` : ''}
      </div>
    </article>` : `<article class="card stack"><h3>${glyph('qr')} Levar daqui</h3><p class="muted">Ainda não há progresso neste dispositivo.</p></article>`;
  return `<div class="qhead"><button class="btn small" data-act="${back}" aria-label="Voltar">←</button><span class="eyebrow">Outro dispositivo</span></div>
    <section class="hero"><h1>Continua noutro dispositivo.</h1>
      <p>O progresso fica guardado só neste browser. Para o passares, gera aqui uma chave e abre-a no outro dispositivo. Não há contas e nada é enviado para servidores.</p></section>
    ${confirm}
    <div class="sync-grid">
      ${exportCard}
      <article class="card stack">
        <h3>${glyph('swap')} Trazer para aqui</h3>
        <p class="muted">Cola a chave ou o link que geraste no outro dispositivo.</p>
        <textarea class="code key" id="pasteBox" spellcheck="false" placeholder="https://…#k=E1…  ou  E1…">${esc(view.pasted || '')}</textarea>
        ${view.err ? `<p class="msg ko">${esc(view.err)}</p>` : ''}
        <div class="row"><button class="btn primary" data-act="readKey">Ler chave</button></div>
      </article>
    </div>`;
}
let keyGen = 0;
async function afterSyncRender() {
  const box = document.getElementById('keyBox'), qrBox = document.getElementById('qrBox'); if (!box) return;
  const my = ++keyGen;
  let key; try { key = await KEY.encode(G, REG.courses, { notes: !!view.notes }); } catch { qrBox.innerHTML = '<span class="muted">Não consegui gerar a chave neste browser.</span>'; return; }
  if (my !== keyGen) return;
  const text = onWeb ? keyLink(key) : key;
  view.keyText = text; box.value = text;
  try { const q = qrcode(0, 'L'); q.addData(text, 'Byte'); q.make(); qrBox.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  catch { qrBox.innerHTML = '<span class="muted">A chave é grande demais para um código QR. Usa Copiar ou Partilhar' + (view.notes ? ', ou tira as notas' : '') + '.</span>'; }
}
async function readKey(text) {
  try { const inc = await KEY.decode(text, REG.courses); go('sync', { incoming: inc, notes: view.notes }); }
  catch (e) { go('sync', { err: e.message, pasted: text, notes: view.notes }); }
}
function mergeKey() {
  const rep = KEY.merge(G, view.incoming, id => blank(REG.courses[id].topics));
  if (C) openCourse(C.id); else { const first = Object.keys(view.incoming.courses)[0]; if (first) openCourse(first); }
  save();
  toast(`Feito: ${rep.added} pergunta(s) novas, ${rep.updated} atualizadas${rep.notes ? `, ${rep.notes} nota(s)` : ''}${rep.lessons ? `, ${rep.lessons} lição(ões) vistas` : ''}${rep.problems ? `, ${rep.problems} problema(s)-chave` : ''}${rep.builds ? `, ${rep.builds} diagrama(s)` : ''}.`);
  go(C ? 'home' : 'courses');
}

/* ---------- events ---------- */
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
  if (['unlockAll', 'testDate', 'note'].includes(a)) return;
  switch (a) {
    case 'home': case 'courses':
      // leaving a mock exam hands it in, so ask first: one stray tap must not end it
      if (ses && !ses.ended && ses.mode === 'exam' && view.name === 'quiz') { if (confirm('Sair entrega o exame tal como está. Entregar agora?')) finish(); return; }
      clearInterval(tick); ses = null; go(a); break;
    case 'sync': go('sync'); break;
    case 'theme': cycleTheme(); renderView(); break;
    case 'skip': skip(); break;
    case 'retrySkipped': { const ids = ses.results.filter(r => r.skipped).map(r => r.id); start('retry', { ids, examGrading: ses.mode === 'exam' || ses.examGrading }); if (ses) ses.title = 'Saltadas · com papel e caneta'; break; }
    case 'copyKey': if (view.keyText) copyText(view.keyText, 'keyBox'); break;
    case 'shareKey': if (view.keyText) navigator.share(onWeb ? { title: 'Estudo IST', text: 'O meu progresso no Estudo IST', url: view.keyText } : { title: 'Estudo IST', text: view.keyText }).catch(() => {}); break;
    case 'readKey': readKey(document.getElementById('pasteBox').value); break;
    case 'mergeKey': mergeKey(); break;
    case 'cancelKey': go('sync', { notes: view.notes }); break;
    case 'openC': if (openCourse(b.dataset.id)) { save(); go('home'); } break;
    case 'extra': start('extra', { extra: b.dataset.k }); break;
    case 'startReview': start(b.dataset.k); break;
    case 'openQ': opStart(b.dataset.k); break;
    case 'openShow': opKeepTxt(); view.shown = true; renderView(); break;
    case 'openSave': opSave(); break;
    case 'openBack': go(view.planKey ? 'home' : 'opens'); break;
    case 'examOpen': go('examreview', { d: +b.dataset.d }); break;
    case 'examOnly': view.miss = !!b.dataset.k; renderView(); break;
    case 'themeGo': themeStart(b.dataset.k, +b.dataset.d); break;
    case 'topic': { const k = b.dataset.k; const set = new Set(S.settings.topics); set.has(k) ? set.delete(k) : set.add(k); if (!partTopics().some(t => set.has(t))) { toast('Tem de ficar pelo menos um tema.'); return; } S.settings.topics = Object.keys(TOPICS).filter(t => set.has(t)); save(); renderView(); break; }
    case 'calcMode': S.settings.calcMode = b.dataset.k; setNoPaper(false); save(); renderView(); break;
    // the button shows "no calculations now", whichever turned it on; off turns both off
    case 'noPaper': if (noCalcNow()) { setNoPaper(false); if (S.settings.calcMode === 'theory') { S.settings.calcMode = 'all'; save(); } } else setNoPaper(true); renderView(); break;
    case 'part': S.settings.part = b.dataset.k; S.settings.topics = Object.keys(TOPICS); save(); renderView(); break;
    case 'skill': start('skill', { k: b.dataset.k }); break;
    case 'pastx': start('past', { key: b.dataset.k }); break;
    case 'pin': S.pins[b.dataset.k] = +b.dataset.v; save(); renderView(); break;
    case 'sheetAll': view.all = b.dataset.k === 'all'; renderView(); break;
    case 'print': window.print(); break;
    case 'cabExam': if (ses) { ses.cab = !ses.cab; renderView(); if (ses.cab) { const c = document.querySelector('.cab-exam'); if (c) c.scrollIntoView({ block: 'start' }); } } break;
    case 'level': { const n = +b.dataset.n; if (!unlocked(n)) { toast(`Bloqueado: precisas de ${Math.round(UNLOCK * 100)}% do nível ${n - 1} (ou ativa “Desbloquear todos”).`); return; } start('level', { level: n }); break; }
    case 'routeStop': start('route', { stop: b.dataset.k }); break;
    case 'mode': { const k = b.dataset.k; if (k === 'builds' || k === 'opens') { go(k); break; } if (k === 'route') { ses = null; go('routepick'); } else if (k === 'learn') go('learnpick'); else if (k === 'library') go('library'); else if (k === 'review') go('reviewpick'); else if (['ready', 'past', 'sheet', 'prob', 'formulas'].includes(k)) go(k); else start(k); break; }
    case 'learn': start('learn', { topic: b.dataset.k }); break;
    case 'library': go('library'); break;
    case 'read': go('reader', { id: b.dataset.id }); break;
    case 'practice': { const ids = BANK.filter(q => q.les === b.dataset.id).sort((x, y) => x.l - y.l).map(q => q.id); start('retry', { ids }); if (ses) ses.title = 'Praticar lição'; break; }
    case 'pbGo': pbStart(b.dataset.k); break;
    case 'planGo': planRun(+b.dataset.i, !!view.planMore); break;
    case 'rcGo': rcStart(b.dataset.k, b.dataset.m); break;
    case 'rcSkip': rcSkip(b.dataset.k); break;
    case 'rcShow': if (rc) { rc.shown = true; renderView(); } break;
    case 'rcNext': if (rc) rcNext(b.dataset.k); break;
    case 'planMore': view.planMore = true; renderView(); break;
    case 'minDay': S.settings.minDay = +b.dataset.k; save(); renderView(); break;
    case 'pbCheck': pbCheck(); break;
    case 'pbHint': pbHint(); break;
    case 'pbSign': pbSign(); break;
    case 'pbNext': pbAdvance(); break;
    case 'pbQuit': pb = null; go('prob'); break;
    case 'pbDone': pb = null; go('home'); break;
    case 'opt': choose(+b.dataset.oi); break;
    case 'confirm': if (ses && ses.picked.size) grade(); break;
    case 'next': next(); break;
    case 'quit': if (ses && ses.results.length) finish(); else { ses = null; S.sesCur = null; save(); go('home'); } break;
    case 'sesResume': sesResume(); break;
    case 'sesDrop': S.sesCur = null; save(); renderView(); break;
    case 'finish': finish(); break;
    case 'retryWrong': { const ids = ses.results.filter(r => !r.ok && !r.skipped).map(r => r.id); start('retry', { ids, examGrading: ses.mode === 'exam' || ses.examGrading }); break; }
    case 'bank': go('bank'); break;
    case 'notes': go('notes'); break;
    case 'import': doImport(document.getElementById('importBox').value); break;
    case 'example': go('bank', { draft: JSON.stringify((C.importHelp && C.importHelp.example) || { name: 'Exemplo', questions: [] }, null, 2) }); break;
    case 'copyPrompt': copyText(importPrompt(), 'promptBox'); break;
    case 'delPack': view.confirmDel = +b.dataset.i; renderView(); break;
    case 'delPackNo': view.confirmDel = null; renderView(); break;
    case 'delPackYes': { packs.splice(+b.dataset.i, 1); ls.set(LS_PACKS, packs); rebuildBank(); view.confirmDel = null; renderView(); break; }
    case 'reset': view.confirmReset = true; renderView(); break;
    case 'resetNo': view.confirmReset = false; renderView(); break;
    case 'resetYes': { const keep = S.settings; G.c[C.id] = blank(TOPICS); G.c[C.id].settings = keep; openCourse(C.id); save(); view.confirmReset = false; toast('Progresso apagado.'); renderView(); break; }
  }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id === 'includeNotes') { view.notes = t.checked; renderView(); return; }
  if (t.id === 'unlockAll') { S.settings.unlockAll = t.checked; save(); renderView(); }
  if (t.id === 'calcPad') { S.settings.calc = t.checked; save(); renderView(); if (t.checked) toast('A calculadora está no canto do ecrã.'); }
  if (t.id === 'testDate') { setTestDate(t.value); save(); renderView(); }
  if (t.id === 'importFile' && t.files && t.files[0]) { const r = new FileReader(); r.onload = () => doImport(String(r.result || '')); r.readAsText(t.files[0]); }
});
let noteTimer = null;
document.addEventListener('input', ev => { const t = ev.target; if (t.dataset && t.dataset.act === 'note') { S.notes[t.dataset.id] = t.value; clearTimeout(noteTimer); noteTimer = setTimeout(save, 700); } });
document.addEventListener('toggle', ev => { const d = ev.target; if (d.classList && d.classList.contains('cab-peek')) cabOpen = d.open ? d.dataset.k : (cabOpen === d.dataset.k ? '' : cabOpen); }, true);
document.addEventListener('keydown', ev => {
  if (ev.target.matches('textarea, input')) return;
  if (view.name === 'quiz' && ses) {
    const it = curItem(); const k = ev.key;
    if (/^[1-6]$/.test(k) && !ses.answered) { const pos = +k - 1; if (it.order[pos] !== undefined) { ev.preventDefault(); choose(it.order[pos]); } }
    else if ((k === 's' || k === 'S') && !ses.answered && !ev.ctrlKey && !ev.metaKey) { ev.preventDefault(); skip(); }
    else if (k === 'Enter') { ev.preventDefault(); if (!ses.answered && isMulti(BYID[it.id]) && ses.picked.size) grade(); else if (ses.answered) next(); }
  } else if ((view.name === 'lesson' || view.name === 'brief') && ev.key === 'Enter') { ev.preventDefault(); next(); }
});

if (G.cur && REG.courses[G.cur]) openCourse(G.cur); else view = { name: 'courses' };
renderView();
// opened from a progress link: show what it brings, then clean the address bar
function openKeyFromHash() {
  const linkKey = KEY.extract(location.hash); if (!linkKey) return;
  try { history.replaceState(null, '', location.pathname + location.search); } catch {}
  if (ses && !ses.ended) { clearInterval(tick); ses = null; }
  KEY.decode(linkKey, REG.courses).then(inc => go('sync', { incoming: inc, fromLink: true }), e => go('sync', { err: e.message, pasted: linkKey }));
}
openKeyFromHash();
window.addEventListener('hashchange', openKeyFromHash);   // link opened in a tab where the site was already open
})();
