import path from 'node:path';
import {
  downloadWhisperModel,
  installWhisperCpp,
} from '@remotion/install-whisper-cpp';

const WHISPER_DIR = path.join(process.cwd(), 'whisper.cpp');
const WHISPER_VERSION = '1.5.5';
const MODEL = 'base.en';

async function main() {
  console.log(`Installing whisper.cpp v${WHISPER_VERSION} to ${WHISPER_DIR}...`);
  const res = await installWhisperCpp({
    to: WHISPER_DIR,
    version: WHISPER_VERSION,
    printOutput: true,
  });
  console.log(res.alreadyExisted ? 'whisper.cpp already installed.' : 'whisper.cpp compiled successfully.');

  console.log(`Downloading Whisper model "${MODEL}"...`);
  const modelRes = await downloadWhisperModel({
    model: MODEL,
    folder: WHISPER_DIR,
    printOutput: true,
  });
  console.log(modelRes.alreadyExisted ? `Model "${MODEL}" already exists.` : `Model "${MODEL}" downloaded.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
