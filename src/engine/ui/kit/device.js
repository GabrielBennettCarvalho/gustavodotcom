import { toast } from '../../app/navigation.js';

export const narrow = () => window.matchMedia('(max-width:700px)').matches;
export const coarse = () => window.matchMedia('(pointer: coarse)').matches;
export async function copyText(text, fallbackId) {
  try { await navigator.clipboard.writeText(text); toast('Copiado.'); }
  catch { const el = document.getElementById(fallbackId); if (el) { el.closest('details') && (el.closest('details').open = true); el.focus(); el.select(); toast('Texto selecionado. Copia com Ctrl+C.'); } }
}
export const onWeb = /^https?:$/.test(location.protocol);
export const touch = matchMedia('(pointer: coarse)').matches;
