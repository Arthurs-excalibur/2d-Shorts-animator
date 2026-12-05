import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_DISPLAY, FONT_HAND, STUDIO_PALETTE } from '../lib/style';
import type { GagId } from '../lib/types';

const INK = STUDIO_PALETTE.ink;

export const CustomGags: React.FC<{ gag?: GagId }> = ({ gag }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!gag) return null;

  if (gag === 'switchDial') {
    const t = frame / fps;
    // Hand reaches in around t=1.1s, twists dial from -38deg (WHAT?) to +38deg (HOW?) at t=1.8s-2.4s
    const handIn = spring({
      frame: Math.max(0, frame - Math.round(0.8 * fps)),
      fps,
      config: { damping: 14, stiffness: 160 },
    });
    const twistProgress = interpolate(t, [1.65, 2.25], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const dialAngle = interpolate(twistProgress, [0, 1], [-38, 38]);
    const handY = interpolate(handIn, [0, 1], [620, 0]);
    const isHow = twistProgress > 0.65;

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Industrial grey wall panel + wood ledge */}
        <rect width={1080} height={1920} fill="#9EA19E" />
        <rect x={0} y={1420} width={1080} height={500} fill="#705139" stroke={INK} strokeWidth={8} />
        {/* Panel crack accents */}
        <path d="M 760 280 L 820 260 L 845 230" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M 0 1180 L 90 1205 L 140 1190" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />

        {/* Red indicator lamp */}
        <rect
          x={330}
          y={220}
          width={420}
          height={150}
          rx={10}
          fill={isHow ? '#EE2A2A' : '#A81C1C'}
          stroke={INK}
          strokeWidth={10}
        />
        <rect x={352} y={242} width={376} height={30} rx={6} fill="rgba(255,255,255,0.22)" />

        {/* Taped WHAT? / HOW? labels */}
        <g transform="translate(260, 620) rotate(-10)">
          <polygon
            points="-175,-52 175,-52 158,-22 178,0 158,24 175,52 -175,52 -156,22 -176,0 -156,-24"
            fill={isHow ? '#D6BD62' : '#F6DA6E'}
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={900} fontSize={54} fill={INK}>
            WHAT?
          </text>
        </g>

        <g transform="translate(820, 620) rotate(10)">
          <polygon
            points="-175,-52 175,-52 158,-22 178,0 158,24 175,52 -175,52 -156,22 -176,0 -156,-24"
            fill={isHow ? '#FFE359' : '#D6BD62'}
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={900} fontSize={54} fill={INK}>
            HOW?
          </text>
        </g>

        {/* Segmented Metal Dial */}
        <g transform="translate(540, 960)">
          <circle cx={0} cy={0} r={220} fill="#767D84" stroke={INK} strokeWidth={10} />
          <path d="M 110 -190 A 220 220 0 0 1 110 190 L 0 0 Z" fill="#52585E" opacity={0.55} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1={0}
              y1={0}
              x2={Math.cos((deg * Math.PI) / 180) * 218}
              y2={Math.sin((deg * Math.PI) / 180) * 218}
              stroke={INK}
              strokeWidth={7}
            />
          ))}
          <circle cx={0} cy={0} r={110} fill="#9CA3A9" stroke={INK} strokeWidth={9} />
          {/* Pointer needle */}
          <g transform={`rotate(${dialAngle})`}>
            <polygon points="-34,-115 0,-290 34,-115" fill="#E6E9EC" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <polygon points="0,-290 34,-115 0,-115" fill="#AEB5BC" />
          </g>
        </g>

        {/* Giant cartoon white hand reaching to twist dial */}
        {frame >= Math.round(0.8 * fps) && (
          <g transform={`translate(${660 + twistProgress * 80}, ${1180 + handY}) rotate(${twistProgress * 18 - 8})`}>
            <path
              d="M -90 760 L -75 160 C -115 110 -125 25 -85 -10 C -50 -40 -22 -12 -18 35 C -12 -18 28 -25 46 25 C 64 -14 102 -8 106 42 C 128 24 152 46 142 98 L 120 760 Z"
              fill="#F8F5F2"
              stroke={INK}
              strokeWidth={11}
              strokeLinejoin="round"
            />
            <path
              d="M 45 110 C 78 240 84 440 74 750 L 116 750 L 138 98 Z"
              fill="#CEC7C4"
              opacity={0.75}
            />
          </g>
        )}
      </svg>
    );
  }

  if (gag === 'snowballHit') {
    const t = frame / fps;
    // Giant snowball blasts in from right at t=0.6s -> 1.15s
    const hitP = interpolate(t, [0.55, 1.05], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const ballX = interpolate(hitP, [0, 1], [1350, 470]);
    const ballY = interpolate(hitP, [0, 0.5, 1], [860, 960, 930]);
    const impact = t >= 0.88;

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {t >= 0.55 && (
          <g transform={`translate(${ballX}, ${ballY})`}>
            {/* Motion smear tail */}
            {!impact && (
              <path d="M 60 -120 L 420 -160 L 420 160 L 60 120 Z" fill="rgba(255,255,255,0.45)" />
            )}
            <circle cx={0} cy={0} r={190} fill="#F9FCFF" stroke={INK} strokeWidth={10} />
            <path d="M -110 -80 Q -40 -140 50 -120" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" fill="none" />
            <path d="M 40 120 Q 120 100 155 20" stroke="#CBE0F2" strokeWidth={24} strokeLinecap="round" fill="none" />
            {impact && (
              <g fill="#F9FCFF" stroke={INK} strokeWidth={7}>
                <ellipse cx={-210} cy={-140} rx={26} ry={18} />
                <ellipse cx={-160} cy={-240} rx={18} ry={28} />
                <ellipse cx={160} cy={-190} rx={24} ry={16} />
                <ellipse cx={190} cy={130} rx={20} ry={14} />
                <ellipse cx={-180} cy={170} rx={26} ry={16} />
              </g>
            )}
          </g>
        )}
      </svg>
    );
  }

  if (gag === 'oxygenMask') {
    const breathe = 1 + Math.sin(frame * 0.25) * 0.04;
    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Green OXIGEN cylinder resting at left side of desk, tube reaching British soldier mouth */}
        <g transform="translate(135, 1185)">
          <rect x={-48} y={-80} width={96} height={240} rx={36} fill="#5C8B58" stroke={INK} strokeWidth={8} />
          <rect x={-16} y={-112} width={32} height={36} rx={6} fill="#8F969C" stroke={INK} strokeWidth={6} />
          <text
            x={0}
            y={52}
            textAnchor="middle"
            fontFamily={FONT_DISPLAY}
            fontWeight={900}
            fontSize={22}
            fill="#F6F4EF"
            transform="rotate(-90 0 52)"
          >
            OXIGEN
          </text>
          {/* Tube curving to soldier mouth (~x=324, y=1085 -> relative +189, -100) */}
          <path d="M 0 -112 Q 40 -195 168 -102" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <ellipse
            cx={186}
            cy={-96}
            rx={30 * breathe}
            ry={24 * breathe}
            fill="rgba(210, 240, 255, 0.82)"
            stroke={INK}
            strokeWidth={6}
          />
        </g>
      </svg>
    );
  }

  if (gag === 'usLikeSlam') {
    const t = frame / fps;
    const slam = spring({
      frame: Math.max(0, frame - Math.round(0.45 * fps)),
      fps,
      config: { damping: 10, stiffness: 280 },
    });
    const pressed = t >= 0.7 ? 10 : 0;
    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* US Flag sheet + Red Like Button */}
        <g transform={`translate(760, 1270) scale(${interpolate(slam, [0, 1], [0.7, 1])})`}>
          <rect x={-150} y={-90} width={300} height={190} rx={8} fill="#F5F1E6" stroke={INK} strokeWidth={7} />
          {/* Stripes */}
          {[0, 1, 2, 3, 4].map((s) => (
            <rect key={s} x={-135} y={-72 + s * 34} width={270} height={16} fill="#C73832" />
          ))}
          <rect x={-135} y={-72} width={115} height={92} fill="#25488A" />
          {/* Red Push Button */}
          <ellipse cx={0} cy={14} rx={72} ry={34} fill="#7E1B1B" stroke={INK} strokeWidth={6} />
          <ellipse cx={0} cy={-4 + pressed} rx={68} ry={30} fill="#E62222" stroke={INK} strokeWidth={6} />
          <text
            x={0}
            y={5 + pressed}
            textAnchor="middle"
            fontFamily={FONT_DISPLAY}
            fontWeight={900}
            fontSize={24}
            fill="#FFFFFF"
          >
            WAR!
          </text>
        </g>
      </svg>
    );
  }

  return null;
};
