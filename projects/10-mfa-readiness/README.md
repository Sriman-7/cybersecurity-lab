# MFA Readiness — Day 10 · 2027-01-02

An offline multi-factor authentication and recovery evidence tabletop for eight fictional accounts. Practice explaining readiness, applying a stricter policy, and simulating owner-approved remediation. No real account configuration, credentials, access tokens, MFA codes, or recovery keys are needed or accepted.

## Run locally

From this directory run `python -m http.server 8080 --bind 127.0.0.1` and open http://127.0.0.1:8080. No dependencies or live targets are needed.

1. Review the four summary tiers. Pick the fictional Finance workspace and inspect why SMS is insufficient for privileged access.
2. Change its method to Passkey / security key and apply the simulation. The account should move to Ready because fictional enrollment and recovery are verified.
3. Switch on the all-account phishing-resistant policy. Compare the resulting counts, then filter by Review evidence.
4. Inspect another account and try Unknown for one of the evidence fields. Reset restores the original records.

## Policy and architecture

The lab illustrates a simple classroom policy, not an actual security certification. A missing MFA method, unverified enrollment/recovery, or a non-phishing-resistant method on an account subject to the stronger policy triggers Action required. Unknown or invalid evidence is Review evidence unless a known problem already requires action. SMS under the standard baseline is Strengthen. Other records meeting the model's conditions are Ready. TOTP is accepted under the baseline for fictional standard accounts, but is not phishing-resistant. Real passkey/security-key deployments require correct implementation and tested recovery.

`core.mjs` classifies and sorts records, computes metrics and restricts simulations to three evidence fields. It never changes account privilege. `app.mjs` renders safe text nodes, an accessible selectable queue, filters, form and summary. `style.css` adapts the interface to small widths. All content is local.

## Tests

Run `node --test core.test.mjs`. **20 passed.** Tests cover policy tiers, evidence precedence, unknown or invalid data, counts, sorting, immutable input and allowed simulation fields.

Actual desktop browser smoke (1363 × 936): baseline 3 action / 2 review / 1 strengthen / 2 ready; simulated Finance repair changes counts to 2 / 2 / 1 / 3, strict policy changes them to 4 / 2 / 0 / 2, the review filter shows two rows, selection updates the explanation, and reset restores the baseline. No application errors or horizontal overflow observed. Mobile layout uses responsive CSS; mobile viewport smoke was not independently run during this build.

## Limits

This is not an MFA audit of a real identity provider, a credential checker, a phishing tool, a scoring standard, or an automated remediation product. It does not verify actual enrollment, passkey security, recovery procedures, policy enforcement or authentication sessions. A Ready result is only evidence that the fictional record meets this classroom policy. Use your organization's approved identity security, recovery, monitoring and change-management processes for real decisions.

AI-assisted educational project, not a production security tool.
