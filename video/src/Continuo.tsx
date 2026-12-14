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

export const CONTINUOUS: Record<string, React.FC<ContinuousProps>> = {liberty: LibertyStory};
