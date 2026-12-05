# Evidence base for video retention and virality

This file is the single source of truth for what the skill may claim. Research was
done on 5 Dec 2026. Every claim is graded by how strong its source is. When you
write a report, cite the tier honestly. Never upgrade a Tier C claim to sound like
Tier A.

Contents
- Tier A: platform-confirmed (first-party statements and documentation)
- Tier B: peer-reviewed or expert research
- Tier C: industry or practitioner data (useful, but weaker)
- Unverified claims to avoid repeating
- What nobody knows (do not pretend otherwise)
- Re-verify before quoting

---

## Tier A: platform-confirmed

### YouTube (long-form)
- **Intro metric.** YouTube's retention report shows what percentage of viewers are
  still watching after the first 30 seconds. YouTube says a high Intro can mean the
  first 30 seconds matched what the thumbnail and title promised.
  Source: https://support.google.com/youtube/answer/9314415
- **"Above typical" intro.** YouTube flags videos where 50% or more of the audience
  is still watching at the 30-second mark as "above typical intros."
  Source: https://support.google.com/youtube/answer/12942217
- **Relative retention.** YouTube compares a video with others of similar length,
  and a "typical retention" band shows the creator's own recent videos. Compare like
  with like (same format, same length), not against arbitrary numbers.
- **Data lag.** Audience retention data typically takes 1-2 days to process.
  Source: https://support.google.com/youtube/answer/1715160
- **Satisfaction, not only watch time.** YouTube measures "valued watchtime" using
  1-5 star surveys, and only 4-5 star ratings count. Its help page says surveys help
  the system understand satisfaction, not just watch time.
  Sources: https://blog.youtube/inside-youtube/on-youtubes-recommendation-system/
  and https://support.google.com/youtube/answer/16089387

### YouTube Shorts
- **Viewed vs swiped away.** Studio reports the percentage of times viewers watched
  a Short versus swiped away ("How many chose to view"). This is the closest
  first-party measure of whether the opening works.
  Source: https://support.google.com/youtube/answer/12220281
- **View-count rules have changed more than once** and sources disagree on dates.
  Do not rely on raw view counts. Use viewed-vs-swiped-away and average percentage
  viewed.

### Instagram (Reels)
- **Top three ranking signals**, per Adam Mosseri (Jan 2025): watch time, likes, and
  sends. He advised tracking average watch time, likes per reach, and sends per
  reach. Likes are slightly more important for reaching followers; sends are
  slightly more important for reaching non-followers.
  Source: https://www.socialmediatoday.com/news/instagram-shares-algorithm-2025/738034/
- **Rates beat counts.** Mosseri has said the rate matters more than the raw count,
  and that in his experience sends per reach correlates with overall reach more than
  anything else. Treat the second part as his experience, not a published formula.
- **Exact weights are not public.** Mosseri's wording is "slightly more important."

### TikTok
- TikTok names three signal groups: user interactions, video information, and
  device/account settings. It does **not** publish weights.
  Source: https://www.tiktok.com/transparency/recommendation-system/
- TikTok stated that follower count and past video performance are not direct
  factors in recommendation.
  Source: https://techcrunch.com/2020/06/18/tiktok-explains-how-the-recommendation-system-behind-its-for-you-feed-works
- The US feed was retrained on US-only data in 2026 and TikTok has not published new
  weights. Claims about exact weighting are therefore inference.

---

## Tier B: peer-reviewed or expert research

### Emotional arousal drives sharing (Berger & Milkman, 2012)
Journal of Marketing Research 49(2), 192-205. DOI 10.1509/jmr.10.0353.
- Data: all New York Times articles over three months (~7,000), plus experiments.
- Findings: positive content is more viral than negative, but valence alone is not
  the story. High-arousal emotions (awe, anger, anxiety) increase sharing. Low-arousal
  emotions (sadness) decrease it. This holds after controlling for how surprising,
  interesting, or useful the content is. Experiments showed arousal causally
  increases transmission.
- Caveat: studied articles on an e-mailed list, not short video. Applying it to video
  is reasoning by analogy.
- Note: some secondary blogs wrongly list sadness as high-arousal. The paper says
  the opposite.

### Social currency (Jonah Berger, APA interview)
People share things that make them look good, and avoid sharing things that make
them look bad. Source: https://www.apa.org/news/podcasts/speaking-of-psychology/viral
This is an expert account, not a controlled video study.

### Curiosity as an information gap (Loewenstein, 1994)
Psychological Bulletin. Curiosity arises when attention focuses on a gap in what you
know, producing a feeling of deprivation that motivates seeking the answer.
- Key nuance for hooks: curiosity needs some prior knowledge. People are not curious
  about something they know nothing about, so a hook must "prime the pump" with
  intriguing but incomplete information. A hook with zero context does not create a
  gap.
- Caveat: foundational theory, not tested on short-form video retention.

### Video length and engagement (Guo, Kim & Rubin, 2014)
ACM Learning @ Scale, pp. 41-50. DOI 10.1145/2556325.2566239.
- Data: 6.9 million video-watching sessions on edX.
- Findings: engagement dropped sharply after about 6 minutes. Videos mixing a
  talking head with slides engaged better than slides alone. Faster, more
  enthusiastic speakers engaged better. Personal-feel videos could beat polished
  studio ones.
- Caveat: educational videos, engagement measured as watch time. It transfers to
  explainers and tutorials better than to entertainment.

### Success is only partly determined by quality (Salganik, Dodds & Watts, 2006)
Science 311, 854-856. DOI 10.1126/science.1121066. 14,341 participants in an
artificial music market.
- Findings: social influence increased both inequality and unpredictability of
  success. Quality mattered, but only partly: the best songs rarely did poorly and
  the worst rarely did well, but almost any other outcome was possible.
- Implication for this skill: a score can raise the odds and lift the floor. It
  cannot promise virality, and nobody can.

---

## Tier C: industry and practitioner data (weaker, always caveat)

- **Facebook/Nielsen (2015).** Commissioned by Facebook. For video ads, people who
  watched three seconds or less showed lift of 47% in ad recall, 32% in brand
  awareness, and 44% in purchase intent. Marketing Land called the study
  self-serving. It measures ad brand lift, **not** organic retention or virality.
  Use it only to support "the earliest seconds carry real value."
- **vidIQ.** Practitioner guidance: ~30% average percentage viewed and ~60% still
  watching at 30 seconds are "good" for most long-form. vidIQ itself says there is
  no single magic number and your own trailing average is the true baseline.
- **AIR Media-Tech channel audit.** In one audit, videos that made their point in
  the first 5-15 seconds held above 38% average viewed; videos spending a minute or
  two on context fell below 30%. Single-channel, correlational.
- **YouTube retention graph shapes** (intro cliff, sudden cliff at one timestamp,
  slow mid-video decline) are a useful diagnostic vocabulary from practitioners,
  consistent with YouTube's own Intro metric.
- **TikTok signal rankings** published by marketing blogs (watch time and completion
  strongest, then shares, saves, likes) are interpretation, not TikTok-confirmed
  weights. They are consistent with Tier A statements from YouTube and Instagram
  that watch behavior is central, so treat them as plausible, not proven.

---

## Unverified claims to avoid repeating as fact

| Claim seen online | Why to avoid |
|---|---|
| "Sends are worth 3-5x a like" | One blog states it. Buffer explicitly warns against precise multipliers because Mosseri said only "slightly more important." |
| Specific "viral thresholds" for Shorts (e.g. 70%+ viewed is viral territory) | Unsourced, from a single vendor blog. No platform publishes this. |
| "Follower-first initial distribution gates TikTok reach" | Secondary blog claim. Conflicts in spirit with TikTok saying follower count is not a direct factor. |
| "Loops and replays are strongly weighted" on TikTok | Repeated by blogs. TikTok names watch behavior but has not confirmed replay weighting in what I retrieved. Treat as plausible. |
| "47% of value in 3 seconds" as an organic retention law | It is ad brand lift from a commissioned study. |

---

## What nobody knows (say this plainly when relevant)

- Exact ranking weights on any platform.
- Any public numeric threshold that makes a video "go viral."
- The causal size of any single edit (adding captions, a loop, a cut) on distribution.
- How much of an outcome is luck and network position. Salganik et al. show it is
  substantial.

This is why the skill outputs a **diagnostic fit score**, never a probability of
virality, and why it asks for real analytics whenever they exist.

---

## Re-verify before quoting

Platforms change. If the person asks about current algorithm details, or if you are
about to quote a specific platform rule, run a web search first. Prefer first-party
pages (support.google.com/youtube, about.instagram.com, tiktok.com/transparency)
over blogs, and note the date of what you found.