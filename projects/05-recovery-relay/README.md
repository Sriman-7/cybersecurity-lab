# Recovery Relay — Day 05 · 2026-12-28

**Restore in the right order.** This interactive offline lab models a fictional service interruption and teaches backup recovery objectives, prerequisite services and evidence from restore rehearsals.

![Recovery Relay desktop demo, synthetic data only](preview.jpg)

## Try it

From this directory, run a loopback-only static server:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000. No account, application dependency, network target or real backup is needed.

1. Start with **Weekday interruption**. The intentionally scrambled queue skips a blocked service if its prerequisites have not been restored.
2. Move services up and down. Watch the estimated restore timeline and which RTO targets become late.
3. Select **Dependency-first plan** to put prerequisites first, choosing the available service with the earliest RTO. This is an explainable heuristic, not an optimal scheduler.
4. Notice that ordering cannot fix stale snapshots or an unrehearsed archive. Compare **After a backup drill**, a distinct fictional scenario with improved snapshot ages and estimated recovery durations.
5. Reset or switch scenarios anytime. Nothing persists and no files are written by the browser.

## The security lesson

- **Recovery point objective (RPO)** is the acceptable data-loss window, modeled here in hours. A snapshot six hours old against a four-hour RPO has a two-hour gap. This is a simplified estimate, not a measured amount of lost data.
- **Recovery time objective (RTO)** is the acceptable elapsed downtime. Restore prerequisites before dependent services; the queue assumes one crew and starts at time zero.
- **Rehearsal** is distinct from a time estimate. Don't treat an untested restore as proven, and don't infer successful recovery from a green score.

The weekday example schedules three of five services using the scrambled order. The dependency-first queue schedules all five in eight estimated hours, with zero scheduled RTO misses but two unchanged RPO gaps and one unrehearsed service. The improved drill example schedules all five in six estimated hours with fictional targets met.

## Architecture

| File | Purpose |
| --- | --- |
| `relay.mjs` | Synthetic scenarios, dependency validation, pure evaluation, deterministic recommendation, immutable reordering |
| `app.mjs` | Accessible DOM rendering, scenario selection, controls and readout |
| `index.html`, `style.css` | Responsive no-library interface; visible keyboard focus and text status labels |
| `relay.test.mjs` | Node.js unit tests |
| `browser-smoke.mjs` | Real Chromium smoke checks for the app |

The evaluator validates dependency graphs and requires a permutation of all service IDs. Blocked services are skipped, with an unknown RTO result; they consume no modeled restore time. Snapshot and rehearsal findings are independent of order. Every suggested improvement is tied to an explicit rule.

## Tests

```sh
node --test relay.test.mjs
node --check app.mjs
```

**Verified Dec 28:** all 20 automated core tests passed. Real Chromium desktop (1440px) and mobile (390px) smoke checks passed: queue movement and focus restoration, dependency-first recommendation, scenario switching, reset, no horizontal overflow, no browser page errors, and no outbound requests.

For the optional browser smoke test, install Playwright in an isolated development directory, provision its Chromium browser, and make it resolvable to Node. For example on a Unix shell:

```sh
npm install --prefix /tmp/relay-test playwright
/tmp/relay-test/node_modules/.bin/playwright install chromium
NODE_PATH=/tmp/relay-test/node_modules node browser-smoke.mjs
```

Or set `CHROMIUM_PATH` to an installed Chromium executable. The smoke script starts its own temporary loopback server, rejects outbound requests and captures screenshots (ignored by Git).

## Scope and limitations

This is an AI-assisted educational example, not backup software or an operational incident-response product. No sensitive data, live targets, real credentials, production restore operations or network scanning. Actual recovery involves verification of backup integrity, isolated and authorized restore rehearsals, incident-specific dependencies, data consistency, staff availability and business continuity procedures. The model assumes a single sequential crew, fixed restore durations, static snapshot ages and no retries; it cannot predict real recovery success or provide a recovery guarantee.
