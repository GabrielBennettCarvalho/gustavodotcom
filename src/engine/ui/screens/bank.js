import { go, renderView, view } from '../../app/navigation.js';
import { BANK, C, LESSONS, packs, TOPICS } from '../../app/store.js';
import { doImport, dropPack, importPrompt } from '../../app/transfer.js';
import { on } from '../kit/actions.js';
import { copyText } from '../kit/device.js';
import { btn, page, plural, section } from '../kit/page.js';
import { esc } from '../kit/text.js';

export function Bank() {
  const mine = packs.map((p, i) => ({ ...p, i })).filter(p => p.course === C.id), keys = Object.keys(TOPICS), code = t => `<code>${t}</code>`;
  return page('Banco de perguntas', `
    ${section('Importar', `<textarea class="code" id="importBox" spellcheck="false" aria-label="Pacote JSON" placeholder='{"name":"…","questions":[…]}'>${esc(view.draft || '')}</textarea>
      ${view.msg ? `<p class="msg ${view.msgOk ? 'ok' : 'ko'}" role="status">${esc(view.msg)}</p>` : ''}
      <div class="do">${btn('Importar', 'import', {}, 'primary')}<label class="btn" for="importFile">Escolher ficheiro</label><input type="file" id="importFile" accept=".json,application/json" hidden>${btn('Ver exemplo', 'example', {}, 'text')}</div>
      <details class="fold"><summary>Formato e prompt para gerar perguntas</summary><p>${code('id')} texto único, ${code('t')} tema (${keys.join(', ')}), ${code('l')} nível de 1 a 4, ${code('q')} enunciado, ${code('o')} 2 a 6 opções, ${code('a')} índice da certa (a primeira é 0) ou lista de índices, ${code('e')} explicação. Opcionais: ${code('w')} nota por opção errada, ${code('les')} lição, ${code('src')} fonte, ${code('fixed')} não baralhar.</p>
        <textarea class="code" readonly id="promptBox" aria-label="Prompt">${esc(importPrompt())}</textarea>${btn('Copiar prompt', 'copyPrompt')}</details>`)}
    ${mine.length ? section('Pacotes importados', `<ul class="rows">${mine.map(p => `<li class="item"><div class="item-main"><span class="row-t">${esc(p.name || 'Sem nome')}</span><span class="row-s">${plural((p.questions || []).length, 'pergunta', 'perguntas')}</span></div>${view.confirmDel === p.i ? btn('Remover', 'delPackYes', { i: p.i }, 'danger') + btn('Cancelar', 'delPackNo', {}, 'text') : btn('Remover', 'delPack', { i: p.i }, 'text')}</li>`).join('')}</ul>`) : ''}`,
    { back: ['Definições', 'view', { v: 'settings' }], lead: `${plural(BANK.length, 'pergunta', 'perguntas')} e ${plural(LESSONS.length, 'lição', 'lições')}.`, cls: 'narrow' });
}
on({
  import: () => doImport(document.getElementById('importBox').value), copyPrompt: () => copyText(importPrompt(), 'promptBox'),
  example: () => go('bank', { draft: JSON.stringify((C.importHelp && C.importHelp.example) || { name: 'Exemplo', questions: [] }, null, 2) }),
  delPack(d) { view.confirmDel = +d.i; renderView(); }, delPackNo() { view.confirmDel = null; renderView(); }, delPackYes(d) { dropPack(+d.i); view.confirmDel = null; renderView(); },
});
document.addEventListener('change', ev => { const t = ev.target; if (t.id === 'importFile' && t.files && t.files[0]) { const r = new FileReader(); r.onload = () => doImport(String(r.result || '')); r.readAsText(t.files[0]); } });
