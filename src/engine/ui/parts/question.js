import { codeBlock, esc, md, renderD } from '../kit/text.js';
import { lessonBody } from './lesson.js';

// Pieces of a question used by several screens
export const media = q => `${q.code ? codeBlock(q.code) : ''}${q.d ? `<div class="diagram">${renderD(q.d)}</div>` : ''}`;
export const theory = (L, card, open, label = 'Teoria') => L ? `<details class="fold" ${open ? 'open' : ''}><summary>${label}: ${esc(L.title)}</summary><div class="lesson">${lessonBody(L, card)}</div></details>` : '';
// a question with its answer, outside a round: in the results and in the notes
export const solved = (q, extra = '') => `<li class="solved"><p class="solved-q">${md(q.q)}</p>${media(q)}<p class="solved-a">${[].concat(q.a).map(i => md(q.o[i])).join('; ')}</p><p class="solved-e">${md(q.e)}</p>${extra}</li>`;
