import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_DISPLAY, FONT_HAND, STUDIO_PALETTE } from '../lib/style';
import type { FloatingTag } from '../lib/types';

const INK = STUDIO_PALETTE.ink;

export const ComicSpeedLines: React.FC<{
  opacity?: number;
}> = ({ opacity = 0.28 }) => {
  const frame = useCurrentFrame();
  const lines = 28;
  const flicker = frame % 2 === 0 ? 0 : 6;

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity }}
    >
      <g transform="translate(540, 820)">
        {Array.from({ length: lines }).map((_, i) => {
          const angle = (i / lines) * 360 + flicker;
          const inner = 300 + ((i * 73) % 140);
          const outer = 1150;
          const width = 4 + (i % 3) * 3;
          return (
            <polygon
              key={i}
              points={`${inner},-${width / 2} ${outer},-${width * 2.1} ${outer},${width * 2.1} ${inner},${width / 2}`}
              fill={i % 3 === 0 ? '#FFFFFF' : INK}
              opacity={i % 3 === 0 ? 0.55 : 0.4}
              transform={`rotate(${angle})`}
            />
          );
        })}
      </g>
    </svg>
  );
};

export const ComicVignetteAndGrain: React.FC<{
  spotlight?: { x: number; y: number; radius?: number };
}> = ({ spotlight }) => {
  return (
    <>
      {spotlight ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: `radial-gradient(circle at ${spotlight.x * 100}% ${spotlight.y * 100}%, rgba(0,0,0,0) ${(spotlight.radius ?? 0.22) * 100}%, rgba(8,8,10,0.86) 72%)`,
          }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, rgba(16,12,12,0.34) 100%)',
          }}
        />
      )}
      {/* Subtle warm paper/print border */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          boxShadow: 'inset 0 0 0 6px rgba(24,19,19,0.22)',
        }}
      />
    </>
  );
};

export const FloatingTagLayer: React.FC<{
  tags?: FloatingTag[];
}> = ({ tags }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!tags || tags.length === 0) return null;

  return (
    <>
      {tags.map((tag, idx) => {
        const delayFrames = Math.round((tag.delaySec ?? 0) * fps);
        const localFrame = frame - delayFrames;
        if (localFrame < 0) return null;

        const pop = spring({
          frame: localFrame,
          fps,
          config: { damping: 11, stiffness: 240, mass: 0.7 },
        });
        const scale = interpolate(pop, [0, 1], [0.2, 1]);
        const styleType = tag.style ?? 'badge';
        const rot = tag.rotate ?? (idx % 2 === 0 ? -4 : 4);

        if (styleType === 'tape') {
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: `${tag.x * 100}%`,
                top: `${tag.y * 100}%`,
                transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
                background: tag.color ?? '#EAD072',
                color: INK,
                fontFamily: FONT_HAND,
                fontWeight: 900,
                fontSize: 44,
                padding: '12px 34px',
                border: `5px solid ${INK}`,
                boxShadow: '0 8px 0 rgba(24,19,19,0.28)',
                letterSpacing: 1.5,
                whiteSpace: 'nowrap',
              }}
            >
              {tag.text}
            </div>
          );
        }

        if (styleType === 'stamp') {
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: `${tag.x * 100}%`,
                top: `${tag.y * 100}%`,
                transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
                color: tag.color ?? STUDIO_PALETTE.accentRed,
                fontFamily: FONT_DISPLAY,
                fontWeight: 900,
                fontSize: 54,
                padding: '10px 28px',
                border: `7px solid ${tag.color ?? STUDIO_PALETTE.accentRed}`,
                borderRadius: 12,
                background: 'rgba(255,250,242,0.88)',
                boxShadow: '0 10px 24px rgba(0,0,0,0.28)',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}
            >
              {tag.text}
            </div>
          );
        }

        if (styleType === 'comicBurst') {
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: `${tag.x * 100}%`,
                top: `${tag.y * 100}%`,
                transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
                background: tag.color ?? '#FFE047',
                color: INK,
                fontFamily: FONT_DISPLAY,
                fontWeight: 900,
                fontSize: 42,
                padding: '16px 30px',
                border: `6px solid ${INK}`,
                borderRadius: 24,
                boxShadow: `6px 8px 0 ${INK}`,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}
            >
              {tag.text}
            </div>
          );
        }

        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: `${tag.x * 100}%`,
              top: `${tag.y * 100}%`,
              transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
              background: tag.color ?? '#181313',
              color: '#FFFFFF',
              fontFamily: FONT_DISPLAY,
              fontWeight: 900,
              fontSize: 36,
              padding: '10px 24px',
              borderRadius: 999,
              border: '4px solid #FFFFFF',
              boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
              whiteSpace: 'nowrap',
            }}
          >
            {tag.text}
          </div>
        );
      })}
    </>
  );
};

export const AmbientParticles: React.FC<{
  mode?: 'none' | 'dust' | 'embers' | 'snow' | 'sparkle';
  plane?: 'far' | 'near';
}> = ({ mode = 'dust', plane = 'near' }) => {
  const frame = useCurrentFrame();
  if (mode === 'none') return null;

  const count = plane === 'far' ? 14 : 10;
  const isNear = plane === 'near';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        filter: isNear ? 'blur(1.2px)' : 'blur(2.4px)',
      }}
    >
      {Array.from({ length: count }).map((_, i) => {
        const seed = (i + 1) * (isNear ? 37 : 53);
        const startX = ((seed * 97) % 1080);
        const startY = ((seed * 173) % 1920);
        const speedY =
          mode === 'embers'
            ? -(1.6 + (i % 4) * 0.55)
            : mode === 'snow'
              ? 2.2 + (i % 4) * 0.6
              : -(0.45 + (i % 3) * 0.25);
        const driftX = Math.sin(frame * 0.03 + seed) * (isNear ? 28 : 16);
        const x = ((startX + driftX + frame * (isNear ? 0.35 : 0.15)) % 1140) - 30;
        const y = ((startY + frame * speedY + 19200) % 1980) - 30;
        const baseSize = isNear ? 6 + (i % 4) * 3.5 : 3 + (i % 3) * 2;
        const pulse =
          mode === 'sparkle'
            ? 0.25 + 0.65 * Math.abs(Math.sin(frame * 0.14 + i))
            : isNear
              ? 0.32 + 0.2 * Math.sin(frame * 0.06 + i)
              : 0.22;

        const color =
          mode === 'embers'
            ? i % 2 === 0
              ? '#FF9248'
              : '#FFD269'
            : mode === 'snow'
              ? '#F4F9FF'
              : mode === 'sparkle'
                ? '#FFF3B0'
                : '#FFF6DE';

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: baseSize,
              height: baseSize,
              borderRadius: '50%',
              backgroundColor: color,
              opacity: pulse,
              boxShadow:
                mode === 'embers' || mode === 'sparkle'
                  ? `0 0 ${baseSize * 2.5}px ${color}`
                  : undefined,
            }}
          />
        );
      })}
    </div>
  );
};
