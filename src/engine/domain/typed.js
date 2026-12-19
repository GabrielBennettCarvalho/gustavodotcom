// Typed answers (key problems and Grind Mode): vectors and matrices of numbers, read and written the Portuguese way
export const PB_DAY = 864e5, PB_REVIEW = 7 * PB_DAY, PB_TOL = 0.011;
export const PB_KIND = { guided: 'com pistas', half: 'com mais ajuda', alone: 'sozinho' };
export const pbLater = ms => { const d = Math.ceil((ms - Date.now()) / PB_DAY); return d <= 1 ? 'amanhã' : `daqui a ${d} dias`; };
/* Solved: a whole problem done alone (an "alone" stage), with no answer seen. The exam type is ready only then
   (app/readiness.js): getting the steps right with help, or as multiple choice, is not yet solving it on paper.
   Older progress could be "done" after one guided problem: it still owes the alone one. */
export const pbAlone = p => p.stages.some(s => s.alone);
/* answers: a list is a vector, a list of lists is a matrix; "show" has the same shape and marks the cells already given */
export const pbIsMat = a => Array.isArray(a[0]);
export const pbRows = a => pbIsMat(a) ? a : [a];
export const pbFlat = a => pbRows(a).flat();
export const pbCells = s => { const v = pbFlat(s.ans), m = s.show ? pbFlat(s.show) : []; return v.map((x, i) => ({ v: x, shown: !!m[i] })); };
export const pbNum = n => { const s = String(Math.round(n * 1e4) / 1e4); return s.replace('.', ',').replace('-', '−'); };
export const pbText = a => pbIsMat(a) ? `[${a.map(r => r.map(pbNum).join('; ')).join(' / ')}]` : `(${a.map(pbNum).join('; ')})`;
// accepts 0,5 · 0.5 · −3 · 2/3
export function pbParse(t) {
  const s = String(t).trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(',', '.'); if (!s) return null;
  if (/^-?\d*\.?\d+\/-?\d*\.?\d+$/.test(s)) { const [a, b] = s.split('/').map(Number); return b ? a / b : null; }
  return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null;
}
export const pbWorth = x => x.state === 'revealed' ? 0 : x.state === 'helped' ? (x.wrong + x.hints <= 1 ? 0.5 : 0.25) : 1;
export const pbNominal = p => { const m = String(p.time || '').match(/(\d+)\D+(\d+)/); return m ? (+m[1] + +m[2]) / 2 : 6; };
