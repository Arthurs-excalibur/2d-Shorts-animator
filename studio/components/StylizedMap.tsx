import React, { useMemo } from 'react';
import { geoMercator, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import { feature } from 'topojson-client';
import countries50m from 'world-atlas/countries-50m.json';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_DISPLAY, STUDIO_PALETTE } from '../lib/style';
import type { MapConfig } from '../lib/types';

const INK = STUDIO_PALETTE.ink;

type CountryFeature = {
  type: 'Feature';
  id?: string | number;
  properties?: { name?: string };
  geometry: GeoJSON.Geometry;
};

const WORLD_FEATURES = (
  feature(
    countries50m as unknown as Parameters<typeof feature>[0],
    (countries50m as unknown as { objects: { countries: Parameters<typeof feature>[1] } }).objects.countries,
  ) as unknown as { features: CountryFeature[] }
).features;

export const StylizedMap: React.FC<{
  config: MapConfig;
  beatDurationFrames: number;
}> = ({ config, beatDurationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const progress = Math.min(1, frame / Math.max(1, beatDurationFrames));
  const lon = interpolate(progress, [0, 1], [config.centerLon, config.targetLon ?? config.centerLon]);
  const lat = interpolate(progress, [0, 1], [config.centerLat, config.targetLat ?? config.centerLat]);
  const scale = interpolate(progress, [0, 1], [config.scale, config.targetScale ?? config.scale]);

  const width = config.framed ? 920 : 1080;
  const height = config.framed ? 1040 : 1920;

  const { paths, projection } = useMemo(() => {
    const proj = geoMercator()
      .center([lon, lat])
      .scale(scale)
      .translate([width / 2, height / 2]);
    const pathGen = geoPath(proj);
    const items = WORLD_FEATURES.map((f, idx) => {
      const d = pathGen(f as unknown as GeoPermissibleObjects) ?? '';
      return {
        key: `${f.id ?? idx}`,
        id: String(f.id ?? ''),
        name: (f.properties?.name ?? '').toLowerCase(),
        d,
      };
    }).filter((item) => item.d.length > 0);
    return { paths: items, projection: proj };
  }, [lon, lat, scale, width, height]);

  const mapSvg = (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: 'block' }}>
      {/* Ocean base */}
      <rect width={width} height={height} fill={STUDIO_PALETTE.ocean} />
      <circle cx={width * 0.45} cy={height * 0.35} r={width * 0.65} fill="rgba(255,255,255,0.12)" />

      {/* Coastal outer halo matching reference style */}
      <g>
        {paths.map((p) => (
          <path
            key={`halo-${p.key}`}
            d={p.d}
            fill="none"
            stroke="#C7DDEA"
            strokeWidth={18}
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* Base parchment countries + animated territory fills */}
      <g>
        {paths.map((p) => {
          const match = config.highlightCountries?.find((h) => {
            const target = h.id.toLowerCase();
            return p.name === target || p.name.includes(target) || p.id === target;
          });
          let fill = STUDIO_PALETTE.parchment;
          if (match) {
            const active = t >= (match.delaySec ?? 0);
            fill = active ? match.color : STUDIO_PALETTE.parchment;
          }
          return (
            <path
              key={p.key}
              d={p.d}
              fill={fill}
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
          );
        })}
      </g>

      {/* Animated comic arrows */}
      {config.arrows?.map((arrow, idx) => {
        const delayFrames = Math.round((arrow.delaySec ?? 0) * fps);
        const local = frame - delayFrames;
        if (local < 0) return null;
        const p1 = projection(arrow.from);
        const p2 = projection(arrow.to);
        if (!p1 || !p2) return null;
        const mx = (p1[0] + p2[0]) / 2;
        const my = (p1[1] + p2[1]) / 2 - 60;
        const draw = spring({ frame: local, fps, config: { damping: 16, stiffness: 120 } });
        const len = 600;
        const dashOffset = interpolate(draw, [0, 1], [len, 0]);
        const angle = Math.atan2(p2[1] - my, p2[0] - mx) * (180 / Math.PI);
        const arrowColor = arrow.color ?? STUDIO_PALETTE.accentRed;

        return (
          <g key={`arrow-${idx}`}>
            <path
              d={`M ${p1[0]} ${p1[1]} Q ${mx} ${my} ${p2[0]} ${p2[1]}`}
              fill="none"
              stroke={INK}
              strokeWidth={22}
              strokeLinecap="round"
              strokeDasharray={len}
              strokeDashoffset={dashOffset}
            />
            <path
              d={`M ${p1[0]} ${p1[1]} Q ${mx} ${my} ${p2[0]} ${p2[1]}`}
              fill="none"
              stroke={arrowColor}
              strokeWidth={12}
              strokeLinecap="round"
              strokeDasharray={len}
              strokeDashoffset={dashOffset}
            />
            {draw > 0.72 && (
              <polygon
                points="-22,-18 22,0 -22,18"
                fill={arrowColor}
                stroke={INK}
                strokeWidth={5}
                transform={`translate(${p2[0]}, ${p2[1]}) rotate(${angle}) scale(${Math.min(1, (draw - 0.72) * 3.8)})`}
              />
            )}
          </g>
        );
      })}

      {/* Map Pins */}
      {config.pins?.map((pin, idx) => {
        const delayFrames = Math.round((pin.delaySec ?? 0) * fps);
        const local = frame - delayFrames;
        if (local < 0) return null;
        const pt = projection([pin.lon, pin.lat]);
        if (!pt) return null;
        const pop = spring({ frame: local, fps, config: { damping: 10, stiffness: 240 } });
        return (
          <g key={`pin-${idx}`} transform={`translate(${pt[0]}, ${pt[1]}) scale(${pop})`}>
            <circle cx={0} cy={0} r={14} fill={pin.color ?? STUDIO_PALETTE.accentRed} stroke={INK} strokeWidth={5} />
            <rect
              x={-pin.label.length * 10 - 16}
              y={-64}
              width={pin.label.length * 20 + 32}
              height={42}
              rx={10}
              fill="#FFF9EE"
              stroke={INK}
              strokeWidth={5}
            />
            <text
              x={0}
              y={-35}
              textAnchor="middle"
              fontFamily={FONT_DISPLAY}
              fontWeight={900}
              fontSize={24}
              fill={INK}
            >
              {pin.label}
            </text>
          </g>
        );
      })}
    </svg>
  );

  if (!config.framed) {
    return <div style={{ position: 'absolute', inset: 0 }}>{mapSvg}</div>;
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '44%',
        transform: 'translate(-50%, -50%)',
        padding: 16,
        background: '#7C5D43',
        border: `8px solid ${INK}`,
        borderRadius: 12,
        boxShadow: '0 22px 44px rgba(0,0,0,0.45)',
      }}
    >
      <div style={{ border: `6px solid ${INK}`, overflow: 'hidden', borderRadius: 4 }}>
        {mapSvg}
      </div>
    </div>
  );
};
