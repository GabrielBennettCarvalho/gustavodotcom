import { isReserved } from '../../domain/questions.js';
import { seeLesson } from '../../app/learn.js';
import { go, renderView, view } from '../../app/navigation.js';
import { start } from '../../app/session.js';
import { BANK, LBYID, LESSONS, S, TOPICS } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { btn, page } from '../kit/page.js';
import { esc } from '../kit/text.js';
import { lessonBody } from '../parts/lesson.js';

// a lesson read on its own, from Matéria
export function Reader() {
  const L = LBYID[view.id], sib = LESSONS.filter(l => l.t === L.t), i = sib.indexOf(L), nq = BANK.filter(q => q.les === L.id && !isReserved(q)).length, side = (x, t) => x ? btn(t, 'read', { id: x.id }, 'text') : '';
  return page(esc(L.title), `<div class="lesson">${lessonBody(L)}</div><div class="do">${nq ? btn(`Praticar (${nq})`, 'practice', { id: L.id }, 'primary big') : ''}${(S.seenL || {})[L.id] ? '' : btn('Marcar como lida', 'readDone', { id: L.id }, 'text')}${side(sib[i - 1], 'Anterior')}${side(sib[i + 1], 'Seguinte')}</div>`, { back: [esc(TOPICS[L.t].short), 'topicOf', { k: L.t }], cls: 'read' });
}
on({
  readDone(d) { seeLesson(LBYID[d.id], true); renderView(); },
  read: d => go('reader', { id: d.id }), topicOf: d => go('matter', { t: d.k }),
  practice(d) { start('retry', { ids: BANK.filter(q => q.les === d.id && !isReserved(q)).sort((a, b) => a.l - b.l).map(q => q.id), title: LBYID[d.id].title }); },
});
