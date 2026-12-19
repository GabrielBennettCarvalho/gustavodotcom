// Runs the rules and the use cases with no page at all: proof that domain/ and app/ do not need one (see app/ports.js).
// A student answers rounds, a mock exam and a day of the plan in every course. Usage: node tools/test-core.js (the build runs it)
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert'), { pathToFileURL } = require('url');
const SRC = path.join(__dirname, '..', 'src'), man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8')), read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
globalThis.window = globalThis;
man.libs.filter(f => !/graph-sound/.test(f)).forEach(f => vm.runInThisContext(read(f), f));
for (const [id, c] of Object.entries(man.courses)) vm.runInThisContext(`(() => {\n${c.files.map(f => read(`courses/${id}/${f}`)).join('\n')}\n})();`, id);
const load = f => import(pathToFileURL(path.join(SRC, 'engine', f)).href);
(async () => {
  const ports = await load('app/ports.js'), store = await load('app/store.js'), ses = await load('app/session.js'), plan = await load('app/plan.js'), nav = await load('app/navigation.js'), ready = await load('app/readiness.js');
  const disk = new Map(); let draws = 0;
  ports.connect({ storage: { read: k => disk.get(k) ?? null, write: (k, v) => disk.set(k, v) }, screen: { draw: () => draws++, top() {}, toast() {} } });
  store.initStore();
  const answer = right => { let n = 0; while (!ses.ses.ended) { if (++n > 400) throw new Error('the round never ends'); const it = ses.curItem();
    if (it.kind !== 'q') { ses.next(); continue; } const q = store.BYID[it.id], a = [].concat(q.a), pick = right ? a : [q.o.findIndex((_, i) => !a.includes(i))];
    pick.forEach(i => ses.choose(i)); if (!ses.ses.answered && ses.ses.picked.size) ses.grade(); if (!ses.ses.ended && ses.ses.answered) ses.next(); } };
  for (const id of STUDY.order) {
    assert(store.openCourse(id), id);
    ses.start('level', { level: 1 }); answer(true); assert.equal(nav.view.name, 'results', `${id}: a round ends in the results`); assert(ses.ses.results.every(r => r.ok), `${id}: right answers count as right`);
    ses.start('level', { level: 1 }); answer(false); assert(ses.ses.results.every(r => !r.ok), `${id}: wrong answers count as wrong`);
    ses.start('exam'); answer(true); assert.equal(ses.ses.grade, 20, `${id}: a perfect mock exam is 20`);
    const p = plan.planFor(false); assert(p.all.length && p.all.every(t => t.label && !/undefined|NaN/.test(t.label + t.why)), `${id}: the plan names every task`);
    if (store.SKILLS.length) { const r = ready.readySummary(); assert(r.pct >= 0 && r.pct <= 1, id); }
  }
  store.save(); const before = JSON.stringify(store.G.c); store.initStore(); assert.equal(JSON.stringify(store.G.c), before, 'what is saved comes back whole');
  console.log(`core: ${STUDY.order.length} courses studied without a page (${draws} draws asked for)`);
})().catch(e => { console.error('ERROR core: ' + e.message); process.exit(1); });
