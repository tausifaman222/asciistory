# ASCII Story

Turns one photo and a few written lines into a short film, entirely in the visitor's browser. No server renders anything and no photo is uploaded.

Built with love by [Tausif](https://www.linkedin.com/in/tausif222).

## Why it exists

This is a hobby project by one person. In December, Claude gifted me some credits, and I wanted to spend them on something people could feel. It began as a thought about ASCII portraits, kept growing, and came to life. There is no company behind it and nothing to sell. It runs on free hosting and comes without any guarantee, so it may rest or break sometimes. Thanks for your support.

## Put it live (about 10 minutes, once)

1. **GitHub**: this code sits in a repository called `asciistory`.
2. **Netlify**: open the existing project `asciistory`, Project configuration, Build and deploy, Link repository, GitHub, `asciistory`, branch `main`. The settings are read from `netlify.toml`.
   From now on do not drag and drop a folder: that skips the live traffic part.
3. **Traffic key**: in Netlify, Project configuration, Environment variables, add `GUESTBOOK_INK` with a long random password, then Deploys, Trigger deploy. Your live page is <https://asciistory.netlify.app/stats.html>.
4. **Daily report**: in GitHub, Settings, Secrets and variables, Actions:

| Where | Name | Value |
|---|---|---|
| Variables | `SITE_URL` | only needed if the address changes from `https://asciistory.netlify.app` |
| Secrets | `GUESTBOOK_INK` | the same key as in Netlify |
| Secrets | `NTFY_TOPIC` | a long, hard to guess topic you follow in the ntfy app |
| Secrets | `GMAIL_USER` | your Gmail address |
| Secrets | `GMAIL_APP_PASSWORD` | an app password from myaccount.google.com/apppasswords (needs 2-step verification) |
| Secrets | `REPORT_EMAIL` | optional, if the report should go to another address |

   Then Actions, Daily traffic report, Run workflow, to get one now. After that it arrives every morning at about 8:41 India time.

## Everyday work

Change a file, push to `main`: GitHub checks the code and Netlify puts it live. Use a pull request to get a free preview link first.

| To change | Edit |
|---|---|
| Films: names, timing, camera, colours | `public/js/films.js` |
| How letters arrive and leave | the shader in `public/js/engine.js` |
| Stories and quotes | `public/js/stories.js` |
| Site name, hashtag | `public/js/config.js` |
| Page text and look | `public/index.html`, `public/css/site.css` |
| Long films: scenes, cuts between them | `public/js/scenes.js` |
| Ready stories for scenes 2 and 3 | `ARC` in `public/js/stories.js` |
| The moving picture in How it works | `public/js/demo.js` |
| Finding faces and depth | `public/js/photo.js` |
| Music | `public/js/sound.js` |

Try it on your computer: `npm install`, then `npm run dev`. Or, without Node, `python -m http.server` inside `public`.

After adding a film, make its preview clip with `python3 scripts/make-clips.py film-id`.

## Good to know about Netlify's free plan

It gives 300 credits a month, and the site pauses when they run out. A live deploy costs 15 and each GB of traffic 20, so group your changes and use previews. The heavy face models come from the free jsDelivr CDN to keep traffic small. Watch usage in Netlify during a viral week.

## Protection against bots and floods

No outside tool and no cost. In order:

1. **Netlify** stops large network attacks by itself, on every plan.
2. **Whole site limit** (`netlify.toml`): 2,400 files a minute per address. Anyone over it sees `busy.html`, which tries again by itself.
3. **Counter limit** (`netlify/functions/api.mjs`): 240 requests a minute per address. The free plan allows two such rules, and these are the two.
4. **Bouncer** (`netlify/guard.mjs`): only real browsers on our own page are counted, and one server copy stops writing after 600 events a minute.
5. **Nothing heavy to steal**: the 4 MB face finder is not on Netlify at all, pages load one script file, and `robots.txt` asks crawlers to skip the rest.
6. **Alarms** (`netlify/alarm.mjs`, `.github/workflows/watch.yml`, `scan.yml`): ntfy messages for spikes, bot waves, floods, key guessing, downtime and tampering, and a weekly security scan. Setup and what to do: `docs/INCIDENTS.md`.

Under attack: Netlify, Project configuration, Access & security, Firewall traffic rules, block the address or country. It needs no deploy. Turned-away bots are shown in the control room.
The limit of all this: a big attack from thousands of addresses can still use up the monthly credits. Netlify then pauses the site until the next month; it does not send a bill.

## Many people at once

Films are made on each visitor's own device, so a thousand visitors bring a thousand computers with them. Netlify's worldwide network hands out the files and starts more copies of the counter by itself, so there is nothing to balance here.
If a file does not arrive, the page says so and tries again after a random wait. If counting fails, the pill hides and nothing else changes. Above 150 people at once, previews stay still and pages ask for the count less often.

## When something breaks

| What happens | What visitors see |
|---|---|
| Wrong or old link | `404.html`, a friendly page with a way back |
| Netlify is down or paused, and they have visited before | The copy saved in their browser opens and still makes films |
| Netlify is down or paused, first visit | Netlify's own plain page. The site cannot change that one |
| Counting service is down | The live pill hides. Everything else works |
| Face finder does not load | The whole photo is used, with a note |
| Phone resets its graphics | The film pauses and comes back; the words are kept |

The control room is `/stats.html`. Add `?demo` to see it with sample data. The globe points in `public/stats-map.js` come from Natural Earth, which is in the public domain.

The live pill comes from `/api/live` and is refreshed about every 30 seconds.

## Copyright

Copyright 2026 Syed Tausif Ahmed, all rights reserved. See `LICENSE`. Other people's work is credited in `public/LICENSES.txt`. Keep the sample head credit on the page: its licence requires it.

## Privacy

Full text: `PRIVACY.md`.

Counting uses no cookies. Each internet connection is counted once with a one-way code made from the IP address and your secret key; the address itself, photos and written words are never stored. Keep `GUESTBOOK_INK` the same, because changing it makes everyone count as new. See `netlify/counts.mjs`.

GitHub pauses scheduled workflows in public repositories after 60 days without activity. Any commit, or pressing Enable, starts them again.

## Security

Policy and how to report a weakness: `SECURITY.md`. The last self-assessment: `docs/VAPT.md`. `npm test` repeats its automatic part on every change (`tests/security.mjs`).
What is stored, where and for how long is listed in `PRIVACY.md`. If you ever store something new, change that list and the page `public/privacy.html` first.
