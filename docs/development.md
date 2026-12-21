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
- **The postal address in the Impressum** is not in this repository. nginx
  puts it in from `/srv/private/anschrift.html` on the server (lines separated
  by `<br>`). The tests use the invented one in `tests/private/`.
- **The CV:** put the PDF into the server folder that is mounted at
  `/srv/files` and set the CV's `url` to `/files/cv.pdf`. While the `url` is
  empty the link does not show. Do not add the PDF to this repository: it is
  public and keeps old versions forever. Anyone can open the file on the page,
  so leave out the home address and phone number.

## Add a word to the sea

One entry in [`site/js/words.js`](../site/js/words.js). To give it a shape,
draw it in [`site/js/sea.js`](../site/js/sea.js), like `drawBoat`.

## Look at it

```bash
npm start
```

Then open <http://localhost:8080>. `#mar` at the end opens the sea directly.

## Test it

```bash
npm test
```

The browser tests need Playwright and the page running. This is what GitHub
does for every pull request, with the real container:

```bash
npm install --no-save playwright@1.63.0
npx playwright install chromium
docker build --build-arg COMMIT=ci -t martemagua:latest .
docker run -d --rm --name site --read-only --tmpfs /tmp -v "$PWD/tests/private:/srv/private:ro" -p 8080:8080 martemagua:latest
CONTAINER=ci npm run test:browser
docker stop site
```

## How the code is split

| File | Job |
|---|---|
| `main.js` | Language, card, and switching between card and sea |
| `content.js`, `i18n.js` | What the card says |
| `sea.js` | The simulation and its drawing; the camera that dives |
| `game.js`, `words.js` | *o mar tem ___*: field, words, what was found |
| `mark.js` | The waving name |
| `demos/` | The miniatures of the apps |
| `sky.js` | Colours by the hour, moon, readable text colour |
| `sound.js` | Sounds, made in the browser |
