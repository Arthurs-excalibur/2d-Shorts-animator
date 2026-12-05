# 2D Shorts Studio

A Remotion-based 2D/2.5D animated shorts studio (`1080×1920`, `30 fps`) with 4-plane parallax, cel-shaded characters, local Whisper word-level caption sync, and a 5-stage AI-assisted production pipeline.

---

## Quick Setup (New / Second Laptop)

```bash
git clone https://github.com/Arthurs-excalibur/2d-Shorts-animator.git
cd 2d-Shorts-animator
npm install

# Required once per machine for local voiceover word-level alignment (whisper.cpp is gitignored)
node scripts/setup-whisper.mjs
```

> If you already cloned the repo earlier, just run `git pull origin main && npm install`.

---

## Common Commands

| Command | What it does |
|---|---|
| `npm run studio` | Launch Remotion Studio live preview in the browser |
| `npm run typecheck` | Run `tsc --noEmit` to verify episode configs & components |
| `npm run studio:new -- <slug> <path/to/voiceover.mp3>` | Scaffold a new episode, copy audio, and run Whisper alignment |
| `npm run studio:align` | Re-run Whisper alignment (`scripts/align-audio.mjs`) |
| `npx remotion render studio/index.ts <EpisodeId> output/<slug>.mp4` | Render an episode (e.g. `Sample15s`, `PatagoniaDontBuy`) to MP4 |

---

## 5-Stage Production Workflow

Start with **[studio-workflow.md](./studio-workflow.md)** for the full end-to-end guide:

1. **Script Writing:** [script-writer-skill.md](./script-writer-skill.md) & [ideas.md](./ideas.md)
2. **World & Visual Direction:** [world-director-skill.md](./world-director-skill.md)
3. **Voiceover & Alignment:** `npm run studio:new -- <slug> <voiceover.mp3>`
4. **Studio Build & Render:** Edit `studio/episodes/<slug>.ts`, register in [studio/Root.tsx](./studio/Root.tsx), render with Remotion
5. **Virality Audit *(Optional)*:** [video-virality-analyzer-skill/SKILL.md](./video-virality-analyzer-skill/SKILL.md)

---

## Project Structure

```text
├── studio/
│   ├── components/       # 4-plane 2.5D camera, ComicChibi, SceneBackdrops, KineticCaptions, Maps, Gags
│   ├── episodes/         # EpisodeSpec files (*.ts) + Whisper word alignments (*.alignment.json)
│   ├── lib/              # types.ts & style.ts
│   └── Root.tsx          # Registered Remotion compositions
├── public/
│   ├── studio/           # Shared SFX, BGM, and reusable layer packs (e.g. layers/hill/bg.jpg)
│   └── episodes/         # Per-episode voiceovers & custom images
├── scripts/              # new-episode.mjs, align-audio.mjs, setup-whisper.mjs, generate-sfx.mjs
├── output/               # Rendered MP4s and verification stills
├── studio-workflow.md    # Master 5-stage production playbook
├── script-writer-skill.md
├── world-director-skill.md
└── video-virality-analyzer-skill/
```
