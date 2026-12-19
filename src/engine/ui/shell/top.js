import { examReviewPool, reviewPool } from '../../app/catalog.js';
import { go, renderView, view } from '../../app/navigation.js';
import { dropSession, finish, ses } from '../../app/session.js';
import { C } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { glyph } from '../kit/icons.js';
import { iconBtn } from '../kit/page.js';
import { esc } from '../kit/text.js';
import { isDark, setTheme } from '../kit/theme.js';
import { calcTool } from '../parts/calculator.js';

/* The bar on top of every screen you browse: the course, its four sections and the settings. On a phone the sections go to
   the bottom of the screen. The screens you work in have their own frame (kit/page.js, focus) and no bar. */
const TABS = [['home', 'Hoje', 'today'], ['matter', 'Matéria', 'book'], ['exam', 'Exame', 'exam'], ['review', 'Revisão', 'loop']];
const SECTION = { reader: 'matter', formulas: 'matter', routepick: 'matter', glab: 'matter', past: 'exam', sheet: 'exam', prob: 'exam', opens: 'exam', builds: 'exam', examreview: 'review', notes: 'review', results: 'home' };
const MARK = `<svg class="mark" viewBox="0 0 26 26" width="24" height="24" fill="none" aria-hidden="true"><path d="M13 2L24 13L13 24L2 13Z" stroke="currentColor" stroke-width="2"/><path class="mark-in" d="M13 8L18 13L13 18L8 13Z"/></svg>`;
export function Top() {
  const inC = C && !['courses', 'sync'].includes(view.name), at = SECTION[view.name] || view.name, n = inC ? reviewPool().length + examReviewPool().length : 0;
  const dark = isDark(), themeBtn = iconBtn(dark ? 'sun' : 'moon', dark ? 'Tema claro' : 'Tema escuro', 'theme');
  const tab = ([k, t, ic]) => `<button type="button" class="tab" data-act="tab" data-k="${k}" ${at === k ? 'aria-current="page"' : ''}>${glyph(ic)}<span>${t}${k === 'review' && n ? ` <b class="count">${n}</b>` : ''}</span></button>`;
  return `<header class="top"><button type="button" class="brand" data-act="courses" aria-label="${inC ? `${esc(C.code)}, trocar de cadeira` : 'Cadeiras'}">${MARK}<b>${inC ? esc(C.code) : 'Estudo IST'}</b>${inC ? glyph('down') : ''}</button>
    ${inC ? `<nav class="tabs" aria-label="Secções">${TABS.map(tab).join('')}</nav>` : '<span class="spacer"></span>'}
    <div class="top-do">${inC ? calcTool(true) : ''}${themeBtn}${inC ? iconBtn('gear', 'Definições', 'view', { v: 'settings' }) : iconBtn('swap', 'Passar para outro dispositivo', 'sync')}</div></header>`;
}
// leaving a mock exam hands it in, so ask first: one stray tap must not end it
function leave(to) {
  if (ses && !ses.ended && ses.mode === 'exam' && view.name === 'quiz') { if (confirm('Sair entrega o exame como está. Entregar?')) finish(); return; }
  dropSession(); go(to);
}
on({ home: () => leave('home'), courses: () => leave('courses'), tab: d => leave(d.k), theme() { setTheme(isDark() ? 'light' : 'dark'); renderView(); } });
