// Everything the card says about you. This is the file to edit to add a
// project, a link or the CV. Texts need all three languages; a test checks it.

// An entry with an empty url is not shown.
export const links = [
  { label: { de: 'Projekte', en: 'Projects', pt: 'Projetos' }, url: '#projects' },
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
      de: 'Hauskosten und die Nebenkostenabrechnung. Jede Rechnung wird auf den Tag genau auf die Wohnungen verteilt, zum Beispiel nach Fläche oder Personen. Steht eine Wohnung leer, trägt der Vermieter ihren Teil. Am Ende kommt eine fertige Abrechnung als PDF heraus.',
      en: 'The costs of a house and the yearly statement for its tenants. Every bill is split between the flats to the day, for example by floor area or people. While a flat stands empty, the landlord carries its part. What comes out is a finished statement as a PDF.',
      pt: 'Os custos de uma casa e o acerto anual com os inquilinos. Cada conta é dividida entre os apartamentos, dia por dia, por exemplo por área ou por pessoas. Se um apartamento fica vazio, o proprietário paga a parte dele. No fim sai um demonstrativo pronto em PDF.',
    },
  },
  {
    name: 'Events', demo: 'events',
    text: {
      de: 'Alles, wo ich war: Konzerte, Theater, Läufe, Ausstellungen. Aus einem Ticket liest eine KI Datum und Ort und sucht den Rest dazu, etwa Vorband und Setlist. Ist der Abend vorbei, wird das Ticket abgerissen, und die Fotos von damals kommen dazu.',
      en: 'Everything I went to: concerts, theatre, races, exhibitions. An AI reads date and place from a ticket and looks up the rest, such as the support act and the setlist. Once the evening is over, the ticket is torn off and the photos from that night join it.',
      pt: 'Tudo a que eu fui: shows, teatro, corridas, exposições. Uma IA lê a data e o lugar no ingresso e procura o resto, como a banda de abertura e o repertório. Quando a noite acaba, o ingresso é destacado e as fotos daquele dia entram junto.',
    },
  },
  {
    name: 'Garage', demo: 'garage',
    text: {
      de: 'Das Serviceheft für die Autos. Eine KI liest Werkstattrechnungen und TÜV-Berichte, ich prüfe und bestätige. Daraus entstehen Verlauf und Kosten je Auto, und die App meldet, was nach Kilometern oder Datum als Nächstes fällig ist.',
      en: 'The service book for the cars. An AI reads workshop invoices and inspection reports, I check and confirm. That gives each car its history and costs, and the app says what is due next, by mileage or by date.',
      pt: 'O livro de manutenção dos carros. Uma IA lê as notas da oficina e os laudos de inspeção, eu confiro e confirmo. Daí saem o histórico e os custos de cada carro, e o app avisa o que vence em seguida, por quilometragem ou por data.',
    },
  },
];
