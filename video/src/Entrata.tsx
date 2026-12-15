import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

// Entrata comune a tutti i video (0,8 s). Non ritarda niente: voce e prima scena partono dal fotogramma 0,
// l'entrata sta SOPRA la prima scena. Un foglio di carta con linee di velocità e un "oblò" a fumetto
// al centro: nel primo fotogramma si vede già la scena dentro l'oblò, poi l'oblò esplode a tutto schermo.
const PAPER = '#F4E7C9';
const INK = '#1B1712';
export const ENTRATA_S = 0.8;

export const Entrata: React.FC<{accent: string; accent2: string}> = ({accent, accent2}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const end = ENTRATA_S * fps;
  if (frame >= end) return null;
  const t = frame / end;
  // oblò: piccolo "respiro" (si stringe un attimo), poi si apre veloce oltre i bordi
  const r = interpolate(t, [0, 0.12, 1], [340, 310, 1500], {
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.45, 0, 0.6, 0.35),
  });
  const cx = 540, cy = 860;
  const spin = interpolate(t, [0, 1], [0, 24]);
  const wobble = Math.sin(frame * 1.7) * 6;
  // linee di velocità che puntano al centro, scorrono verso l'oblò
  const lines = Array.from({length: 34}, (_, i) => {
    const a = (i / 34) * Math.PI * 2 + (spin * Math.PI) / 180 + (i % 2) * 0.05;
    const flow = ((frame * 0.09 + (i * 0.37) % 1) % 1);
    const r0 = r + 40 + 240 * (1 - flow) + (i % 3) * 30;
    const r1 = r0 + 260 + (i % 4) * 90;
    return {a, r0, r1, w: 6 + (i % 3) * 5};
  });
  // stelline a fumetto che schizzano via dall'oblò
  const stars = [0.15, 0.9, 1.75, 2.6, 3.5, 4.4, 5.3].map((a, i) => {
    const d = r + 50 + interpolate(t, [0, 1], [0, 380 + i * 30]);
    return {x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 1.05, s: 1 - t * 0.6, rot: frame * 9 + i * 40, c: i % 2 ? accent : accent2};
  });
  const paperOp = interpolate(t, [0.8, 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const star = (s: number) => {
    const p: string[] = [];
    for (let k = 0; k < 10; k++) {
      const rr = k % 2 ? 20 * s : 48 * s;
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
      p.push(`${Math.cos(a) * rr},${Math.sin(a) * rr}`);
    }
    return p.join(' ');
  };
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', opacity: paperOp}}>
        <defs>
          <mask id="oblo">
            <rect width="1080" height="1920" fill="white" />
            <ellipse cx={cx} cy={cy} rx={r} ry={r * 1.05 + wobble} fill="black" />
          </mask>
          <pattern id="retino" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
            <circle cx="11" cy="11" r="3.2" fill={accent} opacity="0.35" />
          </pattern>
        </defs>
        <g mask="url(#oblo)">
          <rect width="1080" height="1920" fill={PAPER} />
          <rect width="1080" height="1920" fill="url(#retino)" />
          {lines.map((l, i) => (
            <line key={i} x1={cx + Math.cos(l.a) * l.r0} y1={cy + Math.sin(l.a) * l.r0 * 1.05}
              x2={cx + Math.cos(l.a) * l.r1} y2={cy + Math.sin(l.a) * l.r1 * 1.05}
              stroke={INK} strokeWidth={l.w} strokeLinecap="round" />
          ))}
        </g>
        {/* bordo dell'oblò: doppio contorno a pennarello */}
        <ellipse cx={cx} cy={cy} rx={r + 14} ry={r * 1.05 + wobble + 14} fill="none" stroke={accent} strokeWidth={14} />
        <ellipse cx={cx} cy={cy} rx={r} ry={r * 1.05 + wobble} fill="none" stroke={INK} strokeWidth={16} />
        {stars.map((s, i) => (
          <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.rot})`}>
            <polygon points={star(s.s)} fill={s.c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
