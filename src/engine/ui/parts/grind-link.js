import { grindAgo, grindOf, grindRec } from '../../app/grind.js';
import { plural } from '../kit/page.js';
import { esc } from '../kit/text.js';

export const grindBtn = k => { const g = grindOf(k); return g ? `<button type="button" class="btn" data-gr="go" data-k="${esc(g.id)}">Grind Mode</button>` : ''; };
// under its type, in the checklist
export function grindRow(k) {
  const g = grindOf(k); if (!g) return ''; const r = grindRec(g);
  return `<button type="button" class="link" data-gr="go" data-k="${esc(g.id)}">Grind Mode</button>${r.n ? ` ${plural(r.n, 'feito', 'feitos')}, ${grindAgo(r.last)}` : ''}`;
}
