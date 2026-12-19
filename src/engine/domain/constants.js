export const DEFAULT_LEVELS = [
  { n: 1, t: 'Fundamentos', d: 'Definições e símbolos' },
  { n: 2, t: 'Aplicação', d: 'Distinguir e escolher' },
  { n: 3, t: 'Análise', d: 'Cenários e diagramas' },
  { n: 4, t: 'Boss', d: 'Armadilhas de exame' },
];
export const XP = { 1: 10, 2: 15, 3: 20, 4: 30 };
export const UNLOCK = 0.6;
export const EXAM_N = 20, EXAM_MIN = 30;   // mock exam defaults: questions and minutes (a course can set exam: { n, min, penalty })
export const CALC_MODES = ['all', 'theory', 'math'];
export const TRAIN_CLEAR = 2, EXAM_CLEAR = 2;   // correct answers in a row to clear a training / exam mistake from review
/* ---------- stats helpers ----------
   Per question: c correct, w training mistakes, box training-review box,
   ew exam mistakes, eb correct in a row since the last exam mistake, last (timestamp). */
export const ZERO = { c: 0, w: 0, box: 0, ew: 0, eb: 0, last: 0 };
/* Ready, for a type: no mistake waiting in review, every past-exam question right, and at least READY_PCT of its
   questions right (READY_MIN at least; all of them when it has fewer). Not every question: a type with 30 questions
   is learnt well before the 30th, and the past-exam ones, the real thing, are never skipped. */
export const READY_PCT = 0.6, READY_MIN = 6;
// What a type still needs before it is ready: its mistakes first, then its past-exam questions not done and as many
// others as it takes, by level and step. With SKILL_FOCUS or fewer, its session is just these: going through a whole
// round to fix one question is a waste.
export const SKILL_FOCUS = 8;
// A type with diagram exercises (app/builds.js) is ready only when they are done too; each one weighs BD_W questions.
// A type with a key problem (app/problems.js) is ready only once one was solved alone, as on the written exam: PB_W questions.
export const BD_W = 5, PB_W = 5;
