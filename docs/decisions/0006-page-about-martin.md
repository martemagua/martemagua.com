# 6. The page about Martin is a dive, not a classic CV

21 December 2026. Accepted.

Martin wants his CV built into the page, but not in the classic form: a
timeline, and next to it his strengths, projects and interests. Fun, not
childish.

- `/martin` goes from the surface to the sea bed: who he is, what he is good
  at, what he has built, how he got here, what else he likes. Choosing a
  strength shows the stations it comes from. The drawings stay quiet.
- All words are in `site/js/about.js`, in three languages. `build.js` writes the
  English page, so it also works without JavaScript.
- "Save as PDF" is the browser's print function with its own plain layout, so
  there is only one CV to maintain.
- Not on the page, because the repository and the page are public: address,
  phone number, private e-mail, date of birth, grade, client figures. A test
  looks for the obvious ones.
- **Not on martemagua.com until Martin releases it.** While `PUBLISHED` in
  `about.js` is false, the build for the live page leaves its files out. To
  release: set it to true and add a link with the url `/martin` in
  `content.js`; a test checks that both happen together.
- The portrait is a drawing until Martin sends a photo.
