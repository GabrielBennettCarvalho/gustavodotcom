import { go, renderView } from '../../app/navigation.js';
import { dropSession, ses } from '../../app/session.js';
import { G, openCourse, REG } from '../../app/store.js';
import { KEY } from '../../app/transfer.js';

export function startApp() { if (G.cur && REG.courses[G.cur]) openCourse(G.cur); else go('courses'); renderView(); openKeyFromHash(); }
// opened from a progress link: show what it brings, then clean the address bar
function openKeyFromHash() {
  const linkKey = KEY.extract(location.hash); if (!linkKey) return;
  try { history.replaceState(null, '', location.pathname + location.search); } catch {}
  if (ses && !ses.ended) dropSession();
  KEY.decode(linkKey, REG.courses).then(inc => go('sync', { incoming: inc, fromLink: true }), e => go('sync', { err: e.message, pasted: linkKey }));
}
window.addEventListener('hashchange', openKeyFromHash);   // link opened in a tab where the site was already open
