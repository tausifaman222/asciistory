# Working on ASCII Story

- Plain HTML, CSS and JavaScript. No framework and no bundler. Scripts in `public/js` load in order and share one scope, so top-level names must be unique across files.
- Films are made in the visitor's browser. Never add a photo upload, a server-side renderer, an AI service, cookies or a third-party tracker.
- Never commit keys or passwords. `GUESTBOOK_INK` lives in Netlify and in GitHub Actions secrets. Never store a raw IP address.
- Keep the sample head credit, `LICENSE`, `PRIVACY.md` and `public/LICENSES.txt`. If counting changes, update `PRIVACY.md` and `public/privacy.html` together.
- Each live Netlify deploy costs credits, so group changes in one pull request.
- Before finishing, run `npm run check`, `npm run build` and `npm test`. All must pass.
