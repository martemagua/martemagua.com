// Every word the sea knows. A new word needs one entry here and, if it should
// be more than a name, a drawing in sea.js.
//   name: how it is written     also: other spellings, without accents
//   start: there from the beginning
export const WORDS = {
  agua:  { name: 'água', start: true },
  alga:  { name: 'alga', start: true },
  peixe: { name: 'peixe', also: ['sardinha'], start: true },
  bolha: { name: 'bolha', start: true },
  luz:   { name: 'luz', also: ['luzes', 'plancton'] },
  sal:   { name: 'sal', also: ['sais'] },
  barco: { name: 'barco', also: ['barquinho'] },
};
export const KEYS = Object.keys(WORDS);
export const MAX_LENGTH = 18;

export const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// Only letters, spaces and hyphens survive, so nothing odd reaches the page.
export const clean = raw =>
  String(raw).normalize('NFC').replace(/[^\p{L}\p{M}\s-]/gu, '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, MAX_LENGTH).trim();

// The key of a known word, or null. Accents and plurals do not matter.
export function findWord(raw) {
  const w = plain(clean(raw));
  return KEYS.find(k => [k, ...(WORDS[k].also ?? [])].some(form => w === form || w === form + 's')) ?? null;
}

// "água, alga e peixe"
export const list = names =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`;

export const greeting = hour => (hour < 5 ? 'boa noite' : hour < 12 ? 'bom dia' : hour < 18 ? 'boa tarde' : 'boa noite');
