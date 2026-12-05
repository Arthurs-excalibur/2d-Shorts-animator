import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FONT_DISPLAY } from '../lib/style';
import { ComicChibi } from './ComicChibi';
import {
  AmbientParticles,
  ComicSpeedLines,
  ComicVignetteAndGrain,
  FloatingTagLayer,
} from './ComicEffects';
import { CustomGags } from './CustomGags';
import { PatagoniaGags } from './PatagoniaGags';
import { KineticCaptions } from './KineticCaptions';
import { SceneBackdrops, SceneForeground, SceneMidground } from './SceneBackdrops';
import { StylizedMap } from './StylizedMap';
import type { BeatSpec, EpisodeSpec } from '../lib/types';

const LayerImage: React.FC<{ src?: string }> = ({ src }) => {
  if (!src) return null;
  const resolved = src.startsWith('http') ? src : staticFile(src);
  return (
    <Img
      src={resolved}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        pointerEvents: 'none',
      }}
    />
  );
};

const BeatView: React.FC<{ beat: BeatSpec; durationInFrames: number }> = ({
  beat,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = beat.camera ?? {};
  const dur = Math.max(1, durationInFrames);

  // Base camera interpolation
  const baseZoom = interpolate(frame, [0, dur], [cam.zoomStart ?? 1.0, cam.zoomEnd ?? 1.05], {
    extrapolateRight: 'clamp',
  });
  const basePanX = interpolate(frame, [0, dur], [0, cam.panX ?? 0], {
    extrapolateRight: 'clamp',
  });
  const basePanY = interpolate(frame, [0, dur], [0, cam.panY ?? 0], {
    extrapolateRight: 'clamp',
  });

  // Organic handheld camera breathing so world never feels frozen
  const breathX = Math.sin(frame * 0.045) * 6;
  const breathY = Math.cos(frame * 0.035) * 5;
  const breathZoom = Math.sin(frame * 0.03) * 0.006;

  // Snappy 5-frame beat entrance transition (whip-pan / zoom-punch / drop-in / spin-blur)
  const transMode = cam.transitionIn ?? 'none';
  let transX = 0;
  let transY = 0;
  let transScale = 1;
  let transRot = 0;
  let transBlur = 0;
  if (transMode !== 'none' && frame < 12) {
    const enterSpring = spring({
      frame,
      fps,
      config: { damping: 14, stiffness: 280, mass: 0.6 },
    });
    const inv = 1 - enterSpring;
    if (transMode === 'whipLeft') {
      transX = inv * 520;
      transBlur = Math.max(0, inv * 7);
    } else if (transMode === 'whipRight') {
      transX = -inv * 520;
      transBlur = Math.max(0, inv * 7);
    } else if (transMode === 'dropIn') {
      transY = -inv * 360;
      transBlur = Math.max(0, inv * 5);
    } else if (transMode === 'zoomPunch') {
      transScale = 1 + inv * 0.22;
      transBlur = Math.max(0, inv * 4);
    } else if (transMode === 'spinBlur') {
      transRot = inv * 28;
      transScale = 1 + inv * 0.35;
      transBlur = Math.max(0, inv * 9);
    }
  }

  // Snappy entrance shake for impact cuts / Head Fakes
  const shakeAmp = cam.shakeOnEnter ?? 0;
  const shakeDecay = frame < 10 && shakeAmp > 0 ? Math.exp(-frame * 0.35) * shakeAmp : 0;
  const shakeX = shakeDecay * Math.sin(frame * 2.7);
  const shakeY = shakeDecay * Math.cos(frame * 3.3);

  const flashAlpha =
    cam.flashOnEnter && frame < 7 ? interpolate(frame, [0, 6], [0.85, 0]) : 0;

  // Combined hero camera deltas
  const camX = basePanX + breathX + shakeX + transX;
  const camY = basePanY + breathY + shakeY + transY;
  const camZoom = (baseZoom + breathZoom) * transScale;

  // Subtle 3D perspective tilt for spatial depth
  const tiltAmt = cam.tilt3d ?? 1.2;
  const rotY = Math.sin(frame * 0.032) * tiltAmt + (camX * 0.008);
  const rotX = Math.cos(frame * 0.028) * (tiltAmt * 0.6) - (camY * 0.006);

  const atmosphere = cam.atmosphere ?? 'dust';
  const bgBlur = cam.depthBlur ?? (beat.backdrop === 'customImage' ? 1.2 : 0.8);

  const planeStyle = (depthFactor: number, extraBlur = 0): React.CSSProperties => {
    const px = camX * depthFactor;
    const py = camY * depthFactor;
    const pz = 1 + (camZoom - 1) * depthFactor;
    const blurTotal = extraBlur + transBlur * (0.6 + depthFactor * 0.4);
    return {
      position: 'absolute',
      inset: -40,
      transform: `perspective(1400px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotate(${transRot.toFixed(2)}deg) translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) scale(${(pz * 1.04).toFixed(4)})`,
      transformOrigin: 'center center',
      filter: blurTotal > 0.15 ? `blur(${blurTotal.toFixed(2)}px)` : undefined,
      pointerEvents: 'none',
    };
  };

  const farChars = beat.characters?.filter((c) => c.plane === 'far') ?? [];
  const heroChars = beat.characters?.filter((c) => !c.plane || c.plane === 'hero') ?? [];
  const fgChars = beat.characters?.filter((c) => c.plane === 'fg') ?? [];

  const charClip =
    beat.characterClipBottomY !== undefined
      ? `inset(0 0 ${(1 - beat.characterClipBottomY) * 100}% 0)`
      : undefined;

  const moodAlpha =
    cam.moodShift && frame / fps >= cam.moodShift.atSec
      ? interpolate(frame / fps - cam.moodShift.atSec, [0, 0.15], [0, cam.moodShift.opacity ?? 0.36], {
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#181313' }}>
      {/* Plane 0: Far Background (0.35x parallax + subtle depth-of-field blur) */}
      <div style={planeStyle(0.35, bgBlur)}>
        {beat.layers?.bg ? (
          <LayerImage src={beat.layers.bg} />
        ) : (
          <SceneBackdrops backdrop={beat.backdrop} customImageSrc={beat.customImageSrc} />
        )}
        <AmbientParticles mode={atmosphere} plane="far" />
      </div>

      {/* Plane 1: Midground (0.7x parallax: maps, mid art, procedural midground, far characters, speed lines) */}
      <div style={planeStyle(0.7)}>
        {beat.layers?.mid ? (
          <LayerImage src={beat.layers.mid} />
        ) : (
          <div style={{ position: 'absolute', inset: 40, pointerEvents: 'none' }}>
            <SceneMidground backdrop={beat.backdrop} />
          </div>
        )}
        {beat.map && <StylizedMap config={beat.map} beatDurationFrames={durationInFrames} />}
        {farChars.length > 0 && (
          <div style={{ position: 'absolute', inset: 40, clipPath: charClip, pointerEvents: 'none' }}>
            {farChars.map((char, idx) => (
              <ComicChibi key={char.id ?? `far-char-${idx}`} config={char} beatFrame={frame} />
            ))}
          </div>
        )}
        {cam.speedLines && <ComicSpeedLines />}
      </div>

      {/* Plane 2: Hero Plane (1.0x parallax, razor sharp: hero characters & gags) */}
      <div style={planeStyle(1.0)}>
        <div
          style={{
            position: 'absolute',
            inset: 40,
            clipPath: charClip,
            pointerEvents: 'none',
          }}
        >
          {heroChars.map((char, idx) => (
            <ComicChibi key={char.id ?? `char-${idx}`} config={char} beatFrame={frame} />
          ))}
        </div>
        <div style={{ position: 'absolute', inset: 40, pointerEvents: 'none' }}>
          <CustomGags gag={beat.gag} />
          <PatagoniaGags gag={beat.gag} />
        </div>
      </div>

      {/* Plane 3: Foreground (1.35x parallax: desk/table foreground, fg art, fg characters, near bokeh dust) */}
      <div style={planeStyle(1.35)}>
        <div style={{ position: 'absolute', inset: 40, pointerEvents: 'none' }}>
          <SceneForeground backdrop={beat.backdrop} />
          {beat.layers?.fg && <LayerImage src={beat.layers.fg} />}
          {fgChars.length > 0 && (
            <div style={{ position: 'absolute', inset: 0, filter: 'blur(1.1px)', pointerEvents: 'none' }}>
              {fgChars.map((char, idx) => (
                <ComicChibi key={char.id ?? `fg-char-${idx}`} config={char} beatFrame={frame} />
              ))}
            </div>
          )}
        </div>
        <AmbientParticles mode={atmosphere} plane="near" />
      </div>

      <FloatingTagLayer tags={beat.tags} />
      {moodAlpha > 0.01 && cam.moodShift && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: cam.moodShift.color,
            opacity: moodAlpha,
            mixBlendMode: 'multiply',
            pointerEvents: 'none',
          }}
        />
      )}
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
