import { BYID, S } from '../../app/store.js';
import { page } from '../kit/page.js';
import { noteMd } from '../kit/text.js';
import { solved } from '../parts/question.js';

export function Notes() {
  const ids = Object.keys(S.notes).filter(k => S.notes[k] && BYID[k]);
  return page('As minhas notas', ids.length ? `<ul class="rows">${ids.map(id => solved(BYID[id], `<p class="my-note">${noteMd(S.notes[id])}</p>`)).join('')}</ul>` : '<p class="lead">Ainda não tens notas. Podes escrevê-las depois de responder a uma pergunta.</p>', { back: ['Revisão', 'tab', { k: 'review' }], cls: 'narrow' });
}
