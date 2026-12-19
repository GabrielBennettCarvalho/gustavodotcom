// Scope analysis for the bundler: which names a module uses without declaring them inside a function or block.
const pat = p => p.type === 'Identifier' ? [p.name] : p.type === 'ArrayPattern' ? p.elements.filter(Boolean).flatMap(pat) : p.type === 'ObjectPattern' ? p.properties.flatMap(x => pat(x.value || x.argument)) : p.type === 'AssignmentPattern' ? pat(p.left) : [];
// names declared by a top-level statement
const boundNames = n => n.type === 'VariableDeclaration' ? n.declarations.flatMap(d => pat(d.id)) : n.id ? [n.id.name] : [];
// cb(name, isWrite) for every name that no inner scope declares
function freeNames(node, cb) {
  const scopes = [];
  const declFn = (f, set) => { f.params.forEach(p => pat(p).forEach(x => set.add(x))); if (f.id && f.type !== 'FunctionDeclaration') set.add(f.id.name); hoist(f.body, set); };
  function hoist(b, set) { (function go(n, top) { if (!n || typeof n.type !== 'string') return;
    if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(d => pat(d.id).forEach(x => set.add(x)));
    if (n !== b && /Function/.test(n.type)) return; for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && x.type && go(x)); else if (v && v.type) go(v); } })(b, true); }
  const block = (list, set) => list.forEach(s => { if (s.type === 'VariableDeclaration') s.declarations.forEach(d => pat(d.id).forEach(x => set.add(x))); if ((s.type === 'FunctionDeclaration' || s.type === 'ClassDeclaration') && s.id) set.add(s.id.name); });
  const has = x => scopes.some(s => s.has(x));
  function patDefaults(p) { if (!p) return; if (p.type === 'AssignmentPattern') { v(p.right); patDefaults(p.left); } else if (p.type === 'ObjectPattern') p.properties.forEach(q => { if (q.computed) v(q.key); patDefaults(q.value || q.argument); }); else if (p.type === 'ArrayPattern') p.elements.forEach(patDefaults); }
  function assignT(p) { if (p.type === 'Identifier') { if (!has(p.name)) cb(p.name, true, p); } else if (p.type === 'MemberExpression') v(p); else if (p.type === 'ArrayPattern') p.elements.filter(Boolean).forEach(assignT); else if (p.type === 'ObjectPattern') p.properties.forEach(q => assignT(q.value || q.argument)); else if (p.type === 'AssignmentPattern') { assignT(p.left); v(p.right); } }
  function v(n) {
    if (!n || typeof n.type !== 'string') return;
    switch (n.type) {
      case 'Identifier': if (!has(n.name)) cb(n.name, false, n); return;
      case 'MemberExpression': v(n.object); if (n.computed) v(n.property); return;
      case 'Property': if (n.computed) v(n.key); v(n.value); return;
      case 'PropertyDefinition': case 'MethodDefinition': if (n.computed) v(n.key); v(n.value); return;
      case 'ImportDeclaration': return;
      case 'LabeledStatement': v(n.body); return; case 'BreakStatement': case 'ContinueStatement': return;
      case 'AssignmentExpression': assignT(n.left); if (n.operator !== '=' && n.left.type === 'Identifier' && !has(n.left.name)) cb(n.left.name, false, n.left); v(n.right); return;
      case 'UpdateExpression': if (n.argument.type === 'Identifier') { if (!has(n.argument.name)) { cb(n.argument.name, true, n.argument); } } else v(n.argument); return;
      case 'VariableDeclaration': n.declarations.forEach(d => { patDefaults(d.id); v(d.init); }); return;
      case 'CatchClause': { const s = new Set(n.param ? pat(n.param) : []); scopes.push(s); v(n.body); scopes.pop(); return; }
      case 'Program': n.body.forEach(v); return;
      case 'ExportNamedDeclaration': v(n.declaration); return;
      case 'BlockStatement': case 'StaticBlock': { const s = new Set(); block(n.body, s); scopes.push(s); n.body.forEach(v); scopes.pop(); return; }
      case 'SwitchStatement': { v(n.discriminant); const s = new Set(); n.cases.forEach(c => block(c.consequent, s)); scopes.push(s); n.cases.forEach(c => { v(c.test); c.consequent.forEach(v); }); scopes.pop(); return; }
      case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': { const s = new Set(), d = n.init || n.left; if (d && d.type === 'VariableDeclaration') block([d], s); scopes.push(s); if (d && d.type !== 'VariableDeclaration' && !n.init) assignT(d); else v(d); v(n.test); v(n.update); v(n.right); v(n.body); scopes.pop(); return; }
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': { const s = new Set(); declFn(n, s); scopes.push(s); n.params.forEach(patDefaults); v(n.body); scopes.pop(); return; }
      case 'ClassDeclaration': case 'ClassExpression': v(n.superClass); n.body.body.forEach(v); return;
      default: for (const k in n) { if (k === 'type' || k === 'start' || k === 'end') continue; const x = n[k]; if (Array.isArray(x)) x.forEach(v); else if (x && x.type) v(x); }
    }
  }
  v(node);
}
module.exports = { freeNames, boundNames };
