# 2D Shorts Studio — Master Production Workflow

This is the single end-to-end playbook for taking a short-form video from raw idea to rendered 2.5D Remotion short, linking your existing skills and studio tools into one repeatable pipeline.

```text
[1. Script Writer] ──▶ [2. World & Visual Director] ──▶ [3. Voiceover + Align] ──▶ [4. Studio Build & Render] ──▶ [5. Virality Audit (Optional)]
script-writer-skill.md     world-director-skill.md        new-episode.mjs            Remotion studio/              video-virality-analyzer-skill/
```

---

## Stage 1 — Ideation & Retention Script
**Skill:** [script-writer-skill.md](./script-writer-skill.md) | **Idea Backlog:** [ideas.md](./ideas.md)

1. Run **Phase 0 (Intake)** and **Phase 1 (10 Ideas)** from [script-writer-skill.md](./script-writer-skill.md).
2. Pick one idea and run **Phase 2 (Full Script)** to get:
   - The **Loop Blueprint** (Stakes → Big Question → Head Fake → Re-Hook)
   - The **Script Table** (`Time | Loop Step | Voiceover | On-screen text | Visual/B-roll`)
   - **Drop-off Audit** and **Hook Alternatives**
3. **Gate before Stage 2:** Confirm the script has a clear visual/beat change every **2–4 seconds** and roughly **2.5 spoken words/sec**.

---

## Stage 2 — World-Building & Visual Director
**Skill:** [world-director-skill.md](./world-director-skill.md)

Run the finished Stage 1 script through [world-director-skill.md](./world-director-skill.md) to produce the **World Bible**, **Beat-by-Beat Direction Sheet**, and typed **`BeatSpec[]` blueprint** (plus any custom layer prompts if needed).

### Quick Reference (What Stage 2 Locks)
Before designing individual beats, lock these 4 decisions so the entire short feels like one living world:
1. **Setting & Era:** Where and when does this take place? (e.g., *WWII battlefield & war room*, *18th-century French court*, *modern corporate boardroom*).
2. **Color & Lighting Palette:**
   - **Hero Light Direction:** Default upper-left key light (matches `ComicChibi` rim highlights and cast shadows).
   - **Mood Palette:** Warm golden/amber for glory/hook, cool slate-blue for tension/winter/facts, crimson/purple `moodShift` for betrayal/danger/twist.
3. **Cast & Silhouette Sheet:** Define each recurring character's persistent look (`coatColor`, `hat`, `hairStyle`, `mustache`, `facing`) so they stay recognizable across cuts.
4. **Hero Hook Asset Decision:** For **Beat 1 (0–3s)**, decide whether to use:
   - A **reusable layered pack** (e.g. `studio/layers/hill/bg.jpg` + `sunsetHill` midground), **or**
   - A **custom 9:16 painted background** (`layers: { bg, mid, fg }` or `customImageSrc`) generated for the opening hook.

### 2.2 Direct the Shot-by-Shot Beat Sheet
For every 2–4 second beat in the script, specify:

| Field | What to Decide | Studio Mapping ([types.ts](./studio/lib/types.ts)) |
|---|---|---|
| **World / Backdrop** | Which environment plane? | `sunsetHill`, `studyDesk`, `parchmentMap`, `royalHall`, `bakeryStreet`, `darkSpotlight`, `crossroads`, `cleanStudio`, `customImage` |
| **3-Plane Depth Staging** | Who is in front, hero, or far? | `character.plane`: `'fg'` (blurred foreground silhouette), `'hero'` (sharp subject), `'far'` (midground/background) |
| **Character Acting** | Angle, pose, expression, prop | `facing`: `'front' \| 'left3q' \| 'right3q'`; `pose`: `'stand' \| 'heroFlag' \| 'deskLean' \| 'deskSlam' \| 'point' \| 'shrug' \| 'panic' \| 'run' \| 'peek' \| 'pointCamera' \| 'sip' \| 'fallen'` |
| **Camera & Transition** | How do we enter and move? | `transitionIn`: `'zoomPunch' \| 'whipLeft' \| 'whipRight' \| 'dropIn' \| 'spinBlur'`; `zoomStart`/`zoomEnd`, `panX`/`panY`, `shakeOnEnter` |
| **Atmosphere & Mood Snap** | Living particles & twist tint | `atmosphere`: `'dust' \| 'embers' \| 'snow' \| 'sparkle'`; `moodShift: { atSec, color, opacity }` |
| **Audio Punch** | Beat-synced SFX | `sfx`: `'thud' \| 'whoosh' \| 'pop' \| 'click' \| 'shutter' \| 'riser' \| 'ding' \| 'crack'` |

**Director's Rules of Thumb (from reference study):**
* **Never put all characters on one plane:** In multi-character shots, put one character on `plane: 'fg'` (cropped/larger) or `plane: 'far'` to create instant over-the-shoulder 3D depth.
* **Use `moodShift` on Head Fakes:** When the script pivots from Outcome A → Outcome B, snap the lighting with `moodShift` + a `thud` or `crack` SFX.
* **Vary transitions:** Use `zoomPunch` on the 0s hook, `whipLeft`/`whipRight` for lateral story beats, `spinBlur` for time/topic pivots, and `dropIn` for heavy impacts.

---

## Stage 3 — Voiceover & Auto-Alignment
1. Record or generate the voiceover (`MP3` / `M4A`) from the locked Stage 1 script.
2. Scaffold the episode and run local Whisper word-level alignment:
   ```bash
   npm run studio:new -- <episode-slug> <path-to-voiceover.mp3>
   ```
   This runs [scripts/new-episode.mjs](./scripts/new-episode.mjs) and [scripts/align-audio.mjs](./scripts/align-audio.mjs) to generate:
   - `public/episodes/<episode-slug>/voiceover.mp3`
   - `studio/episodes/<episode-slug>.alignment.json` (word-level timestamps + auto-highlighted power words)
   - `studio/episodes/<episode-slug>.ts` (starter `EpisodeSpec`)

---

## Stage 4 — Studio Build & Render
1. Register the new episode in [studio/Root.tsx](./studio/Root.tsx).
2. Apply your **Stage 2 Beat Sheet** inside `studio/episodes/<episode-slug>.ts` (backdrops, `layers`, `plane`, `facing`, `pose`, `transitionIn`, `atmosphere`, `moodShift`, `map`, `gag`, `tags`, `sfx`).
   - Core engine components: [EpisodeComposition.tsx](./studio/components/EpisodeComposition.tsx), [SceneBackdrops.tsx](./studio/components/SceneBackdrops.tsx), [ComicChibi.tsx](./studio/components/ComicChibi.tsx), [ComicEffects.tsx](./studio/components/ComicEffects.tsx), [StylizedMap.tsx](./studio/components/StylizedMap.tsx), [KineticCaptions.tsx](./studio/components/KineticCaptions.tsx).
3. Preview live in Remotion Studio or typecheck + render:
   ```bash
   npm run typecheck
   npm run studio
   npx remotion render studio/index.ts <EpisodeId> output/<episode-slug>.mp4
   ```

---

## Stage 5 — Virality & Retention Audit *(Optional)*
**Skill:** [video-virality-analyzer-skill/SKILL.md](./video-virality-analyzer-skill/SKILL.md)

When you want an objective pre-publish check on the rendered `.mp4`:
1. Run the video measurement script:
   ```bash
   python video-virality-analyzer-skill/scripts/analyze_video.py output/<episode-slug>.mp4 --out /tmp/virality-audit
   ```
2. Score the render using [scoring-rubric.md](./video-virality-analyzer-skill/references/scoring-rubric.md) and inspect the 0–3s hook frames.
3. Apply high-priority fixes from [fix-playbook.md](./video-virality-analyzer-skill/references/fix-playbook.md) back into Stage 2/4 and re-render.
