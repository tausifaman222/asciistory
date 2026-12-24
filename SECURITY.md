# Security

## Reporting a weakness

Please tell me privately on [LinkedIn](https://www.linkedin.com/in/tausif222) before you share it anywhere. Say what you did, what happened and what you expected. Please do not flood the site, and do not try to read other people's data. This is a one person hobby project, so there is no reward, but I will fix it and thank you by name if you like.

## What protects the site

| Risk | Protection |
|---|---|
| Photos leaking | They are never uploaded. There is no server that could hold them |
| Injected or changed code | A content policy lists every script that may run. The two CDN packages are pinned to a version and checked by fingerprint |
| Page shown inside another site | Refused (`frame-ancestors 'none'`, `X-Frame-Options`) |
| Tampered browser storage | Every saved value is checked before use, and text is only ever shown as text |
| Fake counts and bots | Same-site check, browser check, 240 requests a minute per address, 400 characters per request |
| Guessing the stats key | Constant-time comparison and the same rate limit |
| Someone using the owner's browser later | The key is never stored. A session cookie that scripts cannot read, ended on the server by Log out, after 30 idle minutes or after 8 hours |
| Weak links in the supply chain | `npm audit` and signature check on every change, Dependabot, GitHub Actions pinned to exact commits, read-only workflow rights |
| Storing too much | See the table in `PRIVACY.md`. No IP address is stored |

Never put a secret in this repository. `GUESTBOOK_INK` belongs only in Netlify's environment variables and GitHub's Actions secrets.
