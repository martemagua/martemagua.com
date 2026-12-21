// Everything the card says about you. This is the file to edit to add a
// project, a link or the CV. Texts need all three languages; a test checks it.

// An entry with an empty url is not shown.
export const links = [
  { label: { de: 'Lebenslauf', en: 'CV', pt: 'Currículo' }, url: '' },
  { label: { de: 'LinkedIn', en: 'LinkedIn', pt: 'LinkedIn' }, url: 'https://www.linkedin.com/in/martinulmer/' },
  { label: { de: 'GitHub', en: 'GitHub', pt: 'GitHub' }, url: 'https://github.com/martemagua' },
];

// The projects under the water line. Each entry can have
//   demo: a miniature from js/demos/ with invented data
//   url:  a link, only for projects that are open to everyone
export const projects = [
  {
    name: 'Friend Map', demo: 'friendmap',
    text: {
      de: 'Eine Karte der eigenen Leute: wer wen kennt und woher. Freunde sind Punkte in einem Netz, das sich selbst sortiert, Kreise wie Schule oder Sport ziehen ihre Leute zusammen. Aus der eigenen Fotosammlung weiß die App, wann man jemanden zuletzt gesehen hat.',
      en: 'A map of your people: who knows whom, and from where. Friends are dots in a net that sorts itself, and circles like school or sports pull their people together. From your own photo library the app knows when you last saw someone.',
      pt: 'Um mapa da sua gente: quem conhece quem, e de onde. Os amigos são pontos numa rede que se organiza sozinha, e círculos como escola ou esporte aproximam as pessoas. Pelas suas próprias fotos, o app sabe quando você viu alguém pela última vez.',
    },
  },
  {
    name: 'Fernweh', demo: 'fernweh',
    text: {
      de: 'Ein Reisetagebuch als Weltkugel, die sich mit der Zeit füllt. Eine Reise besteht aus Etappen, ob mit Flugzeug, Zug, Schiff oder zu Fuß, und aus den Orten, an denen man geblieben ist. Es geht um das, was war: keine Verspätungen, keine Gates.',
      en: 'A travel journal in the shape of a globe that fills up over time. A trip is made of legs, by plane, train, ship or on foot, and of the places you stayed. It is about what has been: no delays, no gates.',
      pt: 'Um diário de viagem em forma de globo, que vai se enchendo com o tempo. Uma viagem é feita de trechos, de avião, trem, navio ou a pé, e dos lugares onde se ficou. O que importa é o que já foi: nada de atrasos nem portões.',
    },
  },
  {
    name: 'HausManager', demo: 'hausmanager',
    text: {
      de: 'Hauskosten und die Nebenkostenabrechnung. Jede Rechnung wird auf den Tag genau auf die Wohnungen verteilt, nach Fläche, Personen oder Zähler. Steht eine Wohnung leer, trägt der Vermieter ihren Teil. Am Ende kommt eine fertige Abrechnung als PDF heraus.',
      en: 'The costs of a house and the yearly statement for its tenants. Every bill is split between the flats to the day, by floor area, people or meter. While a flat stands empty, the landlord carries its part. What comes out is a finished statement as a PDF.',
      pt: 'Os custos de uma casa e o acerto anual com os inquilinos. Cada conta é dividida entre os apartamentos, dia por dia, por área, pessoas ou medidor. Se um apartamento fica vazio, o proprietário paga a parte dele. No fim sai um demonstrativo pronto em PDF.',
    },
  },
];
