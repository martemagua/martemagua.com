// Everything the card says about you. This is the file to edit to add a
// project, a link or the CV. Texts need all three languages; a test checks it.

// An entry with an empty url is not shown.
export const links = [
  { label: { de: 'Lebenslauf', en: 'CV', pt: 'Currículo' }, url: '' },
  { label: { de: 'GitHub', en: 'GitHub', pt: 'GitHub' }, url: 'https://github.com/martemagua' },
];

// url is optional: a project without one is listed but not clickable.
export const projects = [
  {
    name: 'martemagua.com',
    url: 'https://github.com/martemagua/martemagua.com',
    text: {
      de: 'Diese Seite. Sie ist handgeschrieben, kommt ohne Framework aus und hat mehr Tiefgang, als man zuerst sieht.',
      en: 'This page. Written by hand, without a framework, and deeper than it looks at first.',
      pt: 'Esta página. Escrita à mão, sem framework, e mais funda do que parece.',
    },
  },
];
