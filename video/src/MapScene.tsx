import React, {useEffect, useMemo, useState} from 'react';
import {geoMercator, geoPath, geoInterpolate, geoContains} from 'd3-geo';
import {
  AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from 'remotion';
import type {Segment, Theme} from './Short';

const W = 1080;
const H = 1920;

type Feature = {type: 'Feature'; properties: {n: string; lx: number; ly: number}; geometry: any};
let cache: Promise<Feature[]> | null = null;

const useCountries = (file: string): Feature[] | null => {
  const [data, setData] = useState<Feature[] | null>(null);
  const [handle] = useState(() => delayRender('countries'));
  useEffect(() => {
    if (!cache) cache = fetch(staticFile(file)).then((r) => r.json()).then((j) => j.features);
    cache.then((f) => { setData(f); continueRender(handle); }).catch(() => continueRender(handle));
  }, [file, handle]);
  return data;
};

const DEG = Math.PI / 180;

// Proiezione di Mercatore centrata su (lon, lat) con `span` gradi visibili in larghezza;
// il punto centrale sta a `cy` pixel dall'alto (la parte bassa resta per i sottotitoli).
const projection = (lon: number, lat: number, span: number, cy: number) =>
  geoMercator().center([lon, lat]).scale(W / (span * DEG)).translate([W / 2, cy]).clipExtent([[-20, -20], [W + 20, H + 20]]);

const World: React.FC<{
  features: Feature[]; lon: number; lat: number; span: number; cy: number; theme: Theme;
  highlight: string[]; hlAmount: number;
}> = ({features, lon, lat, span, cy, theme, highlight, hlAmount}) => {
  const proj = projection(lon, lat, span, cy);
  const path = geoPath(proj);
  const step = span > 40 ? 10 : span > 12 ? 5 : 1;
  const grid: string[] = [];
  for (let g = Math.floor((lon - span) / step) * step; g <= lon + span; g += step) {
    const [x] = proj([g, lat]) as [number, number];
    grid.push(`M${x},0V${H}`);
  }
  for (let g = Math.floor((lat - span * 1.6) / step) * step; g <= lat + span * 1.6; g += step) {
    if (Math.abs(g) > 80) continue;
    const [, y] = proj([lon, g]) as [number, number];
    grid.push(`M0,${y}H${W}`);
  }
  const labelSize = span > 30 ? 30 : 40;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <radialGradient id="sea" cx="50%" cy={`${(cy / H) * 100}%`} r="75%">
          <stop offset="0%" stopColor={theme.sea} stopOpacity={1} style={{filter: 'brightness(1.6)'}} />
          <stop offset="100%" stopColor={theme.sea} />
        </radialGradient>
        <filter id="landShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="10" dy="16" stdDeviation="12" floodColor="#000" floodOpacity="0.5" />
        </filter>
        <filter id="glow"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      <rect width={W} height={H} fill={theme.sea} />
      <rect width={W} height={H} fill="white" opacity={0.05} />
      <path d={grid.join('')} stroke="white" strokeOpacity={0.06} strokeWidth={1.5} fill="none" />
      <g filter="url(#landShadow)">
        {features.map((f, i) => <path key={i} d={path(f) || ''} fill={theme.land} />)}
      </g>
      {features.filter((f) => highlight.includes(f.properties.n)).map((f, i) => (
        <g key={`h${i}`}>
          <path d={path(f) || ''} fill={theme.gold} opacity={0.55 * hlAmount} filter="url(#glow)" />
          <path d={path(f) || ''} fill={theme.gold} opacity={hlAmount} />
        </g>
      ))}
      {features.map((f, i) => (
        <path key={`b${i}`} d={path(f) || ''} fill="none"
          stroke={highlight.includes(f.properties.n) ? theme.ink : theme.landEdge}
          strokeWidth={highlight.includes(f.properties.n) ? 4 : 1.6} strokeLinejoin="round" />
      ))}
      {features.map((f, i) => {
        if (highlight.includes(f.properties.n) || f.properties.lx == null) return null;
        const b = path.bounds(f);
        if (b[1][0] - b[0][0] < 200) return null;
        const p = proj([f.properties.lx, f.properties.ly]);
        if (!p || p[0] < 60 || p[0] > W - 60 || p[1] < 60 || p[1] > H * 0.58) return null;
        return (
          <text key={`l${i}`} x={p[0]} y={p[1]} textAnchor="middle" fontSize={labelSize} fontWeight={800}
            fill={theme.landEdge} letterSpacing={3}>{f.properties.n.toUpperCase()}</text>
        );
      })}
    </svg>
  );
};

const Pin: React.FC<{x: number; y: number; drop: number; color: string}> = ({x, y, drop, color}) => {
  const yy = y - (1 - drop) * 300;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <ellipse cx={x} cy={y + 4} rx={26 * drop} ry={8 * drop} fill="black" opacity={0.45} />
      <g transform={`translate(${x},${yy})`} opacity={Math.min(1, drop * 3)}>
        <path d="M0,0 C-10,-26 -38,-46 -38,-78 A38,38 0 1 1 38,-78 C38,-46 10,-26 0,0Z" fill={color} />
        <circle cx={0} cy={-78} r={15} fill="white" />
      </g>
    </svg>
  );
};

const Pill: React.FC<{x: number; y: number; text: string; theme: Theme; p: number}> = ({x, y, text, theme, p}) => (
  <div style={{
    position: 'absolute', left: Math.max(30, Math.min(W - 30, x)), top: y, transform: `translate(-50%, 0) scale(${0.6 + 0.4 * p})`,
    opacity: p, background: theme.bg, border: `5px solid ${theme.gold}`, borderRadius: 28, padding: '10px 30px',
    color: theme.ink, fontSize: 60, fontWeight: 800, letterSpacing: 2, whiteSpace: 'nowrap',
    boxShadow: '0 10px 24px rgba(0,0,0,0.45)',
  }}>{text}</div>
);

export const PhotoCard: React.FC<{src: string; caption?: string; p: number; top: number; width: number}> = ({src, caption, p, top, width}) => (
  <div style={{
    position: 'absolute', left: '50%', top, width, transform: `translate(-50%, 0) scale(${p}) rotate(${-3 + 3 * (1 - p)}deg)`,
    background: '#FAF7F0', padding: 16, paddingBottom: caption ? 70 : 16, borderRadius: 6,
    boxShadow: '0 24px 50px rgba(0,0,0,0.55)', opacity: Math.min(1, p * 2),
  }}>
    <Img src={staticFile(src)} style={{width: '100%', maxHeight: 640, objectFit: 'cover', display: 'block'}} />
    {caption ? <div style={{position: 'absolute', bottom: 14, left: 0, right: 0, textAlign: 'center', fontSize: 36, fontWeight: 800, color: '#2A2420'}}>{caption}</div> : null}
  </div>
);

export const MapScene: React.FC<{seg: Segment; theme: Theme; countries: string}> = ({seg, theme, countries}) => {
  const features = useCountries(countries);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = (seg.end - seg.start) * fps;
  const country = useMemo(() => features?.find((f) => geoContains(f as any, [seg.lon, seg.lat]))?.properties.n, [features, seg.lon, seg.lat]);
  if (!features) return null;
  const s0 = seg.spanStart ?? 70;
  const s1 = seg.spanEnd ?? (seg.photo ? 12 : 9);
  const zp = interpolate(frame, [0, dur * 0.6], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const span = s0 * Math.pow(s1 / s0, zp);
  const drift = 0.02 * span * Math.sin(frame / fps * 0.6);
  const cy = seg.photo ? 1000 : 820;
  // la camera parte un po' spostata e arriva sul luogo
  const lon = seg.lon + (1 - zp) * span * 0.15 + drift;
  const lat = seg.lat - (1 - zp) * span * 0.05;
  const proj = projection(lon, lat, span, cy);
  const [px, py] = proj([seg.lon, seg.lat]) as [number, number];
  const tPin = dur * 0.45;
  const drop = spring({frame: frame - tPin, fps, config: {damping: 11, stiffness: 140}});
  const pill = spring({frame: frame - tPin - 8, fps, config: {damping: 14}});
  const photoP = spring({frame: frame - dur * 0.5, fps, config: {damping: 12, stiffness: 120}});
  const hl = interpolate(frame, [dur * 0.25, dur * 0.45], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <World features={features} lon={lon} lat={lat} span={span} cy={cy} theme={theme} highlight={country ? [country] : []} hlAmount={hl} />
      {frame >= tPin ? <Pin x={px} y={py} drop={drop} color={theme.red} /> : null}
      {seg.label ? <Pill x={px} y={py + 30} text={seg.label} theme={theme} p={frame >= tPin + 8 ? pill : 0} /> : null}
      {seg.photo ? <PhotoCard src={seg.photo} caption={seg.caption} p={frame >= dur * 0.5 ? photoP : 0} top={150} width={600} /> : null}
    </AbsoluteFill>
  );
};

export const RouteScene: React.FC<{seg: Segment; theme: Theme; countries: string}> = ({seg, theme, countries}) => {
  const features = useCountries(countries);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!features) return null;
  const dur = (seg.end - seg.start) * fps;
  const a = seg.a, b = seg.b;
  const lon0 = (a.lon + b.lon) / 2, lat0 = (a.lat + b.lat) / 2;
  const base = Math.max(Math.abs(a.lon - b.lon) * 1.5, Math.abs(a.lat - b.lat) * 1.2, 10);
  const span = base * (1.1 - 0.1 * interpolate(frame, [0, dur], [0, 1]));
  const cy = 820;
  const proj = projection(lon0, lat0, span, cy);
  const path = geoPath(proj);
  const interp = geoInterpolate([a.lon, a.lat], [b.lon, b.lat]);
  const prog = interpolate(frame, [dur * 0.15, dur * 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  const pts = Array.from({length: 60}, (_, i) => interp((i / 59) * Math.max(prog, 0.001)));
  const line = path({type: 'LineString', coordinates: pts} as any) || '';
  const head = proj(interp(Math.max(prog, 0.001))) as [number, number];
  const pa = proj([a.lon, a.lat]) as [number, number];
  const pb = proj([b.lon, b.lat]) as [number, number];
  const names = [features.find((f) => geoContains(f as any, [a.lon, a.lat]))?.properties.n,
    features.find((f) => geoContains(f as any, [b.lon, b.lat]))?.properties.n].filter(Boolean) as string[];
  const endP = spring({frame: frame - dur * 0.8, fps, config: {damping: 11}});
  return (
    <AbsoluteFill>
      <World features={features} lon={lon0} lat={lat0} span={span} cy={cy} theme={theme} highlight={names} hlAmount={1} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <path d={line} stroke={theme.red} strokeWidth={10} fill="none" strokeDasharray="26 14" strokeLinecap="round" />
        {prog > 0 && prog < 1 ? <circle cx={head[0]} cy={head[1]} r={18} fill={theme.ink} stroke={theme.red} strokeWidth={6} /> : null}
      </svg>
      <Pin x={pa[0]} y={pa[1]} drop={spring({frame, fps, config: {damping: 11}})} color={theme.red} />
      <Pill x={pa[0]} y={pa[1] + 30} text={a.label} theme={theme} p={1} />
      {frame >= dur * 0.8 ? <Pin x={pb[0]} y={pb[1]} drop={endP} color={theme.red} /> : null}
      {frame >= dur * 0.8 ? <Pill x={pb[0]} y={pb[1] + 30} text={b.label} theme={theme} p={endP} /> : null}
    </AbsoluteFill>
  );
};
