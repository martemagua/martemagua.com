// Every word the sea knows. A new word needs one entry here and a drawing with
// the same name in creatures.js.
//   name: how it is written     also: other spellings, without accents
//   tip: what the page says when it appears
//   start: there from the beginning
//   deep: only while the visitor is in the sea, never on the card
//   not: words that go when this one comes
export const WORDS = {
  agua:  { name: 'água', start: true },
  alga:  { name: 'alga', start: true },
  peixe: { name: 'peixe', also: ['sardinha', 'cardume'], start: true },
  bolha: { name: 'bolha', start: true },
  luz:   { name: 'luz', also: ['luzes', 'plancton'], deep: true, not: ['sol'], tip: 'apagou tudo. passe o dedo no escuro.' },
  sal:   { name: 'sal', also: ['sais'], tip: 'agora sim, água salgada.' },
  barco: { name: 'barco', also: ['barquinho', 'navio', 'veleiro', 'jangada', 'canoa'], tip: 'os peixes vão atrás dele.' },

  polvo:     { name: 'polvo', also: ['polvinho', 'lula'], tip: 'mora no fundo. não o assuste.' },
  concha:    { name: 'concha', also: ['ostra', 'vieira', 'mexilhao', 'mexilhoes', 'perola'], tip: 'ela abre quando quer. ou quando você toca.' },
  estrela:   { name: 'estrela', also: ['estrela-do-mar', 'estrela do mar', 'estrelas-do-mar', 'estrelas do mar'], tip: 'toque nela para ver uma pirueta.' },
  caranguejo:{ name: 'caranguejo', also: ['siri'], tip: 'ele anda de lado e come o que cai.' },
  coral:     { name: 'coral', also: ['corais', 'recife'], tip: 'um bom lugar para se esconder.' },
  tesouro:   { name: 'tesouro', also: ['bau', 'ouro', 'moeda'], tip: 'está trancado? toque para ver.' },
  ancora:    { name: 'âncora', tip: 'pesada. foi direto para o fundo.' },
  tubarao:   { name: 'tubarão', also: ['tubaroes'], tip: 'os peixes não gostaram.' },
  golfinho:  { name: 'golfinho', also: ['boto', 'delfim'], tip: 'ele adora pular.' },
  baleia:    { name: 'baleia', also: ['jubarte', 'cachalote'], tip: 'toque nela e saia de perto.' },
  tartaruga: { name: 'tartaruga', tip: 'sem pressa nenhuma.' },
  'agua-viva': { name: 'água-viva', also: ['agua viva', 'aguas-vivas', 'aguas vivas', 'medusa', 'alforreca'], tip: 'bonita, mas não encoste.' },
  'cavalo-marinho': { name: 'cavalo-marinho', also: ['cavalo marinho', 'cavalos-marinhos', 'cavalos marinhos'], tip: 'ele se segura para não ir embora.' },
  baiacu:    { name: 'baiacu', also: ['peixe-balao', 'peixe balao'], tip: 'toque nele. ele não vai gostar.' },
  raia:      { name: 'raia', also: ['arraia', 'manta'], tip: 'voa rente à areia.' },
  sereia:    { name: 'sereia', tip: 'quando ela canta, todos vêm.' },
  mergulhador: { name: 'mergulhador', also: ['mergulhadora', 'mergulhadores'], tip: 'ele procura alguma coisa.' },
  submarino: { name: 'submarino', tip: 'todos a bordo.' },
  gaivota:   { name: 'gaivota', also: ['passaro', 'ave'], tip: 'de olho nos peixes.' },
  pato:      { name: 'pato', also: ['patinho', 'pato de borracha'], tip: 'quá.' },
  surfista:  { name: 'surfista', also: ['prancha', 'surfe', 'surf'], tip: 'só falta uma onda.' },

  lixo:   { name: 'lixo', also: ['plastico'], deep: true, tip: 'que pena. toque nele para limpar o mar.' },
  onda:   { name: 'onda', deep: true, tip: 'segura!' },
  vento:  { name: 'vento', also: ['ventania', 'brisa'], deep: true, tip: 'ele empurra tudo o que boia.' },
  chuva:  { name: 'chuva', also: ['tempestade'], deep: true, tip: 'o mar já estava molhado mesmo.' },
  sol:    { name: 'sol', also: ['sois', 'dia'], deep: true, not: ['lua', 'luz'], tip: 'agora é de tarde.' },
  lua:    { name: 'lua', also: ['noite', 'luar'], deep: true, not: ['sol'], tip: 'agora é noite.' },
  musica: { name: 'música', also: ['festa', 'samba', 'danca'], deep: true, tip: 'todo mundo dançando. com som é melhor.' },
};
export const KEYS = Object.keys(WORDS);
export const MAX_LENGTH = 18;

// What the page says when two things meet. The first pair that fits counts.
export const PAIRS = [
  ['chuva', 'sol', 'olha, um arco-íris!'],
  ['tubarao', 'golfinho', 'o golfinho põe o tubarão para correr.'],
  ['onda', 'surfista', 'a onda chegou para o surfista.'],
  ['ancora', 'barco', 'o barco não vai mais longe.'],
  ['tartaruga', 'agua-viva', 'a tartaruga adora água-viva.'],
  ['tesouro', 'mergulhador', 'o mergulhador achou o que procurava.'],
  ['sereia', 'barco', 'cuidado, barco: a sereia está cantando.'],
  ['gaivota', 'barco', 'a gaivota pega carona no barco.'],
  ['golfinho', 'barco', 'o golfinho acompanha o barco.'],
  ['tubarao', 'baiacu', 'baiacu cheio, tubarão longe.'],
  ['tubarao', 'coral', 'os peixes correm para o coral.'],
  ['tubarao', 'polvo', 'o polvo já preparou a tinta.'],
  ['lixo', 'caranguejo', 'o caranguejo ajuda na limpeza.'],
  ['luz', 'agua-viva', 'as águas-vivas brilham no escuro.'],
  ['luz', 'concha', 'tem uma pérola brilhando na concha.'],
  ['luz', 'submarino', 'o submarino acendeu o farol.'],
  ['luz', 'mergulhador', 'o mergulhador acendeu a lanterna.'],
  ['polvo', 'concha', 'o polvo ficou curioso com a concha.'],
  ['alga', 'cavalo-marinho', 'o cavalo-marinho se segura na alga.'],
  ['vento', 'barco', 'vento na vela!'],
];
// What to say when k has just appeared among the things that are on.
export function remark(k, has) {
  const pair = PAIRS.find(([a, b]) => (a === k && has(b)) || (b === k && has(a)));
  return pair ? pair[2] : WORDS[k].tip ?? '';
}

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

// The newest names, so the sentence stays short: "água, polvo, lua e mais 9 coisas"
export function shortList(names, max = 5) {
  const rest = names.length - max;
  return rest < 2 ? list(names) : list([...names.slice(-max), `mais ${rest} coisas`]);
}

export const greeting = hour => (hour < 5 ? 'boa noite' : hour < 12 ? 'bom dia' : hour < 18 ? 'boa tarde' : 'boa noite');
