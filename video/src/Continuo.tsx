// Animazioni CONTINUE (Gio 14/12 notte: "un'animazione adattata all'idea per tutto il video, più fluida").
// Un solo componente resta sullo schermo per tutto il video: niente tagli tra le scene, la camera si muove con
// molle da un'inquadratura all'altra e ogni frase aggiunge o toglie un pezzo allo stesso mondo.
// Short.tsx unisce i segmenti consecutivi dello stesso tipo continuo e passa al componente tutte le tappe
// (keys: start/end assoluti + stage), così ogni grandezza (colore, camera, anno) passa morbida da una tappa all'altra.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Segment, Theme} from './Short';

const W = 1080;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const pa = hex(a), pb = hex(b), k = Math.max(0, Math.min(1, t));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
const rnd = (i: number, s = 1) => (((Math.sin(i * 12.9898 * s + 78.233) * 43758.5453) % 1) + 1) % 1;

export type ContinuousProps = {keys: Segment[]; theme: Theme; t0: number};

// Stato di una tappa -> valore numerico che si sposta morbido quando cambia la tappa.
// p = quanto siamo dentro la tappa corrente (secondi), dur = transizione.
const useStageClock = (keys: Segment[], t0: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = t0 + frame / fps;
  let k = 0;
  for (let i = 0; i < keys.length; i++) if (t >= keys[i].start - 0.05) k = i;
  const cur = keys[k];
  const local = t - cur.start; // secondi da inizio tappa
  const len = Math.max(0.5, cur.end - cur.start);
  // valore che va dal valore della tappa precedente a quello attuale in `tr` secondi
  const blend = <T,>(get: (s: Segment, i: number) => number, tr = 1.1, ease = Easing.inOut(Easing.cubic)) => {
    const a = k > 0 ? get(keys[k - 1], k - 1) : get(cur, k);
    const b = get(cur, k);
    return a + (b - a) * interpolate(local, [0, tr], [0, 1], {...clamp, easing: ease});
  };
  const sp = (delay = 0, cfg: any = {damping: 14, stiffness: 120}) =>
    spring({frame: Math.round((local - delay) * fps), fps, config: cfg});
  return {t, k, cur, local, len, blend, sp, frame, fps};
};

// ------------------------------------------------------------------ STATUA DELLA LIBERTÀ, tutta la storia
// stage: 0 inaugurazione 1886 (rame lucido, fuochi) · 1 le 300 lastre · 2 pioggia, sale, fumo di carbone ·
// 3 diventa bruna · 4 secchio di vernice 1906 · 5 la protesta · 6 la domanda (buio) · 7 lente: la patina è uno scudo ·
// 8 tutta verde, 1920 · 9 "armatura": sotto c'è ancora il rame (chiude in loop col primo fotogramma).
const COPPER = '#E0904E', COPPER_HI = '#FFC58A', BROWN = '#5E3A26', VERD = '#5FA98C', VERD_HI = '#9AD9BE';
const GREEN_AT = [0, 0.02, 0.14, 0.34, 0.5, 0.6, 0.66, 0.82, 1, 1];
const YEAR_AT = [1886, 1886, 1890, 1900, 1906, 1906, 1906, 1910, 1920, 2026];
// camera: centro (in coordinate della statua) e zoom
const CAM: [number, number, number][] = [
  [540, 640, 0.86], [548, 760, 1.65], [540, 700, 0.8], [540, 470, 1.45], [600, 660, 0.9],
  [540, 720, 0.84], [540, 560, 1.05], [520, 700, 1.0], [540, 640, 0.86], [540, 640, 0.86],
];
const SKY_TOP = ['#1A1430', '#1A1D34', '#2A333D', '#2C3236', '#30363B', '#2E3236', '#0B0D12', '#33485A', '#3D6286', '#1A1430'];
const SKY_BOT = ['#C2654A', '#7A5260', '#5E6B72', '#6B6862', '#6E716F', '#5D5F60', '#1A1C22', '#7FA0B0', '#D8C39A', '#C2654A'];
const RAIN_AT = [0, 0, 1, 0.8, 0.35, 0.2, 0, 0.6, 0, 0];

const colorAt = (g: number) => (g < 0.34 ? mix(COPPER, BROWN, g / 0.34) : mix(BROWN, VERD, (g - 0.34) / 0.66));

const BODY = 'M430 985 C446 860 452 730 466 610 L486 528 C500 512 580 512 594 528 L614 610 C628 730 636 860 650 985 Z';
const SPOTS = Array.from({length: 170}, (_, i) => ({x: 410 + 270 * rnd(i, 1.3), y: 110 + 880 * rnd(i, 2.1), k: rnd(i, 3.7)}));

const Shapes: React.FC = () => (
  <>
    <path d={BODY} />
    <circle cx={540} cy={470} r={40} />
    <rect x={526} y={498} width={28} height={30} />
    <polygon points="498,540 530,524 490,300 456,310" />
    <polygon points="586,540 600,560 650,585 640,600 592,590" />
    <polygon points="575,560 650,578 634,705 560,688" />
    <rect x={460} y={238} width={18} height={66} />
    <polygon points="446,240 492,240 484,214 454,214" />
    {Array.from({length: 7}).map((_, i) => {
      const a = (-160 + i * (140 / 6)) * Math.PI / 180;
      const cx = 540 + 36 * Math.cos(a), cy = 462 + 36 * Math.sin(a);
      const tx = 540 + 100 * Math.cos(a), ty = 462 + 100 * Math.sin(a);
      const nx = -Math.sin(a) * 10, ny = Math.cos(a) * 10;
      return <polygon key={i} points={`${cx + nx},${cy + ny} ${cx - nx},${cy - ny} ${tx},${ty}`} />;
    })}
  </>
);

const Chip: React.FC<{text: string; x: number; y: number; s: number; color?: string; size?: number; rot?: number}> = ({text, x, y, s, color = '#F5E9D2', size = 54, rot = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.4 + 0.6 * s}) rotate(${rot}deg)`, opacity: Math.min(1, s * 1.4),
    padding: '14px 30px', borderRadius: 18, background: 'rgba(12,14,18,0.82)', border: `4px solid ${color}`, color, fontFamily: 'Anton',
    fontSize: size, letterSpacing: 2, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}>{text}</div>
);

export const LibertyStory: React.FC<ContinuousProps> = ({keys, theme, t0}) => {
  const c = useStageClock(keys, t0);
  const {frame, k, local, len, sp} = c;
  const st = (s: Segment) => Math.max(0, Math.min(9, s.stage ?? 0));
  const stage = st(c.cur);
  const total = keys[keys.length - 1].end - keys[0].start;

  // --- grandezze continue
  const gPrev = k > 0 ? GREEN_AT[st(keys[k - 1])] : GREEN_AT[stage];
  const g = gPrev + (GREEN_AT[stage] - gPrev) * interpolate(local, [0.1, Math.max(0.6, len * 0.85)], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const camX = c.blend((s) => CAM[st(s)][0], 1.3), camY = c.blend((s) => CAM[st(s)][1], 1.3), zoom = c.blend((s) => CAM[st(s)][2], 1.3);
  const year = c.blend((s) => YEAR_AT[st(s)], Math.max(0.8, len * 0.7), Easing.out(Easing.cubic));
  const rain = c.blend((s) => RAIN_AT[st(s)], 1.0);
  const skyK = interpolate(local, [0, 1.2], [0, 1], clamp);
  const prevSt = k > 0 ? st(keys[k - 1]) : stage;
  const skyTop = mix(SKY_TOP[prevSt], SKY_TOP[stage], skyK), skyBot = mix(SKY_BOT[prevSt], SKY_BOT[stage], skyK);
  const body = colorAt(g);
  const spread = Math.max(0, (g - 0.3) / 0.7);
  const drift = Math.sin(frame / 90) * 6; // respiro della camera: mai fermo del tutto
  const camT = `translate(540 ${770 + drift}) scale(${zoom}) translate(${-camX} ${-camY})`;
  const flick = 1 + 0.08 * Math.sin(frame / 2.3) + 0.05 * Math.sin(frame / 1.3);
  const on = (s: number) => (stage === s ? 1 : 0);
  const fade = (s: number, a = 0.15) => (stage === s ? interpolate(local, [0, 0.35], [0, 1], clamp) * interpolate(local, [len - a, len + 0.3], [1, 0], clamp) : 0);
  const glow = stage === 0 || stage === 9 ? 1 : 0;
  const shine = Math.max(0, 1 - g / 0.2);
  const sweep = ((frame % 80) / 80) * 900 - 250;

  // --- secchio di vernice (4) che vola via alla protesta (5)
  const bucketIn = stage === 4 ? sp(0.3, {damping: 11, stiffness: 90}) : stage === 5 ? 1 : 0;
  const bucketOut = stage === 5 ? sp(0.9, {damping: 20, stiffness: 60}) : 0;
  // --- lente (7)
  const lens = stage === 7 ? sp(0.2, {damping: 13, stiffness: 110}) * interpolate(local, [len - 0.35, len + 0.1], [1, 0], clamp) : 0;
  // --- armatura (9): sotto il verde riappare il rame, come al primo fotogramma
  const reveal = stage === 9 ? interpolate(local, [len * 0.45, len * 0.95], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)}) : 0;

  return (
    <AbsoluteFill style={{background: `linear-gradient(${skyTop} 0%, ${skyBot} 72%)`, overflow: 'hidden'}}>
      {/* sole / luna basso dietro la statua */}
      <div style={{position: 'absolute', left: 540 - 300, top: 760 - 300 + drift, width: 600, height: 600, borderRadius: 300,
        background: `radial-gradient(circle, ${mix('#FFD9A0', '#CFE7FF', g)}55 0%, rgba(0,0,0,0) 70%)`, opacity: 1 - rain * 0.7}} />
      {/* skyline lontano di Manhattan */}
      <svg width={W} height={1920} style={{position: 'absolute', top: 0}}>
        {Array.from({length: 26}).map((_, i) => {
          const h = 40 + 120 * rnd(i, 5.1) + (i > 14 && i < 20 ? 60 : 0);
          return <rect key={i} x={i * 44 - 10} y={1238 - h} width={40} height={h} fill={mix(skyBot, '#000000', 0.55)} opacity={0.7} />;
        })}
      </svg>
      {/* nuvole */}
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{position: 'absolute', top: 280 + i * 150, left: ((frame * (0.5 + i * 0.25) + i * 380) % 1700) - 450, width: 560, height: 100,
          borderRadius: 60, background: `rgba(255,255,255,${0.05 + 0.08 * rain})`, filter: 'blur(16px)'}} />
      ))}
      {/* fuochi d'artificio dell'inaugurazione (0) */}
      {stage === 0 ? [0, 1, 2, 3, 4].map((i) => {
        const t = local - 0.25 - i * 0.55;
        if (t < 0 || t > 1.4) return null;
        const x = [210, 860, 330, 760, 540][i], y = [430, 360, 290, 520, 250][i];
        const r = interpolate(t, [0, 0.9], [0, 170], {...clamp, easing: Easing.out(Easing.cubic)});
        const o = interpolate(t, [0.5, 1.4], [1, 0], clamp);
        const col = ['#FFD27A', '#FF8A5B', '#F5E9D2', '#FFB347', '#FFE6A8'][i];
        return (
          <svg key={i} width={W} height={1920} style={{position: 'absolute', top: 0, opacity: o}}>
            {Array.from({length: 18}).map((_, j) => {
              const a = (j / 18) * Math.PI * 2;
              return <line key={j} x1={x + Math.cos(a) * r * 0.55} y1={y + Math.sin(a) * r * 0.55 + t * 30} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r + t * 40}
                stroke={col} strokeWidth={6} strokeLinecap="round" />;
            })}
          </svg>
        );
      }) : null}

      {/* LA STATUA, sempre la stessa: cambia solo colore, camera e ciò che le succede intorno */}
      <svg width={W} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', top: 0}}>
        <defs>
          <clipPath id="lib2"><Shapes /></clipPath>
          <filter id="soft2"><feGaussianBlur stdDeviation="5" /></filter>
          <linearGradient id="libshade2" x1="0" x2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0.4" />
            <stop offset="0.42" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="1" stopColor="#000" stopOpacity="0.5" />
          </linearGradient>
          <radialGradient id="flame2"><stop offset="0" stopColor="#FFF2C0" /><stop offset="1" stopColor="#F2A030" /></radialGradient>
        </defs>
        <g transform={camT}>
          {/* isola e piedistallo a stella */}
          <polygon points="250,1235 830,1235 900,1300 180,1300" fill="#3C3A35" />
          <polygon points="420,1000 660,1000 690,1190 390,1190" fill="#8E8576" />
          <rect x={380} y={985} width={320} height={22} fill="#A39A88" />
          <rect x={340} y={1185} width={400} height={50} fill="#7A7264" />
          {Array.from({length: 4}).map((_, i) => <rect key={i} x={440 + i * 56} y={1040} width={30} height={100} fill="#6F675A" opacity={0.6} />)}
          {/* fiaccola */}
          <ellipse cx={469} cy={190} rx={70 * flick} ry={80 * flick} fill="#FFD27A" opacity={0.22 + 0.15 * glow} />
          <path d={`M469 ${118 - 16 * flick} C503 170 497 206 469 215 C441 206 435 170 469 ${118 - 16 * flick} Z`} fill="url(#flame2)" />
          <g clipPath="url(#lib2)">
            <rect x={380} y={100} width={320} height={900} fill={body} />
            {/* macchie di verderame che si allargano */}
            {SPOTS.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={Math.max(0, spread * 1.35 - s.k * 0.7) * 72} fill={i % 3 ? VERD : '#4C9479'} opacity={0.88} filter="url(#soft2)" />
            ))}
            {/* striature scure del primo ossido */}
            {g > 0.08 && g < 0.75 ? Array.from({length: 14}).map((_, i) => (
              <rect key={i} x={420 + i * 18} y={100} width={7} height={900} fill="#2A1A10" opacity={0.18 * Math.sin(Math.PI * Math.min(1, g / 0.75))} />
            )) : null}
            {/* pieghe della veste */}
            {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${470 + i * 26} 600 C ${468 + i * 27} 760 ${462 + i * 30} 880 ${452 + i * 34} 985`} stroke="#000" strokeOpacity={0.2} strokeWidth={6} fill="none" />)}
            {/* le 300 lastre (1): griglia che si disegna, con i rivetti */}
            {stage <= 2 ? (() => {
              const d = stage === 1 ? interpolate(local, [0.2, 1.6], [0, 1], clamp) : stage === 2 ? interpolate(local, [0, 0.8], [1, 0], clamp) : 0;
              return (
                <g opacity={d}>
                  {Array.from({length: 22}).map((_, i) => <line key={'h' + i} x1={380} x2={380 + 320 * d} y1={130 + i * 40} y2={130 + i * 40} stroke="#3A2010" strokeWidth={3} />)}
                  {Array.from({length: 8}).map((_, i) => <line key={'v' + i} y1={100} y2={100 + 900 * d} x1={420 + i * 34 + (i % 2) * 6} x2={420 + i * 34} stroke="#3A2010" strokeWidth={3} />)}
                  {Array.from({length: 60}).map((_, i) => <circle key={'r' + i} cx={420 + (i % 8) * 34} cy={150 + Math.floor(i / 8) * 120} r={3.5} fill={COPPER_HI} opacity={d} />)}
                </g>
              );
            })() : null}
            {/* (9) sotto il verde c'è ancora il rame: una fascia che lo scopre e poi lo lascia lucido come all'inizio */}
            {reveal > 0 ? <rect x={380} y={1000 - 900 * reveal} width={320} height={900 * reveal} fill={COPPER} opacity={0.96} /> : null}
            <rect x={380} y={100} width={320} height={900} fill="url(#libshade2)" />
            <rect x={sweep} y={100} width={70} height={900} fill="#FFF3D8" opacity={0.55 * Math.max(shine, reveal)} transform="skewX(-15)" />
          </g>
        </g>
      </svg>

      {/* fumo di carbone dei piroscafi (2-5) che passa davanti */}
      {[2, 3, 4, 5].includes(stage) || (stage === 6 && local < 0.6) ? (
        <svg width={W} height={1920} style={{position: 'absolute', top: 0}}>
          {(() => {
            const sx = ((c.t - keys[0].start) * 70) % 1500 - 300;
            const o = stage === 2 ? interpolate(local, [0, 0.6], [0, 1], clamp) : stage === 6 ? 1 - local / 0.6 : 0.7;
            return (
              <g opacity={o}>
                {/* piroscafo */}
                <rect x={sx} y={1268} width={230} height={38} rx={10} fill="#1C1A18" />
                <rect x={sx + 60} y={1238} width={110} height={32} fill="#2A2724" />
                <rect x={sx + 120} y={1176} width={26} height={64} fill="#7A2A1E" />
                {Array.from({length: 9}).map((_, i) => {
                  const a = ((frame * 0.9 + i * 22) % 200) / 200;
                  return <circle key={i} cx={sx + 133 - a * 420} cy={1170 - a * 520} r={24 + a * 110} fill="#2B2B2D" opacity={0.42 * (1 - a)} />;
                })}
              </g>
            );
          })()}
        </svg>
      ) : null}

      {/* pioggia e salsedine */}
      {rain > 0.02 ? Array.from({length: 70}).map((_, i) => {
        const x = (i * 131 + frame * 6) % W, y = ((i * 211 + frame * 34) % 1500) - 100;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 3, height: 50, background: 'rgba(205,228,240,0.38)', transform: 'rotate(14deg)', opacity: rain}} />;
      }) : null}

      {/* acqua del porto */}
      <div style={{position: 'absolute', top: 1300, left: 0, width: W, height: 700, background: `linear-gradient(${mix(skyBot, '#10202A', 0.6)}, #0B151C)`}} />
      {Array.from({length: 9}).map((_, i) => (
        <div key={i} style={{position: 'absolute', top: 1312 + i * 28, left: -100 + 34 * Math.sin(frame / 12 + i), width: W + 200, height: 3, background: `rgba(255,255,255,${0.07 + 0.05 * (1 - rain)})`}} />
      ))}
      {/* riflesso della statua nell'acqua */}
      <div style={{position: 'absolute', left: 470, top: 1320, width: 140, height: 260, background: `linear-gradient(${body}66, rgba(0,0,0,0))`, filter: 'blur(8px)', transform: `skewX(${Math.sin(frame / 15) * 3}deg)`}} />

      {/* (1) le lastre: quante e quanto sottili */}
      {stage === 1 ? (
        <>
          <Chip text={c.cur.title || '300 LASTRE'} x={820} y={430} s={sp(0.5)} color={COPPER_HI} size={70} />
          <div style={{position: 'absolute', left: 700, top: 560, opacity: sp(1.1), transform: `scale(${0.6 + 0.4 * sp(1.1)})`}}>
            {[0, 1].map((i) => <div key={i} style={{width: 170, height: 30, borderRadius: '50%', background: `linear-gradient(${COPPER_HI}, #9A5A2A)`, border: '3px solid #5A3418', marginTop: i ? -16 : 0}} />)}
            <div style={{fontFamily: 'Anton', fontSize: 46, color: '#F5E9D2', marginTop: 10, textShadow: '0 4px 12px #000'}}>= 2,4 MM</div>
          </div>
        </>
      ) : null}
      {/* (2) cosa la attacca */}
      {stage === 2 ? ['PIOGGIA', 'SALE', 'CARBONE'].map((w, i) => (
        <Chip key={w} text={w} x={[230, 850, 250][i]} y={[470, 620, 780][i]} s={sp(0.25 + i * 0.55)} color="#BFD8E6" rot={[-4, 3, -2][i]} />
      )) : null}
      {/* (3) sembra rovinata */}
      {stage === 3 ? <Chip text={c.cur.title || 'SEMBRA ROVINATA'} x={540} y={980} s={sp(0.6)} color="#D9A066" rot={-3} /> : null}

      {/* (4-5) il secchio di vernice e il prezzo */}
      {bucketIn > 0 && bucketOut < 0.99 ? (
        <div style={{position: 'absolute', left: 760 + (1 - bucketIn) * 500 + bucketOut * 600, top: 520 - bucketOut * 500,
          transform: `rotate(${-18 + 18 * bucketIn + bucketOut * 140}deg)`, opacity: 1 - bucketOut}}>
          <svg width={260} height={300}>
            <path d="M40 60 Q130 -20 220 60" stroke="#555" strokeWidth={8} fill="none" />
            <polygon points="40,60 220,60 200,250 60,250" fill="#9AA3A8" stroke="#4A5156" strokeWidth={6} />
            <ellipse cx={130} cy={60} rx={90} ry={22} fill={COPPER} stroke="#4A5156" strokeWidth={6} />
            <path d="M60 70 Q70 150 64 190 Q74 196 78 150 Q84 110 90 72 Z" fill={COPPER} />
            <rect x={70} y={120} width={120} height={70} rx={8} fill="#F5E9D2" />
            <text x={130} y={168} textAnchor="middle" fontFamily="Anton" fontSize={40} fill="#2A2A2A">PAINT</text>
          </svg>
        </div>
      ) : null}
      {stage === 4 ? <Chip text={c.cur.title || '$ 62.000'} x={300} y={500} s={sp(1.0)} color="#7EE08A" size={78} rot={-5} /> : null}
      {/* (5) la protesta: cartelli che salgono dal basso */}
      {stage === 5 ? [0, 1, 2, 3, 4].map((i) => {
        const s = sp(0.1 + i * 0.18, {damping: 10, stiffness: 140});
        const x = [150, 270, 930, 800, 880][i];
        const y0 = [560, 860, 900, 1000, 230][i];
        const txt = ['NO!', 'GIÙ LE MANI', 'SACRILEGIO!', 'NO!', 'LASCIATELA'][i];
        const sway = Math.sin(frame / 6 + i) * 6;
        return (
          <div key={i} style={{position: 'absolute', left: x - 120, top: y0 + (1 - s) * 1400 + Math.sin(frame / 4 + i * 2) * 8, width: 240, transform: `rotate(${sway + (i % 2 ? 5 : -5)}deg)`}}>
            <div style={{background: '#F2E6CC', border: '5px solid #3A2A1A', padding: '14px 6px', textAlign: 'center', fontFamily: 'Anton', fontSize: txt.length > 6 ? 40 : 64, color: '#B3261E'}}>{txt}</div>
            <div style={{width: 14, height: 200, background: '#6B4A2A', margin: '0 auto'}} />
          </div>
        );
      }) : null}
      {stage === 5 ? (
        <svg width={W} height={1920} style={{position: 'absolute', top: 0}}>
          {(() => {
            const x = sp(0.7, {damping: 12, stiffness: 200});
            return <g opacity={x * (1 - bucketOut)} stroke="#E53935" strokeWidth={26} strokeLinecap="round">
              <line x1={760} y1={540} x2={760 + 260 * x} y2={540 + 300 * x} /><line x1={1020} y1={540} x2={1020 - 260 * x} y2={540 + 300 * x} />
            </g>;
          })()}
        </svg>
      ) : null}

      {/* (6) la domanda: buio e un punto interrogativo che pulsa */}
      <AbsoluteFill style={{background: 'rgba(0,0,0,0.55)', opacity: fade(6)}} />
      {stage === 6 ? (
        <div style={{position: 'absolute', width: '100%', top: 380, textAlign: 'center', fontFamily: 'Anton', fontSize: 420, color: VERD_HI,
          opacity: sp(0.15), transform: `scale(${(0.5 + 0.5 * sp(0.15)) * (1 + 0.04 * Math.sin(frame / 5))})`, textShadow: '0 0 60px rgba(95,169,140,0.7)'}}>?</div>
      ) : null}

      {/* (7) la lente: sezione del metallo, il verde fa da scudo alle gocce */}
      {lens > 0.01 ? (
        <svg width={W} height={1920} style={{position: 'absolute', top: 0}}>
          <defs><clipPath id="lensclip"><circle cx={540} cy={720} r={300} /></clipPath></defs>
          <line x1={560} y1={760} x2={540} y2={720} stroke="#F5E9D2" strokeWidth={5} opacity={lens} />
          <g transform={`translate(540 720) scale(${lens}) translate(-540 -720)`}>
            <circle cx={540} cy={720} r={310} fill="#0D1418" stroke="#F5E9D2" strokeWidth={14} />
            <g clipPath="url(#lensclip)">
              <rect x={240} y={420} width={600} height={600} fill="#1E2C36" />
              {/* rame spesso sotto, patina sottile sopra */}
              <rect x={240} y={790} width={600} height={240} fill={COPPER} />
              {Array.from({length: 10}).map((_, i) => <rect key={i} x={240} y={810 + i * 22} width={600} height={4} fill={COPPER_HI} opacity={0.35} />)}
              <rect x={240} y={756} width={600} height={36} fill={VERD} />
              <rect x={240} y={756} width={600} height={6} fill={VERD_HI} />
              {/* gocce che cadono e rimbalzano sul verde */}
              {Array.from({length: 12}).map((_, i) => {
                const per = 28, a = ((frame + i * 9) % per) / per;
                const x = 280 + i * 48;
                const fall = a < 0.7;
                const y = fall ? 440 + (a / 0.7) * 312 : 752 - Math.sin(((a - 0.7) / 0.3) * Math.PI) * 50;
                return <ellipse key={i} cx={x + (fall ? 0 : (a - 0.7) * 120 * (i % 2 ? 1 : -1))} cy={y} rx={fall ? 7 : 6} ry={fall ? 16 : 6} fill="#BFE4F5" opacity={0.85} />;
              })}
              {/* scudo */}
              <g transform={`translate(540 560) scale(${sp(0.9, {damping: 9, stiffness: 160})})`}>
                <path d="M0 -80 L70 -55 L62 30 Q40 80 0 100 Q-40 80 -62 30 L-70 -55 Z" fill={VERD} stroke="#F5E9D2" strokeWidth={8} />
                <path d="M-24 4 L-4 26 L30 -22" stroke="#F5E9D2" strokeWidth={12} fill="none" strokeLinecap="round" />
              </g>
            </g>
          </g>
          <g opacity={sp(0.7)}>
            <text x={968} y={790} fontFamily="Anton" fontSize={40} fill={VERD_HI} textAnchor="middle">PATINA</text>
            <text x={968} y={930} fontFamily="Anton" fontSize={40} fill={COPPER_HI} textAnchor="middle">RAME</text>
          </g>
        </svg>
      ) : null}
      {stage === 8 ? <Chip text={c.cur.title || 'TUTTA VERDE'} x={540} y={1040} s={sp(0.5)} color={VERD_HI} size={66} /> : null}
      {stage === 9 ? <Chip text={c.cur.title || 'SOTTO, È ANCORA RAME'} x={540} y={1040} s={sp(0.3) * interpolate(local, [len * 0.4, len * 0.55], [1, 0], clamp)} color={VERD_HI} size={56} /> : null}

      {/* intestazione fissa: anno che scorre + barra rame -> verde + avanzamento del video */}
      <div style={{position: 'absolute', top: 0, left: 0, height: 10, width: W * Math.min(1, (c.t - keys[0].start) / total), background: theme.gold}} />
      <div style={{position: 'absolute', top: 1490, width: '100%', textAlign: 'center'}}>
        <div style={{fontFamily: 'Anton', fontSize: 132, lineHeight: 1, color: '#F5E9D2', textShadow: '0 8px 30px rgba(0,0,0,0.7)', letterSpacing: 4}}>
          {year > 2000 ? 'OGGI' : Math.round(year)}
        </div>
        <div style={{position: 'relative', margin: '18px auto 0', width: 620}}>
          <div style={{height: 20, borderRadius: 10, background: `linear-gradient(to right, ${COPPER}, ${BROWN} 34%, ${VERD})`, boxShadow: '0 6px 18px rgba(0,0,0,0.5)'}} />
          <div style={{position: 'absolute', top: -13, left: g * 620 - 23, width: 46, height: 46, borderRadius: 23, background: reveal > 0.5 ? COPPER : body, border: '6px solid #F5E9D2'}} />
          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 28, fontWeight: 800, color: '#F5E9D2', textShadow: '0 3px 8px #000'}}><span>RAME</span><span>VERDE</span></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};


// ------------------------------------------------------------------ TORRE DI PISA, tutta la storia
// stage: 0 oggi, pende: "perché?" · 1 1173 si costruisce · 2 1178 al secondo piano inclina, terra morbida ·
// 3 guerra: lavori fermi quasi 100 anni · 4 il terreno si assesta · 5 piani alti più alti da un lato (curva) ·
// 6 1372 cella campanaria, finita · 7 1990 oltre 5 gradi, chiusa · 8 piombo da un lato, terra tolta dall'altro ·
// 9 2001 raddrizzata di quasi 40 cm, riapre · 10 oggi, stabile (come il primo fotogramma: loop)
const P_ANGLE = [3.97, 0, 0.6, 0.6, 0.6, 1.0, 1.6, 5.5, 5.3, 3.97, 3.97];
const P_FLOORS = [8, 1, 3, 3, 3, 7, 8, 8, 8, 8, 8];
const P_YEAR = [2026, 1173, 1178, 1272, 1272, 1300, 1372, 1990, 1993, 2001, 2026];
const P_CURVE = [1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1];
const P_CAM: [number, number, number][] = [
  [540, 820, 1.25], [540, 1000, 1.6], [560, 1040, 1.7], [540, 900, 1.2], [560, 1080, 1.8], [520, 820, 1.25],
  [540, 820, 1.25], [560, 840, 1.25], [490, 880, 1.25], [540, 820, 1.25], [540, 820, 1.25],
];
const P_SKY: [string, string][] = [
  ['#3E7CB8', '#BFD9EA'], ['#4C86BE', '#E9D9B0'], ['#4C7FAE', '#D9CDB0'], ['#6B5A44', '#C9B08A'], ['#5E7F9E', '#D7CDB6'],
  ['#4D86C0', '#E2D6B5'], ['#3F78B5', '#F0C98A'], ['#5A2E2E', '#C98A6A'], ['#55708A', '#CBD3D6'], ['#3E7CB8', '#CFE3EE'], ['#3E7CB8', '#BFD9EA'],
];
const MARBLE = '#EFE8D8', MARBLE_SH = '#C9BFA8';
const GROUND = 1120, TIER = 84, TW = 210;

const Tier: React.FC<{i: number; vis: number; bell?: boolean; hi: number}> = ({i, vis, bell, hi}) => {
  if (vis <= 0.001) return null;
  const w = bell ? 150 : TW;
  const h = (bell ? 70 : i === 0 ? 110 : TIER) * vis;
  const y = -(i === 0 ? 0 : 110 + (i - 1) * TIER) - h;
  const arches = bell ? 4 : i === 0 ? 5 : 6;
  const aw = w / arches;
  return (
    <g opacity={Math.min(1, vis * 2)}>
      <rect x={-w / 2} y={y} width={w} height={h} fill="url(#marble)" />
      {/* cornicione */}
      <rect x={-w / 2 - 8} y={y - 6} width={w + 16} height={10} fill={MARBLE} stroke={MARBLE_SH} strokeWidth={2} />
      {/* archi della loggia: colonne e ombre */}
      {Array.from({length: arches}).map((_, k) => {
        const x = -w / 2 + k * aw;
        const top = y + h * 0.22, bot = y + h - 4;
        return (
          <g key={k}>
            <path d={`M${x + 6} ${bot} L${x + 6} ${top + aw * 0.35} A ${aw / 2 - 6} ${aw / 2 - 6} 0 0 1 ${x + aw - 6} ${top + aw * 0.35} L${x + aw - 6} ${bot} Z`}
              fill={i === 0 ? '#D8CFBA' : '#5F5A52'} opacity={i === 0 ? 0.8 : 0.55} />
            <rect x={x - 3} y={top} width={6} height={bot - top} fill={MARBLE} />
          </g>
        );
      })}
      {/* lato più alto (5): evidenziato in giallo */}
      {hi > 0 && i >= 3 && !bell ? <rect x={-w / 2 - 10} y={y - 8} width={14} height={h + 8} fill="#FFD54A" opacity={hi} /> : null}
    </g>
  );
};

export const PisaStory: React.FC<ContinuousProps> = ({keys, theme, t0}) => {
  const c = useStageClock(keys, t0);
  const {frame, k, local, len, sp} = c;
  const st = (s: Segment) => Math.max(0, Math.min(10, s.stage ?? 0));
  const stage = st(c.cur);
  const prev = k > 0 ? st(keys[k - 1]) : stage;
  const total = keys[keys.length - 1].end - keys[0].start;
  const slow = Math.max(0.8, len * 0.8);
  const angle = c.blend((s) => P_ANGLE[st(s)], stage === 7 ? slow : 1.4);
  const floors = c.blend((s) => P_FLOORS[st(s)], stage === 1 || stage === 5 ? slow : 1.0, Easing.inOut(Easing.quad));
  const year = c.blend((s) => P_YEAR[st(s)], stage === 3 ? slow : 1.0, Easing.out(Easing.cubic));
  const curve = c.blend((s) => P_CURVE[st(s)], 1.2);
  const camX = c.blend((s) => P_CAM[st(s)][0], 1.2), camY = c.blend((s) => P_CAM[st(s)][1], 1.2), zoom = c.blend((s) => P_CAM[st(s)][2], 1.2);
  const skyK = interpolate(local, [0, 1.2], [0, 1], clamp);
  const skyA = mix(P_SKY[prev][0], P_SKY[stage][0], skyK), skyB = mix(P_SKY[prev][1], P_SKY[stage][1], skyK);
  const sepia = c.blend((s) => (st(s) === 3 ? 1 : 0), 0.8);
  const shake = stage === 7 ? Math.sin(frame * 1.7) * 3 * interpolate(local, [0.5, 1.2], [0, 1], clamp) : 0;
  const drift = Math.sin(frame / 90) * 5;
  const camT = `translate(540 ${820 + drift}) scale(${zoom}) translate(${-camX} ${-camY})`;
  const squeeze = c.blend((s) => (st(s) >= 4 ? 1 : 0), 1.5); // il terreno compresso dopo la pausa
  const lead = stage === 8 ? interpolate(local, [0.2, len * 0.6], [0, 6], clamp) : stage > 8 ? 6 : 0;
  const drill = stage === 8 ? interpolate(local, [len * 0.4, len * 0.8], [0, 1], clamp) : 0;
  const hi = stage === 5 ? interpolate(local, [len * 0.3, len * 0.5], [0, 0.9], clamp) * interpolate(local, [len - 0.3, len], [1, 0], clamp) : 0;
  const building = stage === 1 || stage === 2 || stage === 5;
  const topY = -(110 + Math.max(0, floors - 1) * TIER);
  const fmtAngle = angle.toFixed(1).replace('.', ',');

  return (
    <AbsoluteFill style={{background: `linear-gradient(${skyA} 0%, ${skyB} 70%)`, overflow: 'hidden', filter: `sepia(${0.6 * sepia}) saturate(${1 - 0.3 * sepia})`}}>
      {/* sole */}
      <div style={{position: 'absolute', left: 760, top: 250 + drift, width: 220, height: 220, borderRadius: 110, background: 'radial-gradient(circle, #FFF6D8 0%, rgba(255,240,200,0) 70%)', opacity: stage === 7 ? 0.3 : 0.9}} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', top: 260 + i * 160, left: ((frame * (0.4 + i * 0.2) + i * 420) % 1700) - 450, width: 480, height: 90,
          borderRadius: 60, background: 'rgba(255,255,255,0.35)', filter: 'blur(14px)'}} />
      ))}
      <svg width={W} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', top: 0}}>
        <defs>
          <linearGradient id="marble" x1="0" x2="1">
            <stop offset="0" stopColor={MARBLE_SH} />
            <stop offset="0.4" stopColor="#FFFDF6" />
            <stop offset="1" stopColor="#B8AD95" />
          </linearGradient>
          <pattern id="clay" width="40" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 7 Q10 2 20 7 T40 7" stroke="#5E4E40" strokeWidth={2} fill="none" />
          </pattern>
        </defs>
        <g transform={camT}>
          {/* colline e Duomo lontano */}
          <path d={`M-400 ${GROUND - 40} Q 0 ${GROUND - 150} 300 ${GROUND - 60} T 1500 ${GROUND - 50} L1500 ${GROUND} L-400 ${GROUND} Z`} fill="#8FA27A" opacity={0.6} />
          <g opacity={0.85}>
            <rect x={-20} y={GROUND - 170} width={300} height={170} fill="#E6DDCB" />
            <polygon points={`-20,${GROUND - 170} 130,${GROUND - 240} 280,${GROUND - 170}`} fill="#D8CDB6" />
            <ellipse cx={200} cy={GROUND - 200} rx={50} ry={36} fill="#CFC3A8" />
            {Array.from({length: 6}).map((_, i) => <rect key={i} x={0 + i * 46} y={GROUND - 120} width={22} height={60} rx={11} fill="#A99E86" />)}
          </g>
          {/* LA TORRE */}
          <g transform={`translate(${540 + shake} ${GROUND}) rotate(${angle})`}>
            {Array.from({length: 8}).map((_, i) => {
              const vis = Math.max(0, Math.min(1, floors - i));
              // piani alti costruiti "storti" al contrario: ogni piano dopo il terzo corregge un po' l'inclinazione
              const corr = i >= 3 ? -curve * (i - 2) * 0.45 : 0;
              const yb = -(i === 0 ? 0 : 110 + (i - 1) * TIER);
              return (
                <g key={i} transform={`rotate(${corr} 0 ${yb})`}>
                  <Tier i={i} vis={vis} bell={i === 7} hi={hi} />
                </g>
              );
            })}
            {/* impalcatura in legno mentre si costruisce */}
            {building ? (
              <g opacity={0.9}>
                {[-TW / 2 - 24, TW / 2 + 24].map((x) => <rect key={x} x={x - 4} y={topY - 60} width={8} height={-topY + 60} fill="#8A5A2E" />)}
                {Array.from({length: Math.ceil(floors) + 1}).map((_, i) => <rect key={i} x={-TW / 2 - 30} y={-i * 80 - 30} width={TW + 60} height={6} fill="#8A5A2E" />)}
                {/* argano che solleva una pietra */}
                <line x1={TW / 2 + 24} y1={topY - 60} x2={TW / 2 + 24} y2={topY - 60 + 140 + 60 * Math.sin(frame / 10)} stroke="#3A2A1A" strokeWidth={3} />
                <rect x={TW / 2 + 6} y={topY + 80 + 60 * Math.sin(frame / 10)} width={36} height={26} fill={MARBLE_SH} />
              </g>
            ) : null}
            {/* le campane (6) */}
            {stage === 6 || stage === 10 ? [-40, 0, 40].map((x, i) => (
              <path key={i} transform={`translate(${x} ${-(110 + 6 * TIER) - 30}) rotate(${Math.sin(frame / 6 + i) * 18})`} d="M-12 0 Q-12 -22 0 -24 Q12 -22 12 0 L16 8 L-16 8 Z" fill="#B88A2E" />
            )) : null}
          </g>
          {/* filo a piombo dalla cima: quanto pende */}
          {[0, 7, 9, 10].includes(stage) ? (() => {
            const H = 110 + 6 * TIER + 70;
            const tx = 540 + Math.sin(angle * Math.PI / 180) * H, ty = GROUND - Math.cos(angle * Math.PI / 180) * H;
            return <g opacity={sp(0.4)}>
              <line x1={540} y1={GROUND} x2={540} y2={ty} stroke="#FFFFFF" strokeWidth={4} strokeDasharray="14 10" />
              <line x1={540} y1={ty} x2={tx} y2={ty} stroke={stage === 7 ? '#FF5A4A' : '#FFD54A'} strokeWidth={6} />
              <circle cx={tx} cy={ty} r={10} fill={stage === 7 ? '#FF5A4A' : '#FFD54A'} />
            </g>;
          })() : null}
          {/* prato */}
          <rect x={-600} y={GROUND} width={2400} height={40} fill="#7FA35A" />
          {/* terreno in sezione: sabbia sopra, argilla molle sotto */}
          <rect x={-600} y={GROUND + 40} width={2400} height={70} fill="#C9A86A" />
          <rect x={-600} y={GROUND + 110 - 15 * squeeze} width={2400} height={1200} fill="#7D6A58" />
          <rect x={-600} y={GROUND + 110 - 15 * squeeze} width={2400} height={1200} fill="url(#clay)" opacity={0.6 + 0.3 * squeeze} />
          {/* (2) il lato sud affonda: freccia verso il basso nella terra morbida */}
          {stage === 2 || stage === 4 ? (
            <g opacity={sp(0.5)}>
              <ellipse cx={600} cy={GROUND + 60} rx={110} ry={30 + 8 * Math.sin(frame / 8)} fill="#3A2A1A" opacity={0.35} />
              {stage === 2 ? <path d={`M620 ${GROUND + 20 + 10 * ((frame % 30) / 30)} l0 70 l-20 -20 m20 20 l20 -20`} stroke="#FF5A4A" strokeWidth={10} fill="none" strokeLinecap="round" /> : null}
            </g>
          ) : null}
          {/* (8) lingotti di piombo a nord e trivelle che tolgono terra */}
          {lead > 0 ? Array.from({length: Math.ceil(lead)}).map((_, i) => (
            <rect key={i} x={340 + (i % 3) * 30} y={GROUND - 22 - Math.floor(i / 3) * 22 - (i === Math.ceil(lead) - 1 ? (1 - (lead % 1 || 1)) * 200 : 0)} width={28} height={20} fill="#5B6168" stroke="#2E3236" strokeWidth={2} />
          )) : null}
          {drill > 0 ? [0, 1, 2].map((i) => (
            <g key={i}>
              <line x1={260 - i * 30} y1={GROUND + 10 + i * 12} x2={260 - i * 30 + 200 * drill} y2={GROUND + 10 + i * 12 + 60 * drill} stroke="#9AA3A8" strokeWidth={8} />
              {Array.from({length: 4}).map((_, j) => {
                const a = ((frame + j * 8 + i * 5) % 32) / 32;
                return <circle key={j} cx={260 - i * 30 + 200 * drill * (1 - a)} cy={GROUND + 10 + i * 12 + 60 * drill * (1 - a)} r={6} fill="#C9A86A" opacity={drill} />;
              })}
            </g>
          )) : null}
          {/* turisti (0, 10): chi "regge" la torre */}
          {stage === 0 || stage === 10 ? [700, 760, 330].map((x, i) => (
            <g key={i} transform={`translate(${x} ${GROUND})`} fill="#2A2A2A">
              <circle cx={0} cy={-34} r={6} /><rect x={-5} y={-28} width={10} height={20} rx={4} />
              <line x1={0} y1={-24} x2={i === 2 ? 16 : -14} y2={-40 - (i === 2 ? 6 : 0)} stroke="#2A2A2A" strokeWidth={3} />
              <line x1={-3} y1={-8} x2={-5} y2={0} stroke="#2A2A2A" strokeWidth={3} /><line x1={3} y1={-8} x2={5} y2={0} stroke="#2A2A2A" strokeWidth={3} />
            </g>
          )) : null}
        </g>
      </svg>

      {/* (0) la domanda */}
      {stage === 0 ? <div style={{position: 'absolute', left: 800, top: 380, fontFamily: 'Anton', fontSize: 200, color: '#FFD54A', opacity: sp(0.6),
        transform: `scale(${0.5 + 0.5 * sp(0.6)}) rotate(${8 * Math.sin(frame / 10)}deg)`, textShadow: '0 8px 30px rgba(0,0,0,0.5)'}}>?</div> : null}
      {stage === 2 ? <Chip text={c.cur.title || 'TERRA MORBIDA'} x={540} y={300} s={sp(0.9)} color="#E8C27A" /> : null}
      {/* (3) la guerra: bandiere e spade, il cantiere si ferma */}
      {stage === 3 ? (
        <>
          <svg width={W} height={1920} style={{position: 'absolute', top: 0}}>
            {[0, 1].map((side) => {
              const s = sp(0.2 + side * 0.2, {damping: 10, stiffness: 120});
              const x = side ? 860 : 220;
              return <g key={side} transform={`translate(${x} 520) scale(${s})`}>
                <rect x={-4} y={-10} width={8} height={260} fill="#5A3A1E" />
                <path d={`M4 -10 L${side ? -150 : 150} ${-10 + 8 * Math.sin(frame / 5)} L${side ? -150 : 150} ${90 + 8 * Math.sin(frame / 5)} L4 90 Z`} fill={side ? '#F2F2F2' : '#C8262C'} transform={side ? 'translate(-8 0)' : ''} />
                <path d={side ? 'M-80 0 v80 M-120 40 h80' : 'M78 10 v70 M48 45 h60'} stroke={side ? '#C8262C' : '#F2F2F2'} strokeWidth={14} />
              </g>;
            })}
            <g transform={`translate(540 470) scale(${sp(0.6, {damping: 8, stiffness: 180})})`} stroke="#E0E0E0" strokeWidth={14} strokeLinecap="round">
              <line x1={-90} y1={-90} x2={90} y2={90} /><line x1={90} y1={-90} x2={-90} y2={90} />
              <line x1={-55} y1={-20} x2={-20} y2={-55} stroke="#8A5A2E" /><line x1={55} y1={-20} x2={20} y2={-55} stroke="#8A5A2E" />
            </g>
          </svg>
          <Chip text={c.cur.title || 'LAVORI FERMI'} x={540} y={680} s={sp(1.0)} color="#FF8A6A" />
        </>
      ) : null}
      {stage === 4 ? <Chip text={c.cur.title || 'IL TERRENO SI ASSESTA'} x={540} y={300} s={sp(0.6)} color="#9EE08A" size={50} /> : null}
      {stage === 5 ? <Chip text={c.cur.title || 'PIANI CORRETTI'} x={540} y={250} s={sp(0.6)} color="#FFD54A" /> : null}
      {stage === 6 ? <Chip text={c.cur.title || 'FINITA'} x={860} y={560} s={sp(0.5)} color="#F5E9D2" /> : null}
      {/* (7) pericolo: rosso e nastro CHIUSA */}
      <AbsoluteFill style={{background: 'rgba(200,30,20,0.18)', opacity: stage === 7 ? (0.6 + 0.4 * Math.sin(frame / 4)) * interpolate(local, [0, 0.4], [0, 1], clamp) : 0}} />
      {stage === 7 ? (
        <div style={{position: 'absolute', left: -60, top: 1080, width: 1200, height: 70, transform: `rotate(-4deg) scaleX(${sp(0.9, {damping: 14, stiffness: 160})})`,
          background: 'repeating-linear-gradient(45deg, #FFD54A 0 50px, #1A1A1A 50px 100px)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <span style={{fontFamily: 'Anton', fontSize: 56, color: '#FFF', background: '#C8262C', padding: '0 24px'}}>CHIUSA</span>
        </div>
      ) : null}
      {stage === 8 ? <Chip text={c.cur.title || 'PIOMBO + TERRA TOLTA'} x={540} y={300} s={sp(0.5)} color="#BFD8E6" size={50} /> : null}
      {stage === 9 ? <Chip text={c.cur.title || '− 40 CM'} x={860} y={600} s={sp(0.4)} color="#9EE08A" size={80} /> : null}

      {/* barra di avanzamento + anno + goniometro, fissi in basso */}
      <div style={{position: 'absolute', top: 0, left: 0, height: 10, width: W * Math.min(1, (c.t - keys[0].start) / total), background: theme.gold}} />
      <div style={{position: 'absolute', top: 1420, left: 0, width: W, height: 500, background: 'linear-gradient(rgba(10,10,12,0), rgba(10,10,12,0.75) 30%, rgba(10,10,12,0.9))'}} />
      <div style={{position: 'absolute', top: 1520, left: 0, width: W, display: 'flex', justifyContent: 'center', gap: 90, alignItems: 'center'}}>
        <div style={{fontFamily: 'Anton', fontSize: 120, color: '#F5E9D2', textShadow: '0 8px 30px rgba(0,0,0,0.8)'}}>{year > 2020 ? 'OGGI' : Math.round(year)}</div>
        <svg width={260} height={170}>
          <path d="M20 150 A 110 110 0 0 1 240 150" stroke="#F5E9D2" strokeWidth={8} fill="none" opacity={0.6} />
          {Array.from({length: 7}).map((_, i) => {
            const a = (-90 + i * 3 * 5) * Math.PI / 180;
            return <line key={i} x1={130 + Math.sin(a + Math.PI / 2) * 0} x2={130} y1={150} y2={150} />;
          })}
          {/* lancetta: 1 grado = 5 gradi sul quadrante, così si vede */}
          <line x1={130} y1={150} x2={130 + Math.sin(angle * 5 * Math.PI / 180) * 100} y2={150 - Math.cos(angle * 5 * Math.PI / 180) * 100}
            stroke={angle > 5 ? '#FF5A4A' : '#FFD54A'} strokeWidth={10} strokeLinecap="round" />
          <line x1={130} y1={150} x2={130} y2={40} stroke="#F5E9D2" strokeWidth={3} strokeDasharray="8 6" />
          <circle cx={130} cy={150} r={12} fill="#F5E9D2" />
        </svg>
        <div style={{fontFamily: 'Anton', fontSize: 90, color: angle > 5 ? '#FF6A5A' : '#FFD54A', textShadow: '0 6px 20px rgba(0,0,0,0.8)', minWidth: 200}}>{fmtAngle}°</div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ GRANDE MURAGLIA: si vede dallo spazio?
// Una sola camera che sale: dal muro visto da vicino fino all'orbita. La larghezza del muro sullo schermo è
// calcolata davvero (metri -> pixel), così quando si sale scompare da sola.
// stage: 0 orbita, "si vede?" · 1 il muro sulle montagne · 2 da vicino: larga meno di 6 m, un'auto per misura ·
// 3 la camera sale a 400 km · 4 lente: un cavo di 2 cm a mezzo km · 5 2003, oblò, l'astronauta non la trova ·
// 6 1932: la leggenda (foglio d'epoca) · 7 notte: si vedono le luci delle città · 8 come 0 + NO (loop)
const M_ALT = [400, 1.2, 0.03, 400, 400, 400, 400, 400, 400]; // km
const M_NIGHT = [0, 0, 0, 0, 0, 0, 0, 1, 0];
const WALL = Array.from({length: 121}, (_, i) => {
  const x = -6000 + i * 100;
  return [x, 260 * Math.sin(x / 700) + 90 * Math.sin(x / 210)] as [number, number];
});
const RIDGES = Array.from({length: 7}, (_, r) => Array.from({length: 61}, (_, i) => {
  const x = -9000 + i * 300;
  return [x, -1400 + r * 480 + 260 * Math.sin(x / (900 + r * 170) + r) + 120 * Math.sin(x / 260 + r * 2)] as [number, number];
}));
const STARS = Array.from({length: 90}, (_, i) => ({x: rnd(i, 1.7) * 1080, y: rnd(i, 2.9) * 900, r: 1 + 2 * rnd(i, 4.1)}));
const CITY = Array.from({length: 140}, (_, i) => {
  const c = i % 4;
  const cx = [380, 640, 520, 820][c], cy = [1080, 1010, 1180, 1120][c];
  return {x: cx + (rnd(i, 3.3) - 0.5) * 220 * (1 - rnd(i, 7.7) * 0.6), y: cy + (rnd(i, 5.1) - 0.5) * 120, r: 1.5 + 3 * rnd(i, 8.3)};
});

export const MuragliaStory: React.FC<ContinuousProps> = ({keys, theme, t0}) => {
  const c = useStageClock(keys, t0);
  const {frame, k, local, len, sp} = c;
  const st = (s: Segment) => Math.max(0, Math.min(8, s.stage ?? 0));
  const stage = st(c.cur);
  const total = keys[keys.length - 1].end - keys[0].start;
  // l'altezza si muove in scala logaritmica: la salita a 400 km dura quasi tutta la tappa 3
  const logA = c.blend((s) => Math.log10(M_ALT[st(s)]), stage === 3 ? Math.max(1, len * 0.85) : 1.4, Easing.inOut(Easing.cubic));
  const alt = Math.pow(10, logA); // km
  const viewM = alt * 1000 * 1.25; // metri inquadrati in larghezza
  const pxm = 1080 / viewM;
  const wallPx = 6 * pxm;
  const space = interpolate(logA, [0.3, 1.6], [0, 1], clamp); // 0 = cielo, 1 = spazio nero
  const terrainOp = interpolate(logA, [1.2, 2.2], [1, 0], clamp);
  const earth = interpolate(logA, [0.8, 2.0], [0, 1], clamp);
  const night = c.blend((s) => M_NIGHT[st(s)], 1.0);
  const drift = Math.sin(frame / 80) * 4;
  const path = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  const altTxt = alt >= 10 ? `${Math.round(alt)} KM` : alt >= 1 ? `${alt.toFixed(1).replace('.', ',')} KM` : `${Math.round(alt * 1000)} M`;
  const visible = wallPx >= 1.5;
  const porthole = stage === 5 ? sp(0.2, {damping: 15, stiffness: 90}) : 0;

  return (
    <AbsoluteFill style={{background: `linear-gradient(${mix('#5E95C8', '#02040A', space)} 0%, ${mix('#CFE2EE', '#0A1020', space)} 60%)`, overflow: 'hidden'}}>
      {/* stelle quando siamo nello spazio */}
      <svg width={W} height={1920} style={{position: 'absolute', top: 0, opacity: space}}>
        {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFFFFF" opacity={0.4 + 0.5 * Math.abs(Math.sin(frame / 20 + i))} />)}
      </svg>
      {/* la Terra vista dall'orbita: orizzonte curvo, atmosfera, nuvole */}
      <svg width={W} height={1920} style={{position: 'absolute', top: 0, opacity: earth}}>
        <defs>
          <radialGradient id="earthG" cx="50%" cy="20%" r="70%">
            <stop offset="0" stopColor={mix('#6E8F5A', '#0B1220', night)} />
            <stop offset="0.5" stopColor={mix('#A08A62', '#070C16', night)} />
            <stop offset="1" stopColor={mix('#3C5A78', '#04070E', night)} />
          </radialGradient>
        </defs>
        <ellipse cx={540} cy={2350 + drift} rx={1900} ry={1700} fill="#7FC4FF" opacity={0.35 * (1 - night * 0.5)} />
        <ellipse cx={540} cy={2370 + drift} rx={1880} ry={1680} fill="url(#earthG)" />
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={i} cx={((frame * 0.7 + i * 260) % 1500) - 200} cy={820 + i * 90 + drift} rx={160} ry={26} fill="#FFFFFF" opacity={0.35 * (1 - night)} />
        ))}
        {/* luci delle città di notte (7) */}
        {CITY.map((p, i) => <circle key={i} cx={p.x} cy={p.y + drift} r={p.r} fill="#FFD27A" opacity={night * (0.5 + 0.5 * Math.abs(Math.sin(frame / 9 + i)))} />)}
        {night > 0.05 ? CITY.filter((_, i) => i % 9 === 0).map((p, i) => <circle key={'g' + i} cx={p.x} cy={p.y + drift} r={28} fill="#FFB347" opacity={0.12 * night} />) : null}
        {/* dov'è il muro? un cerchio tratteggiato vuoto */}
        {[0, 3, 4, 8].includes(stage) && earth > 0.9 ? (
          <g opacity={sp(0.5)}>
            <circle cx={540} cy={1000 + drift} r={70 + 6 * Math.sin(frame / 6)} stroke="#FFD54A" strokeWidth={6} strokeDasharray="16 12" fill="none" />
          </g>
        ) : null}
      </svg>

      {/* il terreno con il muro: disegnato in METRI e scalato davvero */}
      <svg width={W} height={1920} style={{position: 'absolute', top: 0, opacity: terrainOp}}>
        <defs>
          <linearGradient id="ridgeG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8A9A62" /><stop offset="1" stopColor="#4E5E36" /></linearGradient>
          <pattern id="bricks" width="1.2" height="0.6" patternUnits="userSpaceOnUse">
            <rect width="1.2" height="0.6" fill="#A89478" /><path d="M0 0.3 H1.2 M0.6 0 V0.3 M0 0.3 V0.6" stroke="#6E5E48" strokeWidth={0.05} />
          </pattern>
        </defs>
        <g transform={`translate(540 ${1000 + drift}) scale(${pxm})`}>
          <rect x={-20000} y={-20000} width={40000} height={40000} fill="#6F7F48" />
          {RIDGES.map((r, i) => (
            <g key={i}>
              <path d={path(r) + ` L9000 9000 L-9000 9000 Z`} fill={['#8C9A60', '#7E8C52', '#B9A26E', '#768848', '#C4AD78', '#6E8044', '#A8955E'][i]} />
              <path d={path(r)} stroke="#E8E0C0" strokeOpacity={0.5} strokeWidth={18} fill="none" />
              <path d={path(r.map(([x, y]) => [x, y + 60] as [number, number]))} stroke="#000" strokeOpacity={0.12} strokeWidth={90} fill="none" />
            </g>
          ))}
          {/* il muro: corpo, camminamento, merli */}
          <path d={path(WALL)} stroke="#000" strokeOpacity={0.35} strokeWidth={9} fill="none" strokeLinejoin="round" transform="translate(3 4)" />
          <path d={path(WALL)} stroke="#5E5040" strokeWidth={7.4} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d={path(WALL)} stroke={wallPx > 40 ? 'url(#bricks)' : '#E6D6B4'} strokeWidth={6} fill="none" strokeLinejoin="round" />
          <path d={path(WALL)} stroke="#8E7C60" strokeWidth={4.2} fill="none" strokeLinejoin="round" />
          <path d={path(WALL)} stroke="#5E5040" strokeWidth={0.9} strokeDasharray="0.6 0.6" fill="none" transform="translate(0 -2.6)" />
          {WALL.filter((_, i) => i % 4 === 2).map((p, i) => <rect key={i} x={p[0] - 7} y={p[1] - 7} width={14} height={14} fill="#EADBB8" stroke="#5E5040" strokeWidth={2} />)}
          {/* un'auto sul camminamento per far capire la misura (2): 4,5 m */}
          {stage === 2 || stage === 1 ? (
            <g transform={`translate(${WALL[60][0] - 2.2} ${WALL[60][1] - 0.9})`} opacity={sp(0.6)}>
              <rect x={0} y={0} width={4.5} height={1.8} rx={0.5} fill="#C8262C" />
              <rect x={1.2} y={0.25} width={2.0} height={1.3} rx={0.3} fill="#7FB0D8" />
            </g>
          ) : null}
        </g>
      </svg>
      {/* (2) quota della larghezza */}
      {stage === 2 ? (() => {
        const s = sp(0.9);
        const h = Math.min(700, wallPx);
        return (
          <svg width={W} height={1920} style={{position: 'absolute', top: 0, opacity: s}}>
            <line x1={170} y1={1000 - h / 2 + drift} x2={170} y2={1000 + h / 2 + drift} stroke="#FFD54A" strokeWidth={8} />
            <line x1={140} y1={1000 - h / 2 + drift} x2={200} y2={1000 - h / 2 + drift} stroke="#FFD54A" strokeWidth={8} />
            <line x1={140} y1={1000 + h / 2 + drift} x2={200} y2={1000 + h / 2 + drift} stroke="#FFD54A" strokeWidth={8} />
          </svg>
        );
      })() : null}
      {stage === 2 ? <Chip text={c.cur.title || 'MENO DI 6 M'} x={540} y={430} s={sp(1.0)} color="#FFD54A" size={70} /> : null}
      {stage === 1 ? <Chip text={c.cur.title || 'MONTAGNE E DESERTI'} x={540} y={380} s={sp(0.5)} color="#F5E9D2" /> : null}

      {/* (4) lente: un cavo di 2 cm visto da mezzo chilometro */}
      {stage === 4 ? (() => {
        const s = sp(0.3, {damping: 13, stiffness: 110});
        return (
          <svg width={W} height={1920} style={{position: 'absolute', top: 0}}>
            <g transform={`translate(540 560) scale(${s})`}>
              <circle r={250} fill="#0D1418" stroke="#F5E9D2" strokeWidth={12} />
              <path d={`M-230 40 C -120 ${20 + 10 * Math.sin(frame / 10)} 0 60 230 30`} stroke="#B8B8B8" strokeWidth={1.4} fill="none" />
              <text y={-120} textAnchor="middle" fontFamily="Anton" fontSize={54} fill="#F5E9D2">CAVO DI 2 CM</text>
              <text y={150} textAnchor="middle" fontFamily="Anton" fontSize={54} fill="#FFD54A">A MEZZO KM</text>
            </g>
          </svg>
        );
      })() : null}

      {/* (5) oblò della capsula: l'astronauta guarda giù */}
      {porthole > 0.01 ? (
        <svg width={W} height={1920} style={{position: 'absolute', top: 0}}>
          <defs><mask id="hole"><rect width={W} height={1920} fill="#FFF" /><circle cx={540} cy={900} r={1400 - 1000 * porthole} fill="#000" /></mask></defs>
          <rect width={W} height={1920} fill="#2A2E33" mask="url(#hole)" />
          <circle cx={540} cy={900} r={1400 - 1000 * porthole} stroke="#8A9098" strokeWidth={40} fill="none" />
          {Array.from({length: 16}).map((_, i) => {
            const a = (i / 16) * Math.PI * 2, r = 1400 - 1000 * porthole + 28;
            return <circle key={i} cx={540 + Math.cos(a) * r} cy={900 + Math.sin(a) * r} r={10} fill="#5A6068" />;
          })}
        </svg>
      ) : null}
      {stage === 5 ? <Chip text={c.cur.title || 'NON LA TROVA'} x={540} y={300} s={sp(1.2)} color="#FF8A6A" size={64} /> : null}

      {/* (6) la leggenda del 1932: un foglio d'epoca */}
      {stage === 6 ? (() => {
        const s = sp(0.2, {damping: 12, stiffness: 100});
        return (
          <div style={{position: 'absolute', left: 140, top: 330 + (1 - s) * 1200, width: 800, height: 600, transform: `rotate(${-4 + 2 * Math.sin(frame / 30)}deg)`,
            background: 'linear-gradient(#EADBB8, #D2BC8E)', boxShadow: '0 20px 50px rgba(0,0,0,0.6)', padding: 40, boxSizing: 'border-box', fontFamily: 'Caveat'}}>
            <div style={{fontFamily: 'Anton', fontSize: 90, color: '#3A2A1A', textAlign: 'center'}}>1932</div>
            <div style={{fontSize: 64, color: '#3A2A1A', textAlign: 'center', lineHeight: 1.1}}>«Si vede dalla Luna!»</div>
            <svg width={720} height={150} style={{marginTop: 20}}><path d="M10 120 Q 180 20 360 90 T 710 60" stroke="#5E4A30" strokeWidth={10} fill="none" />
              {Array.from({length: 9}).map((_, i) => <rect key={i} x={20 + i * 78} y={70 + 30 * Math.sin(i)} width={16} height={22} fill="#5E4A30" />)}</svg>
            <div style={{position: 'absolute', right: 40, bottom: 40, transform: `rotate(-14deg) scale(${sp(1.2, {damping: 8, stiffness: 200})})`,
              border: '8px solid #C8262C', color: '#C8262C', fontFamily: 'Anton', fontSize: 80, padding: '0 20px'}}>LEGGENDA</div>
          </div>
        );
      })() : null}
      {stage === 7 ? <Chip text={c.cur.title || 'LE LUCI DELLE CITTÀ'} x={540} y={430} s={sp(0.6)} color="#FFD27A" /> : null}
      {/* (0) e (8): si vede? / NO */}
      {stage === 0 ? <Chip text={c.cur.title || 'SI VEDE?'} x={540} y={760} s={sp(0.6)} color="#FFD54A" size={70} /> : null}
      {stage === 8 ? <Chip text={c.cur.title || 'TROPPO STRETTA'} x={540} y={760} s={sp(0.5)} color="#FF6A5A" size={64} /> : null}

      {/* pannello fisso in basso: altezza + "si vede il muro?" */}
      <div style={{position: 'absolute', top: 0, left: 0, height: 10, width: W * Math.min(1, (c.t - keys[0].start) / total), background: theme.gold}} />
      <div style={{position: 'absolute', top: 1420, left: 0, width: W, height: 500, background: 'linear-gradient(rgba(5,6,10,0), rgba(5,6,10,0.8) 30%, rgba(5,6,10,0.95))'}} />
      <div style={{position: 'absolute', top: 1520, left: 0, width: W, display: 'flex', justifyContent: 'center', gap: 70, alignItems: 'center'}}>
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: 30, fontWeight: 800, color: '#BFD8E6', letterSpacing: 3}}>ALTEZZA</div>
          <div style={{fontFamily: 'Anton', fontSize: 104, color: '#F5E9D2', lineHeight: 1}}>{altTxt}</div>
        </div>
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: 30, fontWeight: 800, color: '#BFD8E6', letterSpacing: 3}}>IL MURO SI VEDE?</div>
          <div style={{fontFamily: 'Anton', fontSize: 104, color: visible ? '#7EE08A' : '#FF6A5A', lineHeight: 1}}>{visible ? 'SÌ' : 'NO'}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const CONTINUOUS: Record<string, React.FC<ContinuousProps>> = {liberty: LibertyStory, pisa: PisaStory, muraglia: MuragliaStory};
