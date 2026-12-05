---
name: video-virality-analyzer
description: Analyze and score a video's viral potential using documented retention and sharing science, then give prioritized fixes if the score is low. Use this skill whenever the user wants to know if a video will go viral, asks to score, rate, audit, or test a video, Reel, TikTok, YouTube Short, or long-form YouTube video, asks why a video is getting low views or poor watch time, wants to improve a hook, retention, watch time, completion rate, or shares, shares a video file, script, transcript, or analytics screenshot for feedback, or says "make this video better / more viral." Trigger even if they never say "virality" or "retention."
---

# Video Virality Analyzer

Scores a video against the documented drivers of retention and sharing, then tells
the person exactly what to fix, in priority order.

## The honest frame (read first)

Nobody can predict virality, and this skill does not pretend to. Research on cultural
markets found that success is only partly determined by quality and that outcomes are
inherently unpredictable (Salganik, Dodds & Watts 2006). What this skill can do is
measure how well a video satisfies the behaviors platforms confirm they reward, find
the weakest points, and propose fixes. The output is a **diagnostic fit score**, never
a "% chance to go viral."

The person asked for analysis grounded in science and not invented. So:
- Every claim you make must trace to `references/evidence-base.md`, and you state its
  tier (platform-confirmed, peer-reviewed, practitioner heuristic).
- If a number or rule is not in that file, do not state it as fact. Say it is
  unknown, or search the web first (see "Verify before quoting").
- Never invent benchmarks, effect sizes ("+30% retention"), or platform weights.

## Workflow

### 1. Intake: work out what you have

Look at what the person gave you, and proceed with what is there rather than
interrogating them. Ask at most one clarifying question, and only if the answer
changes what you do.

| They provided | What you can do |
|---|---|
| A video file | Measure it (step 2), inspect frames (step 3), score. Best case. |
| A transcript, script, or description | Score the dimensions assessable from text. Mark visual dimensions NOT ASSESSABLE. |
| Analytics (retention graph, swiped-away %, sends per reach) | Analytics mode (step 4). Real data overrides proxies. |
| A link only | You cannot watch it. Ask for the file, a transcript, or analytics. |
| Only an idea | Score the concept's hook, promise, and share trigger. State clearly it is pre-production. |

Identify the **platform and format** (YouTube long-form, Shorts, Reels, TikTok). If
unstated, assume short-form vertical and say so in one line. The format changes what
the hook window is (first 1-3 seconds for short-form, first 30 seconds for long-form).

### 2. Measure (video file only)

Run the measurement script. It reports duration, resolution, cut timestamps, silence,
loudness, low-motion runs, and extracts labelled frames. It measures; it does not judge.

```bash
python /path/to/video-virality-analyzer/scripts/analyze_video.py \
  /mnt/user-data/uploads/VIDEO.mp4 --out /home/claude/analysis
```

It writes `analysis.json`, `contact_sheet.jpg`, and individual frames. It cannot
transcribe speech, because no speech model is available in the sandbox. If the spoken
words matter and no transcript was supplied, ask for one or for the captions.

### 3. Observe and score

1. `view` `contact_sheet.jpg`, then the first five frames individually (0, 0.5, 1, 2,
   3 seconds). The hook lives there.
2. Read any transcript. Note the exact words in the first 3 seconds (short-form) or
   first 30 seconds (long-form).
3. Read `references/scoring-rubric.md` and score each of the seven dimensions 0-10
   against its anchors. For every score record its evidence mode: **MEASURED**,
   **OBSERVED**, **REPORTED**, or **NOT ASSESSABLE** (pass `null`).
4. Be honest about what you cannot see. A score you cannot support is worse than a
   gap; use `null` and say why. Low-motion runs in a talking-head video are a prompt
   to look, not a penalty.

Quote or describe what you actually saw with timestamps ("at 0:00-0:03 the frame is a
logo animation and silence"). Concrete observations are what make the fixes credible.

### 4. Analytics mode (when real numbers exist)

Real behavior beats your inference. Read `references/platform-metrics.md` for which
metrics to request and where to find them. Rules:
- The only defensible universal benchmark is YouTube's: 50%+ still watching at 30s is
  "above typical."
- Everything else: compare to the **creator's own last 5-10 comparable videos.**
- Diagnose the retention curve shape (intro cliff, sudden cliff, slow decline, late
  drop) using `references/scoring-rubric.md`.
- Do not diagnose a YouTube video less than 1-2 days old; retention data lags.

If there are no analytics yet, say so and note the score rests on the rubric alone.

### 5. Compute the score

Do the arithmetic with the script so it is identical every time:

```bash
python /path/to/video-virality-analyzer/scripts/compute_score.py --json '{
  "hook": 4, "promise_payoff": 7, "pacing": 5, "length_density": 6,
  "ending": 3, "emotion": 5, "share_trigger": null,
  "evidence": {"hook": "OBSERVED", "promise_payoff": "OBSERVED", "pacing": "MEASURED",
               "length_density": "OBSERVED", "ending": "OBSERVED", "emotion": "OBSERVED"}
}'
```

It returns the overall score, label, coverage, retention and sharing subscores, the
**fix priority order** (by weighted points lost), and warnings. Respect its
warnings. If coverage is low, say the score is partial.

### 6. Write the report

Use this structure. Keep it tight; the person needs decisions, not an essay.

```
**Overall: X/100 - [Label]**  (coverage Y%; retention A, sharing B)
One-sentence verdict.

**What I measured and saw**
- 3-5 concrete findings with timestamps.

**Scorecard**
| Dimension | Score | Weight | Evidence mode | Why |

**Top fixes (priority order)**
1. [Dimension] - Problem at [timestamp] -> Fix -> Why it works [evidence tier] -> Effort
2. ...
3. ...

**Rewritten hook options**   (only if Hook < 7)
Three variants, each with the line, the visual, and the promise it creates.

**How to test it**
One variable, the metric to watch, compare to own baseline, wait for data to settle.

**What this score can't tell you**
Two sentences: fit score not a prediction; the weights are a design choice.
```

### 7. If the score is low, give fixes

Open `references/fix-playbook.md` and follow its rules. Essentials:
- Fix in the scorer's priority order. At most three priority fixes plus a short
  "later" list.
- Be specific to this video: name timestamps, quote what is there, give the
  replacement.
- Tag each fix with its evidence tier and an effort level (quick / medium / heavy).
- Every proposed hook must be something the video can truly deliver. If the idea
  itself cannot support a compelling promise, say the problem is the idea.

A label of "Needs work" or "Rebuild" should always come with the hook rewrite options
and the testing plan.

### 8. Offer to re-score

After the person edits, offer to rerun the pipeline and show the **change** per
dimension. Seeing the delta is how they learn which edits matter for their audience.

## Guardrails (and why)

- **Never say a video "will go viral" or give a probability.** No evidence supports it,
  and false confidence sends people the wrong way. If they ask "will this go viral?",
  answer directly: it cannot be predicted; here is the fit score and what would raise
  the odds.
- **Do not recommend deception.** YouTube optimizes for survey-measured satisfaction
  and Instagram's signals include sends, which depend on trust. A hook that is not paid
  off wins the swipe and loses the viewer.
- **Do not push manufactured outrage or fear.** Berger & Milkman show high-arousal
  emotion spreads content; that is description, not endorsement. Offer awe, delight,
  curiosity, and usefulness first.
- **Respect the weakest evidence.** The Facebook/Nielsen "first 3 seconds" figure
  measures ad brand lift, not organic retention. Blog "viral thresholds" are
  unsourced. Cite them only with the caveat, or not at all.
- **Do not penalize style as if it were error.** A calm talking-head video is not
  "low energy" for being static. Judge against the video's own intent.
- **Content policy.** If the video contains material that violates platform rules or
  could cause harm, say so and do not optimize it for reach.

## Verify before quoting

Platform rules change, and training knowledge goes stale. If the person asks about
current algorithm behavior, or you are about to state a specific platform rule that is
not in `references/evidence-base.md`, run a web search first, prefer first-party pages,
and mention how recent the source is. TikTok in particular retrained its US
recommendation model in 2026 and has not published weights.

## Reference files

Read these when the step calls for them, not all at once.
- `references/evidence-base.md`: every claim, graded by source tier, plus what is
  unknown and which online claims to avoid repeating. Read before stating any fact.
- `references/scoring-rubric.md`: the seven dimensions, 0-10 anchors, hygiene flags,
  gate, interpretation bands, analytics-mode rules, and curve-shape diagnosis.
- `references/fix-playbook.md`: fixes by failing dimension, hook rewrite template,
  testing plan.
- `references/platform-metrics.md`: which metrics to request per platform and where
  they live.
- `scripts/analyze_video.py`: measurements and frame extraction.
- `scripts/compute_score.py`: weighted score, gate, coverage, fix priority.