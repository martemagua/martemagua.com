// Everything the card says about you. This is the file to edit to add a
// project, a link or the CV. Texts need all three languages; a test checks it.

// An entry with an empty url is not shown.
export const links = [
  { label: { de: 'Lebenslauf', en: 'CV', pt: 'Currículo' }, url: '' },
  { label: { de: 'LinkedIn', en: 'LinkedIn', pt: 'LinkedIn' }, url: 'https://www.linkedin.com/in/martinulmer/' },
  { label: { de: 'GitHub', en: 'GitHub', pt: 'GitHub' }, url: 'https://github.com/martemagua' },
];

// Only projects that are open to everyone belong here (Martin, Dec 2026). While
// the list is empty the page has no projects section. An entry looks like this:
//   { name: 'Name', url: 'https://…', text: { de: '…', en: '…', pt: '…' } },
export const projects = [];
