import { readFileSync } from 'node:fs';

function timestamp(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor(ms / 60000) % 60;
  const s = Math.floor(ms / 1000) % 60;
  return [h, m, s]
    .map(n => String(n).padStart(2, '0'))
    .join(':')
    + ',' + String(ms % 1000).padStart(3, '0');
}

try {
  const file = process.argv[2];
  const scenes = file
    ? JSON.parse(readFileSync(file, 'utf8'))
    : [
        {
          start: 0,
          end: 3000,
          text: 'Welcome to Open Video Engine.'
        },
        {
          start: 3000,
          end: 6000,
          text: 'Create accessible educational videos.'
        }
      ];

  if (!Array.isArray(scenes) || !scenes.length) {
    throw new Error('Expected a non-empty array of subtitle cues.');
  }

  let previousEnd = 0;

  const srt = scenes.map((cue, i) => {
    const { start, end, text } = cue;

    if (!Number.isSafeInteger(start) ||
        !Number.isSafeInteger(end) ||
        start < previousEnd ||
        end <= start ||
        typeof text !== 'string' ||
        !text.trim() ||
        /\r?\n\s*\r?\n/.test(text)) {
      throw new Error(`Invalid subtitle cue ${i + 1}.`);
    }

    previousEnd = end;

    return `${i + 1}\n${timestamp(start)} --> ${timestamp(end)}\n${text.trim()}\n`;
  }).join('\n');

  process.stdout.write(srt);

} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
