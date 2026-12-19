export const todayStr = () => new Date().toLocaleDateString('sv');
export const daysSince = ms => Math.round((new Date(todayStr()) - new Date(new Date(ms).toLocaleDateString('sv'))) / 864e5);
// a fixed mix for the day: the same order all day long, a different one tomorrow
export const dayMix = id => { let h = 2166136261; for (const ch of todayStr() + id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
export const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
