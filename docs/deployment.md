# Publishing the page

The page is hosted by Cloudflare as a *Worker with static assets*: free, and
independent of the home server. Cloudflare is connected to this repository.
**Merging a pull request into `main` publishes it** within a minute or two.
Every other pushed branch gets a test address of its own.

## Set it up once

Done on 21 December 2026; kept for the case that it has to be done again.

1. **Merge** the pull request with `wrangler.jsonc` into `main`.
2. **Connect:** Cloudflare dashboard → *Workers & Pages* → *Create
   application* → connect GitHub. Allow access to `martemagua.com` only, and
   choose it.
   - Worker name: `martemagua-com` (it must match `wrangler.jsonc`)
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
3. **Address for the Impressum:** in the same form, under the build variables
   and secrets, add `IMPRESSUM_ADDRESS` as a **secret**, both lines separated
   by a bar: `street and number|postcode and town`. Without it the build of
   `main` stops on purpose.
4. **Deploy.** The page is now at `https://martemagua-com.<account>.workers.dev`,
   an address search engines are told to ignore.
5. **Look at it on a phone:** does the sea move smoothly, does the bottle lead
   into the game, does the keyboard leave the field visible, does the sound
   work, do the five miniatures work? Is the address in the Impressum right?
6. **Go public:** the Worker → *Domains* → *Add domain* → `martemagua.com`,
   enabled for production. Cloudflare creates the DNS record itself. The mail
   records on the same name (MX, SPF, DKIM) stay as they are.
7. **`www`:** domain `martemagua.com` → *Rules* → *Redirect Rules* → template
   "Redirect from WWW to root", and let Cloudflare create the DNS record for
   `www` if it offers to.
8. **Web Analytics:** it is on for the whole domain and adds a script to every
   page. Ours refuse it with the header `no-transform` in `site/_headers`, and
   the Content-Security-Policy would block it. A new page needs that header
   too. It is only added on `martemagua.com`, not at test addresses, so look
   there.

Then check from outside:

- `https://martemagua.com`, `http://martemagua.com` and
  `https://www.martemagua.com` all lead to the page.
- `https://martemagua.com/impressum` shows the postal address, and
  `info@martemagua.com` in plain text, not "[email protected]".
- A test mail to `info@martemagua.com` still arrives.
- This says `max-age=0`:

```bash
curl -sI https://martemagua.com/js/main.js | grep -i cache-control
```

  If it says `max-age=14400`, the domain's *Browser Cache TTL* (4 hours)
  overrides it, and visitors would mix old and new files after an update. Then
  add a *Cache Rule* for the host `martemagua.com` with Browser TTL "Respect
  origin". Other names use the same domain, so do not change the setting for
  all of it.

## Afterwards

- **Go back to an older version:** the Worker → *Deployments* → choose one →
  *Rollback*. Then fix `main`, or the next merge brings the problem back.
- **Take it offline:** the Worker → *Domains* → remove `martemagua.com`.
- **Change the address:** change the secret under *Settings* → *Build*, then
  start a new build.
