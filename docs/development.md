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

One entry in [`site/js/words.js`](../site/js/words.js). To give it a shape,
draw it in [`site/js/sea.js`](../site/js/sea.js), like `drawBoat`.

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
| `sea.js` | The simulation and its drawing; the camera that dives |
| `game.js`, `words.js` | *o mar tem ___*: field, words, what was found |
| `mark.js` | The waving name |
| `demos/` | The miniatures of the apps |
| `sky.js` | Colours by the hour, moon, readable text colour |
| `sound.js` | Sounds, made in the browser |
