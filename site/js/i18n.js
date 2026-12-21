// Texts of the landing page. The game is always in Portuguese: its texts are
// in index.html and game.js.
export const LANGS = ['de', 'en', 'pt'];

export const texts = {
  de: {
    by: 'von Martin Ulmer',
    intro: 'Hallo, ich bin Martin. Martemagua ist mein Spitzname.',
    name: 'mar + tem + água ist Portugiesisch und heißt „das Meer hat Wasser“.',
    projects: 'Projekte',
    projectsIntro: 'Was ich so baue. Die Apps selbst laufen privat bei mir zu Hause, hier sind sie im Kleinen zum Ausprobieren. Alle Namen, Reisen und Beträge sind erfunden.',
    imprint: 'Impressum',
    dataProtection: 'Datenschutz',
    privacy: 'Keine Cookies, kein Tracking.',
    source: 'Quellcode',
    language: 'Sprache',
    bottle: 'Eine Flasche treibt auf dem Wasser. Abtauchen?',
    description: 'Die persönliche Seite von Martin Ulmer, genannt Martemagua.',
  },
  en: {
    by: 'by Martin Ulmer',
    intro: "Hi, I'm Martin. Martemagua is my nickname.",
    name: 'mar + tem + água is Portuguese for “the sea has water”.',
    projects: 'Projects',
    projectsIntro: 'Things I make. The apps themselves run privately at my home; these are miniatures to play with. All names, trips and amounts are invented.',
    imprint: 'Legal notice',
    dataProtection: 'Privacy',
    privacy: 'No cookies, no tracking.',
    source: 'Source code',
    language: 'Language',
    bottle: 'A bottle is drifting on the water. Dive in?',
    description: 'The personal page of Martin Ulmer, known as Martemagua.',
  },
  pt: {
    by: 'por Martin Ulmer',
    intro: 'Oi, eu sou o Martin. Martemagua é o meu apelido.',
    name: 'mar + tem + água: o mar tem água, claro.',
    projects: 'Projetos',
    projectsIntro: 'Coisas que eu faço. Os apps de verdade rodam só na minha casa; aqui estão em miniatura, para brincar. Nomes, viagens e valores são inventados.',
    imprint: 'Aviso legal',
    dataProtection: 'Privacidade',
    privacy: 'Sem cookies, sem rastreamento.',
    source: 'Código-fonte',
    language: 'Idioma',
    bottle: 'Uma garrafa boia na água. Vamos mergulhar?',
    description: 'A página pessoal de Martin Ulmer, o Martemagua.',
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
