# martemagua.com

The personal page of Martin Ulmer ("Martemagua by Martin Ulmer"): a card in
German, English and Portuguese with links and projects, and a hidden sea game
in Portuguese. Plain HTML, CSS and JavaScript, no build step.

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
- Before every pull request: `npm test` and the browser tests against the
  container, and look at the page at phone and desktop size. GitHub runs the
  same tests.
- Explain in plain language: Martin is a capable beginner.

## Martinverse

The page runs on the home server described in the private repo
`martemagua/martinverse`, which holds the rules all apps share.

- Before work that touches the server, use the `fundamentals` skill of the
  `martinverse` plugin, or read `plugin/skills/fundamentals/SKILL.md` there.
  If neither can be read, change nothing on the server and say so.
- When the port, address, data folder or deploy steps change, update
  `services/martemagua/README.md` there in the same piece of work.

## Rules that are easy to break

- **This repository is public.** No secrets, no internal host names, addresses
  or folders of the server, no CV, no postal address. About the private
  apps only what the projects section says; their miniatures use invented data.
- **No request to another site,** ever: no hosted fonts, scripts, pictures or
  analytics. The Content-Security-Policy in `deploy/nginx.conf` blocks them,
  and inline scripts and styles too.
- **Every text on the card in all three languages.** The English in
  `index.html` is the version without JavaScript and must match `i18n.js`.
- **Text in the sky must stay readable at every hour.** `sky.js` guarantees it
  and a test checks every minute; do not colour text there by hand.
- `depth` 0 is the card, 1 is the sea. In `sea.js` everything is in world
  coordinates; the camera adds `cam`.
- The address decides what shows (`#mar` is the sea), so "back" works.
