# martemagua.com

The personal page of Martin Ulmer ("Martemagua by Martin Ulmer"): a card in
German, English and Portuguese with links and projects, and a hidden sea game,
in the same three languages. Plain HTML, CSS and JavaScript without a framework,
hosted by Cloudflare. **A merge into `main` publishes it**
([docs/deployment.md](docs/deployment.md)).

Start with [docs/vision.md](docs/vision.md) (what fits and what does not) and
[docs/development.md](docs/development.md) (how to change, run and test it).
What is next: [docs/roadmap.md](docs/roadmap.md).

## Roles

- **Claude is the development team:** plans, designs, builds, tests and keeps
  the docs true. Make technical decisions yourself and record the real ones in
  [docs/decisions/](docs/decisions/).
- **Martin decides what the page says about him,** and merges. Ask before
  publishing any new fact about him, a contact address or a project. Do not
  invent facts, not even harmless ones.

## How we work

- One branch per task and a pull request, opened as soon as the branch is
  pushed. `main` is protected; squash merge. Never merge yourself.
- Before every pull request: `npm test` and the browser tests against
  `npm start`, and look at the page at phone and desktop size. GitHub runs the
  same tests.
- Explain in plain language: Martin is a capable beginner.

## Martinverse

This page does **not** run on the home server. The rest of Martin's setup is
described in the private repo `martemagua/martinverse`; its
`docs/networking.md` lists this page's name. When the domain or the hosting
changes, update it there.

## Rules that are easy to break

- **This repository is public.** No secrets, no internal host names, addresses
  or folders of the server, no postal address, and from the CV only what is in
  `site/js/about.js` (decision 7). About the private
  apps only what the projects section says; their miniatures use invented data.
- **No request to another site,** ever: no hosted fonts, scripts, pictures or
  analytics. The Content-Security-Policy in `site/_headers` blocks them,
  and inline scripts and styles too.
- **Every text on the card and in the game in all three languages.** The English in
  `index.html` is the version without JavaScript and must match `i18n.js`.
- **Text in the sky must stay readable at every hour.** `sky.js` guarantees it
  and a test checks every minute; do not colour text there by hand.
- `depth` 0 is the card, 1 is the sea. In `sea.js` everything is in world
  coordinates; the camera adds `cam`.
- The address decides what shows (`#mar` is the sea), so "back" works.
