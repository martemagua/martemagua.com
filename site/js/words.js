// Every word the sea knows. A new word needs one entry here and a drawing with
// the same name in creatures.js.
//   pt, de, en: [how the sentence says it, what the page says when it appears,
//                other spellings …]. Accents, capitals and a plural with s are
//                understood anyway, and so are the words of all three languages,
//                whichever one the page speaks.
//   start: there from the beginning
//   card: always in the sea on the card, but to be found in the game
//   deep: only while the visitor is in the sea, never on the card
//   not: words that go when this one comes
//   room: how much of the sea it fills. 1 if not said, 0 for weather and light
export const WORDS = {
  agua: { room: 0, start: true,
    pt: ['água', ''],
    de: ['Wasser', ''],
    en: ['water', ''] },
  alga: { room: 0.5, card: true,
    pt: ['alga', ''],
    de: ['Algen', '', 'Alge', 'Seetang', 'Tang'],
    en: ['seaweed', '', 'kelp', 'algae'] },
  peixe: { card: true,
    pt: ['peixe', '', 'sardinha', 'cardume'],
    de: ['Fische', '', 'Fisch', 'Sardine', 'Sardinen', 'Fischschwarm'],
    en: ['fish', '', 'fishes', 'sardine'] },
  bolha: { room: 0, card: true,
    pt: ['bolha', ''],
    de: ['Blasen', '', 'Blase', 'Luftblase', 'Luftblasen'],
    en: ['bubbles', '', 'bubble'] },
  luz: { room: 0, deep: true, not: ['sol'],
    pt: ['luz', 'apagou tudo. passe o dedo no escuro.', 'luzes', 'plâncton'],
    de: ['Licht', 'alles dunkel. fahr mal mit dem Finger durchs Wasser.', 'Lichter', 'Meeresleuchten'],
    en: ['light', 'everything went dark. run your finger through the water.', 'plankton', 'glow'] },
  sal: { room: 0,
    pt: ['sal', 'agora sim, água salgada.', 'sais'],
    de: ['Salz', 'jetzt schmeckt es nach Meer.'],
    en: ['salt', 'now it tastes like the sea.'] },
  barco: {
    pt: ['barco', 'os peixes vão atrás dele.', 'barquinho', 'navio', 'veleiro', 'jangada', 'canoa'],
    de: ['ein Boot', 'die Fische schwimmen ihm nach.', 'Boote', 'Schiff', 'Schiffe', 'Segelboot'],
    en: ['a boat', 'the fish follow it.', 'ship', 'sailboat'] },

  polvo: {
    pt: ['polvo', 'mora no fundo. não o assuste.', 'polvinho', 'lula'],
    de: ['eine Krake', 'wohnt ganz unten. nicht erschrecken!', 'Kraken', 'Oktopus', 'Tintenfisch', 'Tintenfische'],
    en: ['an octopus', 'it lives at the bottom. don’t startle it.', 'octopuses', 'octopi', 'squid'] },
  concha: { room: 0.5,
    pt: ['concha', 'ela abre quando quer. ou quando você toca.', 'ostra', 'vieira', 'mexilhão', 'mexilhões', 'pérola'],
    de: ['eine Muschel', 'sie geht auf, wann sie will. oder wenn du sie berührst.', 'Muscheln', 'Auster', 'Austern', 'Perle', 'Perlen'],
    en: ['a shell', 'it opens when it feels like it. or when you touch it.', 'seashell', 'oyster', 'clam', 'mussel', 'pearl'] },
  estrela: { room: 0.5,
    pt: ['estrela', 'toque nela para ver uma pirueta.', 'estrela-do-mar', 'estrela do mar', 'estrelas-do-mar', 'estrelas do mar'],
    de: ['einen Seestern', 'berühr ihn, dann schlägt er ein Rad.', 'Seesterne', 'Stern', 'Sterne'],
    en: ['a starfish', 'touch it to see a somersault.', 'sea star', 'star'] },
  caranguejo: {
    pt: ['caranguejo', 'ele anda de lado e come o que cai.', 'siri'],
    de: ['eine Krabbe', 'sie läuft seitwärts und frisst, was herunterfällt.', 'Krabben', 'Krebs', 'Krebse'],
    en: ['a crab', 'it walks sideways and eats whatever falls.'] },
  coral: { room: 0.5,
    pt: ['coral', 'um bom lugar para se esconder.', 'corais', 'recife'],
    de: ['Korallen', 'ein gutes Versteck.', 'Koralle', 'Riff', 'Riffe', 'Korallenriff'],
    en: ['coral', 'a good place to hide.', 'reef', 'coral reef'] },
  tesouro: {
    pt: ['tesouro', 'está trancado? toque para ver.', 'baú', 'ouro', 'moeda'],
    de: ['einen Schatz', 'verschlossen? berühr ihn mal.', 'Schätze', 'Schatztruhe', 'Truhe', 'Gold', 'Münze', 'Münzen'],
    en: ['a treasure', 'is it locked? touch it and see.', 'treasure chest', 'chest', 'coin'] },
  ancora: { room: 0.5,
    pt: ['âncora', 'pesada. foi direto para o fundo.'],
    de: ['einen Anker', 'schwer. ist sofort auf den Grund gesunken.'],
    en: ['an anchor', 'heavy. it went straight to the bottom.'] },
  tubarao: {
    pt: ['tubarão', 'os peixes não gostaram.', 'tubarões'],
    de: ['einen Hai', 'die Fische sind nicht begeistert.', 'Haie', 'Haifisch'],
    en: ['a shark', 'the fish are not amused.'] },
  golfinho: {
    pt: ['golfinho', 'ele adora pular.', 'boto', 'delfim'],
    de: ['Delfine', 'sie springen für ihr Leben gern.', 'Delfin', 'Delphin', 'Delphine'],
    en: ['dolphins', 'they love to jump.', 'dolphin'] },
  baleia: { room: 2,
    pt: ['baleia', 'toque nela e saia de perto.', 'jubarte', 'cachalote'],
    de: ['einen Wal', 'berühr ihn und geh in Deckung.', 'Wale', 'Walfisch', 'Blauwal', 'Pottwal'],
    en: ['a whale', 'touch it and stand back.', 'humpback', 'blue whale'] },
  tartaruga: {
    pt: ['tartaruga', 'sem pressa nenhuma.'],
    de: ['eine Schildkröte', 'sie hat es überhaupt nicht eilig.', 'Schildkröten'],
    en: ['a turtle', 'in no hurry at all.', 'sea turtle', 'tortoise'] },
  'agua-viva': {
    pt: ['água-viva', 'bonita, mas não encoste.', 'água viva', 'águas-vivas', 'águas vivas', 'medusa', 'alforreca'],
    de: ['Quallen', 'schön, aber lieber nicht anfassen.', 'Qualle', 'Medusen'],
    en: ['jellyfish', 'pretty, but better not touch.', 'jelly fish'] },
  'cavalo-marinho': {
    pt: ['cavalo-marinho', 'ele se segura para não ir embora.', 'cavalo marinho', 'cavalos-marinhos', 'cavalos marinhos'],
    de: ['Seepferdchen', 'sie halten sich fest, um nicht wegzutreiben.', 'Seepferd'],
    en: ['seahorses', 'they hold on so they don’t drift away.', 'seahorse', 'sea horse'] },
  baiacu: {
    pt: ['baiacu', 'toque nele. ele não vai gostar.', 'peixe-balão', 'peixe balão'],
    de: ['einen Kugelfisch', 'berühr ihn. das wird er nicht mögen.', 'Kugelfische'],
    en: ['a pufferfish', 'touch it. it won’t like that.', 'puffer fish', 'blowfish'] },
  raia: {
    pt: ['raia', 'voa rente à areia.', 'arraia', 'manta'],
    de: ['einen Rochen', 'er fliegt dicht über den Sand.', 'Manta-Rochen', 'Mantarochen'],
    en: ['a ray', 'it flies just above the sand.', 'stingray', 'manta ray'] },
  sereia: {
    pt: ['sereia', 'quando ela canta, todos vêm.'],
    de: ['eine Meerjungfrau', 'wenn sie singt, kommen alle.', 'Meerjungfrauen', 'Nixe', 'Nixen', 'Sirene'],
    en: ['a mermaid', 'when she sings, everyone comes.', 'siren'] },
  mergulhador: {
    pt: ['mergulhador', 'ele procura alguma coisa.', 'mergulhadora', 'mergulhadores'],
    de: ['einen Taucher', 'er sucht etwas.', 'Taucherin'],
    en: ['a diver', 'clearly looking for something.', 'scuba diver'] },
  submarino: { room: 2,
    pt: ['submarino', 'todos a bordo.'],
    de: ['ein U-Boot', 'alle Mann an Bord.', 'U-Boote', 'Uboot', 'Uboote', 'Unterseeboot'],
    en: ['a submarine', 'all aboard.', 'sub'] },
  gaivota: {
    pt: ['gaivota', 'de olho nos peixes.', 'pássaro', 'ave'],
    de: ['Möwen', 'sie haben die Fische im Blick.', 'Möwe', 'Vogel', 'Vögel'],
    en: ['seagulls', 'they have an eye on the fish.', 'seagull', 'gull', 'bird'] },
  pato: { room: 0.5,
    pt: ['pato', 'quá.', 'patinho', 'pato de borracha'],
    de: ['eine Ente', 'quak.', 'Enten', 'Quietscheente', 'Badeente', 'Gummiente'],
    en: ['a duck', 'quack.', 'rubber duck', 'duckling'] },
  surfista: {
    pt: ['surfista', 'só falta uma onda.', 'prancha', 'surfe', 'surf'],
    de: ['einen Surfer', 'fehlt nur noch eine Welle.', 'Surferin', 'Surfbrett'],
    en: ['a surfer', 'just waiting for a wave.', 'surfboard', 'surfing'] },

  lixo: { deep: true,
    pt: ['lixo', 'que pena. toque nele para limpar o mar.', 'plástico'],
    de: ['Müll', 'wie schade. berühr ihn, um das Meer zu putzen.', 'Abfall', 'Plastik'],
    en: ['rubbish', 'what a shame. touch it to clean the sea.', 'trash', 'garbage', 'litter', 'plastic'] },
  onda: { room: 0, deep: true,
    pt: ['onda', 'segura!'],
    de: ['eine Welle', 'festhalten!', 'Wellen'],
    en: ['a big wave', 'hold on!', 'wave'] },
  vento: { room: 0, deep: true,
    pt: ['vento', 'ele empurra tudo o que boia.', 'ventania', 'brisa'],
    de: ['Wind', 'er schiebt alles an, was schwimmt.', 'Brise'],
    en: ['wind', 'it pushes everything that floats.', 'breeze'] },
  chuva: { room: 0, deep: true,
    pt: ['chuva', 'o mar já estava molhado mesmo.', 'tempestade'],
    de: ['Regen', 'nass war das Meer ja schon.', 'Sturm', 'Gewitter'],
    en: ['rain', 'the sea was wet anyway.', 'storm'] },
  sol: { room: 0, deep: true, not: ['lua', 'luz'],
    pt: ['sol', 'agora é de tarde.', 'sóis', 'dia'],
    de: ['Sonne', 'jetzt ist Nachmittag.', 'Tag'],
    en: ['sunshine', 'now it is afternoon.', 'sun', 'day'] },
  lua: { room: 0, deep: true, not: ['sol'],
    pt: ['lua', 'agora é noite.', 'noite', 'luar'],
    de: ['Mondschein', 'jetzt ist Nacht.', 'Mond', 'Nacht'],
    en: ['moonlight', 'now it is night.', 'moon', 'night'] },
  musica: { room: 0, deep: true,
    pt: ['música', 'todo mundo dançando. com som é melhor.', 'festa', 'samba', 'dança'],
    de: ['Musik', 'alle tanzen. mit Ton ist es noch schöner.', 'Party', 'Tanz', 'Fest'],
    en: ['music', 'everybody is dancing. it is better with sound.', 'dance', 'dancing'] },
};
export const KEYS = Object.keys(WORDS);
export const MAX_LENGTH = 18;

// What the page says when two things meet. The first pair that fits counts.
export const PAIRS = [
  ['chuva', 'sol', { pt: 'olha, um arco-íris!', de: 'schau, ein Regenbogen!', en: 'look, a rainbow!' }],
  ['tubarao', 'golfinho', { pt: 'o golfinho põe o tubarão para correr.', de: 'die Delfine verjagen den Hai.', en: 'the dolphins chase the shark away.' }],
  ['onda', 'surfista', { pt: 'a onda chegou para o surfista.', de: 'da ist sie, die Welle für den Surfer.', en: 'here comes the surfer’s wave.' }],
  ['ancora', 'barco', { pt: 'o barco não vai mais longe.', de: 'das Boot kommt nicht mehr weit.', en: 'the boat won’t get far now.' }],
  ['tartaruga', 'agua-viva', { pt: 'a tartaruga adora água-viva.', de: 'die Schildkröte liebt Quallen.', en: 'the turtle loves jellyfish.' }],
  ['tesouro', 'mergulhador', { pt: 'o mergulhador achou o que procurava.', de: 'der Taucher hat gefunden, was er suchte.', en: 'that is what the diver was looking for.' }],
  ['sereia', 'barco', { pt: 'cuidado, barco: a sereia está cantando.', de: 'Vorsicht, Boot: die Meerjungfrau singt.', en: 'careful, boat: the mermaid is singing.' }],
  ['gaivota', 'barco', { pt: 'a gaivota pega carona no barco.', de: 'eine Möwe fährt auf dem Boot mit.', en: 'a seagull hitches a ride on the boat.' }],
  ['golfinho', 'barco', { pt: 'o golfinho acompanha o barco.', de: 'die Delfine begleiten das Boot.', en: 'the dolphins keep the boat company.' }],
  ['tubarao', 'baiacu', { pt: 'baiacu cheio, tubarão longe.', de: 'Kugelfisch rund, Hai weg.', en: 'puffed-up fish, faraway shark.' }],
  ['tubarao', 'coral', { pt: 'os peixes correm para o coral.', de: 'die Fische flüchten in die Korallen.', en: 'the fish flee to the coral.' }],
  ['tubarao', 'polvo', { pt: 'o polvo já preparou a tinta.', de: 'die Krake hält schon die Tinte bereit.', en: 'the octopus has its ink ready.' }],
  ['lixo', 'caranguejo', { pt: 'o caranguejo ajuda na limpeza.', de: 'die Krabbe hilft beim Putzen.', en: 'the crab helps with the cleaning.' }],
  ['luz', 'agua-viva', { pt: 'as águas-vivas brilham no escuro.', de: 'die Quallen leuchten im Dunkeln.', en: 'the jellyfish glow in the dark.' }],
  ['luz', 'concha', { pt: 'tem uma pérola brilhando na concha.', de: 'in der Muschel leuchtet eine Perle.', en: 'a pearl is glowing in the shell.' }],
  ['luz', 'submarino', { pt: 'o submarino acendeu o farol.', de: 'das U-Boot hat den Scheinwerfer an.', en: 'the submarine turned its headlight on.' }],
  ['luz', 'mergulhador', { pt: 'o mergulhador acendeu a lanterna.', de: 'der Taucher hat die Lampe an.', en: 'the diver’s lamp is on.' }],
  ['polvo', 'concha', { pt: 'o polvo ficou curioso com a concha.', de: 'die Krake ist neugierig auf die Muschel.', en: 'the octopus is curious about the shell.' }],
  ['alga', 'cavalo-marinho', { pt: 'o cavalo-marinho se segura na alga.', de: 'die Seepferdchen halten sich an den Algen fest.', en: 'the seahorses hold on to the seaweed.' }],
  ['vento', 'barco', { pt: 'vento na vela!', de: 'Wind im Segel!', en: 'wind in the sail!' }],
];
// What to say when k has just appeared among the things that are on.
export function remark(k, has, lang) {
  const pair = PAIRS.find(([a, b]) => (a === k && has(b)) || (b === k && has(a)));
  return pair ? pair[2][lang] : WORDS[k][lang][1];
}

// "eine Krake" for a sentence, "Krake" for a button.
export const phrase = (k, lang) => WORDS[k][lang][0];
export const nameOf = (k, lang) => phrase(k, lang).replace(/^(?:an?|einen?|ein) /, '');

export const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// Only letters, spaces and hyphens survive, so nothing odd reaches the page.
export const clean = raw =>
  String(raw).normalize('NFC').replace(/[^\p{L}\p{M}\s-]/gu, '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, MAX_LENGTH).trim();

// Every spelling of a word. German umlauts may also be typed as ae, oe, ue.
export const spellings = k => [...new Set(['pt', 'de', 'en'].flatMap(lang => [nameOf(k, lang), ...WORDS[k][lang].slice(2)])
  .flatMap(s => [plain(s), plain(s.toLowerCase().replace(/[äöü]/g, c => `${plain(c)}e`))]))];
const DICTIONARY = new Map(KEYS.flatMap(k => spellings(k).map(s => [s, k])));

// The key of a known word, or null. Accents, capitals and a plural s do not matter.
export function findWord(raw) {
  const w = plain(clean(raw));
  return DICTIONARY.get(w) ?? (w.endsWith('s') ? DICTIONARY.get(w.slice(0, -1)) : null) ?? null;
}

export const roomOf = k => WORDS[k].room ?? 1;
