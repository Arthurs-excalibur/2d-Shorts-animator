import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_DISPLAY, FONT_HAND, STUDIO_PALETTE } from '../lib/style';
import type { GagId } from '../lib/types';

const INK = STUDIO_PALETTE.ink;

export const PatagoniaGags: React.FC<{ gag?: GagId }> = ({ gag }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!gag) return null;

  const t = frame / fps;

  if (gag === 'blackFridayHook') {
    const slam = spring({ frame, fps, config: { damping: 10, stiffness: 260 } });
    const pulse = 1 + 0.04 * Math.sin(t * 14);

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <g transform={`translate(540, 405) rotate(-4) scale(${interpolate(slam, [0, 1], [1.6, pulse])})`}>
          <rect x={-320} y={-110} width={640} height={220} rx={22} fill="#181313" stroke="#FFE359" strokeWidth={11} />
          <text x={0} y={-12} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={74} fill="#FFE359">
            BLACK FRIDAY
          </text>
          <text x={0} y={64} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={900} fontSize={40} fill="#FFFFFF">
            EVERY STORE SCREAMS &quot;BUY!&quot;
          </text>
        </g>
      </svg>
    );
  }

  if (gag === 'hookInterrupt') {
    const slam = spring({ frame, fps, config: { damping: 10, stiffness: 240 } });
    const swing = Math.sin(t * 9) * 5;
    const pulse = 1 + 0.045 * Math.sin(t * 14);

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Giant swinging price tag */}
        <g transform={`translate(540, 395) rotate(${swing - 6}) scale(${interpolate(slam, [0, 1], [1.65, pulse])})`}>
          <polygon
            points="-260,-95 220,-95 295,0 220,95 -260,95"
            fill="#E03131"
            stroke={INK}
            strokeWidth={11}
            strokeLinejoin="round"
          />
          <circle cx={230} cy={0} r={20} fill="#FFFDF5" stroke={INK} strokeWidth={7} />
          <text x={-25} y={-10} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={54} fill="#FFE359">
            DON&apos;T BUY
          </text>
          <text x={-25} y={56} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={44} fill="#FFFFFF">
            OUR JACKET?!
          </text>
        </g>
      </svg>
    );
  }

  if (gag === 'nytAdSlam') {
    const slam = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
    const rot = interpolate(slam, [0, 1], [-18, -3]);
    const scale = interpolate(slam, [0, 1], [1.45, 1]);
    const stampPop = spring({
      frame: Math.max(0, frame - Math.round(0.45 * fps)),
      fps,
      config: { damping: 11, stiffness: 210 },
    });

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <g transform={`translate(540, 620) rotate(${rot}) scale(${scale})`}>
          {/* Newspaper sheet */}
          <rect x={-310} y={-370} width={620} height={740} rx={12} fill="#F4ECDC" stroke={INK} strokeWidth={10} />
          <rect x={-285} y={-345} width={570} height={690} fill="none" stroke={INK} strokeWidth={3} opacity={0.35} />
          {/* Masthead */}
          <text x={0} y={-285} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={40} fill={INK}>
            THE NEW YORK TIMES
          </text>
          <line x1={-260} y1={-262} x2={260} y2={-262} stroke={INK} strokeWidth={5} />
          <text x={0} y={-224} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={800} fontSize={26} fill="#6B5E51">
            BLACK FRIDAY • FULL-PAGE AD
          </text>

          {/* Fleece Jacket Illustration */}
          <g transform="translate(0, 10)">
            <path
              d="M -120 -130 L -65 -165 L -35 -140 L 35 -140 L 65 -165 L 120 -130 L 175 -20 L 125 25 L 95 -45 L 95 165 L -95 165 L -95 -45 L -125 25 L -175 -20 Z"
              fill="#2B6CB0"
              stroke={INK}
              strokeWidth={9}
              strokeLinejoin="round"
            />
            {/* Collar & zipper */}
            <path d="M -38 -140 L 0 -105 L 38 -140" fill="#1D4D82" stroke={INK} strokeWidth={7} />
            <line x1={0} y1={-105} x2={0} y2={165} stroke={INK} strokeWidth={7} />
            {/* Chest pocket */}
            <rect x={22} y={-55} width={52} height={64} rx={6} fill="#1E4E8C" stroke={INK} strokeWidth={6} />
            <rect x={30} y={-40} width={36} height={14} rx={3} fill="#E53E3E" stroke={INK} strokeWidth={3} />
          </g>

          {/* Giant DON'T BUY stamp */}
          <g transform={`translate(0, 235) scale(${interpolate(stampPop, [0, 1], [1.7, 1])})`} opacity={stampPop}>
            <rect x={-250} y={-54} width={500} height={108} rx={12} fill="#E03131" stroke={INK} strokeWidth={8} />
            <text x={0} y={18} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={44} fill="#FFFFFF">
              DON&apos;T BUY THIS!
            </text>
          </g>
        </g>
      </svg>
    );
  }

  if (gag === 'stockCrash') {
    const drop = interpolate(t, [0.15, 1.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const stampPop = spring({
      frame: Math.max(0, frame - Math.round(1.1 * fps)),
      fps,
      config: { damping: 10, stiffness: 220 },
    });

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Fits right inside bg_boardroom wall chart (x:185..895, y:565..1065) */}
        <g transform="translate(540, 815)">
          {/* Grid lines */}
          {[-140, -50, 40, 130].map((y) => (
            <line key={y} x1={-310} y1={y} x2={310} y2={y} stroke="#CFC5B4" strokeWidth={3} strokeDasharray="10 8" />
          ))}
          <text x={-295} y={-185} fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={34} fill={INK}>
            HOLIDAY SALES FORECAST
          </text>
          {/* Plunging red line */}
          <path
            d={`M -280 -110 L -140 -95 L -20 -40 L ${interpolate(drop, [0, 1], [-20, 240])} ${interpolate(drop, [0, 1], [-40, 170])}`}
            fill="none"
            stroke="#DC2626"
            strokeWidth={16}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Arrowhead */}
          {drop > 0.85 && (
            <polygon points="265,195 205,180 245,125" fill="#DC2626" stroke={INK} strokeWidth={5} />
          )}

          {/* DEAD? Stamp */}
          <g transform={`translate(10, 10) rotate(-10) scale(${interpolate(stampPop, [0, 1], [1.6, 1])})`} opacity={stampPop}>
            <rect x={-185} y={-56} width={370} height={112} rx={12} fill="#FEE2E2" stroke="#DC2626" strokeWidth={9} />
            <text x={0} y={20} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={54} fill="#DC2626">
              SALES DEAD?
            </text>
          </g>
        </g>
      </svg>
    );
  }

  if (gag === 'stockRocket' || gag === 'stockRocketSettled') {
    const settled = gag === 'stockRocketSettled';
    const rise = settled
      ? 1
      : interpolate(t, [0.1, 1.35], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const badgePop = settled
      ? 1
      : spring({
          frame: Math.max(0, frame - Math.round(0.95 * fps)),
          fps,
          config: { damping: 10, stiffness: 200 },
        });
    const pctNum = settled
      ? 30
      : Math.round(interpolate(t, [0.15, 1.45], [0, 30], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
    const revNum = settled
      ? 543
      : Math.round(interpolate(t, [0.35, 1.75], [0, 543], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));

    const bars = [
      { x: -240, h: 90, color: '#94A3B8', label: '2010' },
      { x: -100, h: 120, color: '#64748B', label: '2011' },
      { x: 40, h: interpolate(rise, [0, 1], [80, 250]), color: '#16A34A', label: `+${pctNum}%` },
      { x: 180, h: interpolate(rise, [0, 1], [90, 320]), color: '#22C55E', label: `$${revNum}M` },
    ];

    const coins = [
      { x: -260, delay: 0.5, rot: -15 },
      { x: -120, delay: 0.7, rot: 22 },
      { x: 80, delay: 0.6, rot: -20 },
      { x: 250, delay: 0.85, rot: 18 },
    ];

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Flying gold coins */}
        {coins.map((c, idx) => {
          const p = Math.max(0, t - c.delay);
          const cy = 540 - p * 260;
          const op = p > 0 ? Math.max(0, 1 - p * 0.85) : 0;
          return (
            <g key={idx} transform={`translate(${540 + c.x}, ${cy}) rotate(${c.rot + p * 90})`} opacity={op}>
              <circle cx={0} cy={0} r={28} fill="#FFE359" stroke={INK} strokeWidth={6} />
              <text x={0} y={10} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={30} fill={INK}>
                $
              </text>
            </g>
          );
        })}

        <g transform="translate(540, 815)">
          <text x={-295} y={-185} fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={34} fill="#15803D">
            ACTUAL PATAGONIA REVENUE
          </text>
          <line x1={-300} y1={175} x2={300} y2={175} stroke={INK} strokeWidth={7} />
          {bars.map((b, idx) => (
            <g key={idx}>
              <rect
                x={b.x}
                y={175 - b.h}
                width={96}
                height={b.h}
                rx={8}
                fill={b.color}
                stroke={INK}
                strokeWidth={7}
              />
              <text
                x={b.x + 48}
                y={212}
                textAnchor="middle"
                fontFamily={FONT_DISPLAY}
                fontWeight={900}
                fontSize={28}
                fill={INK}
              >
                {b.label}
              </text>
            </g>
          ))}

          {/* Big +30% / $543M Burst */}
          <g transform={`translate(-85, -45) rotate(-6) scale(${interpolate(badgePop, [0, 1], [0.4, 1])})`} opacity={badgePop}>
            <rect x={-215} y={-56} width={430} height={112} rx={18} fill="#FFE359" stroke={INK} strokeWidth={8} />
            <text x={0} y={15} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={44} fill={INK}>
              +{pctNum}% (${revNum}M!)
            </text>
          </g>
        </g>
      </svg>
    );
  }

  if (gag === 'adFinePrint') {
    const sweepX = interpolate(t, [0, 1.5], [-160, 70], { extrapolateRight: 'clamp' });
    const sweepY = interpolate(t, [0, 1.5], [140, -10], { extrapolateRight: 'clamp' });
    const pulse = 1 + 0.04 * Math.sin(t * 7);

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <g transform="translate(540, 610)">
          {/* Close-up newsprint card */}
          <rect x={-360} y={-320} width={720} height={640} rx={16} fill="#F4ECDC" stroke={INK} strokeWidth={10} />
          <text x={0} y={-235} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={44} fill={INK}>
            WHAT THEY PRINTED BELOW:
          </text>
          <line x1={-310} y1={-205} x2={310} y2={-205} stroke={INK} strokeWidth={5} />

          {/* Faux fine print lines */}
          {[-145, -95, -45, 5, 55, 105, 155].map((y, idx) => (
            <rect
              key={y}
              x={-295}
              y={y}
              width={idx % 2 === 0 ? 590 : 470}
              height={22}
              rx={5}
              fill={idx >= 2 && idx <= 4 ? '#E03131' : '#BFB3A2'}
              opacity={idx >= 2 && idx <= 4 ? 0.9 : 0.65}
            />
          ))}

          {/* Highlighted callout box */}
          <rect x={-315} y={-65} width={630} height={155} rx={12} fill="#FFF3BF" stroke="#E03131" strokeWidth={8} />
          <text x={0} y={-5} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={38} fill="#B91C1C">
            &quot;THE ENVIRONMENTAL COST&quot;
          </text>
          <text x={0} y={52} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={800} fontSize={32} fill={INK}>
            WATER • CO2 • WASTE STATS
          </text>

          {/* Magnifying glass */}
          <g transform={`translate(${sweepX}, ${sweepY}) scale(${pulse})`}>
            <line x1={95} y1={95} x2={220} y2={220} stroke={INK} strokeWidth={28} strokeLinecap="round" />
            <line x1={95} y1={95} x2={220} y2={220} stroke="#8B5A2B" strokeWidth={14} strokeLinecap="round" />
            <circle cx={0} cy={0} r={135} fill="rgba(147, 197, 253, 0.25)" stroke={INK} strokeWidth={14} />
            <path d="M -75 -65 A 95 95 0 0 1 40 -95" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.85} />
          </g>
        </g>
      </svg>
    );
  }

  if (gag === 'waterCard' || gag === 'co2Card' || gag === 'scale24xSlam') {
    const isWater = gag === 'waterCard';
    const isCo2 = gag === 'co2Card';
    const isScale = gag === 'scale24xSlam';

    const waterPop = isWater
      ? spring({ frame, fps, config: { damping: 12, stiffness: 180 } })
      : 1;
    const galCount = isWater
      ? Math.round(interpolate(t, [0.15, 1.15], [0, 36], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))
      : 36;
    const waterFill = isWater
      ? interpolate(t, [0.15, 1.25], [10, 115], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 115;

    const co2Pop = isCo2
      ? spring({ frame, fps, config: { damping: 11, stiffness: 200 } })
      : isScale
        ? 1
        : 0;
    const co2Count = isCo2
      ? Math.round(interpolate(t, [0.1, 1.0], [0, 20], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))
      : 20;

    const scalePop = isScale
      ? spring({ frame, fps, config: { damping: 12, stiffness: 180 } })
      : 0;
    const weightSlam = isScale
      ? spring({
          frame: Math.max(0, frame - Math.round(0.35 * fps)),
          fps,
          config: { damping: 9, stiffness: 220 },
        })
      : 0;
    const tiltDeg = interpolate(weightSlam, [0, 1], [-10, 22]);

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Top-Left Water Jug Card (visible in all 3 beats, animates in beat 1) */}
        <g transform={`translate(${isWater ? 540 : 285}, 420) scale(${waterPop * (isWater ? 1.18 : 1)})`}>
          <rect x={-200} y={-150} width={400} height={300} rx={22} fill="#E0F2FE" stroke={INK} strokeWidth={9} />
          {/* Jug body + animated water fill */}
          <rect x={-55} y={-95} width={110} height={135} rx={18} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
          <rect
            x={-49}
            y={34 - waterFill}
            width={98}
            height={waterFill}
            rx={10}
            fill="#38BDF8"
          />
          <rect x={-55} y={-95} width={110} height={135} rx={18} fill="none" stroke={INK} strokeWidth={7} />
          <rect x={-25} y={-122} width={50} height={28} rx={6} fill="#0284C7" stroke={INK} strokeWidth={6} />
          <text x={0} y={108} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={44} fill="#0369A1">
            {galCount} GAL WATER
          </text>
        </g>

        {/* Top-Right CO2 Weight Card (visible in beat 2 & 3) */}
        {co2Pop > 0.01 && (
          <g transform={`translate(795, 420) scale(${co2Pop})`}>
            <rect x={-200} y={-150} width={400} height={300} rx={22} fill="#FEE2E2" stroke={INK} strokeWidth={9} />
            <polygon points="-65,45 65,45 45,-70 -45,-70" fill="#475569" stroke={INK} strokeWidth={7} />
            <circle cx={0} cy={-88} r={22} fill="none" stroke={INK} strokeWidth={8} />
            <text x={0} y={108} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={44} fill="#B91C1C">
              {co2Count} LBS CO2
            </text>
          </g>
        )}

        {/* Balance Scale (visible & slams in beat 3) */}
        {scalePop > 0.01 && (
          <g transform={`translate(540, 880) scale(${scalePop})`}>
            {/* Fulcrum */}
            <polygon points="-70,170 70,170 0,20" fill="#8B5A2B" stroke={INK} strokeWidth={8} />
            {/* Tilting Beam */}
            <g transform={`rotate(${tiltDeg})`}>
              <rect x={-340} y={-16} width={680} height={32} rx={10} fill="#D97706" stroke={INK} strokeWidth={8} />
              {/* Left Side: Tiny Fleece Jacket */}
              <g transform="translate(-260, -75)">
                <path
                  d="M -45 -35 L -20 -50 L 20 -50 L 45 -35 L 65 5 L 40 20 L 30 -10 L 30 50 L -30 50 L -30 -10 L -40 20 L -65 5 Z"
                  fill="#2B6CB0"
                  stroke={INK}
                  strokeWidth={6}
                />
                <text x={0} y={84} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={900} fontSize={28} fill={INK}>
                  1 JACKET
                </text>
              </g>
              {/* Right Side: Heavy 24x CO2 Block */}
              <g transform={`translate(250, ${interpolate(weightSlam, [0, 1], [-180, -82])})`}>
                <rect x={-95} y={-65} width={190} height={125} rx={12} fill="#334155" stroke={INK} strokeWidth={8} />
                <text x={0} y={-6} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={38} fill="#FFE359">
                  24x
                </text>
                <text x={0} y={36} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={900} fontSize={26} fill="#FFFFFF">
                  ITS WEIGHT!
                </text>
              </g>
            </g>
          </g>
        )}
      </svg>
    );
  }

  if (gag === 'fakeAdsCrumble') {
    const crack = interpolate(t, [0.8, 2.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const dropLeft = interpolate(crack, [0, 1], [0, 110]);
    const dropRight = interpolate(crack, [0, 1], [0, 140]);
    const heroPop = spring({
      frame: Math.max(0, frame - Math.round(1.2 * fps)),
      fps,
      config: { damping: 11, stiffness: 180 },
    });

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Left Rival Poster */}
        <g transform={`translate(240, ${540 + dropLeft}) rotate(${interpolate(crack, [0, 1], [-6, -24])})`} opacity={1 - crack * 0.45}>
          <rect x={-165} y={-210} width={330} height={420} rx={14} fill="#FCA5A5" stroke={INK} strokeWidth={8} />
          <text x={0} y={-60} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={44} fill="#991B1B">
            BUY MORE!
          </text>
          <text x={0} y={10} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={36} fill={INK}>
            50% OFF!!
          </text>
          {crack > 0.2 && (
            <path d="M -120 -180 L -20 -30 L -60 40 L 80 180" stroke={INK} strokeWidth={9} fill="none" />
          )}
        </g>

        {/* Right Rival Poster */}
        <g transform={`translate(840, ${560 + dropRight}) rotate(${interpolate(crack, [0, 1], [6, 26])})`} opacity={1 - crack * 0.45}>
          <rect x={-165} y={-210} width={330} height={420} rx={14} fill="#FDE68A" stroke={INK} strokeWidth={8} />
          <text x={0} y={-60} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={42} fill="#92400E">
            FLASH SALE
          </text>
          <text x={0} y={10} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={34} fill={INK}>
            SHOP NOW!!
          </text>
          {crack > 0.2 && (
            <path d="M 100 -180 L 10 -20 L 50 50 L -90 190" stroke={INK} strokeWidth={9} fill="none" />
          )}
        </g>

        {/* Center Radical Honesty Badge */}
        <g transform={`translate(540, 520) scale(${interpolate(heroPop, [0, 1], [0.4, 1])})`} opacity={heroPop}>
          <rect x={-275} y={-105} width={550} height={210} rx={22} fill="#16A34A" stroke={INK} strokeWidth={10} />
          <text x={0} y={-15} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={48} fill="#FFFFFF">
            RADICAL HONESTY
          </text>
          <text x={0} y={52} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={900} fontSize={34} fill="#FFE359">
            EVERYONE ELSE LOOKED FAKE
          </text>
        </g>
      </svg>
    );
  }

  if (gag === 'calendar2016' || gag === 'calendar2016Settled') {
    const settled = gag === 'calendar2016Settled';
    const years = ['2011', '2012', '2013', '2014', '2015', '2016'];
    const idx = settled
      ? 5
      : Math.min(years.length - 1, Math.floor(interpolate(t, [0, 1.3], [0, 5.99], { extrapolateRight: 'clamp' })));
    const pop = settled
      ? 1
      : spring({
          frame: Math.max(0, frame - Math.round(1.3 * fps)),
          fps,
          config: { damping: 11, stiffness: 200 },
        });

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <g transform="translate(540, 540)">
          {/* Calendar base */}
          <rect x={-240} y={-230} width={480} height={440} rx={24} fill="#FFFDF5" stroke={INK} strokeWidth={11} />
          <rect x={-240} y={-230} width={480} height={115} rx={24} fill="#E03131" stroke={INK} strokeWidth={11} />
          <text x={0} y={-155} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={42} fill="#FFFFFF">
            BLACK FRIDAY
          </text>
          <text x={0} y={55} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={145} fill={INK}>
            {years[idx]}
          </text>
          {years[idx] === '2016' && (
            <text x={0} y={155} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={900} fontSize={38} fill="#15803D">
              100% OF SALES GIVEN AWAY
            </text>
          )}
        </g>

        <g transform={`translate(540, 880) rotate(-3) scale(${interpolate(pop, [0, 1], [0.5, 1])})`} opacity={pop}>
          <rect x={-255} y={-55} width={510} height={110} rx={16} fill="#FFE359" stroke={INK} strokeWidth={8} />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={42} fill={INK}>
            0% KEPT BY PATAGONIA
          </text>
        </g>
      </svg>
    );
  }

  if (gag === 'tenMillionSurge') {
    const burst = spring({
      frame: Math.max(0, frame - Math.round(0.35 * fps)),
      fps,
      config: { damping: 9, stiffness: 200 },
    });
    const mCount = Math.round(interpolate(t, [0.35, 1.45], [2, 10], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
    const bills = [
      { x: -310, delay: 0.4, r: -25 },
      { x: -160, delay: 0.55, r: 18 },
      { x: 170, delay: 0.48, r: -14 },
      { x: 320, delay: 0.65, r: 24 },
    ];
    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Flying green cash bills */}
        {bills.map((b, idx) => {
          const p = Math.max(0, t - b.delay);
          const by = 660 - p * 220;
          const op = p > 0 ? Math.max(0, 1 - p * 0.75) : 0;
          return (
            <g key={idx} transform={`translate(${540 + b.x}, ${by}) rotate(${b.r + p * 50})`} opacity={op}>
              <rect x={-38} y={-20} width={76} height={40} rx={6} fill="#22C55E" stroke={INK} strokeWidth={5} />
              <text x={0} y={10} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={26} fill="#FFE359">
                $
              </text>
            </g>
          );
        })}

        {/* Crossed out $2M */}
        <g transform="translate(540, 380)">
          <rect x={-240} y={-65} width={480} height={130} rx={16} fill="#F1F5F9" stroke={INK} strokeWidth={8} />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={48} fill="#64748B">
            EXPECTED: $2M
          </text>
          <line x1={-210} y1={28} x2={210} y2={-28} stroke="#DC2626" strokeWidth={14} strokeLinecap="round" />
        </g>

        {/* Giant $10 MILLION 5X burst */}
        <g transform={`translate(540, 660) scale(${interpolate(burst, [0, 1], [0.4, 1])})`} opacity={burst}>
          <rect x={-340} y={-130} width={680} height={260} rx={26} fill="#16A34A" stroke={INK} strokeWidth={11} />
          <text x={0} y={-15} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={80} fill="#FFE359">
            ${mCount} MILLION
          </text>
          <text x={0} y={78} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={46} fill="#FFFFFF">
            5X THEIR GUESS!
          </text>
        </g>
      </svg>
    );
  }

  if (gag === 'chouinardDeed' || gag === 'chouinardDeedSettled') {
    const settled = gag === 'chouinardDeedSettled';
    const slideOut = settled
      ? -450
      : interpolate(t, [0.4, 1.8], [0, -450], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const deedIn = settled
      ? 1
      : spring({
          frame: Math.max(0, frame - Math.round(1.4 * fps)),
          fps,
          config: { damping: 12, stiffness: 170 },
        });

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Sliding away IPO $$$ briefcase */}
        <g transform={`translate(${540 + slideOut}, 420) rotate(-8)`} opacity={interpolate(t, [1.2, 2.0], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
          <rect x={-170} y={-95} width={340} height={190} rx={18} fill="#78350F" stroke={INK} strokeWidth={9} />
          <rect x={-60} y={-135} width={120} height={45} rx={10} fill="none" stroke={INK} strokeWidth={9} />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={48} fill="#FFE359">
            CASH OUT? NOPE
          </text>
        </g>

        {/* Ownership Deed */}
        <g transform={`translate(540, 560) scale(${interpolate(deedIn, [0, 1], [0.5, 1])})`} opacity={deedIn}>
          <rect x={-300} y={-195} width={600} height={390} rx={20} fill="#FEF3C7" stroke={INK} strokeWidth={10} />
          <text x={0} y={-110} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={44} fill={INK}>
            2022 • PATAGONIA DEED
          </text>
          <line x1={-240} y1={-80} x2={240} y2={-80} stroke={INK} strokeWidth={5} />
          <text x={0} y={-5} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={900} fontSize={40} fill="#15803D">
            100% OWNERSHIP
          </text>
          <text x={0} y={55} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={900} fontSize={36} fill={INK}>
            GIVEN TO TRUST + CLIMATE
          </text>
          <g transform="translate(0, 125) rotate(-4)">
            <rect x={-190} y={-36} width={380} height={72} rx={10} fill="#E03131" stroke={INK} strokeWidth={6} />
            <text x={0} y={13} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={34} fill="#FFFFFF">
              PROFIT -&gt; PLANET
            </text>
          </g>
        </g>
      </svg>
    );
  }

  if (gag === 'earthShareholder') {
    const bob = Math.sin(t * 2.8) * 10;
    const pop = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
    const mYear = Math.round(interpolate(t, [0.3, 1.8], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <g transform={`translate(540, ${470 + bob}) scale(${pop})`}>
          {/* Earth Globe */}
          <circle cx={0} cy={0} r={190} fill="#38BDF8" stroke={INK} strokeWidth={10} />
          <path d="M -90 -110 Q -20 -95 10 -40 Q -40 30 -110 10 Q -150 -50 -90 -110 Z" fill="#22C55E" stroke={INK} strokeWidth={7} />
          <path d="M 45 -60 Q 130 -40 140 50 Q 80 120 20 80 Q 10 0 45 -60 Z" fill="#16A34A" stroke={INK} strokeWidth={7} />
          {/* Crown */}
          <polygon points="-75,-185 -50,-255 0,-215 50,-255 75,-185" fill="#FFE359" stroke={INK} strokeWidth={8} strokeLinejoin="round" />

          {/* ~$100M / YEAR Pill */}
          <g transform="translate(0, 235)">
            <rect x={-325} y={-52} width={650} height={104} rx={18} fill="#15803D" stroke={INK} strokeWidth={8} />
            <text x={0} y={14} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={38} fill="#FFE359">
              ~${mYear}M / YEAR TO EARTH
            </text>
          </g>
        </g>
      </svg>
    );
  }

  if (gag === 'buyNowTrap') {
    const pop = spring({ frame, fps, config: { damping: 12, stiffness: 180 } });
    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <g transform={`translate(540, 480) scale(${pop})`}>
          <rect x={-310} y={-145} width={620} height={290} rx={24} fill="#181313" stroke="#FFE359" strokeWidth={10} />
          <text x={0} y={-40} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={54} fill="#FF5A5A">
            &quot;BUY NOW!&quot; = TRAP?
          </text>
          <text x={0} y={40} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={900} fontSize={36} fill="#FFFFFF">
            HONESTY BUILT A $3B BRAND
          </text>
          <rect x={-130} y={70} width={260} height={54} rx={12} fill="#FFE359" />
          <text x={0} y={108} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={32} fill={INK}>
            PATAGONIA
          </text>
        </g>
      </svg>
    );
  }

  if (gag === 'ctaOutro') {
    const pop = spring({ frame, fps, config: { damping: 11, stiffness: 200 } });
    const bounce = Math.sin(t * 10) * 6;
    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <g transform={`translate(540, 460) scale(${pop})`}>
          <rect x={-340} y={-175} width={680} height={350} rx={28} fill="#181313" stroke="#FFE359" strokeWidth={11} />
          <text x={0} y={-82} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={50} fill="#FFE359">
            GENIUS OR PR STUNT?
          </text>
          <text x={0} y={-18} textAnchor="middle" fontFamily={FONT_HAND} fontWeight={900} fontSize={36} fill="#FFFFFF">
            DROP YOUR TAKE IN THE COMMENTS!
          </text>
          {/* Follow CTA Pill */}
          <g transform={`translate(0, ${82 + bounce})`}>
            <rect x={-300} y={-48} width={600} height={96} rx={48} fill="#E03131" stroke="#FFFFFF" strokeWidth={7} />
            <text x={0} y={12} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={34} fill="#FFFFFF">
              FOLLOW FOR MORE STORIES
            </text>
          </g>
        </g>
      </svg>
    );
  }

  return null;
};
