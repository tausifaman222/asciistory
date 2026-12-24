# When an alert arrives

Alerts come to your phone through ntfy. The site watches itself while people use it, and GitHub watches it from outside every 15 minutes. The same alert is not repeated for a few hours.

| Alert | What it means | What to do |
|---|---|---|
| **100, 300 or 1,000 people right now** | A spike. The message says if people really use the tool | Real people: check credits in Netlify, Usage and billing. Bots: see *Blocking* |
| **A wave of bots** | Fake requests are being refused and not counted. Stricter checks may already be on | Nothing, unless it keeps coming back. Then see *Blocking* |
| **The visitor counter is being flooded** | Counting paused itself. The site and films still work | Look at the control room. If the countries look wrong, see *Blocking* |
| **Someone is guessing your control room key** | Ten wrong keys in an hour | Change `GUESTBOOK_INK` in Netlify and in GitHub. Returning visitors then get new numbers |
| **Control room opened** | Someone signed in with your key | If it was you, nothing. If not, change `GUESTBOOK_INK` in Netlify and GitHub at once, then deploy. That ends every session |
| **ASCII Story is down** | It does not answer, or Netlify paused it | Netlify, Usage and billing. No credits left: it returns at the next billing date, or after an upgrade. Otherwise: Deploys, publish the last good one |
| **ASCII Story may have been tampered with** | The page, script or headers differ from what was built | Netlify, Deploys, publish an older deploy. Then change your GitHub and Netlify passwords, and remove unknown access tokens in both |
| **Security scan found something** | The weekly check failed | Open the run on GitHub. Often a Dependabot pull request already fixes it |

## Blocking

Netlify, Project configuration, Access & security, Firewall traffic rules. Block the country or address. It works without a deploy. Remove the rule when it is over, because real people may share that address.

## Setting up alerts, once

1. Install the ntfy app and subscribe to `asciistorymonitoring-` followed by random letters and numbers that you make up, the longer the better. Subscribing creates the topic. On the free server anyone who knows the name can read it and post to it, so it is a password: never write it in this repository, in an issue or in a screenshot.
2. GitHub, repository Settings, Secrets and variables, Actions, **Secrets** tab, **Repository secrets**: add `NTFY_TOPIC`. Not under Variables and not under an environment: variables are shown in plain text, and the guard does not read either.
3. Netlify, Project configuration, Environment variables: add the same `NTFY_TOPIC`. It works from the next deploy.
4. GitHub, Actions, **Guard**, Run workflow with the test box ticked. Your phone should ring. If the run is red, it says exactly what is missing.

## Fake alerts

If the topic name leaks, a stranger could post messages that look like alerts. They can never silence real ones, because the guard only trusts messages it signed itself. Before you act on an alert, open Netlify or the control room yourself. Never follow a link or enter a password from an alert. To end it, make a new topic name and change it in GitHub and Netlify.

## What alerts cannot see

A large network attack is handled by Netlify before it reaches this code. Netlify sends its own emails about credit use. Alerts hold totals only, never an address or anything about one visitor.
