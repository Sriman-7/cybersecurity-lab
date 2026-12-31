# Trust Window — Day 08 · 2026-12-31

**Keep trust in date.** An offline, interactive certificate-renewal planning lab with eight fictional services. Practice spotting expired, approaching, unknown and unassigned certificate inventory entries before they turn into operational surprises.

![Actual desktop demo](desktop.png)

## Run locally

From this project folder, use `python -m http.server 8080 --bind 127.0.0.1` and open `http://127.0.0.1:8080`. No dependencies are required to run the browser dashboard.

1. Inspect the default December 31, 2026 scenario: two expired, two renew soon, three outside the window, one unknown.
2. Change the renewal window from 14 to 30 days. Slate identity now merits renewal planning.
3. Filter by an expiry state or by missing owner. Juniper archive has a future expiry but no accountable owner.
4. Move the reference date to January 14, 2027. The boundary cases will become expired.
5. Reset the scenario to compare.

## Policy and architecture

`core.mjs` parses canonical YYYY-MM-DD dates at UTC midnight, rejecting impossible dates. It compares the declared expiry day with an explicit reference day, then prioritizes rows by expiry state and remaining days. On the declared expiry date or later, a row is expired; 1 through the chosen window (7, 14 or 30 days) means renew soon. After the window, it is outside the window; absent and malformed dates are unknown. Missing owner is an independent flag, even for a record outside the renewal window.

`app.mjs` renders the queue using text nodes and updates metrics, filters, action notes and the simulated reference date. `index.html` and `style.css` provide a responsive dashboard with text labels and visible keyboard focus.

## Tests

- `node --test core.test.mjs`: **18 passed**, covering UTC year rollover, leap days, malformed dates, expiry and renewal-window boundaries, independent owner flag, counts, ordering and input immutability.
- Optional browser smoke: install Playwright for Python and Chromium (`python -m pip install playwright`, `python -m playwright install chromium`), then run `python browser-smoke.py`. Set CHROMIUM_PATH if you need an existing Chromium binary.
- Chromium checks **passed** at 1440×1000 and 390×844: horizon and reference-date changes, filters, invalid reference handling, reset, no horizontal overflow, no page errors, and no outbound requests. The screenshot is from the actual desktop demo.

## Limitations and learning

This is a date-only synthetic tabletop, not a TLS certificate verifier, parser, scanner or renewal service. No real host, certificate, key, credential, domain, or network connection is used. Actual X.509 validity needs exact timestamps; an expiry date alone cannot determine trust, hostname match, issuer chains, revocation, certificate deployment or connectivity. The lab's conservative day-boundary convention is explicitly not the X.509 rule. Real certificate lifecycle monitoring should use authoritative inventory, precise validity timestamps, accountable owners, renewal verification and appropriate change control. A record outside the renewal window is not necessarily secure. Statuses are planning signals, not evidence of compromise.

AI-assisted educational project, not a production certificate monitoring product.
