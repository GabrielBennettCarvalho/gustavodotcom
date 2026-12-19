import { renderView, toast, view } from '../../app/navigation.js';
import { hasCalc, partTopics } from '../../app/scope.js';
import { BANK, C, resetCourse, S, save, TOPICS } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { btn, list, page, plural, row, section, seg } from '../kit/page.js';
import { esc } from '../kit/text.js';
import { setTheme, theme } from '../kit/theme.js';

export function Settings() {
  const check = (id, yes, label) => `<label class="check"><input type="checkbox" id="${id}" ${yes ? 'checked' : ''}> ${label}</label>`, code = esc(C.code);
  return page('Definições', `
    ${section('Aspeto', seg('Aspeto', [['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']].map(([k, l]) => ({ act: 'themeSet', data: { k }, label: l, on: theme === k }))))}
    ${section('Temas incluídos', `<div class="chips">${partTopics().map(k => `<button type="button" class="chip" data-act="topic" data-k="${k}" aria-pressed="${S.settings.topics.includes(k)}">${esc(TOPICS[k].short)}</button>`).join('')}</div>`)}
    ${section('Estudo', check('unlockAll', S.settings.unlockAll, 'Desbloquear todos os níveis') + check('calcPad', S.settings.calc ?? hasCalc(), 'Calculadora'))}
    ${section('Dados', `${list([row({ act: 'sync', title: 'Passar para outro dispositivo' }), row({ act: 'view', data: { v: 'bank' }, title: 'Banco de perguntas', end: plural(BANK.length, 'pergunta', 'perguntas') })])}
      <div class="do">${view.confirmReset ? `<span>Apagar todo o progresso de ${code}?</span>${btn('Apagar', 'resetYes', {}, 'danger')}${btn('Cancelar', 'resetNo', {}, 'text')}` : btn(`Apagar o progresso de ${code}`, 'reset', {}, 'text danger')}</div>`)}`, { cls: 'narrow' });
}
on({
  topic(d) { const set = new Set(S.settings.topics); set.has(d.k) ? set.delete(d.k) : set.add(d.k); if (!partTopics().some(t => set.has(t))) { toast('Tem de ficar pelo menos um tema.'); return; } S.settings.topics = Object.keys(TOPICS).filter(t => set.has(t)); save(); renderView(); },
  themeSet(d) { setTheme(d.k); renderView(); },
  reset() { view.confirmReset = true; renderView(); }, resetNo() { view.confirmReset = false; renderView(); },
  resetYes() { resetCourse(); view.confirmReset = false; toast('Progresso apagado.'); renderView(); },
});
document.addEventListener('change', ev => { const t = ev.target; if (t.id !== 'unlockAll' && t.id !== 'calcPad') return; S.settings[t.id === 'calcPad' ? 'calc' : 'unlockAll'] = t.checked; save(); renderView(); });
