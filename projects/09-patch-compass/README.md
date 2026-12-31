# Patch Compass — Day 09 · 2027-01-01

An offline patch-prioritization tabletop for eight fictional assets. Practice explaining risk-based planning decisions rather than treating every finding the same.

![Actual desktop demo](desktop.png)

## Run locally

From this directory run `python -m http.server 8080 --bind 127.0.0.1` and open http://127.0.0.1:8080. No dependencies or live targets are needed.

1. Inspect the decision queue. Notice urgent findings, the unknown evidence record and missing accountable owner.
2. Enable “Credit verified controls” and compare scores and resulting queue.
3. Filter by a planning tier or missing owner. Reset to start again.

## Policy and architecture

`core.mjs` implements a deliberately simplified classroom score: severity 1–4, exposure (public 3, internal 1, isolated 0), criticality (critical 2, standard 0). Optional verified compensating control subtracts one point; unknown/invalid evidence is never guessed. Scores 7+ are urgent, 4–6 planned and 0–3 routine. Missing ownership is independent. The explainable reason and suggested next step accompany every record.

`app.mjs` renders safe text nodes and metrics, filters and reset; `index.html` and `style.css` provide a responsive, keyboard-accessible dashboard with text labels rather than relying on color.

## Testing

Run `node --test core.test.mjs`. **17 passed.** The tests cover boundaries, unknown evidence, verified/unverified controls, missing ownership, counts, ordering and input immutability.

Optional browser smoke: install Playwright for Python and Chromium, then run `python browser-smoke.py` (or set `CHROMIUM_PATH` to existing Chromium/Edge). Actual checks passed at 1440×1000 and 390×844: counts, control credits, filters, reset, no horizontal overflow, no page errors, no outbound requests.

## Limits

The score is fictional, not CVSS, not a vulnerability scanner, not a production risk rating or an automated remediation tool. No hosts, ports, credentials, CVEs or software vulnerability details are processed. Real decisions require authoritative evidence, current threat intelligence, actual reachability, business impact, approved compensating controls, change management, testing, and validation. “Routine” does not mean safe. Never rely on this lab to defer real patches.

AI-assisted educational project, not a production security tool.
