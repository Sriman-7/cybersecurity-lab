# Access Compass · Day 03

**An interactive least-privilege review lab** · December 26, 2026

Learn how an analyst reviews access grants before recommending changes. Instead of reading a definition, you'll make six decisions in a fictional access inventory: keep, investigate, or propose removal. An explanation after each decision helps you understand why.

## Run

From the repository root:

```powershell
cd projects/03-access-compass
python -m http.server 50814 --bind 127.0.0.1
```

Open **http://127.0.0.1:50814/**. The first case is ready to review. No account, installation, external services, or real permissions are required. Stop the server with Ctrl+C when done.

## Analyst walkthrough

1. Read the identity status, granted and required permissions, expiry, approval record and business context.
2. Choose one of the three recommendations; read the explanation.
3. Select the next pending case, or use the filter to revisit decisions. Revisions replace your prior answer rather than adding to your count.
4. Review your alignment count after all six cases. Reset clears the exercise.

### Example outcomes (spoiler)

- An active support analyst with approved read-only access that matches the job: **keep** under periodic review.
- An active employee with administrator access despite a read-only need: **investigate**.
- An inactive contractor with a write grant: **propose removal** to the resource owner.

The exercise prioritizes inactive identities and expired grants over other flags. Missing approval or excess permission calls for investigation; otherwise the documented, current, matching grant can be kept. These are simplified practice rules, not production policy. An actual removal requires authorization, owner review, impact checks and rollback planning.

## Implementation

| File | Responsibility |
| --- | --- |
| `core.js` | Immutable in-memory fictional cases, rubric, decisions, progress and filtering |
| `app.js` | Accessible interactive queue, decisions, explanations, progress and reset |
| `index.html`, `style.css` | Responsive dashboard using local assets and a restrictive CSP |
| `core.test.cjs`, `ui.test.cjs` | Node built-in test runner; core and DOM-handler contract tests |

No real user inventory is loaded, no credentials are collected, and no actual access changes are made. No storage or network calls; refreshing clears the exercise.

## Verification

```sh
node --test core.test.cjs ui.test.cjs
node --check core.js
node --check app.js
```

**11 automated tests passed** (8 core, 3 UI-handler tests using a minimal DOM mock). Both JS syntax checks passed. HTTP 200 responses verified for the local HTML, JS and CSS entry points. Browser visual rendering and real interaction were not verified because the build environment lacks a browser executable; the mock-DOM tests do not replace a visual/keyboard smoke test.

AI-assisted educational project. Not a production access-control system.

