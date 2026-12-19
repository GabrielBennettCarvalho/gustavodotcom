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

The engine is ES modules in layers, dependencies inwards only: `main.js → ui/shell → ui/screens → ui/parts → ui/kit → app → domain`.
The build refuses an import that points outwards, a circle, a missing import, or `domain/`/`app/` touching the page (README, Architecture).

- `src/engine/domain/`: rules with no state (constants, past exams, what "ready" needs, typed answers).
- `src/engine/app/`: state and use cases. `store.js` state and the open course; `scope.js` parts, topics, theory/calculations; `catalog.js` pools,
  levels, mistakes; `session.js` rounds; `plan.js` + `pace.js` Hoje; `daily.js` warm-up; `readiness.js`; `exams.js` mock exams and themes;
  `problems.js`, `builds.js`, `open.js`, `grind.js`; `transfer.js` the key and imported packs. Never HTML here; the outside goes through `ports.js`.
- `src/engine/ui/screens/`: one file per screen, with its template and its actions (`on({...})`). New screen: add it to `ui/shell/router.js`.
- `src/engine/ui/kit/page.js`: `page()` and `focus()`, the two frames, plus buttons and rows. `ui/kit/line.js`: the progress line.
- `src/engine/ui/parts/`: cheat sheet, calculator, graph player, diagram builder and other pieces shared by screens.
- `src/engine/styles/tokens.css`: every colour, light and dark (Técnico's manual). One blue button per screen.
- `src/engine/lib/`: standalone globals (`calc.js`, `grind.js`, `graph*.js`, `progress-key.js`: its format is versioned, change it with care).
- Content: key problems `problems.js`, diagram exercises `builds.js` (AMS draws UML with `render-uml.js`), Grind Mode `grind.js` (prefer clean
  numbers and real mistakes in `miss`), open questions `open.js`, graph labs `lab.js`, all in `src/courses/<id>/`.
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
- Interface text: say what to do or what is true, then stop. No advice, no explaining the app, no "·" between facts.
- Engine change: keep it generic, because every course uses it. Course-only behaviour goes in `course.js` extras or CSS
  scoped by `:root[data-course="<id>"]`.
