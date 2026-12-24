# Vulnerability assessment and penetration test

| | |
|---|---|
| Site | https://asciistory.netlify.app |
| Date | 24 December 2026, extended the same day |
| Type | Self-assessment, with source code access. Run by Claude (an AI model) for the owner |
| Status | **Not an independent audit and not a certificate.** If a client or law asks for a VAPT certificate, a certified tester (in India, a CERT-In empanelled auditor) has to do that |
| Repeat it | `npm run build && npm test` |

## Scope

The web page, its scripts, the content policy, the server function `/api/*`, stored counts, the control room, the build, dependencies and GitHub workflows. Tested on a local copy with the same code, headers policy and storage library.

Not tested: Netlify, GitHub, jsDelivr and unpkg themselves, a real flood against the live site, social engineering, and the owner's own accounts.

## Found and fixed

| # | Severity | Finding | Fix |
|---|---|---|---|
| 1 | Medium | The content policy allowed any inline script (`unsafe-inline`) and any file from two public CDNs, so it would not have stopped an injected script | Only fingerprinted inline scripts and four exact CDN files may run |
| 2 | Medium | Connection codes were kept for ever | Deleted about three months after the last visit |
| 3 | Low | The offline copy of the page was served without the content policy | The policy is now sent with it |
| 4 | Low | A tool with an uncommon name could add to the visitor counts | Only requests that identify as a browser are counted. A tool that fully pretends to be a browser can still add to them, within the rate limit |
| 5 | Low | Saved settings from browser storage were used after little checking | Every value is checked against its allowed values and length |
| 6 | Low | A very large picture could freeze the visitor's own tab | Pictures over 40 MB are refused |
| 7 | Info | No `X-Frame-Options`, `Cross-Origin-Opener-Policy` or `security.txt` | Added |

| 8 | Medium | Visitors who share one address, common on Indian mobile networks, could be blocked together by the flood limit during a spike | Limit raised, and a page that explains and retries by itself |
| 9 | Low | The downtime guard trusted any message on the alert topic when deciding to stay quiet, so a forged one could have silenced it (found in review, never released) | Its messages are signed and time-bound |
| 10 | Medium | The control room kept the master key in the browser with no way to log out, so anyone using that computer later could open it | Real sessions: the key is never stored, log out works on the server, 30 idle minutes or 8 hours at most, and log out everywhere |

No critical or high findings. No secrets were found in the files or in the Git history with a pattern search.

## Tests, by OWASP Top 10 (2021)

| Area | What was tried | Result |
|---|---|---|
| A01 Access control | Stats without a key, with wrong, long and misplaced keys; unknown paths and methods; requests from another site | Refused |
| A02 Cryptography | Encrypted connection forced by header; IP addresses in storage; key comparison | HSTS set, no IP stored, constant-time comparison |
| A03 Injection | Script in every text field, the address, the hash, browser storage and the API; broken JSON; prototype pollution; record names | Shown as plain text or ignored |
| A04 Insecure design | What is collected and for how long | Photos never leave the device. Findings 2 and 6 |
| A05 Misconfiguration | Headers, content policy, framing, error messages | Findings 1, 3 and 7. No error details are shown |
| A06 Outdated components | `npm audit` | 0 known vulnerabilities on the test date |
| A07 Authentication | Wrong, changed, copied and expired sessions; log out; two tabs; cross-site sign-in and sign-out | Refused. Finding 10 |
| A08 Integrity | CDN files, GitHub Actions, dependency lock file | Fingerprints and exact versions |
| A09 Logging and monitoring | Blocked bots, hourly check that the site is up | Present |
| A10 Server-side request forgery | The function fetches no addresses given by a visitor | Not applicable |

## Remaining risks, accepted by design

- The control room has one shared key and no second factor. Use a long random key, and change it if it may have leaked. Changing it signs everyone out and gives returning visitors new numbers.
- The alert channel has no password. Anyone who knows its name can read alerts and post fake ones. Alerts hold totals only.
- A large flood from many addresses can use up the monthly hosting credits and pause the site.
- Inline styles are allowed by the content policy. They cannot run code.
- jsDelivr and unpkg see a visitor's IP address when the face finder or the video maker loads. If a CDN changed the face model files, faces could be found badly, but no code could run.
