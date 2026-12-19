import { BYID, C } from '../../app/store.js';
import { esc } from '../kit/text.js';

export const courseLabs = () => (C && C.labs) || [];
export function glabProblem(lab, v) {
  if (v.ex) { const x = (lab.examples || []).find(e => e.id === v.ex); if (x) return Object.assign({ title: x.label }, x, { p: Object.assign({}, x.p, v.opt) }); }
  const kind = lab.kinds.find(k => k.id === v.kind) || lab.kinds[0];
  const made = kind.make(GRAPH, GRAPH.rng(v.seed), v.opt || {});
  return Object.assign({ title: kind.label }, made, { p: Object.assign({}, made.p, v.opt) });
}
/* Links from lessons and questions: a lab maps lesson ids to { ex, kind } (lab.les). A lesson shows its example
   animated; a question on that lesson offers a fresh generated problem of that kind. Both open over the page. */
export function labLink(lesId) {
  for (const lab of courseLabs()) { const m = lab.les && lesId && lab.les[lesId]; if (m) return { lab, m }; }
  return null;
}
export function labLessonBtn(lesId) {
  const L = labLink(lesId); return L && L.m.ex ? `<button class="btn small anim-btn" data-gl="lesEx" data-les="${esc(lesId)}">${esc(L.lab.exBtn || 'Ver o exemplo animado')}</button>` : '';
}
export function labPracticeBtn(lesId) {
  const L = labLink(lesId); return L && L.m.kind ? `<button class="btn small anim-btn" data-gl="lesGo" data-les="${esc(lesId)}">${esc(L.lab.practiceBtn || 'Praticar com uma rede nova')}</button>` : '';
}
// A question's own problem in a lab (see the top of the file). Kept per question, in memory: whether the pad is
// open and its order, so a redraw of the question (after the answer) brings it back as it was.
const labPads = {};
const labOfQ = q => q && q.lab ? courseLabs().find(l => l.id === q.lab.id && l.mount && l.fromQuestion) || null : null;
export function labQPad(q) {
  const lab = labOfQ(q); if (!lab) return '';
  return `<div class="q-pad" data-id="${esc(q.id)}"${labPads[q.id] ? ' data-open="1"' : ''}><button class="btn small anim-btn" data-gl="qPad" data-id="${esc(q.id)}">${esc(lab.padBtn || 'Experimentar aqui')}</button></div>`;
}
export function labQPadOpen(box) {
  const q = BYID[box.dataset.id], lab = labOfQ(q); if (!lab) return;
  const P = lab.fromQuestion(q); if (!P) return;
  const st = labPads[q.id] || (labPads[q.id] = { order: null });
  box.innerHTML = ''; lab.mount(box, Object.assign({}, P, { order: st.order, onOrder: o => { st.order = o; } }));
  // the pad holds every line of the code: the plain copy above goes away while it is open
  const code = box.previousElementSibling; if (P.whole && code && code.matches('pre.codeblk')) code.hidden = true;
}
// after the question is drawn: reopen a pad that was open
export function labQPadRestore() { document.querySelectorAll('.q-pad[data-open]').forEach(labQPadOpen); }
