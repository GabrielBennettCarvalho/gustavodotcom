import { SKILL_FOCUS, TRAIN_CLEAR } from '../domain/constants.js';
import { isReserved } from '../domain/questions.js';
import { pick, skillQs } from './catalog.js';
import { skillLeftNow } from './readiness.js';
import { noCalcNow } from './scope.js';
import { peek } from './stats.js';
import { BANK } from './store.js';

// One round of an exam problem type: a few single questions (weakest first), then one whole problem in steps.
// Only a few left before the type is ready: just those (mistakes first), not a whole round of questions already right.
// Without calculations (noCalcNow): only questions without them, and the steps without them come as single questions
// (each step stands alone); no problem in steps.
export function skillRound(s) {
  const np = noCalcNow(), left = skillLeftNow(s.id);
  if (left.length && left.length <= SKILL_FOCUS) return { qs: left, title: `${s.label}, ${left.length === 1 ? 'a que falta' : `as ${left.length} que faltam`}` };
  // a problem in steps comes whole, even when its other steps belong to other types (forward → backprop)
  const qs = skillQs(s.id).filter(q => !np || !q.calc), single = qs.filter(q => np || !q.ch), by = {}, chs = new Set(np ? [] : qs.filter(q => q.ch).map(q => q.ch));
  BANK.filter(q => chs.has(q.ch) && !isReserved(q)).forEach(q => (by[q.ch] = by[q.ch] || []).push(q));
  const chains = Object.values(by).map(a => a.sort((x, y) => parseInt(x.step) - parseInt(y.step)));
  const done = a => a.filter(q => peek(q.id).c > 0 && !(peek(q.id).w && peek(q.id).box < TRAIN_CLEAR)).length / a.length;
  const chain = chains.map(a => [done(a) + Math.random() * 0.3, a]).sort((x, y) => x[0] - y[0]).map(x => x[1])[0] || [];
  // the questions it still needs come first; the round is filled with others (practice never hurts)
  const nS = chain.length ? 6 : 8, want = left.filter(q => np || !q.ch).slice(0, nS);
  return { qs: [...want, ...pick(single.filter(q => !want.includes(q)), nS - want.length)].sort((a, b) => a.l - b.l).concat(chain), title: s.label };
}
