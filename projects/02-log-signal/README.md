# Log Signal · Day 02

**An explainable, local log-review dashboard** · 25 December 2026

Review synthetic activity in a timeline, identify events that deserve a closer look, and discover why each rule matched. This is a learning lab, not a production SIEM or intrusion detector.

## Try it

From the repository root on your computer:

```powershell
cd projects/02-log-signal
python -m http.server 50813 --bind 127.0.0.1
```

Open **http://127.0.0.1:50813/** in Chrome or another browser. Select **Load sample logs**. No account, API key, package installation or internet connection is required. Stop the server with Ctrl+C when finished.

### What to expect

The included 10-event synthetic sample produces two review flags, four denied actions, and three distinct actors. It includes normal activity as well as events worth investigating.

| Event | Expected result |
| --- | --- |
| 09:00 UTC: successful demo sign-in | No review rule matched |
| 09:05 UTC: third denied sign-in by the same actor in five minutes | Needs review; inspect the reason |
| 09:07 UTC: successful permission change | Needs review; check authorization |

Filter for review or denied events, search by actor/action/resource, and select a record to inspect its context. Reset filters to restore the timeline. The input box accepts synthetic JSON Lines records of this shape:

```json
{"timestamp":"2026-12-25T09:00:00Z","actor":"demo-user","action":"sign_in","outcome":"success","resource":"Training portal"}
```

Each line is one JSON object. Actions: `sign_in`, `sign_out`, `file_access`, `permission_change`. Outcomes: `success`, `denied`. UTC timestamps require whole seconds and a trailing Z. The lab accepts at most 1,000 events and 150,000 characters; invalid input clears the previous results rather than presenting them as current.

## Architecture

- `core.js`: bounded parsing, validation, chronological sorting, deterministic review rules and search.
- `app.js`: DOM interactions and accessible event details; untrusted strings are inserted as text, not HTML.
- `index.html` and `style.css`: responsive dashboard, system fonts and local assets. The page has a restrictive Content Security Policy, including no network connections.
- `core.test.cjs` and `ui.test.cjs`: dependency-free tests of the core and event handler contract against a minimal DOM mock.

The rules flag a successful permission change or a denied sign-in when at least three denied sign-ins for the same actor occurred within the previous five minutes (including that event). Events are evaluated in timestamp order; the five-minute boundary is inclusive. The sample is illustrative rather than a real audit trail.

## Verification

```sh
node --test core.test.cjs ui.test.cjs
node --check core.js
node --check app.js
```

All 10 automated core tests, three UI-handler contract tests, and both JS syntax checks passed in Node.js. The handler tests cover sample loading, selection, filtering, reset, clear and malformed data; they are not browser tests. The local HTTP entry point returned the HTML successfully. The actual browser interaction and visual screenshot could not be verified in the build environment because its browser executable was missing and the remote browser could not connect to the local server. Use the walkthrough above to verify the UI on your machine.

## Security learning

A review flag is **not proof of compromise**. A failed sign-in may have an innocent explanation; a permission change may be legitimate. Conversely, an event with no matched rule is not necessarily safe. Real systems require trusted log sources, identity and time correlation, retention, access control and more nuanced rules. This lab has no live ingestion, analytics, storage persistence or connection to real systems. Do not paste private logs or credentials. Reloading or clearing the page removes the displayed data.

AI-assisted educational project; not a production security product.

