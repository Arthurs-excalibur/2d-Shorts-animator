import fs from 'node:fs';
import path from 'node:path';
import { alignAudioFile } from './align-audio.mjs';

const slug = process.argv[2];
const mp3Input = process.argv[3];

if (!slug || !mp3Input) {
  console.error('Usage: node scripts/new-episode.mjs <episode-slug> <path-to-elevenlabs.mp3>');
  process.exit(1);
}

const cleanSlug = slug.replace(/[^a-zA-Z0-9_-]/g, '');
const publicDir = path.join(process.cwd(), 'public', 'episodes', cleanSlug);
fs.mkdirSync(publicDir, { recursive: true });

const ext = path.extname(mp3Input) || '.mp3';
const destAudio = path.join(publicDir, `voiceover${ext}`);
fs.copyFileSync(path.resolve(mp3Input), destAudio);

const alignmentPath = path.join(process.cwd(), 'studio', 'episodes', `${cleanSlug}.alignment.json`);
const alignment = await alignAudioFile(destAudio, alignmentPath);

// Auto-generate 2.5s visual beats covering the full voiceover duration
const beatLen = 2.5;
const beatCount = Math.max(1, Math.ceil(alignment.durationSec / beatLen));
const beats = Array.from({ length: beatCount }).map((_, i) => {
  const startSec = Number((i * beatLen).toFixed(2));
  const endSec = Number(Math.min(alignment.durationSec, (i + 1) * beatLen).toFixed(2));
  return {
    id: `B${String(i + 1).padStart(2, '0')}`,
    loopStep: i === 0 ? 'Loop 1 - Stakes' : `Beat ${i + 1}`,
    startSec,
    endSec,
    backdrop: i % 2 === 0 ? 'studyDesk' : 'cleanStudio',
    camera: { zoomStart: 1.0, zoomEnd: 1.05, shakeOnEnter: i === 0 ? 10 : 0 },
    characters: [
      {
        x: 0.5,
        y: 0.52,
        scale: 1.15,
        pose: i % 2 === 0 ? 'point' : 'shrug',
        expression: i === 0 ? 'shocked' : 'smug',
        coatColor: '#5D6368',
      },
    ],
    sfx: [{ atSec: 0, sfx: i === 0 ? 'thud' : 'whoosh', volume: 0.4 }],
  };
});

const episodeTsPath = path.join(process.cwd(), 'studio', 'episodes', `${cleanSlug}.ts`);
const varName = `${cleanSlug.replace(/[-_]+(.)/g, (_, c) => c.toUpperCase())}Episode`;

const template = `import type { EpisodeSpec } from '../lib/types';
import alignment from './${cleanSlug}.alignment.json';

export const ${varName}: EpisodeSpec = {
  id: '${cleanSlug}',
  title: '${cleanSlug}',
  fps: 30,
  width: 1080,
  height: 1920,
  durationSec: ${alignment.durationSec},
  voiceoverSrc: 'episodes/${cleanSlug}/voiceover${ext}',
  bgmSrc: 'studio/bgm/tension_pulse.wav',
  bgmVolume: 0.14,
  beats: ${JSON.stringify(beats, null, 2)},
  captions: alignment.captions as EpisodeSpec['captions'],
};
`;

fs.writeFileSync(episodeTsPath, template);
console.log(`Created episode "${cleanSlug}" (${alignment.durationSec}s, ${alignment.wordCount} words):`);
console.log(`- Audio:     public/episodes/${cleanSlug}/voiceover${ext}`);
console.log(`- Alignment: studio/episodes/${cleanSlug}.alignment.json`);
console.log(`- Episode:   studio/episodes/${cleanSlug}.ts`);
console.log(`Next: register ${varName} in studio/Root.tsx and edit beats to match your script.`);
