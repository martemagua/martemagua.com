// Texts of the landing page. The game is always in Portuguese: its texts are
// in index.html and game.js.
export const LANGS = ['de', 'en', 'pt'];

export const texts = {
  de: {
    by: 'von Martin Ulmer',
    intro: 'Hallo, ich bin Martin. Ich baue gern Dinge, die Spaß machen und manchmal nützlich sind.',
    name: 'Martemagua ist mein Spitzname: mar + tem + água, Portugiesisch für „das Meer hat Wasser“.',
    projects: 'Projekte',
    projectsIntro: 'Was ich so baue. Die Apps selbst laufen privat bei mir zu Hause, hier sind sie im Kleinen zum Ausprobieren. Alle Namen, Reisen und Beträge sind erfunden.',
    imprint: 'Impressum',
    dataProtection: 'Datenschutz',
    privacy: 'Kein Tracking, keine Werbung.',
    demoFailed: 'Das hat nicht geladen.',
    retry: 'Noch einmal versuchen',
    source: 'Quellcode',
    language: 'Sprache',
    bottle: 'Eine Flasche treibt auf dem Wasser. Abtauchen?',
    description: 'Die persönliche Seite von Martin Ulmer, genannt Martemagua.',
  },
  en: {
    by: 'by Martin Ulmer',
    intro: "Hi, I'm Martin. I like to build things that are fun and sometimes useful.",
    name: 'Martemagua is my nickname: mar + tem + água, Portuguese for “the sea has water”.',
    projects: 'Projects',
    projectsIntro: 'Things I make. The apps themselves run privately at my home; these are miniatures to play with. All names, trips and amounts are invented.',
    imprint: 'Legal notice',
    dataProtection: 'Privacy',
    privacy: 'No tracking, no ads.',
    demoFailed: 'This did not load.',
    retry: 'Try again',
    source: 'Source code',
    language: 'Language',
    bottle: 'A bottle is drifting on the water. Dive in?',
    description: 'The personal page of Martin Ulmer, known as Martemagua.',
  },
  pt: {
    by: 'por Martin Ulmer',
    intro: 'Oi, eu sou o Martin. Gosto de criar coisas divertidas e, às vezes, úteis.',
    name: 'Martemagua é o meu apelido: mar + tem + água. O mar tem água, claro.',
    projects: 'Projetos',
    projectsIntro: 'Coisas que eu faço. Os apps de verdade rodam só na minha casa; aqui estão em miniatura, para brincar. Nomes, viagens e valores são inventados.',
    imprint: 'Aviso legal',
    dataProtection: 'Privacidade',
    privacy: 'Sem rastreamento, sem anúncios.',
    demoFailed: 'Isto não carregou.',
    retry: 'Tentar de novo',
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
