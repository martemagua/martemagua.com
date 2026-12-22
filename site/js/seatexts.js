// What the game says, in the three languages of the page. The words themselves
// are in words.js.
export const seaTexts = {
  pt: {
    game: 'O mar', has: 'o mar tem', done: 'pronto', chips: 'O que o mar tem', surprise: 'uma ideia?',
    sound: 'som', tilt: 'balanço', motion: 'movimento', up: 'voltar à tona', on: 'ligado',
    and: 'e', more: n => `mais ${n} coisas`,
    dry: 'o mar já não tem água', dryBut: things => `, mas tem ${things}`,
    mark: ['mar', 'tem'], noWater: ['mar', 'sem', 'agua'],
    greeting: ['boa noite', 'bom dia', 'boa tarde'], intro: 'escreva uma palavra e veja o que o mar tem.',
    first: 'toque em “pronto” e veja o que acontece.', yours: 'agora é com você. o que mais o mar tem?', else: 'o que mais?',
    toggles: 'toque numa palavra embaixo para tirar ou trazer de volta.', full: word => `o mar está cheio: pausa para “${word}”.`,
    found: thing => `você achou ${thing}!`, all: 'e com isso, tudo o que o mar tem. por enquanto.',
    bottle: word => `“${word}” foi embora numa garrafa.`, letters: 'o mar só entende letras.',
    clean: 'o mar está limpo. obrigado!', lean: 'incline o celular.', rocks: 'o mar balança sozinho.',
  },
  de: {
    game: 'Das Meer', has: 'das Meer hat', done: 'los', chips: 'Was das Meer hat', surprise: 'Idee?',
    sound: 'Ton', tilt: 'schaukeln', motion: 'Bewegung', up: 'auftauchen', on: 'an',
    and: 'und', more: n => `${n} weitere Dinge`,
    dry: 'das Meer hat kein Wasser mehr', dryBut: things => `, aber noch ${things}`,
    mark: ['meer', 'hat'], noWater: ['meer', 'ohne', 'wasser'],
    greeting: ['guten Abend', 'guten Morgen', 'guten Tag'], intro: 'schreib ein Wort und schau, was das Meer hat.',
    first: 'tipp auf „los“ und schau, was passiert.', yours: 'jetzt du: was hat das Meer noch?', else: 'was noch?',
    toggles: 'tipp unten auf ein Wort: weg damit, oder wieder her.', full: word => `das Meer ist voll: Pause für „${word}“.`,
    found: thing => `du hast ${thing} gefunden!`, all: 'und das ist alles, was das Meer hat. vorerst.',
    bottle: word => `„${word}“ treibt in einer Flasche davon.`, letters: 'das Meer versteht nur Buchstaben.',
    clean: 'das Meer ist sauber. danke!', lean: 'kipp das Handy.', rocks: 'das Meer schaukelt von allein.',
  },
  en: {
    game: 'The sea', has: 'the sea has', done: 'go', chips: 'What the sea has', surprise: 'an idea?',
    sound: 'sound', tilt: 'rocking', motion: 'motion', up: 'back up', on: 'on',
    and: 'and', more: n => `${n} more things`,
    dry: 'the sea has no water left', dryBut: things => `, but it still has ${things}`,
    mark: ['sea', 'has'], noWater: ['sea', 'without', 'water'],
    greeting: ['good evening', 'good morning', 'good afternoon'], intro: 'type a word and see what the sea has.',
    first: 'tap “go” and see what happens.', yours: 'now it’s your turn. what else does the sea have?', else: 'what else?',
    toggles: 'tap a word below to take it out or bring it back.', full: word => `the sea is full: a break for “${word}”.`,
    found: thing => `you found ${thing}!`, all: 'and that is everything the sea has. for now.',
    bottle: word => `“${word}” drifted away in a bottle.`, letters: 'the sea only understands letters.',
    clean: 'the sea is clean. thank you!', lean: 'tilt your phone.', rocks: 'the sea is rocking by itself.',
  },
};

export const greeting = (hour, t) => t.greeting[hour < 5 || hour >= 18 ? 0 : hour < 12 ? 1 : 2];

// "água, alga e peixe"
export const list = (things, t) =>
  things.length < 2 ? things.join('') : `${things.slice(0, -1).join(', ')} ${t.and} ${things.at(-1)}`;

// With many things only the newest are named: "polvo, barco, raia e mais 5 coisas"
export const shortList = (things, t, all = 5, newest = 3) =>
  list(things.length <= all ? things : [...things.slice(-newest).reverse(), t.more(things.length - newest)], t);
