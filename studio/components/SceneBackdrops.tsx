import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { STUDIO_PALETTE } from '../lib/style';
import type { SceneBackdropId } from '../lib/types';

const INK = STUDIO_PALETTE.ink;

export const SceneBackdrops: React.FC<{
  backdrop: SceneBackdropId;
  customImageSrc?: string;
}> = ({ backdrop, customImageSrc }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  if (backdrop === 'customImage' && customImageSrc) {
    const kenBurnsScale = interpolate(frame, [0, durationInFrames], [1.0, 1.07], {
      extrapolateRight: 'clamp',
    });
    const src = customImageSrc.startsWith('http') ? customImageSrc : staticFile(customImageSrc);
    return (
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#181313' }}>
        <Img
          src={src}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${kenBurnsScale})`,
          }}
        />
      </div>
    );
  }

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1080 1920"
      preserveAspectRatio="xMidYMid slice"
      style={{ position: 'absolute', inset: 0 }}
    >
      <defs>
        <linearGradient id="skyWarm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DFB371" />
          <stop offset="55%" stopColor="#F5E1B8" />
          <stop offset="100%" stopColor="#FAF3DF" />
        </linearGradient>
        <linearGradient id="wallCool" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6C8292" />
          <stop offset="100%" stopColor="#94A9B8" />
        </linearGradient>
        <linearGradient id="royalWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6E2F2C" />
          <stop offset="100%" stopColor="#8F433E" />
        </linearGradient>
        <linearGradient id="parchmentBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EDE2CD" />
          <stop offset="100%" stopColor="#D6C4A4" />
        </linearGradient>
        <linearGradient id="woodDesk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8A6144" />
          <stop offset="100%" stopColor="#573B27" />
        </linearGradient>
      </defs>

      {backdrop === 'sunsetHill' && (
        <g>
          <rect width={1080} height={1920} fill="url(#skyWarm)" />
          {/* Sun glow & comic clouds */}
          <circle cx={260} cy={380} r={240} fill="rgba(255,248,220,0.45)" />
          <g fill="#F4E3C8" stroke="rgba(160,120,76,0.35)" strokeWidth={4}>
            <path d="M -40 460 Q 60 360 190 420 Q 270 350 370 430 L 370 540 L -40 540 Z" />
            <path d="M 740 310 Q 860 220 960 280 Q 1050 230 1140 310 L 1140 420 L 740 420 Z" />
          </g>
          {/* Grassy hilltop */}
          <path
            d="M -60 1240 Q 540 1030 1140 1240 L 1140 1960 L -60 1960 Z"
            fill="#5F7C3F"
            stroke={INK}
            strokeWidth={8}
          />
          <path
            d="M -60 1320 Q 540 1120 1140 1320 L 1140 1960 L -60 1960 Z"
            fill="#47602D"
            opacity={0.65}
          />
          {/* Hand-inked grass tufts */}
          {[140, 320, 520, 760, 920].map((gx, i) => (
            <path
              key={i}
              d={`M ${gx} ${1240 + (i % 2) * 80} l -12 -32 l 14 24 l 8 -34 l 6 34 l 14 -20 l -10 28`}
              fill="none"
              stroke={INK}
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </g>
      )}

      {backdrop === 'studyDesk' && (
        <g>
          <rect width={1080} height={1920} fill="url(#wallCool)" />
          {/* Subtle upper window light cast */}
          <polygon points="0,0 740,0 1080,820 0,600" fill="rgba(255,255,255,0.08)" />
          {/* Wooden office chair back */}
          <rect x={280} y={560} width={520} height={600} rx={58} fill="#2E3744" stroke={INK} strokeWidth={8} />
          <rect x={316} y={600} width={448} height={520} rx={42} fill="#394454" />
        </g>
      )}

      {backdrop === 'royalHall' && (
        <g>
          <rect width={1080} height={1920} fill="url(#royalWall)" />
          {/* Decorative wall paneling */}
          {[120, 360, 600, 840].map((x) => (
            <ellipse key={x} cx={x + 60} cy={460} rx={54} ry={160} fill="none" stroke="rgba(255,215,180,0.18)" strokeWidth={8} />
          ))}
          {/* Arched window */}
          <rect x={630} y={110} width={340} height={480} rx={24} fill="#8FB5D4" stroke={INK} strokeWidth={10} />
          <line x1={800} y1={110} x2={800} y2={590} stroke={INK} strokeWidth={9} />
          <line x1={630} y1={350} x2={970} y2={350} stroke={INK} strokeWidth={9} />
          {/* Banquet table */}
          <polygon points="-20,1040 1100,1040 1100,1920 -20,1920" fill="#9E312E" stroke={INK} strokeWidth={8} />
          <polygon points="-20,1040 1100,1040 1100,1150 -20,1150" fill="#B53C38" stroke={INK} strokeWidth={6} />
          {/* Animated candle resting on banquet table */}
          <g transform="translate(175, 865)">
            <rect x={-26} y={0} width={52} height={170} rx={12} fill="#F4ECDA" stroke={INK} strokeWidth={6} />
            <ellipse cx={0} cy={175} rx={68} ry={18} fill="#B89B58" stroke={INK} strokeWidth={6} />
            <path
              d={`M 0 ${-54 + Math.sin(frame * 0.4) * 5} C 22 -24 22 0 0 0 C -22 0 -22 -24 0 ${-54 + Math.sin(frame * 0.4) * 5} Z`}
              fill="#FFA726"
              stroke={INK}
              strokeWidth={4}
            />
          </g>
        </g>
      )}

      {backdrop === 'bakeryStreet' && (
        <g>
          <rect width={1080} height={1920} fill="#E6D2B5" />
          {/* Parisian awning window */}
          <rect x={160} y={90} width={760} height={640} fill="#B7D0DE" stroke={INK} strokeWidth={10} />
          {/* Silhouette Eiffel Tower */}
          <path d="M 540 180 L 580 520 L 660 720 L 590 720 Q 540 620 490 720 L 420 720 L 500 520 Z" fill="#7D6C63" stroke={INK} strokeWidth={5} />
          {/* Striped awning */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`M ${150 + i * 130} 90 L ${280 + i * 130} 90 L ${280 + i * 130} 230 Q ${215 + i * 130} 265 ${150 + i * 130} 230 Z`}
              fill={i % 2 === 0 ? '#BA3632' : '#F4EEE4'}
              stroke={INK}
              strokeWidth={6}
            />
          ))}
          {/* Wooden counter */}
          <rect x={-20} y={1220} width={1120} height={720} fill="url(#woodDesk)" stroke={INK} strokeWidth={8} />
        </g>
      )}

      {backdrop === 'parchmentMap' && (
        <g>
          <rect width={1080} height={1920} fill="url(#woodDesk)" />
          <line x1={0} y1={320} x2={1080} y2={320} stroke="#4B3220" strokeWidth={5} />
          <line x1={0} y1={1680} x2={1080} y2={1680} stroke="#4B3220" strokeWidth={5} />
        </g>
      )}

      {backdrop === 'crossroads' && (
        <g>
          <rect width={1080} height={1920} fill="#C6DDE8" />
          {/* Hills split down center */}
          <path d="M -40 1050 Q 540 940 1120 1050 L 1120 1960 L -40 1960 Z" fill="#5D8040" stroke={INK} strokeWidth={8} />
          <path d="M -40 1050 Q 260 970 520 980 L 430 1960 L -40 1960 Z" fill="#9D9582" stroke={INK} strokeWidth={7} />
          {/* Red border divider */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <polygon
              key={i}
              points={`${510 - i * 14},${990 + i * 150} ${548 - i * 14},${990 + i * 150} ${536 - i * 14},${1090 + i * 150} ${498 - i * 14},${1090 + i * 150}`}
              fill="#C74234"
              stroke={INK}
              strokeWidth={5}
            />
          ))}
        </g>
      )}

      {backdrop === 'darkSpotlight' && (
        <g>
          <rect width={1080} height={1920} fill="#1E2024" />
          <polygon points="340,0 740,0 1040,1920 40,1920" fill="rgba(255,244,214,0.08)" />
        </g>
      )}

      {backdrop === 'cleanStudio' && (
        <g>
          <rect width={1080} height={1920} fill="url(#parchmentBg)" />
          <circle cx={540} cy={820} r={460} fill="rgba(255,255,255,0.22)" />
        </g>
      )}
    </svg>
  );
};

export const SceneForeground: React.FC<{ backdrop: SceneBackdropId }> = ({ backdrop }) => {
  if (backdrop !== 'studyDesk') return null;
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1080 1920"
      preserveAspectRatio="xMidYMid slice"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <defs>
        <linearGradient id="woodDeskFg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8A6144" />
          <stop offset="100%" stopColor="#573B27" />
        </linearGradient>
      </defs>
      <rect x={-20} y={1140} width={1120} height={800} fill="url(#woodDeskFg)" stroke={INK} strokeWidth={8} />
      <line x1={0} y1={1225} x2={1080} y2={1225} stroke="#452E1D" strokeWidth={5} />
      <line x1={0} y1={1415} x2={1080} y2={1415} stroke="#452E1D" strokeWidth={5} />
      <line x1={0} y1={1625} x2={1080} y2={1625} stroke="#452E1D" strokeWidth={5} />
      <polygon points="270,1170 790,1170 820,1275 245,1275" fill="#F6EFE0" stroke={INK} strokeWidth={6} />
      <polygon points="730,1360 980,1310 1050,1510 790,1570" fill="#A63A3A" stroke={INK} strokeWidth={6} />
      <polygon points="790,1570 1050,1510 1050,1548 790,1610" fill="#ECE4D0" stroke={INK} strokeWidth={5} />
    </svg>
  );
};
