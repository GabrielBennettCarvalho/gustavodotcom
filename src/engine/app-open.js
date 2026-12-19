/* ---------- OPEN QUESTIONS ("Perguntas abertas") ----------
   Written answers, for exams that have them. The student answers here or on paper, opens the worked answer and ticks what
   theirs has, point by point, the way it would be marked. Generic: a course only supplies STUDY.opens(id, [{
     id, t (topic), skill, title, src, pts (points in the exam), min (minutes), calc, paper (it asks for a drawing),
     q (statement), tbl: { h: [head], r: [[cells]] }, d (diagram), rub: [what is marked], m (worked answer), dm (its diagram) }]).
   In the plan, one a day at most: the open question of a type comes once that type is ready. Done with OP_PASS of the
   points, and it stays done: looking at it again never takes it back. Below that it comes back on another day.
   S.open = { id: { d: when, ok: points had, of, tk: the points ticked, txt: the answer written here } }. The progress key
   carries when and how many points (op); the text and which points stay on this device. */
const OP_PASS = 0.6;
const opAll = () => C.opens || [];
const opList = () => { const pt = partTopics(), K = Object.keys(TOPICS); return opAll().filter(o => pt.includes(o.t)).sort((a, b) => K.indexOf(a.t) - K.indexOf(b.t)); };   // in the course's order
const opById = id => opAll().find(o => o.id === id);
const opRec = o => (S.open || {})[o.id];
const opDone = o => { const r = opRec(o); return !!(r && r.d && r.ok >= Math.ceil(r.of * OP_PASS)); };
const opDue = o => { const r = opRec(o); return !opDone(o) && !(r && r.d && daysSince(r.d) === 0); };
const opMin = o => o.min || 8;
// for the plan: the next one whose type is ready, unless one was done today (np: without calculations; without paper, no drawing either)
function opTask(np) {
  if (planToday().did.some(k => k.startsWith('open:'))) return null;
  const o = opList().filter(x => opDue(x) && !(np && x.calc) && !(x.paper && noPaper()) && (!SKBYID[x.skill] || readiness(x.skill).state === 'ready'))[0];
  return o ? { key: 'open:' + o.id, kind: 'open', id: o.id, label: `Pergunta aberta: ${o.title}`, why: 'Respondes por escrito, como no exame, e corriges com a resolução.', min: opMin(o), fq: 0, fl: 0 } : null;
}
// minutes still ahead, for the pace
const opLeft = () => opList().filter(o => !opDone(o)).reduce((a, o) => a + opMin(o), 0);

const opTbl = t => t ? `<div class="tbl-wrap"><table><thead><tr>${t.h.map((x, i) => `<th${i ? ' class="num"' : ''}>${esc(x)}</th>`).join('')}</tr></thead><tbody>${t.r.map(r => `<tr>${r.map((x, i) => `<td${i ? ' class="num"' : ''}>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
function OpenList() {
  const L = opList(), done = L.filter(opDone).length, next = L.find(o => opDue(o));
  return `<div class="qhead"><button class="btn small" data-act="home" aria-label="Voltar ao início">←</button><span class="eyebrow">Perguntas abertas</span><span class="spacer"></span><span class="mono muted">${done}/${L.length} feitas</span></div>
    <p class="muted" style="margin-bottom:14px">Respondes por escrito, aqui ou no papel. Depois vês a resolução e marcas o que a tua resposta tinha.</p>
    <div class="lesson-list">${L.map(o => { const r = opRec(o), T = TOPICS[o.t];
      return `<button class="lesson-item" style="--c:${T.c}" data-act="openQ" data-k="${esc(o.id)}"><span class="sw"></span><span class="lt">${esc(o.title)}<span class="muted" style="font-weight:400;font-size:12.5px;display:block">${esc(T.short)}${o.src ? `, ${esc(o.src)}` : ''}${o.calc ? ', com contas' : o.paper ? ', com desenho' : ''}</span></span><span class="lc">${r && r.d ? `${opDone(o) ? '✓ ' : ''}${r.ok}/${r.of} pontos` : o === next ? 'A seguir' : 'Por fazer'}</span></button>`; }).join('')}</div>`;
}
function OpenScreen() {
  const o = opById(view.id); if (!o) return OpenList();
  const T = TOPICS[o.t], s = SKBYID[o.skill], r = opRec(o), shown_ = !!view.shown, tick = view.tick || [], n = tick.length;
  return `<div class="qhead"><button class="btn small" data-act="openBack" aria-label="Voltar">←</button><span class="badge" style="--c:${T.c}"><span class="sw"></span>${esc(T.short)}</span><span class="badge">${String(o.pts).replace('.', ',')} ${o.pts === 1 ? 'valor' : 'valores'}</span><span class="spacer"></span><span class="mono muted">cerca de ${opMin(o)} min</span></div>
    <article class="card open-q"><span class="eyebrow">${esc(o.src || 'Pergunta aberta')}</span><h2 style="margin:6px 0 10px">${esc(o.title)}</h2>
      <p class="qtext">${md(o.q)}</p>${opTbl(o.tbl)}${o.d ? `<div class="diagram">${renderD(o.d)}</div>` : ''}
      <label class="eyebrow" for="openTxt" style="display:block;margin-top:16px">A tua resposta</label>
      <textarea id="openTxt" rows="6" placeholder="Escreve aqui, ou responde no papel." ${shown_ ? 'readonly' : ''}>${esc((r && r.txt) || '')}</textarea>
      ${shown_ ? `<div class="open-sol"><h3>Resolução</h3><div class="explain">${md(o.m)}</div>${o.dm ? `<div class="diagram">${renderD(o.dm)}</div>` : ''}
        <fieldset class="open-rub"><legend>O que é que a tua resposta tinha?</legend>${o.rub.map((x, i) => `<label class="toggle"><input type="checkbox" data-open-tick="${i}" ${tick.includes(i) ? 'checked' : ''}> <span>${md(x)}</span></label>`).join('')}</fieldset>
        ${s ? `<details class="lesson-peek"><summary>Teoria: ${esc(s.label)}</summary><div class="lbody lesson">${(s.les || []).filter(l => LBYID[l]).map(l => `<h3>${esc(LBYID[l].title)}</h3>${lessonBody(LBYID[l])}`).join('')}</div></details>` : ''}</div>
        <div class="qfoot"><button class="btn primary" data-act="openSave" id="openSaveBtn">Guardar: ${n} de ${o.rub.length} pontos</button><button class="btn ghost" data-act="openBack">Sair sem guardar</button></div>`
    : `<div class="qfoot"><button class="btn primary" data-act="openShow">Ver a resolução</button></div>`}
    </article>`;
}
function opKeepTxt() {
  const el = document.getElementById('openTxt'), o = opById(view.id); if (!el || !o || view.shown) return;
  if (!S.open) S.open = {}; const r = S.open[o.id]; if (!r && !el.value.trim()) return;
  S.open[o.id] = Object.assign({ ok: 0, of: o.rub.length }, r, { txt: el.value.slice(0, 4000) }); save();
}
function opStart(id, planKey) { ses = null; go('open', { id, planKey: planKey || null, shown: false, tick: opDone(opById(id)) ? (opRec(opById(id)).tk || []) : [], t0: Date.now() }); }   // one already done opens with its points ticked
function opSave() {
  const o = opById(view.id); if (!o) return; if (!S.open) S.open = {};
  const was = S.open[o.id], tk = view.tick || [], keep = opDone(o) && was.of === o.rub.length && was.ok > tk.length;   // the best result stays
  S.open[o.id] = Object.assign({}, was, { d: Date.now(), of: o.rub.length }, keep ? {} : { ok: tk.length, tk });
  planLog('open:' + o.id, Date.now() - view.t0, 2, 0, true); save();
  const k = view.planKey, ok = opDone(o); go(k ? 'home' : 'opens'); toast(ok ? 'Guardado. Esta já está.' : 'Guardado. Volta noutro dia, para a fazeres outra vez.');
}
document.addEventListener('input', ev => { if (ev.target && ev.target.id === 'openTxt') opKeepTxt(); });
// ticking a point changes only the count on the button, so the screen never jumps
document.addEventListener('change', ev => { const i = ev.target && ev.target.dataset && ev.target.dataset.openTick; if (i === undefined || view.name !== 'open') return;
  const t = new Set(view.tick || []); ev.target.checked ? t.add(+i) : t.delete(+i); view.tick = [...t];
  const b = document.getElementById('openSaveBtn'), o = opById(view.id); if (b && o) b.textContent = `Guardar: ${t.size} de ${o.rub.length} pontos`; });
