import { seeLesson } from '../../app/learn.js';
import { curItem, next, ses } from '../../app/session.js';
import { LBYID } from '../../app/store.js';
import { onKey } from '../kit/actions.js';
import { steps } from '../kit/line.js';
import { btn, focus } from '../kit/page.js';
import { esc } from '../kit/text.js';
import { calcTool } from '../parts/calculator.js';
import { lessonBody } from '../parts/lesson.js';

export function LessonScreen() {
  const it = curItem(), L = LBYID[it.id], k = it.card || 0, n = it.cards || 1, ids = [...new Set(ses.items.filter(x => x.kind === 'lesson').map(x => x.id))], nx = ses.items[ses.i + 1];
  seeLesson(L, !k || k === n);
  // a lesson in cards shows its cards; a whole lesson, its place among the lessons of the round
  const [items, count] = n > 1 ? [steps(n, k - 1, true), `Cartão ${k} de ${n}`] : [steps(ids.length, ids.indexOf(L.id), true), ids.length > 1 ? `Lição ${ids.indexOf(L.id) + 1} de ${ids.length}` : ''];
  return focus({ items, count, tools: calcTool(), main: `<h1 class="lesson-t">${esc(L.title)}</h1><div class="lesson">${lessonBody(L, k)}</div>`,
    foot: `${btn(nx && nx.kind === 'q' ? 'Testar-me' : nx ? 'Continuar' : 'Acabar', 'next', {}, 'primary big', 'id="nextBtn"')}<span class="spacer"></span>${btn('Terminar', 'quit', {}, 'text')}` });
}
onKey('lesson', ev => { if (ev.key === 'Enter') { ev.preventDefault(); next(); } });
