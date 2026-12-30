# Intake Guard — Day 07 · 2026-12-30

**Trust the schema, not the input.** A local, platform-neutral pre-import validation laboratory for fictional membership records. Learn why accepting incomplete, unexpected or duplicate records can compromise data integrity and lead to unintended permissions.

![Actual desktop demo with synthetic records](desktop.png)

## Try it
From this project folder, run `python -m http.server 8080 --bind 127.0.0.1` and open `http://127.0.0.1:8080`. No packages or account needed for the app.

1. The supplied ten-record batch produces four accepted and six held records.
2. Filter the decision log to **Held only**. Compare missing fields, invalid values, unknown fields and duplicate identifiers.
3. Change the fictional source JSON, then validate again. The export is disabled whenever the source changes.
4. Download **Export accepted JSON**. It contains only the accepted records in the declared schema; no held records or rejection details are exported.

## Policy
| Field | Accepted values |
|---|---|
| memberId | Literal LAB- followed by three ASCII digits |
| team | ORBIT, NOVA, ATLAS |
| role | reader, editor |
| active | Boolean true or false |

All four fields are required; unknown properties are rejected. No coercion, automatic role changes, or silent deduplication. Every occurrence of a duplicate valid identifier is held, including otherwise valid rows. The demo accepts up to 200 rows and 60,000 input characters.

## Architecture
- `core.mjs`: pure validation and input parsing; first count valid IDs, then assign explicit row decisions, and construct an allowlisted export.
- `app.mjs`: DOM-based rendering (text nodes, not raw HTML), batch controls, local JSON download.
- `index.html` and `style.css`: responsive accessible dashboard.
- `core.test.mjs`: dependency-free Node tests. Run `node --test core.test.mjs`.
- `browser-smoke.py`: optional browser tests. Install Python Playwright and Chromium (`python -m pip install playwright`, `python -m playwright install chromium`), then run `python browser-smoke.py`. Set CHROMIUM_PATH if needed.

## Verified
18 tests passed, including missing/unknown fields, types, ID patterns, duplicates, malformed or oversized input, empty batches, special property names, and input immutability. Chromium smoke tests at 1440×1050 and 390×844 passed: filters, accepted-only download content, export invalidation after edits, malformed input, reset, no horizontal overflow, page errors or requests outside the local server. Screenshot from the actual desktop demo.

## Limits and learning
Only synthetic data; no uploads, backend, database, CRM connection or actual import. Results live in memory. Client-side validation is not a security boundary: a real service must independently validate and authorize changes, enforce database uniqueness/transactions, and handle audit and recovery. JSON.parse uses its normal last-member-wins semantics for duplicate property names within a single JSON object; a production parser should explicitly reject duplicate property names before schema validation. Duplicate *record IDs* are checked across the current batch, not against a database. Accepted means only that the stated demo policy passed, not that a user has permission to access or modify a system.

AI-assisted educational project, not a production import or security product.
