import { EXAM_CLEAR, TRAIN_CLEAR, ZERO } from '../domain/constants.js';
import { S } from './store.js';

export const st = id => { const s = S.stats[id] || (S.stats[id] = { ...ZERO }); for (const k in ZERO) if (s[k] === undefined) s[k] = 0; return s; };
export const peek = id => Object.assign({}, ZERO, S.stats[id]);
export const fresh = q => { const s = peek(q.id); return !s.c && !s.w && !s.ew; };
// waiting in review: a training or exam mistake not yet answered right enough times in a row
export const isPending = id => { const s = peek(id); return !!((s.w && s.box < TRAIN_CLEAR) || (s.ew && s.eb < EXAM_CLEAR)); };
