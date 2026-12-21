// The page about Martin (martin.html): all its words, in three languages.
// To change something, change it in all three; a test compares them.

// While this is false, the page exists only at test addresses: the build for
// martemagua.com leaves it out (build.js). To release it, set it to true and
// add it to the links in content.js.
export const PUBLISHED = false;

// Which strength (learn, build, between) each station shows. Newest first.
export const STATIONS = [
  { id: 'marsh', skills: ['learn', 'build', 'between'] },
  { id: 'gap', skills: [] },
  { id: 'ventum', skills: ['learn', 'build'] },
  { id: 'sparkasse', skills: ['learn'] },
  { id: 'hm', skills: ['learn', 'build'] },
  { id: 'bachelor', skills: [] },
  { id: 'arri', skills: ['learn', 'between'] },
  { id: 'before', skills: [] },
  { id: 'school', skills: ['between'] },
];
export const SKILLS = ['learn', 'build', 'between'];
export const PROJECTS = ['plugin', 'mart', 'home', 'workshop'];

export const about = {
  de: {
    title: 'Über Martin Ulmer', home: 'Startseite', language: 'Sprache', avatar: 'Gezeichnetes Porträt von Martin',
    hello: 'Hallo, ich bin Martin.',
    lead: 'Ich helfe Leuten, Neues zu lernen, und baue Werkzeuge, die ihnen Arbeit abnehmen.',
    now: 'Zurzeit bin ich Account Specialist bei Marsh in München. Zu Hause bin ich in Freising.',
    print: 'Als PDF speichern', top: 'Zurück nach oben',
    canTitle: 'Was ich gut kann', canHint: 'Wähl eine Stärke aus und sieh, wo sie herkommt.', from: 'Das steckt dahinter',
    skills: {
      learn: ['Leute mitnehmen', 'Trainings, Webinare und E-Learnings. Angefangen habe ich mit Lerneinheiten für die ARRI Academy, heute moderiere ich Runden zum Einsatz von KI im Arbeitsalltag.', 'Moderation und Regie, Scrum-Trainings, Kurskonzepte, Video-Anleitungen, Miro, Slido'],
      build: ['Werkzeuge bauen', 'Dashboards, kleine Apps und Abläufe, die Handarbeit ersparen. Im Beruf und zu Hause.', 'Excel, PowerPoint, Power Automate, Power Apps, SharePoint, Claude, Grundlagen in SQL und Python'],
      between: ['Zwischen Ländern vermitteln', 'Internationale Kunden, globale und lokale Teams: Ich sorge dafür, dass alle vom Selben reden.', 'Deutsch und Portugiesisch als Muttersprachen, Englisch verhandlungssicher'],
    },
    builtTitle: 'Was ich gebaut habe',
    projects: {
      plugin: ['Ein Claude-Plugin', 'Macht aus Excel-Listen Dashboards zum Anklicken. Kolleginnen und Kollegen arbeiten damit.', 'Bei Marsh'],
      mart: ['MART', 'Eine Datenbank für Aufgaben und Auswertungen, die auch KI-Assistenten befragen können. Sie hat mein erstes Tool, MAPT, abgelöst.', 'Privates Projekt für die Arbeit'],
      home: ['Apps für zu Hause', 'Reisen, Freunde, Nebenkosten, Tickets, Autos. Auf der Startseite kannst du sie im Kleinen ausprobieren.', 'Mit Claude, auf dem eigenen Server'],
      workshop: ['Ein Scrum-Workshop', 'Selbst entwickelt, für eine gemeinnützige Technologieschule.', 'Bei Ventum Consulting'],
    },
    wayTitle: 'Wie ich hierher kam',
    stations: {
      marsh: ['seit 2025', 'Account Specialist', 'Marsh, München', 'Internationale Großkunden betreuen, alle zwei Wochen KI-Runden moderieren, Dashboards für Kundentermine bauen.'],
      gap: ['2024 – 2025', 'Gap Year', '', ''],
      ventum: ['2023 – 2024', 'Werkstudent Business & IT Transformation', 'Ventum Consulting, München', 'Scrum-Trainings vorbereiten und halten, Unterlagen schreiben, ein Referenz-Tool mit Power Apps bauen.'],
      sparkasse: ['2022 – 2023', 'Praktikum und Werkstudent', 'Sparkassenakademie Bayern, Landshut', 'Webinare moderieren und Regie führen, Kurskonzepte und Unterlagen schreiben, Weiterbildung zum Innovationscoach.'],
      hm: ['2021 – 2022', 'Studentische Hilfskraft', 'Hochschule München', 'Einen Data-Science-Workshop entwickeln, ein Alumni-Programm aufbauen.'],
      bachelor: ['2020 – 2024', 'B.A. Betriebswirtschaft', 'Hochschule München', 'Agiles Projektmanagement und Internationales Management. Nebenbei Fachschaft und Fakultätsrat.'],
      arri: ['2018 – 2019', 'Praktika', 'ARRI Academy, ARRI Rental und Cine-Mobil, München', 'E-Learnings schreiben, Online-Trainings begleiten, internationale Kunden betreuen.'],
      before: ['davor', 'Maschinenwesen und Mechatronik', 'TU München und KIT', 'Angefangen, dann die Richtung gewechselt.'],
      school: ['ganz am Anfang', 'Abitur', 'Deutsche Schule Valinhos, Brasilien', ''],
    },
    elseTitle: 'Und sonst so',
    interests: [['Selbstverteidigung', 'Trainer beim TSV Jahn Freising, seit 2022'], ['Kochen', ''], ['Film', ''], ['KI und Selfhosting', 'auf dem eigenen Server zu Hause']],
  },
  en: {
    title: 'About Martin Ulmer', home: 'Home', language: 'Language', avatar: 'Drawn portrait of Martin',
    hello: "Hello, I'm Martin.",
    lead: 'I help people learn new things, and I build tools that take work off their hands.',
    now: "At the moment I'm an Account Specialist at Marsh in Munich. Home is Freising, just north of it.",
    print: 'Save as PDF', top: 'Back to the top',
    canTitle: "What I'm good at", canHint: 'Pick a strength and see where it comes from.', from: 'Where it comes from',
    skills: {
      learn: ['Bringing people along', 'Trainings, webinars and e-learning. I started with lessons for the ARRI Academy; today I host sessions on using AI in everyday work.', 'Hosting and directing, Scrum trainings, course design, video guides, Miro, Slido'],
      build: ['Building tools', 'Dashboards, small apps and workflows that save manual work. At work and at home.', 'Excel, PowerPoint, Power Automate, Power Apps, SharePoint, Claude, basic SQL and Python'],
      between: ['Working between countries', 'International clients, global and local teams: I make sure everyone is talking about the same thing.', 'German and Portuguese as native languages, business fluent English'],
    },
    builtTitle: "What I've built",
    projects: {
      plugin: ['A Claude plugin', 'Turns Excel lists into dashboards you can click through. Colleagues work with it.', 'At Marsh'],
      mart: ['MART', 'A database for tasks and reports that AI assistants can query too. It replaced my first tool, MAPT.', 'Private project for work'],
      home: ['Apps for home', 'Trips, friends, house costs, tickets, cars. You can try small versions on the start page.', 'With Claude, on my own server'],
      workshop: ['A Scrum workshop', 'My own design, for a non-profit technology school.', 'At Ventum Consulting'],
    },
    wayTitle: 'How I got here',
    stations: {
      marsh: ['since 2025', 'Account Specialist', 'Marsh, Munich', 'Looking after large international clients, hosting AI sessions every two weeks, building dashboards for client meetings.'],
      gap: ['2024 – 2025', 'Gap year', '', ''],
      ventum: ['2023 – 2024', 'Working student, Business & IT Transformation', 'Ventum Consulting, Munich', 'Preparing and giving Scrum trainings, writing course material, building a reference tool with Power Apps.'],
      sparkasse: ['2022 – 2023', 'Intern and working student', 'Sparkassenakademie Bayern, Landshut', 'Hosting and directing webinars, writing course concepts and material, training as an innovation coach.'],
      hm: ['2021 – 2022', 'Student assistant', 'Munich University of Applied Sciences', 'Developing a data science workshop, setting up an alumni programme.'],
      bachelor: ['2020 – 2024', 'B.A. Business Administration', 'Munich University of Applied Sciences', 'Agile project management and international management. On the side, student council and faculty council.'],
      arri: ['2018 – 2019', 'Internships', 'ARRI Academy, ARRI Rental and Cine-Mobil, Munich', 'Writing e-learning, supporting online trainings, looking after international clients.'],
      before: ['before that', 'Mechanical engineering and mechatronics', 'TU Munich and KIT', 'Started, then changed direction.'],
      school: ['at the very start', 'Abitur (A levels)', 'German school in Valinhos, Brazil', ''],
    },
    elseTitle: 'And besides that',
    interests: [['Self-defence', 'Trainer at TSV Jahn Freising since 2022'], ['Cooking', ''], ['Film', ''], ['AI and self-hosting', 'on my own server at home']],
  },
  pt: {
    title: 'Sobre Martin Ulmer', home: 'Início', language: 'Idioma', avatar: 'Retrato desenhado do Martin',
    hello: 'Oi, eu sou o Martin.',
    lead: 'Eu ajudo pessoas a aprender coisas novas e construo ferramentas que poupam trabalho.',
    now: 'No momento sou Account Specialist na Marsh, em Munique. Moro em Freising, ali do lado.',
    print: 'Salvar como PDF', top: 'Voltar ao topo',
    canTitle: 'O que eu faço bem', canHint: 'Escolha um ponto forte e veja de onde ele vem.', from: 'De onde isso vem',
    skills: {
      learn: ['Trazer as pessoas junto', 'Treinamentos, webinars e e-learning. Comecei com aulas para a ARRI Academy; hoje conduzo encontros sobre o uso de IA no dia a dia do trabalho.', 'Moderação e direção, treinamentos de Scrum, desenho de cursos, tutoriais em vídeo, Miro, Slido'],
      build: ['Construir ferramentas', 'Dashboards, pequenos apps e fluxos que poupam trabalho manual. No trabalho e em casa.', 'Excel, PowerPoint, Power Automate, Power Apps, SharePoint, Claude, noções de SQL e Python'],
      between: ['Trabalhar entre países', 'Clientes internacionais, equipes globais e locais: eu cuido para que todos falem da mesma coisa.', 'Alemão e português como línguas maternas, inglês fluente para negócios'],
    },
    builtTitle: 'O que eu já construí',
    projects: {
      plugin: ['Um plugin para o Claude', 'Transforma listas do Excel em dashboards interativos. Colegas trabalham com ele.', 'Na Marsh'],
      mart: ['MART', 'Um banco de dados para tarefas e relatórios que assistentes de IA também podem consultar. Ele substituiu minha primeira ferramenta, a MAPT.', 'Projeto particular para o trabalho'],
      home: ['Apps para casa', 'Viagens, amigos, custos da casa, ingressos, carros. Na página inicial dá para brincar com versões pequenas.', 'Com o Claude, no meu próprio servidor'],
      workshop: ['Um workshop de Scrum', 'Criado por mim, para uma escola de tecnologia sem fins lucrativos.', 'Na Ventum Consulting'],
    },
    wayTitle: 'Como cheguei aqui',
    stations: {
      marsh: ['desde 2025', 'Account Specialist', 'Marsh, Munique', 'Atender grandes clientes internacionais, conduzir encontros sobre IA a cada duas semanas, criar dashboards para reuniões com clientes.'],
      gap: ['2024 – 2025', 'Ano sabático', '', ''],
      ventum: ['2023 – 2024', 'Estagiário em Business & IT Transformation', 'Ventum Consulting, Munique', 'Preparar e dar treinamentos de Scrum, escrever materiais, criar uma ferramenta de referências com Power Apps.'],
      sparkasse: ['2022 – 2023', 'Estágio e trabalho durante a faculdade', 'Sparkassenakademie Bayern, Landshut', 'Moderar e dirigir webinars, escrever conceitos e materiais de cursos, formação como coach de inovação.'],
      hm: ['2021 – 2022', 'Assistente estudantil', 'Hochschule München', 'Criar um workshop de ciência de dados, montar um programa de ex-alunos.'],
      bachelor: ['2020 – 2024', 'Bacharelado em Administração', 'Hochschule München', 'Gestão ágil de projetos e gestão internacional. Em paralelo, centro acadêmico e conselho da faculdade.'],
      arri: ['2018 – 2019', 'Estágios', 'ARRI Academy, ARRI Rental e Cine-Mobil, Munique', 'Escrever e-learnings, apoiar treinamentos on-line, atender clientes internacionais.'],
      before: ['antes disso', 'Engenharia mecânica e mecatrônica', 'TU München e KIT', 'Comecei e depois mudei de rumo.'],
      school: ['bem no começo', 'Ensino médio (Abitur)', 'Escola alemã de Valinhos, Brasil', ''],
    },
    elseTitle: 'E além disso',
    interests: [['Defesa pessoal', 'Treinador no TSV Jahn Freising desde 2022'], ['Cozinhar', ''], ['Cinema', ''], ['IA e self-hosting', 'no meu próprio servidor em casa']],
  },
};
