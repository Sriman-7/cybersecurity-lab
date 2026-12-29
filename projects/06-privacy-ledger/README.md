# Privacy Ledger — Day 06 · 2026-12-29

**Collect less. Keep only what the purpose needs.** A local, interactive cybersecurity and privacy learning lab that compares two purpose-specific policies against six entirely fictional telemetry rows.

![Desktop preview of Privacy Ledger](desktop.png)

## Try it

From this directory, use Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ in your browser. No build step, dependencies, account or external service required for the app. Use the two reporting goals and download the generated demo JSON.

## What you learn

| Purpose | Retained attributes | Output |
| --- | --- | --- |
| Reliability review | Service, event, outcome, coarse duration | 6 projected rows, 24 cells |
| Usage overview | Service and event | 4 grouped rows, 12 cells (including counts) |

The input is six rows of eight fields, or 48 cells. The first policy excludes 24 cells; the second excludes 36 before aggregation. Unknown fields are excluded by default. Values allowed by this finite teaching schema are explicitly validated, so arbitrary strings and nested objects do not silently pass through.

The point is to decide what a report actually needs, rather than collecting everything and hoping to remove sensitive information later.

## Architecture

- `core.mjs`: frozen sample rows, explicit purpose allowlists, strict finite value validation and deterministic aggregation.
- `app.mjs`: accessible purpose switch, field decisions, live counts and local JSON download.
- `index.html` / `style.css`: responsive editorial workbench.
- `core.test.mjs`: pure JavaScript tests with Node's built-in runner.
- `browser-smoke.py`: optional browser smoke checks via Python Playwright.

## Verification

```sh
node --test core.test.mjs
node --check app.mjs
```

All **16 unit tests passed**: exact projected keys, counts, aggregation, empty input, unknown keys, invalid purposes, missing and inherited keys, invalid values and shapes, immutability and determinism.

Optional real browser test (install Playwright and its Chromium browser in a test environment; or specify `CHROMIUM_PATH`):

```sh
python browser-smoke.py
```

Verified with headless Chromium at 1440×1000 and 390×844: both reporting goals, correct counts and JSON, download content, switching back, no horizontal overflow, page errors or external requests during the test.

## Security and privacy limits

This is an AI-assisted educational demonstration, not a production redactor or evidence of compliance. It accepts no uploads or real personal data; the browser contains all fictional input records locally. The export is purpose-limited but counts may reveal information in real datasets. A production system needs server-side enforcement, schema review, data retention/deletion policy, access control, threat modeling and assessment of re-identification risk. Do not treat UI labels or field removal alone as a privacy guarantee.
