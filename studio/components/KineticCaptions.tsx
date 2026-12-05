import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_DISPLAY, STUDIO_PALETTE } from '../lib/style';
import type { CaptionChunk } from '../lib/types';

export const KineticCaptions: React.FC<{
  captions: CaptionChunk[];
}> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const active = captions.find((c) => t >= c.startSec && t < c.endSec);
  if (!active) return null;

  const chunkAgeFrames = Math.max(0, frame - Math.round(active.startSec * fps));
  const chunkPop = spring({
    frame: chunkAgeFrames,
    fps,
    config: { damping: 14, stiffness: 280, mass: 0.6 },
  });
  const containerScale = interpolate(chunkPop, [0, 1], [0.86, 1.0]);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: '70%',
        transform: `translateY(-50%) scale(${containerScale})`,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '12px 24px',
        padding: '0 64px',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      {active.words.map((word, idx) => {
        const isSpoken = t >= word.startSec;
        if (!isSpoken) return null;
        const isCurrent = t >= word.startSec && t <= word.endSec + 0.08;
        const wordAgeFrames = Math.max(0, frame - Math.round(word.startSec * fps));
        const wordPop = spring({
          frame: wordAgeFrames,
          fps,
          config: { damping: 12, stiffness: 340, mass: 0.5 },
        });

        const wordScale = interpolate(wordPop, [0, 1], [1.18, isCurrent ? 1.06 : 1.0]);

        let color = '#FFFFFF';
        if (word.highlight === 'red') color = STUDIO_PALETTE.accentRed;
        if (word.highlight === 'gold') color = STUDIO_PALETTE.accentGold;

        return (
          <span
            key={`${word.text}-${idx}`}
            style={{
              fontFamily: FONT_DISPLAY,
              fontWeight: 900,
              fontSize: 66,
              lineHeight: 1.08,
              textTransform: 'uppercase',
              color,
              transform: `scale(${wordScale})`,
              display: 'inline-block',
              WebkitTextStroke: '14px #121010',
              paintOrder: 'stroke fill',
              textShadow: '0 8px 14px rgba(0, 0, 0, 0.72)',
              letterSpacing: 0.5,
            }}
          >
            {word.text}
          </span>
        );
      })}
    </div>
  );
};
