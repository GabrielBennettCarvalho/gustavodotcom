import { glyph } from './icons.js';
import { line } from './line.js';
import { esc } from './text.js';

/* The frames every screen uses: page() for the ones you browse, focus() for the ones you work in, and the buttons and rows
   inside them. Everything a click does is named in data-act (see actions.js). */
const attrs = d => Object.entries(d || {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
// kind: 'primary' (one per screen), '' (outlined), 'text'
export const btn = (label, act, data, kind = '', extra = '') => `<button type="button" class="btn ${kind}" data-act="${act}"${attrs(data)} ${extra}>${label}</button>`;
export const iconBtn = (icon, label, act, data) => `<button type="button" class="icon-btn" data-act="${act}"${attrs(data)} aria-label="${esc(label)}" title="${esc(label)}">${glyph(icon)}</button>`;
export const toolBtn = (label, act, data, pressed, icon) => `<button type="button" class="tool" data-act="${act}"${attrs(data)}${pressed === undefined ? '' : ` aria-pressed="${!!pressed}"`}>${icon ? glyph(icon) : ''}<span>${label}</span></button>`;
// back: [label, action, data]. lead: one short sentence. side: what sits at the right of the title
export const page = (title, body, { back, lead, side, cls = '' } = {}) => `<main class="page ${cls}"><div class="page-head">
  ${back ? `<button type="button" class="back no-print" data-act="${back[1]}"${attrs(back[2])}>${glyph('left')}${esc(back[0])}</button>` : ''}
  <div class="page-title"><h1>${title}</h1>${side ? `<div class="page-side">${side}</div>` : ''}</div>${lead ? `<p class="lead">${lead}</p>` : ''}</div>${body}</main>`;
// a row of a list: the whole row is the button. mark: a state of the line
export const row = ({ act, data, mark, title, sub, end }) => `<li><button type="button" class="row-btn" data-act="${act}"${attrs(data)}>${mark ? `<i class="dot ${mark}"></i>` : ''}<span class="row-main"><span class="row-t">${title}</span>${sub ? `<span class="row-s">${sub}</span>` : ''}</span>${end ? `<span class="row-e">${end}</span>` : ''}</button></li>`;
export const list = (items, cls = '') => `<ul class="rows ${cls}">${items.join('')}</ul>`;
export const section = (title, body, side = '') => `<section class="sec"><div class="sec-h"><h2>${title}</h2>${side}</div>${body}</section>`;
export const seg = (label, items) => `<div class="seg" role="group" aria-label="${esc(label)}">${items.map(x => `<button type="button" data-act="${x.act}"${attrs(x.data)} aria-pressed="${!!x.on}"${x.off ? ' disabled' : ''}>${x.label}</button>`).join('')}</div>`;
/* The way out, the line and the tools on top; what you are doing in the middle; the next step always in sight at the bottom.
   panel: something open at the side (the cheat sheet). */
export const focus = ({ out = 'home', outData, items, count = '', tools = '', main, foot = '', panel = '', cls = '' }) => `<div class="focus ${cls}${panel ? ' has-panel' : ''}">
  <header class="f-top">${iconBtn('close', 'Sair', out, outData)}${items ? line(items, count) : '<span class="line"></span>'}<span class="f-count">${count}</span><div class="f-tools">${tools}</div></header>
  <div class="f-body"><main class="f-main">${main}</main>${panel ? `<aside class="f-panel">${panel}</aside>` : ''}</div>
  ${foot ? `<footer class="f-foot"><div class="f-row">${foot}</div></footer>` : ''}</div>`;
