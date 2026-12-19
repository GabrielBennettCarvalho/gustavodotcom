// Joins the engine's ES modules (src/engine) into one script, and refuses to when a dependency points outwards.
// Usage: node tools/bundle.js <entry> <out>
// Every module shares one scope in the result (as rollup does), so a name can be declared only once in the whole engine.
const fs = require('fs'), path = require('path'), acorn = require('./vendor/acorn.js');
const { freeNames, boundNames } = require('./scope.js');
const [, , entry, out] = process.argv, ROOT = path.dirname(path.resolve(entry));

/* The rule: a module may import from its own layer or from one further in, never from one further out, and never in a circle.
   domain: the rules, pure · app: state and use cases · ui/kit: icons, text, small components · ui/parts: pieces used by several
   screens · ui/screens: one file per screen · ui/shell: router, top bar, events · main.js plugs it all together. */
const LAYERS = ['domain', 'app', 'ui/kit', 'ui/parts', 'ui/screens', 'ui/shell', 'main.js'];
const layer = f => LAYERS.findIndex(l => f === l || f.startsWith(l + '/'));
// the page belongs to ui/ and main.js: the inner layers reach it through app/ports.js
const JS = new Set('undefined NaN Infinity Object Array String Number Boolean Math JSON Date RegExp Map Set WeakMap Symbol Promise Error TypeError parseInt parseFloat isNaN isFinite console structuredClone Intl'.split(' '));
const LIBS = new Set('STUDY PROGRESS_KEY CALC GRIND GRAPH SFX qrcode'.split(' '));   // src/engine/lib and src/vendor
const PAGE = new Set('window document localStorage location history navigator matchMedia getComputedStyle getSelection innerWidth innerHeight requestAnimationFrame cancelAnimationFrame setTimeout clearTimeout setInterval clearInterval performance Event FileReader confirm URL'.split(' '));

const errors = [], fail = (f, m) => errors.push(`${f}: ${m}`), mods = new Map(), order = [], stack = [];
function load(file) {
  if (mods.has(file)) { if (stack.includes(file)) fail(file, `circular import: ${[...stack.slice(stack.indexOf(file)), file].join(' → ')}`); return; }
  const full = path.join(ROOT, file); if (!fs.existsSync(full)) { fail(stack[stack.length - 1], `imports ${file}, which does not exist`); return; }
  const src = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n'), L = layer(file); let ast;
  try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' }); } catch (e) { fail(file, e.message); return; }
  const m = { file, src, cuts: [], imports: new Map(), exports: new Set(), names: [] }; mods.set(file, m); stack.push(file);
  if (L < 0) fail(file, `is outside every layer (${LAYERS.join(', ')})`);
  for (const n of ast.body) {
    if (n.type === 'ImportDeclaration') {
      const to = path.posix.join(path.posix.dirname(file), n.source.value), T = layer(to);
      if (T > L) fail(file, `${LAYERS[L]} cannot import from ${LAYERS[T]} (${to}): dependencies point inwards`);
      n.specifiers.forEach(s => { if (s.type !== 'ImportSpecifier' || s.imported.name !== s.local.name) fail(file, 'use only import { name } from'); else m.imports.set(s.local.name, to); });
      m.cuts.push([n.start, n.end]); load(to); continue;
    }
    let d = n;
    if (n.type === 'ExportNamedDeclaration' && n.declaration) { d = n.declaration; m.cuts.push([n.start, d.start]); boundNames(d).forEach(x => m.exports.add(x)); }
    else if (/^Export/.test(n.type)) fail(file, 'use only export in front of a declaration');
    m.names.push(...boundNames(d));
  }
  const used = new Set(), own = new Set(m.names);
  freeNames(ast, (name, write) => {
    used.add(name); if (own.has(name)) return;
    if (m.imports.has(name)) { if (write) fail(file, `changes "${name}", which belongs to ${m.imports.get(name)}`); return; }
    if (JS.has(name) || LIBS.has(name)) return;
    if (PAGE.has(name)) { if (L < 2) fail(file, `uses ${name}: ${LAYERS[L]} does not know the page (see app/ports.js)`); return; }
    fail(file, `uses "${name}" without importing it`);
  });
  for (const x of m.imports.keys()) if (!used.has(x)) fail(file, `imports "${x}" and never uses it`);
  stack.pop(); order.push(m);
}
load(path.basename(entry));
for (const m of order) for (const [x, to] of m.imports) if (mods.has(to) && !mods.get(to).exports.has(x)) fail(m.file, `"${x}" is not exported by ${to}`);
const where = new Map(); for (const m of order) for (const x of m.names) { if (where.has(x)) fail(m.file, `"${x}" is already declared in ${where.get(x)}`); else where.set(x, m.file); }
// a module nobody imports is dead code
(function all(d) { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) { const f = path.posix.join(d, e.name);
  if (e.isDirectory()) { if (f !== 'lib' && f !== 'styles') all(f); } else if (f.endsWith('.js') && !mods.has(f)) fail(f, 'is never imported'); } })('');
if (errors.length) { console.error([...new Set(errors)].map(e => 'ERROR engine/' + e).join('\n')); process.exit(1); }
const text = m => { let s = m.src; for (const [a, b] of m.cuts.sort((x, y) => y[0] - x[0])) s = s.slice(0, a) + s.slice(b); return `/* --- engine/${m.file} --- */\n${s.trim()}`; };
fs.writeFileSync(out, `(() => {\n'use strict';\n${order.map(text).join('\n\n')}\n})();\n`);
console.log(`engine: ${order.length} modules, dependencies point inwards`);
