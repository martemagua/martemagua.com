# Working on the page

## Change what the card says

Open [`site/js/content.js`](../site/js/content.js).

- **A project:** add an entry to `projects`. `demo` names a miniature, `url` is
  a link and only for projects that are open to everyone.
- **A miniature:** one file in `site/js/demos/` that exports `texts` (three
  languages) and `mount(host, t, { lang, calm })`. It shows one idea of the
  app with invented data, is loaded when the visitor gets near, stops its
  animation when nothing moves, and copies no code from the app.
- **A link:** the same in `links`.
- **The postal address in the Impressum** is not in this repository but a secret
  setting at Cloudflare; `build.js` puts it in. See [deployment.md](deployment.md).
- **The CV:** set its `url` in `links`; while that is empty the link does not
  show. Where the PDF goes is not decided: in this repository it is simplest,
  but every old version stays public forever. Anyone can open it on the page, so
  leave out the home address and phone number either way.

## Add a word to the sea

1. One entry in [`site/js/words.js`](../site/js/words.js) with a line for each
   language: how the sentence says it ("eine Krake"), what the page says when
   it appears, and other spellings. `deep: true` keeps it off the card.
2. A block with the same name in
   [`site/js/creatures.js`](../site/js/creatures.js): where it goes
   (`update`), what it looks like (`draw`), what happens when it is touched
   (`touch`). The top of that file explains the parts; `pato` is a good one to
   copy. Weather and light are in `sea.js` instead.
3. If it reacts to something, add a line for the two in `PAIRS` in `words.js`,
   so the visitor gets a hint.

How calm the game is, is set in few places: `PACE` in `sea.js` (how fast time
passes), `limit()` in `game.js` (how much fits before the oldest takes a break; `room`
in `words.js` says how much each thing takes), `arrange()` in `sea.js` (how many
swimmers stay in front before the others drift back), and `STUCK` (when an idea is offered to someone who types nothing). A
first visit starts with only water and one word in the field.

Creatures do not call each other. One that frightens fish says `sea.scare(…)`,
one that attracts them `sea.lure(…)`, and `there('tubarao')` says where the
shark is, or nothing if there is none.

## Look at it

Once: `npm install`. Then:

```bash
npm start
```

and open <http://localhost:8080>. This is Cloudflare's own server, running
locally. `#mar` at the end opens the sea directly.

## Test it

```bash
npm test
```

The browser tests need Playwright and the page running with an invented
address. GitHub does the same for every pull request:

```bash
npm install --no-save playwright@1.63.0
npx playwright install chromium
IMPRESSUM_ADDRESS="Musterweg 1|12345 Musterstadt" npm start
```

and in a second terminal:

```bash
npm run test:browser
```

## How the code is split

| File | Job |
|---|---|
| `main.js` | Language, card, and switching between card and sea |
| `content.js`, `i18n.js` | What the card says |
| `about.js` | What the page about Martin says, in three languages |
| `aboutview.js`, `martin.js` | Draw that page (also used by `build.js`) and bring it to life |
| `crossing.js` | The way between card and sea as one movement |
| `sea.js` | The simulation and its drawing; the camera that dives |
| `creatures.js` | Everything that lives in the sea or floats on it |
| `game.js`, `words.js` | *o mar tem ___*: field, words, what was found |
| `seatexts.js` | What the game says around the words, in three languages |
| `tilt.js` | Which way the phone is held |
| `mark.js` | The waving name |
| `demos/` | The miniatures of the apps |
| `sky.js` | Colours by the hour, moon, readable text colour |
| `sound.js` | Sounds, made in the browser |
