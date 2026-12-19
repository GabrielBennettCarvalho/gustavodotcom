import { go, toast, view } from './navigation.js';
import { blank, C, G, ls, LS_PACKS, openCourse, packs, rebuildBank, REG, save, TOPICS, validateQ } from './store.js';

/* ---------- BANK / IMPORT ---------- */
export function importPrompt() {
  const imp = C.importHelp || {};
  return `Gera perguntas de escolha múltipla para estudar ${C.code} (${C.name}, IST) sobre [TEMA].
Responde APENAS com JSON válido neste formato:
{"name":"Nome do pacote","questions":[{"id":"único-por-pergunta","t":"${Object.keys(TOPICS).join('|')}","l":1,"q":"enunciado","o":["opção A","opção B","opção C","opção D"],"a":0,"e":"explicação teórica de porque a resposta certa é a certa","w":{"1":"porque é que a opção B está errada"}}]}
Regras: "l" é o nível (1 = definições, 2 = distinguir conceitos, 3 = cenários/diagramas, 4 = armadilhas). "a" é o índice (começa em 0) da opção certa, ou uma lista de índices se houver várias certas. ${imp.notes || 'Explicações em português de Portugal.'} Opcional: "les" com o id da lição relacionada.`;
}
export function doImport(text) {
  let data; try { data = JSON.parse(text); } catch (e) { return go('bank', { msg: 'O JSON não é válido. Vê as aspas e as vírgulas.', msgOk: false, draft: text }); }
  if (Array.isArray(data)) data = { name: 'Importado', questions: data };
  if (!data || !Array.isArray(data.questions)) return go('bank', { msg: 'Falta a lista "questions".', msgOk: false, draft: text });
  const bad = []; data.questions.forEach((q, i) => { const v = validateQ(q); if (!v.ok) bad.push(`pergunta ${i + 1}: ${v.why}`); });
  if (bad.length) return go('bank', { msg: `Corrige antes de importar: ${bad.slice(0, 3).join('; ')}${bad.length > 3 ? ` (+${bad.length - 3})` : ''}`, msgOk: false, draft: text });
  const pack = { course: C.id, name: String(data.name || 'Pacote importado').slice(0, 80), createdAt: Date.now(), questions: data.questions, lessons: Array.isArray(data.lessons) ? data.lessons : [] };
  packs.push(pack); ls.set(LS_PACKS, packs);
  rebuildBank(); go('bank', { msg: `${pack.questions.length === 1 ? '1 pergunta importada' : `${pack.questions.length} perguntas importadas`}.`, msgOk: true, draft: '' });
}
/* ---------- OTHER DEVICE (progress key) ----------
   Export: a key for all courses, as a link + QR (site) or text (local file), plus Share on phones.
   Import: paste a key/link, or open a #k= link; always merges, never overwrites. */
export const KEY = PROGRESS_KEY;
export const hasProgress = () => Object.values(G.c).some(c => Object.values(c.stats || {}).some(s => s.c || s.w || s.ew));
export async function readKey(text) {
  try { const inc = await KEY.decode(text, REG.courses); go('sync', { incoming: inc, notes: view.notes }); }
  catch (e) { go('sync', { err: e.message, pasted: text, notes: view.notes }); }
}
export function mergeKey() {
  const rep = KEY.merge(G, view.incoming, id => blank(REG.courses[id].topics));
  if (C) openCourse(C.id); else { const first = Object.keys(view.incoming.courses)[0]; if (first) openCourse(first); }
  save();
  toast(`Progresso junto: ${rep.added + rep.updated} ${rep.added + rep.updated === 1 ? 'pergunta' : 'perguntas'}.`);
  go(C ? 'home' : 'courses');
}

export function dropPack(i) { packs.splice(i, 1); ls.set(LS_PACKS, packs); rebuildBank(); }
