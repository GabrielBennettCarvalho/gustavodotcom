/* ---------- MOCK EXAMS: which questions, the ones already done, and the themes to review ----------
   - Choice (examSpread): reserved questions, spread over the exam problem types. One per type, the types that came up
     in more past exams first, then a second round, so one mock exam never asks the same thing four times.
   - Done (S.exams, newest last, EX_KEEP at most): the whole exam is kept, as it was asked, to be read again question by
     question. Local only, like S.sessions: it is not in the progress key.
     { d: end time, part, n, g: grade, r: grade without the penalty, ms, q: [[id, option order, picked, state]] }
     state: EX_KO wrong, EX_OK right, EX_BLANK left blank, EX_LATE never reached (time ran out or handed in early),
     EX_HALF worth half (a course with partial credit).
   - Themes: a mistake rarely comes alone, so each one sends its whole theme to review: the theory (the lesson of the
     mistake first) and questions of the theme other than the ones of the exam. Those come back apart, in "Erros de exame",
     the wrong ones and the ones left blank.
     A theme is the question's exam type ('k:<skill>') or, without one, the topic of its lesson ('t:<topic>').
     It is open while the last mock exam that asked it has a mistake in it and it was not reviewed since (S.themes[key]).
     Reviewed without calculations ("Sem papel", "Só teoria") a theme that has some is only half done (S.themes[key + ':np']):
     it leaves the plan until there is paper, and then comes back with just its calculations. */
const EX_KEEP = 12, EX_KO = 0, EX_OK = 1, EX_BLANK = 2, EX_LATE = 3, EX_HALF = 4;
const TH_LES = 3, TH_Q = 5, TH_SHOW = 4;   // lessons and questions in one theme session; themes listed before "ver mais"

const themeOf = q => { const k = skillOf(q); if (k && SKBYID[k]) return 'k:' + k; const L = LBYID[q.les]; return 't:' + (L && TOPICS[L.t] ? L.t : q.t); };
const themeSkill = key => key.startsWith('k:') ? SKBYID[key.slice(2)] : null;
const themeTopic = key => { const s = themeSkill(key); return s ? s.t : key.slice(2); };
const themeName = key => { const s = themeSkill(key), T = TOPICS[themeTopic(key)]; return s ? s.label : T ? T.label || T.short : ''; };

// n questions spread over the types: a random order where a type seen in more past exams tends to come first
function examSpread(qs, n) {
  if (!SKILLS.length) return shuffle(qs).slice(0, n);
  const by = {}; shuffle(qs).forEach(q => { const k = themeOf(q); (by[k] = by[k] || []).push(q); });
  const w = k => { const s = themeSkill(k); return Math.max(1, ((s && s.seen) || []).length); };
  const order = Object.keys(by).map(k => [-Math.log(1 - Math.random()) / w(k), k]).sort((a, b) => a[0] - b[0]).map(x => by[x[1]]);
  const out = []; for (let r = 0; out.length < n && order.some(a => a[r]); r++) order.forEach(a => { if (a[r] && out.length < n) out.push(a[r]); });
  return out;
}

/* ---------- partial credit (exam: { partial: true, heavy: n }) ----------
   As in IEco's exams: full marks for all the right options and only those; half when some right one was picked but not
   exactly that; zero with only wrong ones, or with every option picked when not all are right. The first `heavy`
   questions are worth double. Contradictory choices (zero in the real exam) can't be told apart here. */
const isMulti = q => Array.isArray(q.a) || !!(ses && ses.mode === 'exam' && examCfg().partial);
const isHalf = r => { if (r.ok || r.skipped) return false; const q = BYID[r.id], right = Array.isArray(q.a) ? q.a : [q.a], p = r.picked || [];
  return p.length < q.o.length && p.some(oi => right.includes(oi)); };
function examPartial(items, results) {
  const X = examCfg(), w = i => i < (X.heavy || 0) ? 2 : 1; let pts = 0, max = 0;
  items.forEach((it, i) => { const r = results.find(y => y.item === it); max += w(i); if (r) pts += w(i) * (r.ok ? 1 : isHalf(r) ? .5 : 0); });
  return max ? Math.round(pts / max * 200) / 10 : 0;
}

/* ---------- keeping a finished mock exam ---------- */
// asked in an exam that is kept: its page shows the answers, so these are not new any more, even if left blank or never reached
const examAsked = () => new Set((S.exams || []).flatMap(rec => rec.q.map(x => x[0])));
function examKeep() {
  if (!ses.results.length) return;   // handed in without a look: nothing to review, and its questions stay new
  ses.results.filter(r => r.skipped).forEach(r => { const s = st(r.id); s.ew++; s.eb = 0; s.last = Date.now(); });   // a blank goes to "Erros de exame" too
  const rec = { d: Date.now(), part: S.settings.part, n: ses.items.length, g: ses.grade, r: ses.rawGrade, ms: Date.now() - ses.startedAt,
    q: ses.items.map(it => { const r = ses.results.find(x => x.item === it); return [it.id, it.order, r ? r.picked || [] : [], !r ? EX_LATE : r.skipped ? EX_BLANK : r.ok ? EX_OK : examCfg().partial && isHalf(r) ? EX_HALF : EX_KO]; }) };
  S.exams = [...(S.exams || []), rec].slice(-EX_KEEP);
  ses.rec = rec.d;
}
// an exam by its end time; questions that no longer exist (a removed pack) are left out
const examRec = d => (S.exams || []).find(x => x.d === d) || null;
const examQs = rec => rec.q.filter(x => BYID[x[0]]);
const examCount = (rec, s) => rec.q.filter(x => x[3] === s).length;
const examDate = d => new Date(d).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' }) + ', ' + new Date(d).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
const examPartName = rec => { const p = (C.parts || []).find(x => x.id === rec.part); return p ? p.label : ''; };

/* ---------- themes ---------- */
// the themes of one exam with a mistake or a blank: [{ key, miss, n, les: lessons of the mistakes }], the heaviest first
function examThemes(rec) {
  const by = {};
  examQs(rec).forEach(([id, , , s]) => { if (s === EX_LATE) return; const q = BYID[id], key = themeOf(q), x = by[key] = by[key] || { key, d: rec.d, miss: 0, n: 0, les: [], ids: [] };
    x.n++; x.ids.push(id); if (s !== EX_OK) { x.miss++; if (q.les && LBYID[q.les] && !x.les.includes(q.les)) x.les.push(q.les); } });
  const w = x => { const s = themeSkill(x.key); return x.miss * Math.max(1, ((s && s.seen) || []).length); };
  return Object.values(by).filter(x => x.miss && (themeLes(x).length || themePool(x).length)).sort((a, b) => w(b) - w(a));
}
// C.typesLate: the course got its exam types after people had done mock exams in it, and their reviews are under the topic
const themeDone = (key, d) => { const M = S.themes || {}; if ((M[key] || 0) > d) return true;
  if (!C.typesLate || !key.startsWith('k:')) return false;
  const np = key.endsWith(':np') ? ':np' : '', t = themeTopic(np ? key.slice(0, -3) : key); return (M['t:' + t + np] || 0) > d; };
const themeHalf = (key, d) => !themeDone(key, d) && themeDone(key + ':np', d);   // only the calculations are left
// the plan's name for a session: the exam in it, so a theme missed again the same day is a new task
const themeKey = x => `theme:${x.key}:${x.d}${noCalcNow() ? ':np' : ''}`;
// a session that reached its end. Its plan key says which exam, and whether it was made without calculations: then the theme
// stays half done if it has any to do (with none left, it would come back empty)
function themeFinish() {
  const m = String(ses.planKey).match(/:(\d+)(:np)?$/) || [], rec = examRec(+m[1]), x = m[2] && rec && examThemes(rec).find(y => y.key === ses.theme);
  const half = !!x && withPaper(() => themePool(x).some(q => q.calc));
  if (!S.themes) S.themes = {}; S.themes[ses.theme + (half ? ':np' : '')] = Date.now();
}
// what is still to review, over the exams kept: only the last exam that asked a theme counts for it
function openThemes() {
  const pt = partTopics(), seen = new Set(), out = [];
  [...(S.exams || [])].reverse().forEach(rec => {
    examThemes(rec).forEach(x => { if (!seen.has(x.key) && !themeDone(x.key, rec.d) && !(noCalcNow() && themeHalf(x.key, rec.d)) && pt.includes(themeTopic(x.key)) && TOPICS[themeTopic(x.key)]) out.push(x); });
    examQs(rec).forEach(x => { if (x[3] !== EX_LATE) seen.add(themeOf(BYID[x[0]])); });
  });
  return out;
}
// the lessons of a theme session: the ones of the mistakes, then the rest of the type; and the questions it can use
const themeLes = x => { const s = themeSkill(x.key); return [...new Set([...x.les, ...((s && s.les) || [])])].filter(id => LBYID[id]).slice(0, TH_LES).sort((a, b) => LESSONS.indexOf(LBYID[a]) - LESSONS.indexOf(LBYID[b])); };
function themePool(x) {
  const s = themeSkill(x.key), les = themeLes(x);
  const qs = s ? skillQs(s.id) : basePool().filter(q => themeOf(q) === x.key && (!les.length || les.includes(q.les)));
  // a step of a long problem stays with its problem
  return qs.filter(q => shown(q) && !q.ch && !x.ids.includes(q.id) && (!themeHalf(x.key, x.d) || q.calc));
}
function themeItems(x) {
  const items = themeHalf(x.key, x.d) ? [] : themeLes(x).flatMap(id => learnItems(LBYID[id])).filter(it => it.kind !== 'q' || (shown(BYID[it.id]) && !x.ids.includes(it.id)));
  const used = new Set(items.filter(it => it.kind === 'q').map(it => it.id));
  return items.concat(pick(themePool(x).filter(q => !used.has(q.id)), TH_Q).sort((a, b) => a.l - b.l).map(makeItem));
}
// for the plan: reading and questions, in seconds
const themeWork = x => { const w = lesSec(themeHalf(x.key, x.d) ? [] : themeLes(x)); return { fl: w.fl, fq: w.fq + qSec(themePool(x).slice(0, TH_Q)) }; };
const themeWhy = x => themeHalf(x.key, x.d) ? 'Já viste a teoria. Faltam as contas.' : `Por acertar no exame simulado: ${x.miss} de ${x.n}.`;
function themeStart(key, d) {
  const rec = d && examRec(d), x = (rec ? examThemes(rec) : openThemes()).find(t => t.key === key);
  if (!x) { toast('Este tema já não está por rever.'); return; }
  const planKey = themeKey(x), K = sesSaved(); if (K && K.planKey === planKey) { sesResume(); return; }   // left half way: never start it over
  start('theme', { theme: x, planKey });
}

/* ---------- screens ---------- */
// The themes of an exam, as rows: what was missed, the summary of the type folded, and the button to review it
function ThemeList(rec, quiet) {   // quiet: the screen already has its main button
  const T = examThemes(rec); if (!T.length) return '';
  const todo = T.filter(x => !themeDone(x.key, rec.d)), first = todo[0], rows = [...todo, ...T.filter(x => themeDone(x.key, rec.d))];
  const row = x => { const s = themeSkill(x.key), done = themeDone(x.key, rec.d), half = themeHalf(x.key, rec.d), nl = half ? 0 : themeLes(x).length;
    return `<div class="theme${done ? ' done' : ''}" style="--c:${TOPICS[themeTopic(x.key)].c}"><div class="th-top"><div class="sk-main"><b>${esc(themeName(x.key))}</b><span class="sk-meta">por acertar: ${x.miss} de ${x.n}${s && (s.seen || []).length ? ` · saiu em ${s.seen.length} exame${s.seen.length === 1 ? '' : 's'}` : ''}${half ? ' · teoria vista, faltam as contas' : nl ? ` · ${nL(nl)} e outras perguntas` : ''}</span></div>
      ${done ? '<span class="th-ok">✓ revisto</span>' : ''}<button class="btn small${x === first && !quiet ? ' primary' : ''}" data-act="themeGo" data-k="${esc(x.key)}" data-d="${rec.d}">${done ? 'Rever outra vez' : 'Rever tema'}</button></div>
      ${s && s.sheet ? `<details class="th-sum"><summary>Resumo do tema</summary><div class="lesson">${fxify(s.sheet)}</div></details>` : ''}</div>`; };
  return `<div class="section"><div class="section-h"><h2>Temas para rever</h2></div>
    <p class="muted" style="font-size:13.5px;margin:0">Cada um traz a teoria do tema todo e outras perguntas sobre ele, não só a que falhaste. Estão pela ordem que mais pesa no exame.</p>
    <div class="skill-list">${rows.slice(0, TH_SHOW).map(row).join('')}</div>
    ${rows.length > TH_SHOW ? `<details class="th-more"><summary>Ver mais ${rows.length - TH_SHOW === 1 ? '1 tema' : `${rows.length - TH_SHOW} temas`}</summary><div class="skill-list">${rows.slice(TH_SHOW).map(row).join('')}</div></details>` : ''}</div>`;
}
// The exams already done, newest first (inside Revisão)
function ExamHistory() {
  const E = [...(S.exams || [])].reverse(); if (!E.length) return '';
  return `<div class="section"><div class="section-h"><h2>Exames simulados feitos</h2></div><div class="lesson-list">${E.map(rec => { const c = s => examCount(rec, s), nb = c(EX_BLANK) + c(EX_LATE);
    return `<button class="lesson-item" style="--c:var(--accent)" data-act="examOpen" data-d="${rec.d}"><span class="sw"></span><span class="lt">${examDate(rec.d)}<span class="muted" style="font-weight:400;font-size:12.5px;display:block">${examPartName(rec) ? `${esc(examPartName(rec))} · ` : ''}${c(EX_OK)} certas, ${c(EX_HALF) ? `${c(EX_HALF)} a metade, ` : ''}${c(EX_KO)} erradas, ${nb} em branco</span></span><span class="lc">${rec.g.toFixed(1)} / 20</span></button>`; }).join('')}</div></div>`;
}
// One exam, whole: every question as it was asked, the student's answer, the right one and why
const EX_TAG = { [EX_HALF]: ['hf', 'Metade'], [EX_KO]: ['ko', 'Errada'], [EX_OK]: ['ok', 'Certa'], [EX_BLANK]: ['bl', 'Em branco'], [EX_LATE]: ['bl', 'Não chegaste a ela'] };
function ExamReview() {
  const rec = examRec(view.d); if (!rec) return ReviewPick();
  const all = rec.q.map((x, i) => ({ x, i })).filter(o => BYID[o.x[0]]), miss = all.filter(o => o.x[3] !== EX_OK), only = !!view.miss && miss.length;
  const card = ({ x: [id, order, picked, s], i }) => { const q = BYID[id], T = TOPICS[q.t], L = q.les && LBYID[q.les], right = Array.isArray(q.a) ? q.a : [q.a], tag = EX_TAG[s], key = themeOf(q);
    const opts = order.filter(oi => q.o[oi] !== undefined).map((oi, pos) => { const mine = picked.includes(oi), ok = right.includes(oi);
      return `<li class="opt ${ok ? 'right' : mine ? 'wrong' : ''}"><span class="k">${pos + 1}</span><span class="txt">${md(q.o[oi])}${mine || ok ? `<span class="ex-mine">${mine ? ok ? 'A tua resposta, certa' : 'A tua resposta' : 'Resposta certa'}</span>` : ''}</span></li>`; }).join('');
    const why = picked.filter(oi => !right.includes(oi) && q.w && q.w[oi]).map(oi => `<p class="why-wrong"><b>Porque não “${md(q.o[oi])}”:</b> ${md(q.w[oi])}</p>`).join('');
    return `<article class="card ex-q ${tag[0]}"><div class="row"><span class="mono muted">${i + 1}/${rec.n}</span><span class="badge" style="--c:${T.c}"><span class="sw"></span>${esc(themeSkill(key) ? TOPICS[themeTopic(key)].short : T.short)}</span><span class="spacer"></span><span class="ex-tag">${tag[1]}</span></div>
      <p class="qtext">${md(q.q)}</p>
      ${q.ctx && LBYID[q.ctx] ? `<details class="lesson-peek"><summary>Ler o caso: ${esc(LBYID[q.ctx].title)}</summary><div class="lbody lesson">${lessonBody(LBYID[q.ctx])}</div></details>` : ''}
      ${q.code ? codeBlock(q.code) : ''}${q.d ? `<div class="diagram">${renderD(q.d)}</div>` : ''}
      <ul class="opts">${opts}</ul>
      <p class="explain">${md(q.e)}</p>${why}
      ${L ? `<details class="lesson-peek"><summary>Teoria: ${esc(L.title)}</summary><div class="lbody lesson">${lessonBody(L, q.card)}</div></details>` : ''}</article>`; };
  return `<div class="qhead"><button class="btn small" data-act="mode" data-k="review" aria-label="Voltar à Revisão">←</button><span class="eyebrow">Exame simulado · ${examDate(rec.d)}</span></div>
    <article class="card stack"><div><div class="score-big">${rec.g.toFixed(1)}</div><p class="muted">valores em 20 · ${examCount(rec, EX_OK)} certas em ${rec.n}${rec.r > rec.g ? ` · sem o desconto dos erros: ${rec.r.toFixed(1)}` : ''}</p></div></article>
    ${ThemeList(rec)}
    <div class="section"><div class="section-h"><h2>O exame todo</h2><span class="spacer"></span>${miss.length && miss.length < all.length ? `<span class="seg" role="group" aria-label="Que perguntas mostrar"><button data-act="examOnly" data-k="" aria-pressed="${!only}">Todas <span class="mono">${all.length}</span></button><button data-act="examOnly" data-k="1" aria-pressed="${!!only}">Por acertar <span class="mono">${miss.length}</span></button></span>` : ''}</div>
    ${(only ? miss : all).map(card).join('')}</div>`;
}
