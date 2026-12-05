import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FONT_DISPLAY } from '../lib/style';
import { ComicChibi } from './ComicChibi';
import {
  ComicSpeedLines,
  ComicVignetteAndGrain,
  FloatingTagLayer,
} from './ComicEffects';
import { CustomGags } from './CustomGags';
import { PatagoniaGags } from './PatagoniaGags';
import { KineticCaptions } from './KineticCaptions';
import { SceneBackdrops, SceneForeground } from './SceneBackdrops';
import { StylizedMap } from './StylizedMap';
import type { BeatSpec, EpisodeSpec } from '../lib/types';

const BeatView: React.FC<{ beat: BeatSpec; durationInFrames: number }> = ({
  beat,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const cam = beat.camera ?? {};

  const zoom = interpolate(
    frame,
    [0, Math.max(1, durationInFrames)],
    [cam.zoomStart ?? 1.0, cam.zoomEnd ?? 1.04],
    { extrapolateRight: 'clamp' },
  );

  const panX = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, cam.panX ?? 0], {
    extrapolateRight: 'clamp',
  });
  const panY = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, cam.panY ?? 0], {
    extrapolateRight: 'clamp',
  });

  // Snappy entrance shake for impact cuts / Head Fakes
  const shakeAmp = cam.shakeOnEnter ?? 0;
  const shakeDecay = frame < 10 && shakeAmp > 0 ? Math.exp(-frame * 0.35) * shakeAmp : 0;
  const shakeX = shakeDecay * Math.sin(frame * 2.7);
  const shakeY = shakeDecay * Math.cos(frame * 3.3);

  const flashAlpha =
    cam.flashOnEnter && frame < 7 ? interpolate(frame, [0, 6], [0.85, 0]) : 0;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#181313' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${panX + shakeX}px, ${panY + shakeY}px) scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        <SceneBackdrops backdrop={beat.backdrop} customImageSrc={beat.customImageSrc} />
        {beat.map && <StylizedMap config={beat.map} beatDurationFrames={durationInFrames} />}
        {cam.speedLines && <ComicSpeedLines />}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath:
              beat.characterClipBottomY !== undefined
                ? `inset(0 0 ${(1 - beat.characterClipBottomY) * 100}% 0)`
                : undefined,
            pointerEvents: 'none',
          }}
        >
          {beat.characters?.map((char, idx) => (
            <ComicChibi key={char.id ?? `char-${idx}`} config={char} beatFrame={frame} />
          ))}
        </div>
        <SceneForeground backdrop={beat.backdrop} />
        <CustomGags gag={beat.gag} />
        <PatagoniaGags gag={beat.gag} />
      </div>

      <FloatingTagLayer tags={beat.tags} />
      <ComicVignetteAndGrain spotlight={cam.spotlight} />

      {flashAlpha > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#FFFFFF',
            opacity: flashAlpha,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const RetentionHeader: React.FC<{
  header?: EpisodeSpec['retentionHeader'];
}> = ({ header }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  if (!header) return null;

  const t = frame / fps;
  const pct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames)) * 100));
  const activeChapter =
    header.chapters.find((c) => t >= c.startSec && t < c.endSec) ??
    header.chapters[header.chapters.length - 1];

  return (
    <div
      style={{
        position: 'absolute',
        top: 42,
        left: 44,
        right: 44,
        zIndex: 60,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div
          style={{
            background: 'rgba(24, 19, 19, 0.88)',
            border: '3px solid #FFE359',
            borderRadius: 999,
            padding: '8px 22px',
            fontFamily: FONT_DISPLAY,
            fontWeight: 900,
            fontSize: 24,
            color: '#FFE359',
            letterSpacing: 0.6,
            boxShadow: '0 6px 16px rgba(0,0,0,0.4)',
            textTransform: 'uppercase',
          }}
        >
          {header.question}
        </div>
        {activeChapter && (
          <div
            style={{
              background: '#E03131',
              border: '3px solid #181313',
              borderRadius: 999,
              padding: '8px 20px',
              fontFamily: FONT_DISPLAY,
              fontWeight: 900,
              fontSize: 22,
              color: '#FFFFFF',
              boxShadow: '0 6px 16px rgba(0,0,0,0.4)',
              textTransform: 'uppercase',
            }}
          >
            {activeChapter.label}
          </div>
        )}
      </div>
      <div
        style={{
          height: 8,
          width: '100%',
          background: 'rgba(255,255,255,0.22)',
          borderRadius: 999,
          overflow: 'hidden',
          border: '2px solid rgba(24,19,19,0.7)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: 'linear-gradient(90deg, #FFE359 0%, #FF5A5A 100%)',
          }}
        />
      </div>
    </div>
  );
};

export const EpisodeComposition: React.FC<{ episode: EpisodeSpec }> = ({ episode }) => {
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#181313' }}>
      {/* Visual Beats */}
      {episode.beats.map((beat) => {
        const from = Math.round(beat.startSec * fps);
        const dur = Math.max(1, Math.round((beat.endSec - beat.startSec) * fps));
        return (
          <Sequence key={beat.id} from={from} durationInFrames={dur}>
            <BeatView beat={beat} durationInFrames={dur} />
          </Sequence>
        );
      })}

      {/* Top Mystery Tracker */}
      <RetentionHeader header={episode.retentionHeader} />

      {/* Global Kinetic Captions */}
      <KineticCaptions captions={episode.captions} />

      {/* Voiceover Track (ElevenLabs MP3) */}
      {episode.voiceoverSrc && (
        <Audio
          src={
            episode.voiceoverSrc.startsWith('http')
              ? episode.voiceoverSrc
              : staticFile(episode.voiceoverSrc)
          }
          volume={1.0}
        />
      )}

      {/* Looped Ducked Background Music with Dramatic Silence Dropouts */}
      {episode.bgmSrc &&
        Array.from({ length: Math.ceil(episode.durationSec / 8) }).map((_, loopIdx) => {
          const loopFrames = Math.round(8 * fps);
          const from = loopIdx * loopFrames;
          const dur = Math.min(loopFrames, durationInFrames - from);
          if (dur <= 0) return null;
          const baseVol = episode.bgmVolume ?? 0.14;
          const src = episode.bgmSrc!.startsWith('http')
            ? episode.bgmSrc!
            : staticFile(episode.bgmSrc!);
          return (
            <Sequence key={`bgm-loop-${loopIdx}`} from={from} durationInFrames={dur}>
              <Audio
                src={src}
                volume={(localFrame) => {
                  const globalSec = (from + localFrame) / fps;
                  const muted = episode.bgmMuteRanges?.some(
                    (r) => globalSec >= r.startSec && globalSec <= r.endSec,
                  );
                  return muted ? 0 : baseVol;
                }}
              />
            </Sequence>
          );
        })}

      {/* Beat-Synced SFX Hits */}
      {episode.beats.flatMap((beat) =>
        (beat.sfx ?? []).map((cue, idx) => {
          const from = Math.max(0, Math.round((beat.startSec + cue.atSec) * fps));
          const dur = Math.max(15, Math.min(durationInFrames - from, Math.round(1.5 * fps)));
          if (from >= durationInFrames) return null;
          return (
            <Sequence key={`${beat.id}-sfx-${idx}`} from={from} durationInFrames={dur}>
              <Audio
                src={staticFile(`studio/sfx/${cue.sfx}.wav`)}
                volume={cue.volume ?? 0.45}
              />
            </Sequence>
          );
        }),
      )}
    </AbsoluteFill>
  );
};
