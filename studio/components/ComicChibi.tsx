import React, { useId } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { STUDIO_PALETTE } from '../lib/style';
import type { CharacterConfig, ExpressionId, HatId, PoseId } from '../lib/types';

const INK = STUDIO_PALETTE.ink;

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#2B2322';
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

function renderEyes(expression: ExpressionId, blink: boolean, frame: number) {
  if (blink && expression !== 'shocked' && expression !== 'chomp') {
    return (
      <g stroke={INK} strokeWidth={5.5} strokeLinecap="round" fill="none">
        <path d="M -52 -6 Q -42 0 -32 -6" />
        <path d="M 32 -6 Q 42 0 52 -6" />
      </g>
    );
  }

  switch (expression) {
    case 'shocked':
      return (
        <g>
          <circle cx={-42} cy={-8} r={14} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
          <circle cx={42} cy={-8} r={14} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
          <circle cx={-40} cy={-8} r={4.5} fill={INK} />
          <circle cx={40} cy={-8} r={4.5} fill={INK} />
          <path d="M -58 -32 Q -42 -42 -26 -30" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
          <path d="M 26 -30 Q 42 -42 58 -32" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
        </g>
      );
    case 'angry':
      return (
        <g>
          <ellipse cx={-40} cy={-6} rx={10} ry={7.5} fill={INK} />
          <ellipse cx={40} cy={-6} rx={10} ry={7.5} fill={INK} />
          <path d="M -56 -22 L -24 -12" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M 56 -22 L 24 -12" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    case 'smug':
      return (
        <g>
          <path d="M -54 -8 Q -40 -14 -26 -8" stroke={INK} strokeWidth={5.5} strokeLinecap="round" fill="none" />
          <ellipse cx={-40} cy={-2} rx={9} ry={5} fill={INK} />
          <path d="M 26 -8 Q 40 -14 54 -8" stroke={INK} strokeWidth={5.5} strokeLinecap="round" fill="none" />
          <ellipse cx={40} cy={-2} rx={9} ry={5} fill={INK} />
          <path d="M -56 -22 Q -40 -28 -25 -20" stroke={INK} strokeWidth={4.5} strokeLinecap="round" fill="none" />
          <path d="M 25 -20 Q 40 -28 56 -22" stroke={INK} strokeWidth={4.5} strokeLinecap="round" fill="none" />
        </g>
      );
    case 'worried':
    case 'crying': {
      const tearDropY = ((frame * 2.4) % 28);
      return (
        <g>
          <ellipse cx={-42} cy={-4} rx={9.5} ry={7} fill={INK} />
          <ellipse cx={42} cy={-4} rx={9.5} ry={7} fill={INK} />
          <path d="M -58 -16 Q -42 -26 -26 -24" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
          <path d="M 26 -24 Q 42 -26 58 -16" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
          {expression === 'crying' && (
            <g fill="#D8F0FF" stroke={INK} strokeWidth={3.5}>
              <ellipse cx={-56} cy={12 + tearDropY * 0.25} rx={8} ry={6} />
              <ellipse cx={56} cy={12 + tearDropY * 0.25} rx={8} ry={6} />
            </g>
          )}
        </g>
      );
    }
    case 'grimace':
      return (
        <g>
          <path d="M -54 -14 L -30 -4 L -54 4" stroke={INK} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M 54 -14 L 30 -4 L 54 4" stroke={INK} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M -58 -24 Q -40 -34 -24 -22" stroke={INK} strokeWidth={4.5} strokeLinecap="round" fill="none" />
          <path d="M 24 -22 Q 40 -34 58 -24" stroke={INK} strokeWidth={4.5} strokeLinecap="round" fill="none" />
        </g>
      );
    case 'chomp':
      return (
        <g>
          <ellipse cx={-38} cy={-16} rx={10} ry={7} fill={INK} />
          <ellipse cx={38} cy={-16} rx={10} ry={7} fill={INK} />
          <path d="M -54 -28 Q -38 -36 -22 -26" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
          <path d="M 22 -26 Q 38 -36 54 -28" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
        </g>
      );
    default:
      return (
        <g>
          <ellipse cx={-40} cy={-6} rx={9.5} ry={7.5} fill={INK} />
          <ellipse cx={40} cy={-6} rx={9.5} ry={7.5} fill={INK} />
          <circle cx={-43} cy={-8.5} r={2.2} fill="#FFFFFF" opacity={0.85} />
          <circle cx={37} cy={-8.5} r={2.2} fill="#FFFFFF" opacity={0.85} />
        </g>
      );
  }
}

function renderMouth(expression: ExpressionId, frame: number) {
  const talkPulse = Math.sin(frame * 0.55) * 4;
  switch (expression) {
    case 'smug':
      return <path d="M -18 22 Q 4 12 24 22" stroke={INK} strokeWidth={5.5} strokeLinecap="round" fill="none" />;
    case 'angry':
      return <path d="M -20 26 Q 0 16 20 26" stroke={INK} strokeWidth={5.5} strokeLinecap="round" fill="none" />;
    case 'worried':
    case 'crying':
      return (
        <path
          d="M -22 26 Q -11 18 0 26 Q 11 34 22 26"
          stroke={INK}
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
        />
      );
    case 'shocked':
      return <ellipse cx={0} cy={26} rx={13} ry={17} fill="#A33B3B" stroke={INK} strokeWidth={5} />;
    case 'shout':
      return (
        <g>
          <path
            d={`M -22 18 Q 0 ${12} 22 18 Q 24 ${44 + talkPulse} 0 ${46 + talkPulse} Q -24 ${44 + talkPulse} -22 18 Z`}
            fill="#8F2D2D"
            stroke={INK}
            strokeWidth={5}
          />
          <path d="M -12 36 Q 0 30 12 36 Q 8 44 0 44 Q -8 44 -12 36 Z" fill="#E88B8B" />
        </g>
      );
    case 'grimace':
      return (
        <g>
          <path
            d="M -24 22 Q -12 12 0 22 Q 12 12 24 22 Q 26 42 0 40 Q -26 42 -24 22 Z"
            fill="#8E3232"
            stroke={INK}
            strokeWidth={5}
          />
          <path d="M -12 34 Q 0 24 12 34" stroke="#E89A9A" strokeWidth={6} strokeLinecap="round" fill="none" />
        </g>
      );
    case 'chomp':
      return (
        <g>
          <path
            d={`M -44 10 Q 0 ${-4} 44 10 Q 48 ${68 + talkPulse} 0 ${72 + talkPulse} Q -48 ${68 + talkPulse} -44 10 Z`}
            fill="#7D2424"
            stroke={INK}
            strokeWidth={5.5}
          />
          <path d="M -32 14 L 32 14 L 28 24 L -28 24 Z" fill="#FFFFFF" stroke={INK} strokeWidth={3} />
          <ellipse cx={0} cy={52 + talkPulse * 0.5} rx={22} ry={12} fill="#E68A8A" />
        </g>
      );
    default:
      return <path d="M -14 22 L 14 22" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />;
  }
}

function renderMustache(mustache: NonNullable<CharacterConfig['mustache']>) {
  switch (mustache) {
    case 'fancy':
      return (
        <path
          d="M 0 10 C -14 2 -32 14 -42 4 C -36 22 -14 24 0 16 C 14 24 36 22 42 4 C 32 14 14 2 0 10 Z"
          fill="#8A644B"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
      );
    case 'walrus':
      return (
        <path
          d="M -28 10 Q 0 -2 28 10 Q 32 30 14 28 Q 0 22 -14 28 Q -32 30 -28 10 Z"
          fill="#B9A99B"
          stroke={INK}
          strokeWidth={4.5}
        />
      );
    case 'toothbrush':
      return (
        <rect x={-13} y={8} width={26} height={14} rx={4} fill="#4D3526" stroke={INK} strokeWidth={4} />
      );
    default:
      return null;
  }
}

function renderHair(style: NonNullable<CharacterConfig['hairStyle']>, color: string) {
  switch (style) {
    case 'parted':
      return (
        <g>
          <path
            d="M -90 -24 C -92 -94 92 -94 90 -24 C 66 -46 28 -44 10 -66 C -14 -42 -62 -44 -90 -24 Z"
            fill={color}
            stroke={INK}
            strokeWidth={6.5}
            strokeLinejoin="round"
          />
          <path d="M -52 -66 Q -20 -72 6 -66" stroke="rgba(255,255,255,0.28)" strokeWidth={4} strokeLinecap="round" fill="none" />
        </g>
      );
    case 'curly':
      return (
        <g fill={color} stroke={INK} strokeWidth={6}>
          <circle cx={-56} cy={-62} r={28} />
          <circle cx={0} cy={-78} r={34} />
          <circle cx={56} cy={-62} r={28} />
        </g>
      );
    case 'spiky':
      return (
        <path
          d="M -86 -28 L -78 -78 L -42 -62 L -14 -98 L 16 -64 L 54 -90 L 76 -58 L 88 -28 Q 0 -46 -86 -28 Z"
          fill={color}
          stroke={INK}
          strokeWidth={6.5}
          strokeLinejoin="round"
        />
      );
    case 'baldTop':
      return (
        <path
          d="M -92 -28 C -98 -68 -64 -82 -44 -68 C -26 -54 26 -54 44 -68 C 64 -82 98 -68 92 -28 C 82 -42 66 -46 56 -38 C 36 -56 -36 -56 -56 -38 C -66 -46 -82 -42 -92 -28 Z"
          fill={color}
          stroke={INK}
          strokeWidth={5.5}
        />
      );
    default:
      return null;
  }
}

function renderHat(hat: HatId) {
  switch (hat) {
    case 'crown':
      return (
        <g transform="translate(0, -82)">
          <path
            d="M -56 12 L -64 -44 L -26 -16 L 0 -54 L 26 -16 L 64 -44 L 56 12 Z"
            fill="#F4C430"
            stroke={INK}
            strokeWidth={6.5}
            strokeLinejoin="round"
          />
          <rect x={-58} y={6} width={116} height={18} rx={6} fill="#D9A31E" stroke={INK} strokeWidth={6} />
          <circle cx={0} cy={-16} r={7} fill="#D63232" stroke={INK} strokeWidth={3.5} />
          <circle cx={-34} cy={-8} r={5.5} fill="#3A78C9" stroke={INK} strokeWidth={3.5} />
          <circle cx={34} cy={-8} r={5.5} fill="#3A78C9" stroke={INK} strokeWidth={3.5} />
        </g>
      );
    case 'beret':
      return (
        <g transform="translate(-4, -76) rotate(-8)">
          <path
            d="M -84 18 C -98 -28 98 -44 92 14 C 66 24 -56 26 -84 18 Z"
            fill="#66584E"
            stroke={INK}
            strokeWidth={6.5}
            strokeLinejoin="round"
          />
          <path d="M -4 -22 L 4 -34" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    case 'tophat':
      return (
        <g transform="translate(0, -78)">
          <path d="M -54 8 L -48 -78 L 48 -78 L 54 8 Z" fill="#2A2628" stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
          <rect x={-52} y={-16} width={104} height={16} fill="#BA2D2C" stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={10} rx={82} ry={14} fill="#2A2628" stroke={INK} strokeWidth={6.5} />
        </g>
      );
    case 'stahlhelm':
      return (
        <g transform="translate(0, -44)">
          <path
            d="M -94 12 C -96 -68 96 -68 94 12 L 104 28 C 52 20 -52 20 -104 28 Z"
            fill="#565C61"
            stroke={INK}
            strokeWidth={6.5}
            strokeLinejoin="round"
          />
          <path d="M -68 -24 Q -24 -48 34 -42" stroke="rgba(255,255,255,0.28)" strokeWidth={5} strokeLinecap="round" fill="none" />
        </g>
      );
    case 'brodie':
      return (
        <g transform="translate(0, -44)">
          <path
            d="M -78 12 C -74 -54 74 -54 78 12 Z"
            fill="#8D936B"
            stroke={INK}
            strokeWidth={6.5}
            strokeLinejoin="round"
          />
          <ellipse cx={0} cy={14} rx={114} ry={16} fill="#8D936B" stroke={INK} strokeWidth={6.5} />
        </g>
      );
    case 'chef':
      return (
        <g transform="translate(0, -80)">
          <path
            d="M -52 10 L -64 -42 C -78 -72 -32 -88 -12 -74 C 4 -94 42 -88 52 -64 C 76 -64 78 -30 56 -16 L 52 10 Z"
            fill="#F9F7F4"
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <rect x={-54} y={0} width={108} height={18} rx={4} fill="#E6E1DA" stroke={INK} strokeWidth={5.5} />
        </g>
      );
    case 'fedora':
      return (
        <g transform="translate(0, -70)">
          <path d="M -58 6 L -44 -52 Q 0 -62 44 -52 L 58 6 Z" fill="#6E5A49" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={-52} y={-10} width={104} height={12} fill="#2B2320" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={8} rx={94} ry={14} fill="#6E5A49" stroke={INK} strokeWidth={6} />
        </g>
      );
    case 'bandana':
      return (
        <g transform="translate(0, -46)">
          <path d="M -88 0 Q 0 -36 88 0 L 82 22 Q 0 -4 -82 22 Z" fill="#BA2D2C" stroke={INK} strokeWidth={6} />
          <path d="M 80 8 L 116 26 L 106 42 L 76 18 Z" fill="#BA2D2C" stroke={INK} strokeWidth={5} />
        </g>
      );
    case 'wizard':
      return (
        <g transform="translate(0, -76)">
          <path d="M -56 10 L 8 -108 L 56 10 Z" fill="#3B4E8A" stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
          <ellipse cx={0} cy={12} rx={92} ry={14} fill="#3B4E8A" stroke={INK} strokeWidth={6.5} />
        </g>
      );
    default:
      return null;
  }
}

function renderProp(prop: NonNullable<CharacterConfig['prop']>, propColor = '#BA2D2C', frame = 0) {
  switch (prop) {
    case 'flag': {
      const wave1 = Math.sin(frame * 0.22) * 14;
      const wave2 = Math.cos(frame * 0.22) * 12;
      return (
        <g transform="translate(70, -104)">
          <line x1={0} y1={215} x2={0} y2={-80} stroke="#6E5B4C" strokeWidth={11} strokeLinecap="round" />
          <line x1={0} y1={215} x2={0} y2={-80} stroke={INK} strokeWidth={11} strokeLinecap="round" opacity={0.3} />
          <path
            d={`M 2 -74 Q 72 ${-96 + wave1} 142 ${-66 + wave2} Q 178 ${-52 - wave1 * 0.6} 212 ${-74 + wave2} L 204 ${34 + wave2} Q 168 ${54 - wave1 * 0.6} 130 ${34 + wave2} Q 68 ${8 + wave1} 2 34 Z`}
            fill={propColor}
            stroke={INK}
            strokeWidth={6.5}
            strokeLinejoin="round"
          />
          {/* Subtle cloth fold shadow */}
          <path
            d={`M 110 ${-68 + wave2 * 0.5} Q 124 ${-20} 112 ${32 + wave2 * 0.5}`}
            stroke="rgba(18,14,14,0.22)"
            strokeWidth={14}
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={104} cy={-20 + wave1 * 0.25} r={28} fill="#F4EFE6" stroke={INK} strokeWidth={5} />
        </g>
      );
    }
    case 'scroll':
      return (
        <g transform="translate(86, 20) rotate(-14)">
          <rect x={-16} y={-44} width={54} height={82} rx={8} fill="#F3E6C8" stroke={INK} strokeWidth={5.5} />
          <line x1={-4} y1={-22} x2={26} y2={-22} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <line x1={-4} y1={-4} x2={26} y2={-4} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <line x1={-4} y1={14} x2={18} y2={14} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case 'money':
      return (
        <g transform="translate(82, 8) rotate(-18)">
          <rect x={-32} y={-22} width={76} height={44} rx={6} fill="#6CA965" stroke={INK} strokeWidth={5.5} />
          <rect x={-10} y={-22} width={32} height={44} fill="#E6DFC8" stroke={INK} strokeWidth={4} />
          <text x={6} y={9} textAnchor="middle" fontSize={26} fontWeight={900} fill={INK}>$</text>
        </g>
      );
    case 'potato':
      return (
        <g transform="translate(78, 18) rotate(-20)">
          <path
            d="M -22 -28 C 12 -46 38 -18 32 14 C 26 42 -16 48 -28 24 C -36 4 -34 -16 -22 -28 Z"
            fill="#C79F6B"
            stroke={INK}
            strokeWidth={5.5}
          />
          <circle cx={-4} cy={-6} r={2.5} fill={INK} />
          <circle cx={12} cy={12} r={2.5} fill={INK} />
          <circle cx={-10} cy={18} r={2} fill={INK} />
        </g>
      );
    case 'drumstick':
      return (
        <g transform="translate(86, -6) rotate(-25)">
          <rect x={-6} y={14} width={14} height={44} rx={5} fill="#F5F0E6" stroke={INK} strokeWidth={5} />
          <circle cx={-5} cy={58} r={8} fill="#F5F0E6" stroke={INK} strokeWidth={4.5} />
          <circle cx={7} cy={58} r={8} fill="#F5F0E6" stroke={INK} strokeWidth={4.5} />
          <ellipse cx={1} cy={-16} rx={32} ry={40} fill="#A36943" stroke={INK} strokeWidth={6} />
        </g>
      );
    case 'sword':
      return (
        <g transform="translate(92, -32) rotate(18)">
          <path d="M -8 10 L -10 -120 L 0 -148 L 10 -120 L 8 10 Z" fill="#C4CBD2" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
          <rect x={-26} y={8} width={52} height={14} rx={5} fill="#D4A64A" stroke={INK} strokeWidth={5} />
          <rect x={-7} y={22} width={14} height={32} rx={4} fill="#5C3B28" stroke={INK} strokeWidth={5} />
        </g>
      );
    case 'phone':
      return (
        <g transform="translate(76, 4) rotate(10)">
          <rect x={-20} y={-36} width={44} height={74} rx={8} fill="#252830" stroke={INK} strokeWidth={5.5} />
          <rect x={-13} y={-26} width={30} height={50} rx={3} fill="#7DC7FF" />
        </g>
      );
    default:
      return null;
  }
}

export const ComicChibi: React.FC<{
  config: CharacterConfig;
  beatFrame?: number;
}> = ({ config, beatFrame }) => {
  const uid = useId().replace(/:/g, '');
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = beatFrame ?? globalFrame;

  const enterProgress = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.85 },
  });

  const enterFrom = config.enterFrom ?? 'pop';
  let offsetX = 0;
  let offsetY = 0;
  let scaleMult = 1;
  if (enterFrom === 'bottom') offsetY = interpolate(enterProgress, [0, 1], [180, 0]);
  if (enterFrom === 'left') offsetX = interpolate(enterProgress, [0, 1], [-260, 0]);
  if (enterFrom === 'right') offsetX = interpolate(enterProgress, [0, 1], [260, 0]);
  if (enterFrom === 'pop') scaleMult = interpolate(enterProgress, [0, 1], [0.72, 1]);

  const pose: PoseId = config.pose ?? 'stand';
  const expression: ExpressionId = config.expression ?? 'neutral';
  const coat = config.coatColor ?? '#5D6368';
  const coatShadow = shadeHex(coat, 0.72);
  const shirt = config.shirtColor ?? '#F3F0EC';
  const tie = config.tieColor ?? '#1E1B1B';

  // Subtle idle breathing & bounce
  const bobSpeed = pose === 'panic' || pose === 'run' ? 0.55 : 0.14;
  const bobAmp = pose === 'panic' || pose === 'run' ? 9 : 3.5;
  const breathY = Math.sin(frame * bobSpeed) * bobAmp;
  const headTilt =
    pose === 'panic'
      ? Math.sin(frame * 0.65) * 6
      : pose === 'shrug'
        ? Math.sin(frame * 0.22) * 3
        : Math.sin(frame * 0.1) * 1.6;

  const blink = frame % 115 >= 111;

  // Arm pose coordinates
  let leftArmRot = 18;
  let rightArmRot = -18;
  let bodyLean = 0;
  if (pose === 'heroFlag') {
    rightArmRot = -26;
    leftArmRot = 36;
  } else if (pose === 'point') {
    rightArmRot = -92 + Math.sin(frame * 0.3) * 4;
    leftArmRot = 24;
  } else if (pose === 'shrug') {
    leftArmRot = 115 + Math.sin(frame * 0.25) * 6;
    rightArmRot = -115 - Math.sin(frame * 0.25) * 6;
  } else if (pose === 'panic') {
    leftArmRot = 138 + Math.sin(frame * 0.7) * 16;
    rightArmRot = -138 - Math.sin(frame * 0.7) * 16;
  } else if (pose === 'deskSlam') {
    bodyLean = 8;
    leftArmRot = -40;
    rightArmRot = 40;
  } else if (pose === 'deskLean') {
    bodyLean = 4;
    leftArmRot = -24;
    rightArmRot = 24;
  } else if (pose === 'run') {
    bodyLean = 12;
    leftArmRot = Math.sin(frame * 0.6) * 55;
    rightArmRot = -Math.sin(frame * 0.6) * 55;
  } else if (pose === 'peek') {
    bodyLean = 18;
    leftArmRot = 8;
    rightArmRot = -45;
  } else if (pose === 'pointCamera') {
    bodyLean = -4;
    rightArmRot = -112 + Math.sin(frame * 0.25) * 4;
    leftArmRot = 24;
  } else if (pose === 'sip') {
    bodyLean = -3;
    rightArmRot = -126 + Math.sin(frame * 0.16) * 5;
    leftArmRot = 14;
  } else if (pose === 'fallen') {
    bodyLean = 68;
    leftArmRot = 95;
    rightArmRot = -48;
  }

  const facing = config.facing ?? 'front';
  const faceShiftX = facing === 'left3q' ? -18 : facing === 'right3q' ? 18 : 0;
  const faceScaleX = facing === 'front' ? 1 : 0.9;
  const hairShiftX = facing === 'left3q' ? -6 : facing === 'right3q' ? 6 : 0;

  const finalScale = (config.scale ?? 1) * scaleMult;
  const flip = config.flipX ? -1 : 1;
  // Elastic squash & stretch on entrance
  const enterSquash =
    frame < 14
      ? 1 + Math.sin(interpolate(enterProgress, [0, 1], [0, Math.PI])) * 0.08
      : 1;
  const scaleX = finalScale * flip * (2 - enterSquash);
  const scaleY = finalScale * enterSquash;

  let knockX = 0;
  let knockY = 0;
  let knockRot = 0;
  if (config.knockOffAtSec !== undefined) {
    const tSec = frame / fps;
    if (tSec >= config.knockOffAtSec) {
      const kt = tSec - config.knockOffAtSec;
      knockX = -kt * 2100;
      knockY = -Math.sin(Math.min(1, kt * 2.5) * Math.PI) * 140;
      knockRot = -kt * 260;
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: `${config.x * 100}%`,
        top: `${config.y * 100}%`,
        transform: `translate(-50%, -50%) translate(${offsetX + knockX}px, ${offsetY + knockY}px) rotate(${knockRot}deg) scale(${scaleX}, ${scaleY})`,
        pointerEvents: 'none',
      }}
    >
      <svg width={440} height={520} viewBox="-220 -260 440 520" overflow="visible">
        <defs>
          <clipPath id={`headClip-${uid}`}>
            <ellipse cx={0} cy={-56} rx={92} ry={84} />
          </clipPath>
          <clipPath id={`bodyClip-${uid}`}>
            <path d="M -52 16 C -64 60 -78 118 -72 156 Q 0 170 72 156 C 78 118 64 60 52 16 Z" />
          </clipPath>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx={6} cy={210} rx={84} ry={18} fill="rgba(18, 14, 14, 0.32)" />
        <ellipse cx={2} cy={208} rx={54} ry={10} fill="rgba(18, 14, 14, 0.22)" />

        <g transform={`translate(0, ${breathY}) rotate(${bodyLean})`}>
          {/* Legs & Boots */}
          <g>
            <path
              d="M -32 146 L -36 196"
              stroke={INK}
              strokeWidth={34}
              strokeLinecap="round"
            />
            <path
              d="M -32 146 L -36 196"
              stroke="#2C3034"
              strokeWidth={22}
              strokeLinecap="round"
            />
            <ellipse cx={-40} cy={204} rx={24} ry={13} fill="#2A2220" stroke={INK} strokeWidth={6} />

            <path
              d="M 32 146 L 36 196"
              stroke={INK}
              strokeWidth={34}
              strokeLinecap="round"
            />
            <path
              d="M 32 146 L 36 196"
              stroke="#2C3034"
              strokeWidth={22}
              strokeLinecap="round"
            />
            <ellipse cx={42} cy={204} rx={24} ry={13} fill="#2A2220" stroke={INK} strokeWidth={6} />
          </g>

          {/* Back Arm */}
          <g transform={`translate(-52, 38) rotate(${leftArmRot})`}>
            <path d="M 0 0 Q -18 42 -12 78" stroke={INK} strokeWidth={36} strokeLinecap="round" fill="none" />
            <path d="M 0 0 Q -18 42 -12 78" stroke={coat} strokeWidth={24} strokeLinecap="round" fill="none" />
            <g transform="translate(-12, 84)">
              <circle cx={0} cy={0} r={17} fill={STUDIO_PALETTE.skin} stroke={INK} strokeWidth={5.5} />
              <circle cx={-12} cy={4} r={7} fill={STUDIO_PALETTE.skin} stroke={INK} strokeWidth={4.5} />
            </g>
          </g>

          {/* Torso / Coat with inner cel shadow + fabric folds */}
          <g>
            <g clipPath={`url(#bodyClip-${uid})`}>
              <path
                d="M -52 16 C -64 60 -78 118 -72 156 Q 0 170 72 156 C 78 118 64 60 52 16 Z"
                fill={coat}
              />
              {/* Cel shadow right/bottom */}
              <path
                d="M 18 10 C 46 66 56 120 44 170 L 90 170 L 90 10 Z"
                fill={coatShadow}
              />
              {/* Upper-left rim light on coat */}
              <path
                d="M -48 24 C -58 66 -68 112 -64 148"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth={9}
                strokeLinecap="round"
                fill="none"
              />
              {/* Shirt V & Tie */}
              <path d="M -22 14 L 0 64 L 22 14 Z" fill={shirt} stroke={INK} strokeWidth={4.5} />
              <path d="M -6 22 L 6 22 L 8 64 L 0 74 L -8 64 Z" fill={tie} stroke={INK} strokeWidth={3.5} />
              {/* Belt */}
              <rect x={-76} y={108} width={152} height={16} fill="#231E1E" stroke={INK} strokeWidth={4} />
              <rect x={-13} y={105} width={26} height={22} rx={4} fill="#AEB4B8" stroke={INK} strokeWidth={4} />
            </g>
            {/* Torso outer ink stroke & coat crease lines */}
            <path
              d="M -52 16 C -64 60 -78 118 -72 156 Q 0 170 72 156 C 78 118 64 60 52 16 Z"
              fill="none"
              stroke={INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />
            <path d="M -42 126 Q -24 134 -18 150" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
            <path d="M 38 128 Q 26 138 22 150" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
          </g>

          {/* Front Arm + Optional Prop */}
          <g transform={`translate(52, 38) rotate(${rightArmRot})`}>
            <path d="M 0 0 Q 18 42 12 78" stroke={INK} strokeWidth={36} strokeLinecap="round" fill="none" />
            <path d="M 0 0 Q 18 42 12 78" stroke={coat} strokeWidth={24} strokeLinecap="round" fill="none" />
            <g transform="translate(12, 84)">
              <circle cx={0} cy={0} r={17} fill={STUDIO_PALETTE.skin} stroke={INK} strokeWidth={5.5} />
              <circle cx={12} cy={4} r={7} fill={STUDIO_PALETTE.skin} stroke={INK} strokeWidth={4.5} />
            </g>
          </g>

          {config.prop && config.prop !== 'none' && renderProp(config.prop, config.propColor, frame)}

          {/* Head */}
          <g transform={`translate(0, -14) rotate(${headTilt})`}>
            <g clipPath={`url(#headClip-${uid})`}>
              <ellipse cx={0} cy={-56} rx={92} ry={84} fill={STUDIO_PALETTE.skin} />
              {/* Lower-right comic cel shadow crescent */}
              <path
                d="M 48 -144 C 102 -92 94 4 12 28 C -28 38 -66 28 -96 8 C -44 18 18 8 48 -28 C 72 -58 68 -106 48 -144 Z"
                fill={STUDIO_PALETTE.skinShadow}
                opacity={0.78}
              />
              {/* Upper-left rim highlight */}
              <path
                d="M -78 -72 C -74 -116 -28 -134 14 -130"
                stroke="#FFFFFF"
                strokeWidth={11}
                strokeLinecap="round"
                fill="none"
                opacity={0.85}
              />
            </g>

            {/* Head crisp outer outline */}
            <ellipse cx={0} cy={-56} rx={92} ry={84} fill="none" stroke={INK} strokeWidth={7} />

            {/* Facial features */}
            <g transform={`translate(${faceShiftX}, -48) scale(${faceScaleX}, 1)`}>
              {config.blush && (
                <g fill="#F09B9B" opacity={0.55}>
                  <ellipse cx={-56} cy={10} rx={14} ry={7} />
                  <ellipse cx={56} cy={10} rx={14} ry={7} />
                </g>
              )}
              {renderEyes(expression, blink, frame)}
              {renderMouth(expression, frame)}
              {config.mustache && config.mustache !== 'none' && renderMustache(config.mustache)}
            </g>

            {/* Hair & Hat */}
            <g transform={`translate(${hairShiftX}, -56)`}>
              {config.hairStyle && config.hairStyle !== 'none' && renderHair(config.hairStyle, config.hairColor ?? '#6E4C36')}
              {config.hat && config.hat !== 'none' && renderHat(config.hat)}
            </g>

            {/* Animated Sweatdrop */}
            {config.sweatdrop && (
              <path
                d={`M 74 ${-96 + Math.sin(frame * 0.25) * 4} C 86 -78 86 -64 74 -64 C 62 -64 62 -78 74 ${-96 + Math.sin(frame * 0.25) * 4} Z`}
                fill="#BCE5FF"
                stroke={INK}
                strokeWidth={4.5}
              />
            )}
          </g>
        </g>
      </svg>
    </div>
  );
};
