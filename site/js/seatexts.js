// What the game says, in the three languages of the page. The words themselves
// are in words.js.
export const seaTexts = {
  pt: {
    game: 'O mar', has: 'o mar tem', done: 'pronto', chips: 'O que o mar tem', surprise: 'surpresa',
    sound: 'som', tilt: 'balanço', motion: 'movimento', up: 'voltar à tona', on: 'ligado',
    and: 'e', more: n => `mais ${n} coisas`,
    dry: 'o mar já não tem água', dryBut: things => `, mas tem ${things}`,
    mark: ['mar', 'tem'], noWater: ['mar', 'sem', 'agua'],
    greeting: ['boa noite', 'bom dia', 'boa tarde'], intro: 'escreva uma palavra e veja o que o mar tem.',
    found: thing => `você achou ${thing}!`, all: 'e com isso, tudo o que o mar tem. por enquanto.',
    bottle: word => `“${word}” foi embora numa garrafa.`, letters: 'o mar só entende letras.',
    clean: 'o mar está limpo. obrigado!', lean: 'incline o celular.', rocks: 'o mar balança sozinho.',
    unknown: 'saudade',
  },
  de: {
    game: 'Das Meer', has: 'das Meer hat', done: 'los', chips: 'Was das Meer hat', surprise: 'Überraschung',
    sound: 'Ton', tilt: 'schaukeln', motion: 'Bewegung', up: 'auftauchen', on: 'an',
    and: 'und', more: n => `${n} weitere Dinge`,
    dry: 'das Meer hat kein Wasser mehr', dryBut: things => `, aber noch ${things}`,
    mark: ['meer', 'hat'], noWater: ['meer', 'ohne', 'wasser'],
    greeting: ['guten Abend', 'guten Morgen', 'guten Tag'], intro: 'schreib ein Wort und schau, was das Meer hat.',
    found: thing => `du hast ${thing} gefunden!`, all: 'und das ist alles, was das Meer hat. vorerst.',
    bottle: word => `„${word}“ treibt in einer Flasche davon.`, letters: 'das Meer versteht nur Buchstaben.',
    clean: 'das Meer ist sauber. danke!', lean: 'kipp das Handy.', rocks: 'das Meer schaukelt von allein.',
    unknown: 'Fernweh',
  },
  en: {
    game: 'The sea', has: 'the sea has', done: 'go', chips: 'What the sea has', surprise: 'surprise',
    sound: 'sound', tilt: 'rocking', motion: 'motion', up: 'back up', on: 'on',
    and: 'and', more: n => `${n} more things`,
    dry: 'the sea has no water left', dryBut: things => `, but it still has ${things}`,
    mark: ['sea', 'has'], noWater: ['sea', 'without', 'water'],
    greeting: ['good evening', 'good morning', 'good afternoon'], intro: 'type a word and see what the sea has.',
    found: thing => `you found ${thing}!`, all: 'and that is everything the sea has. for now.',
    bottle: word => `“${word}” drifted away in a bottle.`, letters: 'the sea only understands letters.',
    clean: 'the sea is clean. thank you!', lean: 'tilt your phone.', rocks: 'the sea is rocking by itself.',
    unknown: 'wanderlust',
  },
};

export const greeting = (hour, t) => t.greeting[hour < 5 || hour >= 18 ? 0 : hour < 12 ? 1 : 2];

// "água, alga e peixe"
export const list = (things, t) =>
  things.length < 2 ? things.join('') : `${things.slice(0, -1).join(', ')} ${t.and} ${things.at(-1)}`;

// The newest things, so the sentence stays short: "água, polvo, lua e mais 9 coisas"
export function shortList(things, t, max = 5) {
  const rest = things.length - max;
  return rest < 2 ? list(things, t) : list([...things.slice(-max), t.more(rest)], t);
}
