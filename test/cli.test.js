import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));

function run(cues) {
  const dir = mkdtempSync(join(tmpdir(), 'ove-'));
  try {
    const args = [cli];
    if (cues !== undefined) {
      const file = join(dir, 'cues.json');
      writeFileSync(file, JSON.stringify(cues));
      args.push(file);
    }
    return spawnSync(process.execPath, args, {
      encoding: 'utf8',
      timeout: 5000
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('generates demo subtitles', () => {
  const r = run();
  assert.equal(r.status, 0);
  assert.match(r.stdout, /00:00:00,000 --> 00:00:03,000/);
  assert.match(r.stdout, /Welcome to Open Video Engine\./);
});

test('converts custom timestamps', () => {
  const r = run([
    { start: 3661005, end: 3662500, text: 'Example' }
  ]);
  assert.equal(r.status, 0);
  assert.equal(r.stdout, '1\n01:01:01,005 --> 01:01:02,500\nExample\n');
});

test('rejects empty input', () => {
  const r = run([]);
  assert.equal(r.status, 1);
  assert.equal(r.stdout, '');
  assert.match(r.stderr, /non-empty array/);
});

test('rejects overlapping cues', () => {
  const r = run([
    { start: 0, end: 3000, text: 'First' },
    { start: 2000, end: 4000, text: 'Second' }
  ]);
  assert.equal(r.status, 1);
  assert.equal(r.stdout, '');
  assert.match(r.stderr, /Invalid subtitle cue 2/);
});
