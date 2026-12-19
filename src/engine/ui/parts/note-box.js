import { S, save } from '../../app/store.js';

// a note is saved as it is written
let noteTimer = null;
document.addEventListener('input', ev => { const id = ev.target.dataset && ev.target.dataset.note; if (id) { S.notes[id] = ev.target.value; clearTimeout(noteTimer); noteTimer = setTimeout(save, 700); } });
