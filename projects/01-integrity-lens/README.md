# Integrity Lens

A small browser-based defensive file integrity checker. Calculate a SHA-256 fingerprint of a local file, then compare it against a hash from a trusted source or another file's fingerprint.

## Run

From this folder with Python 3 installed, start a local server:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000 in a modern browser. Select a file (up to 32 MiB) and optionally paste a trusted SHA-256 checksum. The file is processed locally using Web Crypto, not uploaded or stored.

## Try it

1. Create a text file containing `abc` (with no trailing newline).
2. Select it and compare against `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`.
3. Change a character and compute again. The comparison should be a mismatch.

## Architecture

- `index.html`: accessible interface and responsive layout.
- `app.mjs`: reads selected files, handles race conditions, and displays results.
- `integrity.mjs`: reusable hash and comparison logic.
- `integrity.test.mjs`: automated checks using Node's built-in test runner.

## Tests

With Node.js 18+:

```sh
node --test integrity.test.mjs
```

## Limits and security notes

Matching checksums indicate matching content, not that a file is safe or authentic. Get the expected hash from a trustworthy independent channel; malicious files can have valid checksums. This demo reads the whole file into memory and limits selected files to 32 MiB. It does not scan for malware or perform any network requests beyond loading the local app.

AI-assisted educational project, 2026-12-24.

Verified on 2026-12-24: all seven automated tests passed and the app JavaScript syntax check passed. Manual browser UI verification is not yet recorded.
