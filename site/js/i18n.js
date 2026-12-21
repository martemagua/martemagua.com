// Texts of the landing page. The game is always in Portuguese: its texts are
// in index.html and game.js.
export const LANGS = ['de', 'en', 'pt'];

export const texts = {
  de: {
    by: 'von Martin Ulmer',
    intro: 'Hallo, ich bin Martin. Martemagua ist mein Spitzname, und hier sammle ich, was ich so baue.',
    name: 'mar + tem + água ist Portugiesisch und heißt „das Meer hat Wasser“.',
    projects: 'Projekte',
    privacy: 'Keine Cookies, kein Tracking.',
    source: 'Quellcode',
    language: 'Sprache',
    bottle: 'Eine Flasche treibt auf dem Wasser. Abtauchen?',
    description: 'Martemagua von Martin Ulmer: wer ich bin und was ich baue.',
  },
  en: {
    by: 'by Martin Ulmer',
    intro: "Hi, I'm Martin. Martemagua is my nickname, and this is where I keep the things I make.",
    name: 'mar + tem + água is Portuguese for “the sea has water”.',
    projects: 'Projects',
    privacy: 'No cookies, no tracking.',
    source: 'Source code',
    language: 'Language',
    bottle: 'A bottle is drifting on the water. Dive in?',
    description: 'Martemagua by Martin Ulmer: who I am and what I make.',
  },
  pt: {
    by: 'por Martin Ulmer',
    intro: 'Oi, eu sou o Martin. Martemagua é o meu apelido, e aqui eu guardo as coisas que faço.',
    name: 'mar + tem + água: o mar tem água, claro.',
    projects: 'Projetos',
    privacy: 'Sem cookies, sem rastreamento.',
    source: 'Código-fonte',
    language: 'Idioma',
    bottle: 'Uma garrafa boia na água. Vamos mergulhar?',
    description: 'Martemagua por Martin Ulmer: quem eu sou e o que eu faço.',
  },
};

// The visitor's own choice wins, then the first browser language we speak,
// then English.
export function pickLanguage(stored, preferred = []) {
  if (LANGS.includes(stored)) return stored;
  for (const tag of preferred) {
    const lang = String(tag).toLowerCase().split('-')[0];
    if (LANGS.includes(lang)) return lang;
  }
  return 'en';
}
