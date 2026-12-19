# CLAUDE.md

Study app for IST (LEIC) courses: gamified multiple-choice training, bundled into one HTML file.
Full field reference and layout are in README.md. Read it only when you need a detail that is not here.

## Build and check

- `python build.py`: validates all content, then writes `dist/estudo.html`. Run it after every change.
  Read its WARN lines too: a question that leans on a previous one, or a right answer that is the longest option.
- To test in a browser: the `dist` entry in `.claude/launch.json` serves `dist/` at http://localhost:8765/estudo.html.
  Progress lives in `localStorage` key `estudo-ist-v2`. Seed it from JS to test a state, then clear it.

## Do not read (big, generated or vendored)

- `dist/estudo.html` is the build output (~900 KB). Never read it or grep it. Read `src/` instead.
- `src/courses/*/ids.json` is written by the build; never edit it.
- `src/vendor/qrcode.js` is third-party code.

## Where things are

- `src/engine/app-core.js`: state, settings, filters (`shown`, `trainPool`, `mastery`, `unlocked`), Home screen, sessions.
- `src/engine/app-views.js`: quiz, feedback, results, library, bank/import, sync screen, all event handlers.
- `src/engine/app-plan.js`: Hoje, the plan at the top of every course home (README explains how it picks tasks).
- `src/engine/app-problems.js`: Problemas-chave, typed exam problems (README has the fields). Content: `src/courses/<id>/problems.js`.
- `src/engine/calc.js` + `app-calc.js`: the calculator (maths and natural display; the panel). README, Calculator.
- `src/engine/app-build.js`: Oficina de diagramas, diagrams built from a statement in three turns (README, Diagram workshop).
  Content: `STUDY.builds` in `src/courses/<id>/builds.js`; AMS draws UML with `src/courses/ams/render-uml.js`.
- `src/engine/app-grind.js` + `grind.js`: Grind Mode, endless generated exercises under an exam type (README, Grind Mode).
  Content: `STUDY.grinds` in `src/courses/<id>/grind*.js`. New types go there; keep them short (one idea, one result asked,
  no repeated arithmetic), with clean numbers and real mistakes in `miss`.
- `src/engine/app-open.js`: Perguntas abertas, written questions the student marks (README, Open questions).
  Content: `STUDY.opens` in `src/courses/<id>/open.js`.
- `src/engine/app-exams.js`: mock exams done (`S.exams`), how they pick reserved questions, and the themes to review after one.
- `src/engine/graph*.js` + `app-graph.js`: graph labs, animated algorithms with a problem generator (README, Graph labs).
  Content: `STUDY.labs` in `src/courses/<id>/lab.js`.
- `src/engine/progress-key.js`: the cross-device progress key. Its format is versioned: change it with care.
- `src/courses/<id>/course.js`: topics, levels, map, exam rules, extras. `render.js` draws that course's `d` diagrams.
- `src/courses/<id>/questions/<topic>.js` and `lessons/*.js`. New files must be added to `src/manifest.json`.

## Content rules (break none of these)

- Never change or reuse the `id` of a published question. To fix one, edit its text and keep the id.
- Students see Portuguese (Portugal); code, comments and file names are in English.
- Every question stands alone: it repeats its own data and never says "no mesmo problema" or similar.
- Keep option lengths balanced, so the right answer is not the longest. Four options, matching the exams.
- `calc: true` marks a question that needs calculations; the Tudo / Só teoria / Só contas switch depends on it.
  A `calc` question tests one idea with a few operations. When summing a list is not the point (a covariance, a
  variance, a median of many values), give the sums in the statement and ask for the step that matters. Long exam
  calculations go in Problemas-chave, split into steps.
- APRE is open book: no question that only plugs given numbers into a cheat-sheet formula (recall from TP/FN, a
  distance, a z-score). Ask what the formula cannot do for you: which one applies, reading the data or a model,
  interpreting a result.
- Exam questions carry `src` starting with an exam name ("Exame 1 2024/25, 6.b"): it drives Exames anteriores and priority.
  In courses with `skills` (ML), a question with no exam type (by lesson or `k`) is supplementary.
- Long exam problems are split into steps with `ch` (problem id) and `step: 'k/n'`, each step self-contained.
- IEco's real exam is all "selecione todas as corretas" with partial credit: prefer `a: [..]` there. The sample exams have no
  official multiple-choice key; when an answer is arguable, its `e` says so.
- APRE lessons are split into cards with `<!--card-->`, and each question says which with `card: n`. A new question on such
  a lesson needs its `card`; a new card needs at least one question (the build warns).
- Lessons are trusted HTML. Question text only supports `**bold**`, `` `code` `` and line breaks, so write
  math with Unicode (Σ, σ, ∂, ŷ, ², ₁).
- Never separate formulas with " · " (it reads as a product): put each one in its own `<li>` or sentence.
- An abbreviation (RMSE, MAP, TP…) goes in the course's `glossary`; the app explains it on tap wherever it appears.
- A diagram the exam asks to draw gets a build (Oficina de diagramas): one part per decision, each with its `rub` line for
  the paper rubric and `why` for its wrong choices, and every piece of the solution added by some part. Never change a
  published build's `id` (progress is kept by it). AMS: a new past test of a part goes in that part's `past` and in `past`.
- A formula with symbols a student may not know goes in the course's `formulas` with a legend, and text points at it with
  `{f:id}` or `{f:id|own wording}` (README, Formulário). Never inside an option.

## Working efficiently

- Look things up with grep before reading. Question files are long, so read only the range you need.
- Adding questions: open the last ~20 lines of the topic file to copy the style and see the highest id.
- Engine change: keep it generic, because every course uses it. Course-only behaviour goes in `course.js` extras or CSS
  scoped by `:root[data-course="<id>"]`.
