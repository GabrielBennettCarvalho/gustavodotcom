import { lessonCards } from '../../domain/questions.js';
import { fxify, md, renderD } from '../kit/text.js';
import { bdLessonBtn } from './builder.js';
import { labLessonBtn } from './labs.js';

// k: only card k of the lesson (the diagram and the key line belong to the last card)
export function lessonBody(L, k) { const cs = lessonCards(L), one = k && cs.length > 1 && cs[k - 1] !== undefined, last = !one || k === cs.length;
  const h = one ? cs[k - 1] : (L.html || ''), body = L.trusted ? fxify(h) : md(h);
  return `${body}${L.d && last ? `<div class="diagram">${renderD(L.d)}</div>` : ''}${L.key && last ? `<p class="key">${L.trusted ? fxify(L.key) : md(L.key)}</p>` : ''}${last ? labLessonBtn(L.id) + bdLessonBtn(L.id) : ''}`; }
