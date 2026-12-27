# 🧭 Header Atlas

**Day 04 · Defensive web security · Local-first**

Header Atlas is an interactive lab for understanding HTTP response-header declarations. Start with a partially configured synthetic site, compare an example baseline, then switch the simulated transport from HTTPS to HTTP. See why a header's presence alone is not a security guarantee.

## Quick start

From this project directory, run:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The app uses browser-native HTML/CSS/JavaScript modules; no dependency installation is required to use it.

1. Select **Partial** to compare two findings needing review against three recognized declarations.
2. Select **Baseline** and then switch the connection selector to **HTTP**. Observe why the HSTS finding changes.
3. Edit only the fictional sample header block, then select **Review headers**.
4. Expand **What it means** to read the security concept under a finding.

## Five learning checks

| Check | Looks for |
|---|---|
| Script source policy | A limited example of an enforced Content-Security-Policy (CSP); report-only is not enforcement. |
| HTTPS continuity | A positive HSTS max-age on the **simulated** HTTPS connection. |
| Media type handling | X-Content-Type-Options: nosniff. |
| Referrer privacy | One of four example Referrer-Policy declarations. |
| Page embedding | A simple enforced CSP frame-ancestors example, or recognized X-Frame-Options fallback. |

The three labels are **Baseline seen**, **Needs review**, and **Not declared**. These are educational findings, not an assessment of whether a system is secure. Multiple policies, duplicate fields, malformed values and unsupported cases require further review.

## Implementation

- `atlas.mjs`: bounded line parser, four fictional presets, conservative deterministic rule engine.
- `app.mjs`: local UI event handling and safe text rendering.
- `index.html` / `style.css`: responsive dashboard with accessible native controls and explanatory findings.
- `atlas.test.mjs` / `ui.test.mjs`: Node's built-in test runner covers the parser, rules and UI event logic.
- `browser-smoke.mjs`: optional local Chromium interaction/layout smoke test, generates desktop and mobile PNG previews.

No target URL input, fetching, active scanning, telemetry or storage. Unknown header values are not retained. Do not paste credentials, cookies, or real private header information; practice with the supplied synthetic examples.

## Tests

```bash
node --test atlas.test.mjs ui.test.mjs
```

**Verified:** 22 automated tests passed (18 rule/parser tests + 4 DOM handler tests). Both JavaScript modules passed syntax checks.

A real headless Chromium browser smoke test also passed: initial partial summary, baseline selection, HTTP transport change, malformed-line warning, reset, 390px mobile layout without horizontal overflow, no JavaScript page errors, and no requests outside the loopback test server. Desktop and mobile preview screenshots were visually inspected.

To reproduce the optional browser check (Node 18+ and npm; separate from the app runtime):

```bash
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node browser-smoke.mjs
```

## Limitations

This is not a full HTTP or CSP parser, a penetration-testing tool, a live scanner, or a deployment-ready policy generator. The transport is simulated; no TLS connection is established or evaluated. It cannot account for browser behavior, redirect chains, all directives or policy combinations, non-document responses, application resource needs, server behavior, or genuine vulnerability exposure. A recognized example does not establish robust protection.

For a real web app, review the actual architecture and test the intended policy in an authorized development environment before deployment.

## Learn more

- [OWASP HTTP Headers Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)
- [MDN: CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- [MDN: HSTS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security)
- [MDN: frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors)
- [MDN: Referrer-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy)

AI-assisted educational project in the Cybersecurity Lab collection.
