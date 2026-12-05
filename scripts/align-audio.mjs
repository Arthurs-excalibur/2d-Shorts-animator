import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';
import ffprobePath from 'ffprobe-static';
import { toCaptions, transcribe } from '@remotion/install-whisper-cpp';

const WHISPER_DIR = path.join(process.cwd(), 'whisper.cpp');
const WHISPER_VERSION = '1.5.5';
const MODEL = 'base.en';

const POWER_RED = new Set([
  'NO', 'NOT', 'NEVER', 'STOP', 'DEAD', 'DIE', 'DIED', 'KILL', 'KILLED', 'WAR',
  'POISON', 'NUKE', 'BOMB', 'TRAP', 'SECRET', 'LIE', 'LIED', 'WRONG', 'BROKE',
  'WORST', 'BLUNDER', 'BLUNDERS', 'LOST', 'LOSE', 'FAILED', 'FAIL', 'DANGER',
  'WORLD', 'HATE', 'IMPOSSIBLE', 'DESTROY', 'DESTROYED', 'COLLAPSE',
]);

const POWER_GOLD = new Set([
  'MILLION', 'BILLION', 'TRILLION', 'KING', 'EMPIRE', 'GOLD', 'FIRST', 'ONLY',
  'WAIT', 'ACTUALLY', 'REALLY', 'TRUTH', 'HUNDRED', 'THOUSAND', 'MONEY', 'RICH',
]);

function getAudioDurationSec(audioPath) {
  const out = execFileSync(
    ffprobePath.path,
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'json', audioPath],
    { encoding: 'utf8' },
  );
  const parsed = JSON.parse(out);
  return Number(parsed.format?.duration || 0);
}

function buildChunks(wordCaptions) {
  // Merge BPE subword pieces and trailing punctuation (tokens without leading whitespace)
  const merged = [];
  for (const c of wordCaptions) {
    const raw = c.text;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('[')) continue;
    const hasLeadingSpace = /^\s/.test(raw);
    const startSec = Number((c.startMs / 1000).toFixed(3));
    const endSec = Number((c.endMs / 1000).toFixed(3));
    if (merged.length > 0 && !hasLeadingSpace) {
      const prev = merged[merged.length - 1];
      prev.text += trimmed;
      prev.endSec = Math.max(prev.endSec, endSec);
    } else {
      merged.push({ text: trimmed, startSec, endSec });
    }
  }
  const cleaned = merged;

  const chunks = [];
  let current = [];
  let charCount = 0;

  for (let i = 0; i < cleaned.length; i++) {
    const w = cleaned[i];
    const cleanAlpha = w.text.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    const highlight = POWER_RED.has(cleanAlpha)
      ? 'red'
      : POWER_GOLD.has(cleanAlpha)
        ? 'gold'
        : 'none';

    const gap = current.length > 0 ? w.startSec - current[current.length - 1].endSec : 0;
    const shouldBreak =
      current.length >= 3 ||
      (current.length > 0 && charCount + w.text.length > 18) ||
      gap > 0.35;

    if (shouldBreak) {
      chunks.push({
        startSec: current[0].startSec,
        endSec: Math.max(current[current.length - 1].endSec, w.startSec),
        words: current,
      });
      current = [];
      charCount = 0;
    }

    current.push({
      text: w.text,
      startSec: w.startSec,
      endSec: w.endSec,
      highlight,
    });
    charCount += w.text.length + 1;

    if (/[.!?]$/.test(w.text) && current.length > 0) {
      const nextStart = cleaned[i + 1]?.startSec ?? w.endSec + 0.15;
      chunks.push({
        startSec: current[0].startSec,
        endSec: Math.min(w.endSec + 0.25, nextStart),
        words: current,
      });
      current = [];
      charCount = 0;
    }
  }

  if (current.length > 0) {
    chunks.push({
      startSec: current[0].startSec,
      endSec: current[current.length - 1].endSec + 0.2,
      words: current,
    });
  }

  return chunks;
}

export async function alignAudioFile(inputAudioPath, outJsonPath) {
  if (!fs.existsSync(inputAudioPath)) {
    throw new Error(`Audio file not found: ${inputAudioPath}`);
  }
  const tmpWav = path.join(path.dirname(outJsonPath), '.tmp_whisper_16k.wav');
  fs.mkdirSync(path.dirname(outJsonPath), { recursive: true });

  execFileSync(
    ffmpegPath,
    ['-y', '-i', inputAudioPath, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', tmpWav],
    { stdio: 'ignore' },
  );

  const durationSec = getAudioDurationSec(inputAudioPath);
  const whisperCppOutput = await transcribe({
    inputPath: tmpWav,
    whisperPath: WHISPER_DIR,
    whisperCppVersion: WHISPER_VERSION,
    model: MODEL,
    tokenLevelTimestamps: true,
    language: 'en',
    printOutput: false,
  });

  if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);

  const { captions } = toCaptions({ whisperCppOutput });
  const chunks = buildChunks(captions);

  const result = {
    sourceAudio: path.basename(inputAudioPath),
    durationSec: Number(durationSec.toFixed(3)),
    wordCount: captions.length,
    captions: chunks,
  };
  fs.writeFileSync(outJsonPath, JSON.stringify(result, null, 2));
  return result;
}

// CLI execution
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const input = process.argv[2];
  const output = process.argv[3] || (input ? `${input}.alignment.json` : null);
  if (!input || !output) {
    console.error('Usage: node scripts/align-audio.mjs <voiceover.mp3> [out-alignment.json]');
    process.exit(1);
  }
  alignAudioFile(path.resolve(input), path.resolve(output))
    .then((res) => {
      console.log(`Aligned ${res.wordCount} words (${res.durationSec}s) -> ${output}`);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
