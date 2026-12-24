import { test } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { sha256, compareHashes, validateSize, MAX_BYTES } from './integrity.mjs';

const abc = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
const hash = value => sha256(new TextEncoder().encode(value), webcrypto.subtle);

test('known SHA-256 test vector', async () => assert.equal(await hash('abc'), abc));
test('empty file test vector', async () => assert.equal(await hash(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'));
test('one byte change gives a mismatch', async () => assert.equal(compareHashes(await hash('abd'), abc), 'mismatch'));
test('uppercase and surrounding whitespace accepted', () => assert.equal(compareHashes(abc, '  '+abc.toUpperCase()+' '), 'match'));
test('invalid checksum rejected', () => assert.equal(compareHashes(abc, 'invalid'), 'invalid'));
test('missing expected checksum distinguished', () => assert.equal(compareHashes(abc, ''), 'not-provided'));
test('empty and boundary size permitted; oversized rejected', () => {
  assert.equal(validateSize(0), true); assert.equal(validateSize(MAX_BYTES), true);
  assert.equal(validateSize(MAX_BYTES + 1), false); assert.equal(validateSize(-1), false);
});
