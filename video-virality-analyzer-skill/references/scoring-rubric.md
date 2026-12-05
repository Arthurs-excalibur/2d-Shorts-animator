# Scoring rubric

Contents
- How to read this score (important)
- Evidence modes
- The seven dimensions (with 0-10 anchors)
- Hygiene flags (unweighted)
- Gating rule and interpretation bands
- Analytics mode (when real data exists)

---

## How to read this score

The overall score is a **diagnostic fit score**: how well the video satisfies the
retention and sharing drivers documented in `evidence-base.md`. It is not a
prediction. No public research supports predicting virality from a video's content
alone (Salganik et al. 2006).

**The weights are a design decision, not a fitted model.** They were set by rank-
ordering the evidence: platforms confirm that watch behavior is central (Tier A), so
the five retention dimensions (hook, promise-payoff, pacing, length, ending) carry 80
points; the two sharing dimensions (emotion, share trigger), supported by Mosseri's
"sends" guidance and Berger & Milkman, carry 20. Say this out loud in the report.
If the person has analytics from past videos, calibrating against those beats these
weights.

## Evidence modes

Label every dimension score with how it was obtained:

- **MEASURED**: computed by `scripts/analyze_video.py` (cut timestamps, silence,
  motion, duration, aspect ratio).
- **OBSERVED**: judged by you from extracted frames, an on-screen-text read, or a
  transcript the person supplied.
- **REPORTED**: taken from analytics the person supplied (retention graph, swiped-
  away %, sends per reach).
- **NOT ASSESSABLE**: the inputs do not allow a fair judgment. Pass `null` to the
  scorer. Do not guess. For example, you cannot judge the spoken hook from video
  alone if there is no transcript and the sandbox cannot transcribe audio.

## The seven dimensions

Score each 0-10 using the anchors. Interpolate between anchors. Weights sum to 100.

### 1. Hook (weight 25)
Short-form: the first 1-3 seconds. Long-form: the first 30 seconds (YouTube's Intro
window).
Evidence: YouTube Intro metric and Shorts viewed-vs-swiped-away (Tier A);
Loewenstein's primed information gap (Tier B); Nielsen/Facebook (Tier C, weak).
What to check: a concrete stake in the first second (action, result, specific claim,
or tension); no greeting, logo, or setup; some context so the viewer can feel a gap;
the first frame works as a still, because feeds autoplay and people judge instantly.

| Score | Anchor |
|---|---|
| 9-10 | Specific stake in the first ~1s plus a primed open question or tension. No preamble. First frame is compelling alone. |
| 7-8 | Clear stake by 2-3s, minor preamble or slightly generic phrasing. |
| 5-6 | Relevant but generic ("here's how to...") or the stake lands at 3-5s. |
| 3-4 | Greeting, logo, or setup before any stake. First 3s give no reason to stay. |
| 0-2 | Dead air, black or loading frame, intro animation, or unrelated opening. |

Long-form adjustment: score the hook on whether the point and the payoff promise are
clear within roughly the first 15 seconds and the first 30 seconds match the
title/thumbnail promise. The 15-second figure is a practitioner heuristic (Tier C).

### 2. Promise-payoff alignment (weight 15)
Evidence: YouTube says the opening is judged against the thumbnail/title (Tier A);
YouTube optimizes for survey-measured satisfaction, not raw watch time (Tier A).
What to check: does the video deliver what the hook, caption, title, or thumbnail
implied, and when? A hook that is not paid off can win the swipe but lose
satisfaction and trust.

| Score | Anchor |
|---|---|
| 9-10 | The promise is specific and fully delivered, with the payoff arriving before attention would plausibly lapse. |
| 7-8 | Delivered, but late or a bit diluted. |
| 5-6 | Partly delivered, or the payoff is vague. |
| 3-4 | Payoff is weak or buried; hook oversells. |
| 0-2 | Bait and switch: the opening promise is not delivered. |

### 3. Pacing and attention resets (weight 20)
Evidence: Guo et al. found faster, more enthusiastic delivery and varied visuals
(talking head plus slides) engaged better (Tier B, educational). Silence and static
stretches are plausible retention risks (inference).
Use MEASURED data from the script, then confirm by looking at frames. Talking-head
videos legitimately have low motion, so a long low-motion run is a flag to
investigate, not an automatic penalty.

| Score | Anchor |
|---|---|
| 9-10 | Something new (visual change, line of information, shift in energy) roughly every few seconds. No dead air. |
| 7-8 | Mostly tight, one or two slack moments. |
| 5-6 | Several slack stretches or a long unvaried segment. |
| 3-4 | Repeated dead air, long static runs, rambling. |
| 0-2 | Mostly static or silent, nothing to hold attention. |

There is no published "ideal cuts per second." Do not invent one. Judge relative to
the video's own style and flag outliers (very long gaps between changes).

### 4. Length fit and density (weight 10)
Evidence: Guo et al. (engagement falls sharply after ~6 minutes, educational);
Instagram and YouTube both reward watch time relative to length (Tier A). The rule is
payoff density: every second must earn its place.
| Score | Anchor |
|---|---|
| 9-10 | Length is exactly what the payoff needs; nothing could be cut. |
| 7-8 | Slightly long; one segment could go. |
| 5-6 | Noticeable filler; could lose 20-30%. |
| 3-4 | Padded; the core idea would fit in half the time. |
| 0-2 | Length bears no relation to the payoff. |

### 5. Ending and completion (weight 10)
Evidence: TikTok names finishing a video as a signal; Instagram weights watch time
relative to length (Tier A). Loop and replay weighting is plausible but not
confirmed (see evidence-base.md).
What to check: the payoff lands before the ending; no long outro that bleeds
retention; the last beat gives a reason to rewatch, send, or follow. A seamless loop
is an optional tactic, never a requirement.
| Score | Anchor |
|---|---|
| 9-10 | Payoff lands, ends cleanly right after, invites a rewatch or a send. |
| 7-8 | Clean end, no extra pull. |
| 5-6 | Slightly drawn-out ending or generic call to action. |
| 3-4 | Long outro or "thanks for watching" tail that invites drop-off. |
| 0-2 | Trails off, ends mid-thought, or the payoff never lands. |

### 6. Emotional arousal (weight 10)
Evidence: Berger & Milkman (Tier B). High-arousal emotions (awe, anger, anxiety,
also amusement in their experiments) increase sharing; low-arousal emotions
(sadness) decrease it; positive beats negative overall; some emotion beats none.
| Score | Anchor |
|---|---|
| 9-10 | Strong, clearly identifiable high-arousal emotion (awe, delight, outrage, suspense) throughout. |
| 7-8 | Clear emotion at key moments. |
| 5-6 | Mildly engaging, little emotional charge. |
| 3-4 | Flat or purely informational delivery; or mostly low-arousal sadness. |
| 0-2 | No discernible emotional response. |
Do not recommend manufacturing outrage or anxiety. Berger & Milkman describe what
spreads, not what is ethical. Prefer awe, delight, and surprise when they fit.

### 7. Share trigger and send-ability (weight 10)
Evidence: Mosseri names sends as a top signal and says sends per reach matters most
for reaching non-followers (Tier A); social currency (Tier B, expert).
What to check: is there a specific person or situation this video would be sent to,
and a clear reason? Typical reasons: "this is so you," useful to someone, awe,
humor, makes the sender look smart or in-the-know.
| Score | Anchor |
|---|---|
| 9-10 | You can name the audience and the sentence a sender would type with it. Built-in reason to send. |
| 7-8 | Plausible send reason, not sharply defined. |
| 5-6 | Likeable but no particular reason to forward. |
| 3-4 | Consumed alone; nothing to pass on. |
| 0-2 | Nothing worth sharing, or sharing would reflect badly on the sender. |

## Hygiene flags (unweighted)

Report these as flags, not points. They are real but the evidence for their size is
weaker.
- Aspect ratio: short-form feeds are vertical (9:16). A horizontal video in a
  vertical feed is a flag. (Measured.)
- Readable without sound: captions or on-screen text for the key message. Common
  practice with medium-low evidence; autoplay-muted claims come mostly from
  practitioner sources.
- Audio: clipping, very low volume, or heavy silence. (Measured.)
- Resolution and compression: heavy blur or low resolution. (Measured.)
- Originality: Instagram says it rewards original content (reported via secondary
  sources). Reposted or watermarked clips from other platforms are a flag.
- Length bracket vs platform: note if the length fits the intended surface.

## Gating rule and interpretation bands

These are triage labels I chose. They are ordinal, not probabilities.

| Overall | Label | Meaning |
|---|---|---|
| 85-100 | Strong fit | Satisfies the documented drivers well. Post it; outcome still depends on luck and audience. |
| 70-84 | Solid | Fix the top one or two gaps, then post. |
| 50-69 | Needs work | Real fixes needed before posting. |
| 0-49 | Rebuild | Rework the hook and structure; polish will not save it. |

**Gate:** if Hook scores below 5, cap the label at "Needs work" regardless of the
total. Reason: every platform's named top signals are viewing behavior, and that
behavior accumulates from the opening. A strong ending cannot rescue viewers who
already swiped. This is a design choice, not a measured threshold.

Missing dimensions (`null`) are excluded and the weights renormalized. Always report
**coverage** (the share of the 100 weight points that were actually assessed) so the
person knows how much of the score rests on evidence.

## Analytics mode

When the person supplies real analytics, **they override the proxy rubric** for the
dimensions they speak to. Real behavior beats your inference.

Inputs that matter, by platform:
- YouTube long-form: retention graph or Intro %, average percentage viewed, relative
  retention, CTR.
- YouTube Shorts: viewed vs swiped away, average view duration, average percentage
  viewed.
- Instagram Reels: average watch time, likes per reach, sends per reach.
- TikTok: average watch time, full-video watch rate, shares, saves.

Benchmark rules (only these are defensible):
1. YouTube: 50%+ still watching at 30 seconds is "above typical" (Tier A).
2. Everything else: **compare to the creator's own last 5-10 comparable videos.**
   YouTube itself frames retention this way. Do not apply invented universal
   thresholds.
3. Practitioner heuristics (e.g. ~60% at 30s, ~30% average viewed for long-form) may
   be mentioned as context, labelled Tier C.

Curve-shape diagnosis (YouTube-style graph, practitioner vocabulary):
- Intro cliff: steep drop in the first 15-30s, Intro below ~50%. Fix the hook and
  the title/thumbnail match.
- Sudden cliff: sharp drop at one timestamp, then flat. Something at that moment
  repelled viewers (a sponsor read, a tangent, an abrupt tone change). Inspect it.
- Slow mid-video decline: gradual loss. Pacing and density problem.
- Late drop: viewers leave before the end. Ending bleeds or payoff arrives too early.
- Bumps or rewatch spikes: moments people replay. Find what they are and do more.

Data hygiene: YouTube retention takes 1-2 days to settle. Do not diagnose a video
that is a few hours old.