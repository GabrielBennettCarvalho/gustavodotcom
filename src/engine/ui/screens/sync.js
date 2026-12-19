import { go, renderView, view } from '../../app/navigation.js';
import { C, G, REG } from '../../app/store.js';
import { hasProgress, KEY, mergeKey, readKey } from '../../app/transfer.js';
import { on } from '../kit/actions.js';
import { copyText, onWeb, touch } from '../kit/device.js';
import { btn, page, plural, section } from '../kit/page.js';
import { esc } from '../kit/text.js';

/* Passing the progress to another device. Export: a key for every course, as a link and a QR code (site) or as text (local
   file). Import: paste a key or a link, or open a #k= link. It always merges and never overwrites. */
const keyLink = key => location.origin + location.pathname + '#k=' + key;
function incoming() {
  const inc = view.incoming; if (!inc) return '';
  return section('Juntar este progresso?', `<ul class="rows">${KEY.summary(inc).map(x => `<li class="item"><div class="item-main"><span class="row-t">${esc(REG.courses[x.id].code)}</span><span class="row-s">${[plural(x.answered, 'pergunta', 'perguntas'), `${x.mastered} certas`, x.notes && plural(x.notes, 'nota', 'notas')].filter(Boolean).join(', ')}</span></div></li>`).join('')}</ul>
    <p>Nada se perde aqui: em cada pergunta fica o melhor dos dois.${inc.unknown ? ` ${plural(inc.unknown, 'resposta fica', 'respostas ficam')} de fora, por ${inc.unknown === 1 ? 'ser de uma pergunta que já não existe' : 'serem de perguntas que já não existem'}.` : ''}</p><div class="do">${btn('Juntar', 'mergeKey', {}, 'primary big')}${btn('Cancelar', 'cancelKey', {}, 'text')}</div>`);
}
export function Sync() {
  const main = view.incoming ? '' : 'primary', how = !onWeb ? 'Copia a chave e cola-a no outro dispositivo.' : touch ? 'Envia o link para ti e abre-o no outro dispositivo.' : 'Aponta a câmara do telemóvel ao código.';
  const out = hasProgress() ? `<p>${how}</p><div class="qr" id="qrBox" aria-label="Código QR com o teu progresso">A gerar…</div><label class="check"><input type="checkbox" id="includeNotes" ${view.notes ? 'checked' : ''}> Levar também as notas</label>
    <textarea class="code key" id="keyBox" readonly aria-label="${onWeb ? 'Link' : 'Chave'} de progresso"></textarea><div class="do">${btn(`Copiar ${onWeb ? 'link' : 'chave'}`, 'copyKey', {}, main)}${navigator.share ? btn('Partilhar', 'shareKey') : ''}</div>` : '<p>Ainda não há progresso neste dispositivo.</p>';
  return page('Passar para outro dispositivo', `${incoming()}<div class="cols even"><div class="col">${section('Levar', out)}</div>
    <div class="col">${section('Trazer', `<p>Cola aqui a chave ou o link do outro dispositivo.</p><textarea class="code key" id="pasteBox" spellcheck="false" aria-label="Chave ou link">${esc(view.pasted || '')}</textarea>${view.err ? `<p class="msg ko" role="status">${esc(view.err)}</p>` : ''}<div class="do">${btn('Ler', 'readKey')}</div>`)}</div></div>`,
    { back: C ? ['Hoje', 'home'] : ['Cadeiras', 'courses'], lead: 'O progresso fica só neste browser. Não há contas.', cls: 'mid' });
}
let keyGen = 0;
export async function afterSyncRender() {
  const box = document.getElementById('keyBox'), qrBox = document.getElementById('qrBox'); if (!box) return;
  const my = ++keyGen; let key; try { key = await KEY.encode(G, REG.courses, { notes: !!view.notes }); } catch { qrBox.textContent = 'Este browser não conseguiu gerar a chave.'; return; }
  if (my !== keyGen) return;
  const text = onWeb ? keyLink(key) : key; view.keyText = text; box.value = text;
  try { const q = qrcode(0, 'L'); q.addData(text, 'Byte'); q.make(); qrBox.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  catch { qrBox.textContent = `É grande demais para um código QR. Copia o link${view.notes ? ' ou tira as notas' : ''}.`; }
}
on({
  sync: () => go('sync'), readKey: () => readKey(document.getElementById('pasteBox').value), mergeKey: () => mergeKey(), cancelKey: () => go('sync', { notes: view.notes }),
  copyKey() { if (view.keyText) copyText(view.keyText, 'keyBox'); },
  shareKey() { if (view.keyText) navigator.share(onWeb ? { title: 'Estudo IST', url: view.keyText } : { title: 'Estudo IST', text: view.keyText }).catch(() => {}); },
});
document.addEventListener('change', ev => { if (ev.target.id === 'includeNotes') { view.notes = ev.target.checked; renderView(); } });
