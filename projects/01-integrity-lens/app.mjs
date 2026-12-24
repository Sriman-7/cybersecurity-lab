import { sha256, compareHashes, validateSize } from './integrity.mjs';
const $ = id => document.getElementById(id);
const fileInput = $('file'), expected = $('expected'), output = $('fingerprint'), copy = $('copy'), result = $('result'), fileInfo = $('file-info'), copyStatus = $('copy-status');
let fingerprint = '', generation = 0;
function setResult(text, state='idle') { result.textContent = text; result.dataset.state = state; }
function refresh() {
  if (!fingerprint) return;
  const state = compareHashes(fingerprint, expected.value);
  const messages = {match:'MATCH — file contents agree with the expected fingerprint.',mismatch:'MISMATCH — file contents differ. Investigate before trusting it.',invalid:'INVALID — enter exactly 64 hexadecimal characters.', 'not-provided':'Ready — paste a checksum to compare.'};
  setResult(messages[state], state);
}
expected.addEventListener('input', refresh);
fileInput.addEventListener('change', async () => {
  const current = ++generation;
  fingerprint = ''; copy.disabled = true; copyStatus.textContent = '';
  const file = fileInput.files[0];
  if (!file) { fileInfo.textContent = 'No file selected.'; output.textContent = 'Waiting for a file...'; setResult('Choose a file to begin.'); return; }
  fileInfo.textContent = file.name + ' · ' + file.size.toLocaleString() + ' bytes';
  if (!validateSize(file.size)) { output.textContent = 'File exceeds 32 MiB limit.'; setResult('Choose a smaller file.', 'invalid'); return; }
  output.textContent = 'Calculating...'; setResult('Calculating fingerprint...');
  try {
    const value = await sha256(await file.arrayBuffer());
    if (current !== generation) return;
    fingerprint = value; output.textContent = value; copy.disabled = false; refresh();
  } catch (error) {
    if (current !== generation) return;
    output.textContent = 'Could not calculate fingerprint.';
    setResult(error.message, 'invalid');
  }
});
copy.addEventListener('click', async () => {
  if (!fingerprint) return;
  try { await navigator.clipboard.writeText(fingerprint); copyStatus.textContent = 'Fingerprint copied.'; }
  catch { copyStatus.textContent = 'Clipboard unavailable. Select and copy the fingerprint manually.'; }
});
