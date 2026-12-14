// Animazioni a tappe (notte del 14/12, seconda parte): ingranaggi di bronzo (Anticitera), macchina analitica
// con schede perforate (Babbage e Ada Lovelace), calendario di ottobre 1582 con i dieci giorni che spariscono.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Segment, Theme} from './Short';

const W = 1080;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Head: React.FC<{title?: string; sub?: string; color: string; subColor?: string}> = ({title, sub, color, subColor}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - 3, fps, config: {damping: 13, stiffness: 130}});
  if (!title && !sub) return null;
  return (
    <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', opacity: s, transform: `translateY(${(1 - s) * -30}px)`}}>
      {title ? <div style={{fontFamily: 'Anton', fontSize: 112, color, letterSpacing: 4, lineHeight: 1.05, textShadow: '0 8px 30px rgba(0,0,0,0.7)'}}>{title}</div> : null}
      {sub ? <div style={{fontSize: 44, fontWeight: 800, color: subColor ?? '#F5E9D2', marginTop: 8, textShadow: '0 4px 16px rgba(0,0,0,0.8)'}}>{sub}</div> : null}
    </div>
  );
};

// percorso SVG di una ruota dentata centrata in 0,0
const gearPath = (r: number, teeth: number, depth = 14) => {
  const pts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2, step = (Math.PI * 2) / teeth;
    const seq = [[a0, r - depth], [a0 + step * 0.15, r], [a0 + step * 0.45, r], [a0 + step * 0.6, r - depth]];
    for (const [a, rr] of seq) pts.push(`${(rr * Math.cos(a)).toFixed(1)},${(rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join(' L')} Z`;
};

const Gear: React.FC<{x: number; y: number; r: number; teeth: number; rot: number; fill: string; stroke: string; spokes?: number; opacity?: number}> = ({x, y, r, teeth, rot, fill, stroke, spokes = 4, opacity = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={opacity}>
    <path d={gearPath(r, teeth, Math.max(8, r * 0.09))} fill={fill} stroke={stroke} strokeWidth={4} />
    <circle r={r * 0.72} fill="none" stroke={stroke} strokeWidth={3} opacity={0.6} />
    {Array.from({length: spokes}).map((_, i) => {
      const a = (i / spokes) * 360;
      return <rect key={i} x={-r * 0.06} y={-r * 0.7} width={r * 0.12} height={r * 0.7} fill={stroke} opacity={0.55} transform={`rotate(${a})`} />;
    })}
    <circle r={r * 0.16} fill={stroke} />
    <circle r={r * 0.07} fill="#1A120A" />
  </g>
);

// ---------------------------------------------------------------- INGRANAGGI (Anticitera)
// seg.stage: 0 = blocco di bronzo corroso, come uscito dal mare; 1 = i raggi X lo attraversano e dentro compaiono le ruote;
// 2 = le ruote ricostruite girano insieme; 3 = il quadrante: Sole e Luna che girano, la Luna cambia fase, eclissi segnata.
export const GearsScene: React.FC<{seg: Segment; theme: Theme}> = ({seg, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = Math.max(1, (seg.end - seg.start) * fps);
  const st: number = seg.stage ?? 2;
  const t = frame / fps;
  const cx = W / 2, cy = 720;
  const scan = st === 1 ? interpolate(frame, [dur * 0.1, dur * 0.8], [cy - 380, cy + 380], clamp) : -9999;
  const build = st >= 2 ? spring({frame, fps, config: {damping: 16}}) : 0;
  const bronze = st >= 2 ? '#C9963F' : '#3F6E5C';
  const edge = st >= 2 ? '#6B4A1C' : '#23453A';
  const spin = st >= 2 ? t * 40 : st === 1 ? 0 : 0;
  const gears = [
    {x: cx, y: cy, r: 230, n: 64, k: 1},
    {x: cx + 300, y: cy - 190, r: 110, n: 32, k: -2},
    {x: cx - 290, y: cy + 210, r: 120, n: 34, k: -1.9},
    {x: cx - 250, y: cy - 250, r: 80, n: 24, k: -2.9},
    {x: cx + 260, y: cy + 250, r: 90, n: 26, k: -2.6},
  ];
  const dial = st >= 3 ? spring({frame, fps, config: {damping: 14}}) : 0;
  const moonA = t * 70, sunA = t * 12;
  const phase = (Math.sin(t * 1.6) + 1) / 2;
  return (
    <AbsoluteFill style={{background: st === 1 ? 'radial-gradient(circle at 50% 38%, #0F2A3A 0%, #06121A 70%)' : 'radial-gradient(circle at 50% 38%, #3A2A16 0%, #150E07 70%)', overflow: 'hidden'}}>
      {/* polvere / bolle d'acqua */}
      {Array.from({length: 24}).map((_, i) => {
        const x = (i * 173) % W, y = 1250 - ((i * 211 + frame * (1.5 + (i % 3))) % 1150);
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 8, height: 8, borderRadius: 4,
          background: st === 0 ? '#9FD3C8' : '#FFE2A8', opacity: 0.12 + 0.18 * Math.abs(Math.sin(frame / 9 + i))}} />;
      })}
      <svg width={W} height={1920} style={{position: 'absolute', top: 0, left: 0}}>
        <defs>
          <clipPath id="scanclip"><rect x={0} y={0} width={W} height={Math.max(0, scan - (cy - 420))} transform={`translate(0 ${cy - 420})`} /></clipPath>
          <radialGradient id="rock" cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#6E8C6A" />
            <stop offset="0.6" stopColor="#3D5A48" />
            <stop offset="1" stopColor="#1E2E26" />
          </radialGradient>
        </defs>
        {st <= 1 ? (
          <g>
            {/* il blocco corroso */}
            <path d={`M${cx - 300} ${cy - 120} C ${cx - 330} ${cy - 330} ${cx - 60} ${cy - 400} ${cx + 120} ${cy - 330} C ${cx + 330} ${cy - 280} ${cx + 340} ${cy - 40} ${cx + 290} ${cy + 140} C ${cx + 250} ${cy + 330} ${cx + 20} ${cy + 380} ${cx - 160} ${cy + 320} C ${cx - 320} ${cy + 260} ${cx - 290} ${cy + 60} ${cx - 300} ${cy - 120} Z`}
              fill="url(#rock)" stroke="#16241D" strokeWidth={6} />
            {Array.from({length: 30}).map((_, i) => (
              <circle key={i} cx={cx - 250 + ((i * 97) % 500)} cy={cy - 280 + ((i * 151) % 560)} r={6 + (i % 5) * 4} fill="#22382D" opacity={0.5} />
            ))}
            {/* una ruota che affiora (come la vide Stais nel 1902) */}
            <g opacity={0.8}><Gear x={cx + 60} y={cy - 30} r={120} teeth={36} rot={8} fill="#55755E" stroke="#2C4436" /></g>
            {st === 1 ? (
              <g clipPath="url(#scanclip)">
                <rect x={cx - 360} y={cy - 420} width={720} height={840} fill="#0B1E2A" opacity={0.85} />
                {gears.map((g, i) => <Gear key={i} x={g.x} y={g.y} r={g.r} teeth={g.n} rot={0} fill="none" stroke="#9EE7FF" spokes={4} />)}
              </g>
            ) : null}
            {st === 1 ? <rect x={cx - 380} y={scan - 4} width={760} height={8} fill="#9EE7FF" opacity={0.9} /> : null}
          </g>
        ) : (
          <g opacity={build} transform={`translate(${cx} ${cy}) scale(${0.85 + 0.15 * build}) translate(${-cx} ${-cy})`}>
            {gears.map((g, i) => <Gear key={i} x={g.x} y={g.y} r={g.r} teeth={g.n} rot={spin * g.k + i * 7} fill={bronze} stroke={edge} spokes={i === 0 ? 4 : 3} />)}
          </g>
        )}
        {dial > 0.01 ? (
          <g opacity={dial} transform={`translate(${cx} ${cy})`}>
            <circle r={240} fill="#2A1C0E" opacity={0.92} stroke="#E8C67A" strokeWidth={8} />
            {Array.from({length: 12}).map((_, i) => (
              <line key={i} x1={0} y1={-200} x2={0} y2={-230} stroke="#E8C67A" strokeWidth={6} transform={`rotate(${i * 30})`} />
            ))}
            <circle r={150} fill="none" stroke="#E8C67A" strokeOpacity={0.4} strokeWidth={3} />
            <g transform={`rotate(${sunA})`}>
              <line x1={0} y1={0} x2={0} y2={-200} stroke="#FFC24A" strokeWidth={8} />
              <circle cy={-200} r={26} fill="#FFC24A" />
            </g>
            <g transform={`rotate(${moonA})`}>
              <line x1={0} y1={0} x2={0} y2={-150} stroke="#DDE3EA" strokeWidth={6} />
              <circle cy={-150} r={24} fill="#DDE3EA" />
              <ellipse cy={-150} cx={(phase - 0.5) * 40} rx={24 * Math.abs(1 - 2 * phase) + 4} ry={24} fill="#2A1C0E" />
            </g>
            <circle r={18} fill="#E8C67A" />
          </g>
        ) : null}
      </svg>
      <Head title={seg.title} sub={seg.sub} color={st === 1 ? '#9EE7FF' : theme.gold} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- MACCHINA ANALITICA (Babbage, Ada Lovelace)
// seg.stage: 1 = colonne di ruote numerate che girano; 2 = la catena di schede perforate entra nella macchina;
// 3 = escono i risultati (seg.notes = note musicali invece dei numeri, per "potrebbe comporre musica").
export const EngineScene: React.FC<{seg: Segment; theme: Theme}> = ({seg, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st: number = seg.stage ?? 1;
  const t = frame / fps;
  const cols = 5, rows = 7, x0 = 230, y0 = 400, dx = 120, dy = 100;
  const cardShift = st >= 2 ? (frame * 5) % 130 : 0;
  const out = st >= 3;
  const results = seg.notes ? ['♪', '♫', '♩', '♬', '♪', '♫'] : ['1/6', '−1/30', '1/42', '−1/30', '5/66', '691'];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 55% 35%, #3B2C18 0%, #17100A 70%)', overflow: 'hidden'}}>
      {/* luce di lampada a gas */}
      <div style={{position: 'absolute', left: 300, top: 200, width: 700, height: 700, borderRadius: 350, background: 'radial-gradient(circle, rgba(255,200,120,0.18), rgba(255,200,120,0))'}} />
      <svg width={W} height={1920} style={{position: 'absolute', top: 0, left: 0}}>
        {/* telaio di ottone */}
        <rect x={x0 - 70} y={y0 - 60} width={cols * dx + 80} height={rows * dy + 60} rx={10} fill="none" stroke="#8A6A30" strokeWidth={10} />
        <rect x={x0 - 80} y={y0 + rows * dy} width={cols * dx + 100} height={40} fill="#6E5424" />
        <rect x={x0 - 80} y={y0 - 80} width={cols * dx + 100} height={30} fill="#6E5424" />
        {Array.from({length: cols}).map((_, c) => (
          <g key={c}>
            <rect x={x0 + c * dx - 6} y={y0 - 50} width={12} height={rows * dy + 40} fill="#B8913E" />
            {Array.from({length: rows}).map((_, r) => {
              const digit = Math.floor((t * (1.5 + c * 0.7 + r * 0.3) + c * 3 + r) % 10);
              const turning = st >= 1 && (r + c + Math.floor(t * 3)) % 4 === 0;
              return (
                <g key={r}>
                  <ellipse cx={x0 + c * dx} cy={y0 + r * dy} rx={50} ry={20} fill="#D8B060" stroke="#7A5A22" strokeWidth={3} />
                  <rect x={x0 + c * dx - 50} y={y0 + r * dy} width={100} height={28} fill="#B48A3C" />
                  <ellipse cx={x0 + c * dx} cy={y0 + r * dy + 28} rx={50} ry={18} fill="#8E6A2C" />
                  <text x={x0 + c * dx} y={y0 + r * dy + 24} textAnchor="middle" fontSize={24} fontWeight={800} fill={turning ? '#FFF2C8' : '#3A2810'}>{digit}</text>
                </g>
              );
            })}
          </g>
        ))}
        {/* catena di schede perforate (come quelle del telaio Jacquard) */}
        {st >= 2 ? Array.from({length: 9}).map((_, i) => {
          const x = -120 + i * 130 - 130 + cardShift;
          const enter = Math.min(1, Math.max(0, (x0 - 90 - x) / 120));
          return (
            <g key={i} transform={`translate(${x} 1130) rotate(${(i % 2) * 6 - 3})`} opacity={enter}>
              <rect width={120} height={170} rx={6} fill="#E9DDBD" stroke="#8A7550" strokeWidth={3} />
              {Array.from({length: 12}).map((_, h) => (
                ((h * 7 + i * 3) % 5 < 2) ? <circle key={h} cx={22 + (h % 4) * 26} cy={26 + Math.floor(h / 4) * 50} r={8} fill="#2A1E12" /> : null
              ))}
            </g>
          );
        }) : null}
        {st >= 2 ? <path d={`M${x0 - 90} 1210 C ${x0 - 40} 1210 ${x0 - 60} ${y0 + rows * dy + 20} ${x0} ${y0 + rows * dy + 20}`} stroke="#E8C67A" strokeWidth={4} strokeDasharray="12 10" fill="none" strokeDashoffset={-frame * 3} /> : null}
      </svg>
      {out ? results.map((r, i) => {
        const p = spring({frame: frame - 6 - i * 7, fps, config: {damping: 12}});
        return (
          <div key={i} style={{position: 'absolute', left: 850 + (i % 2) * 30, top: 420 + i * 110, opacity: p, transform: `translateX(${(1 - p) * -120}px) scale(${0.6 + 0.4 * p})`,
            fontFamily: seg.notes ? 'serif' : 'Montserrat', fontSize: seg.notes ? 80 : 46, fontWeight: 800, color: '#FFE2A0', textShadow: '0 0 18px rgba(255,200,90,0.7)'}}>{r}</div>
        );
      }) : null}
      <Head title={seg.title} sub={seg.sub} color={theme.gold} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- CALENDARIO (ottobre 1582)
// seg.stage: 1 = il mese normale, 1-31; 2 = i giorni dal 5 al 14 vengono barrati uno a uno e cadono;
// 3 = il calendario vero del 1582: giovedì 4, poi venerdì 15.
const DAYS = ['LUN', 'MAR', 'MER', 'GIO', 'VEN', 'SAB', 'DOM'];
export const CalendarScene: React.FC<{seg: Segment; theme: Theme}> = ({seg, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = Math.max(1, (seg.end - seg.start) * fps);
  const st: number = seg.stage ?? 1;
  const cw = 124, ch = 120, gx = (W - 7 * cw) / 2, gy = 560;
  const page = spring({frame, fps, config: {damping: 14}});
  const cells: React.ReactNode[] = [];
  for (let d = 1; d <= 31; d++) {
    const gone = d >= 5 && d <= 14;
    let idx = d - 1; // l'1 ottobre 1582 era lunedì
    let opacity = 1, dy = 0, rot = 0, cross = 0;
    if (st === 2 && gone) {
      const k = d - 5;
      cross = interpolate(frame, [dur * 0.1 + k * dur * 0.05, dur * 0.1 + k * dur * 0.05 + 6], [0, 1], clamp);
      const fall = interpolate(frame, [dur * 0.62 + k * 2, dur * 0.62 + k * 2 + 18], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
      dy = fall * 900; rot = fall * (k % 2 ? 40 : -40); opacity = 1 - fall;
    }
    if (st === 3) {
      if (gone) continue;
      const target = d <= 4 ? d - 1 : d - 11;
      const move = interpolate(frame, [dur * 0.1, dur * 0.55], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
      idx = idx + (target - idx) * move;
    }
    const col = ((idx % 7) + 7) % 7, row = Math.floor(idx / 7 + 1e-6);
    const x = gx + (st === 3 ? (idx - 7 * Math.floor(idx / 7)) : col) * cw, y = gy + (st === 3 ? Math.floor(idx / 7) : row) * ch;
    const hl = st === 3 && (d === 4 || d === 15);
    cells.push(
      <div key={d} style={{position: 'absolute', left: x + 6, top: y + 6 + dy, width: cw - 12, height: ch - 12, borderRadius: 10, opacity,
        transform: `rotate(${rot}deg)`, background: hl ? theme.gold : '#F3E7CC', border: `3px solid ${hl ? '#7A4F12' : '#C8B48C'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Anton', fontSize: 58, color: (d === 7 || d === 14 || d === 21 || d === 28) && st < 3 ? theme.red : '#2A1E12'}}>
        {d}
        {cross > 0 ? (
          <svg width={cw - 12} height={ch - 12} style={{position: 'absolute', left: 0, top: 0}}>
            <line x1={10} y1={10} x2={10 + (cw - 32) * cross} y2={10 + (ch - 32) * cross} stroke={theme.red} strokeWidth={10} strokeLinecap="round" />
            {cross > 0.5 ? <line x1={cw - 22} y1={10} x2={cw - 22 - (cw - 32) * (cross - 0.5) * 2} y2={10 + (ch - 32) * (cross - 0.5) * 2} stroke={theme.red} strokeWidth={10} strokeLinecap="round" /> : null}
          </svg>
        ) : null}
      </div>,
    );
  }
  const arrow = st === 3 ? spring({frame: frame - dur * 0.6, fps, config: {damping: 12}}) : 0;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 35%, #4A3520 0%, #1C130B 75%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: gx - 40, top: 330, width: 7 * cw + 80, height: 900, borderRadius: 18, background: '#E8D9B5',
        boxShadow: '0 30px 80px rgba(0,0,0,0.6)', transform: `translateY(${(1 - page) * 120}px) rotate(${(1 - page) * -3}deg)`, opacity: page}}>
        <div style={{height: 120, borderRadius: '18px 18px 0 0', background: theme.red, color: '#FFF3DA', fontFamily: 'Anton', fontSize: 78, textAlign: 'center', lineHeight: '120px', letterSpacing: 6}}>OTTOBRE 1582</div>
        <div style={{display: 'flex', marginLeft: 40, marginTop: 30}}>
          {DAYS.map((d) => <div key={d} style={{width: cw, textAlign: 'center', fontSize: 30, fontWeight: 800, color: '#6A5434'}}>{d}</div>)}
        </div>
        {/* anelli della pagina */}
        {[0.25, 0.5, 0.75].map((p) => <div key={p} style={{position: 'absolute', top: -26, left: `${p * 100}%`, width: 26, height: 60, borderRadius: 13, background: '#8A8A8A', border: '4px solid #555'}} />)}
      </div>
      <AbsoluteFill style={{opacity: page}}>{cells}</AbsoluteFill>
      {arrow > 0.01 ? (
        <svg width={W} height={1920} style={{position: 'absolute', top: 0, left: 0}} opacity={arrow}>
          <path d={`M${gx + 3 * cw + cw / 2} ${gy - 8} C ${gx + 3 * cw + cw} ${gy - 90} ${gx + 4 * cw} ${gy - 90} ${gx + 4 * cw + cw / 2} ${gy - 14}`} stroke={theme.gold} strokeWidth={10} fill="none" strokeLinecap="round" />
          <polygon points={`${gx + 4 * cw + cw / 2 - 18},${gy - 34} ${gx + 4 * cw + cw / 2 + 16},${gy - 36} ${gx + 4 * cw + cw / 2},${gy - 4}`} fill={theme.gold} />
        </svg>
      ) : null}
      <Head title={seg.title} sub={seg.sub} color={theme.gold} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- CORONA (rifatta il 14/12 su richiesta di Gio)
// Sala del trono al buio: tende di velluto, raggi di luce, polvere. La corona d'oro scende dall'alto ruotando piano,
// si posa su un cuscino rosso con nappe, le gemme scintillano e una lama di luce la attraversa; sotto, il nome su un nastro.
export const CrownScene: React.FC<{seg: Segment; theme: Theme}> = ({seg, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = Math.max(1, (seg.end - seg.start) * fps);
  const land = spring({frame: frame - 4, fps, config: {damping: 11, stiffness: 70}});
  const turn = Math.sin(frame / 22) * 0.18;          // la corona gira un poco su se stessa
  const cx = W / 2, cy = 690 + (1 - land) * -460;
  const sweep = interpolate(frame, [dur * 0.35, dur * 0.75], [-260, 260], clamp);
  const ribbon = spring({frame: frame - 14, fps, config: {damping: 14}});
  const glow = 0.6 + 0.25 * Math.sin(frame / 7);
  const gems = [{x: -150, y: -30, c: '#D6283A'}, {x: 0, y: -40, c: '#2A6BD6'}, {x: 150, y: -30, c: '#1E9E5A'}, {x: -75, y: -32, c: '#E8E0FF'}, {x: 75, y: -32, c: '#E8E0FF'}];
  const pts = [-210, -105, 0, 105, 210];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 38%, #3A1626 0%, #1A0A12 55%, #0B0408 100%)', overflow: 'hidden'}}>
      {/* tende di velluto ai lati */}
      {[0, 1].map((side) => Array.from({length: 4}).map((_, i) => (
        <div key={`${side}-${i}`} style={{position: 'absolute', top: 0, height: 1920, width: 90, left: side ? W - 90 * (i + 1) + 20 * i : 90 * i - 20 * i,
          background: 'linear-gradient(to right, #3A0612, #7A1428 50%, #2A040C)', opacity: 1 - i * 0.22,
          transform: `skewX(${(side ? -1 : 1) * (2 + Math.sin(frame / 30 + i) * 0.6)}deg)`}} />
      )))}
      {/* raggi di luce dall'alto */}
      {[-1, 0, 1].map((k) => (
        <div key={k} style={{position: 'absolute', left: cx - 160 + k * 170, top: -100, width: 320, height: 1300, opacity: 0.1 + 0.05 * Math.sin(frame / 11 + k),
          background: 'linear-gradient(rgba(255,226,150,0.9), rgba(255,226,150,0))', transform: `rotate(${k * 9}deg)`, transformOrigin: '50% 0'}} />
      ))}
      {/* polvere dorata */}
      {Array.from({length: 30}).map((_, i) => {
        const x = (i * 157) % W, y = 200 + ((i * 263 + frame * (0.8 + (i % 3) * 0.5)) % 1000);
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 5, height: 5, borderRadius: 3, background: '#FFE3A0', opacity: 0.15 + 0.25 * Math.abs(Math.sin(frame / 8 + i))}} />;
      })}
      <svg width={W} height={1920} style={{position: 'absolute', top: 0, left: 0}}>
        <defs>
          <linearGradient id="gold" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#FFF1B8" />
            <stop offset="0.35" stopColor="#F2C14E" />
            <stop offset="0.7" stopColor="#B07A1E" />
            <stop offset="1" stopColor="#6E4810" />
          </linearGradient>
          <linearGradient id="velvet" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#B0203A" />
            <stop offset="1" stopColor="#5A0A1A" />
          </linearGradient>
          <clipPath id="crownclip">
            <path d="M-230 60 L-250 -120 L-165 -40 L-105 -170 L-40 -50 L0 -200 L40 -50 L105 -170 L165 -40 L250 -120 L230 60 Z" />
          </clipPath>
        </defs>
        {/* cuscino */}
        <ellipse cx={cx} cy={930} rx={330} ry={40} fill="#000" opacity={0.45} />
        <path d={`M${cx - 320} 860 C ${cx - 340} 790 ${cx - 200} 760 ${cx} 762 C ${cx + 200} 760 ${cx + 340} 790 ${cx + 320} 860 C ${cx + 300} 920 ${cx - 300} 920 ${cx - 320} 860 Z`} fill="url(#velvet)" />
        <path d={`M${cx - 300} 815 C ${cx - 100} 790 ${cx + 100} 790 ${cx + 300} 815`} stroke="#E8B24A" strokeWidth={6} fill="none" opacity={0.7} />
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${cx + s * 318} 850) rotate(${Math.sin(frame / 15 + s) * 6})`}>
            <line x1={0} y1={0} x2={0} y2={60} stroke="#E8B24A" strokeWidth={6} />
            <path d="M-16 60 L16 60 L22 110 L-22 110 Z" fill="#E8B24A" />
          </g>
        ))}
        {/* alone */}
        <ellipse cx={cx} cy={cy - 40} rx={300} ry={220} fill="#FFD27A" opacity={0.07 * glow * land} style={{filter: "blur(30px)"}} />
        {/* corona */}
        <g transform={`translate(${cx} ${cy}) scale(${1 - Math.abs(turn) * 0.5} 1)`}>
          <path d="M-230 60 L-250 -120 L-165 -40 L-105 -170 L-40 -50 L0 -200 L40 -50 L105 -170 L165 -40 L250 -120 L230 60 Z"
            fill="url(#gold)" stroke="#5A3A08" strokeWidth={6} strokeLinejoin="round" />
          <rect x={-236} y={20} width={472} height={70} rx={12} fill="url(#gold)" stroke="#5A3A08" strokeWidth={6} />
          {Array.from({length: 9}).map((_, i) => <circle key={i} cx={-200 + i * 50} cy={55} r={9} fill="#FFF6D0" stroke="#8A5E14" strokeWidth={3} />)}
          {pts.map((x, i) => {
            const y = i % 2 ? -170 : i === 2 ? -200 : -120;
            return <circle key={i} cx={x * (i === 0 || i === 4 ? 1.19 : 1)} cy={y} r={16} fill="#FFF1B8" stroke="#8A5E14" strokeWidth={4} />;
          })}
          {gems.map((g, i) => (
            <g key={i}>
              <path d={`M${g.x} ${g.y - 26} L${g.x + 20} ${g.y} L${g.x} ${g.y + 26} L${g.x - 20} ${g.y} Z`} fill={g.c} stroke="#5A3A08" strokeWidth={4} />
              <path d={`M${g.x - 6} ${g.y - 12} L${g.x + 4} ${g.y - 4}`} stroke="#FFF" strokeWidth={4} opacity={0.8} />
            </g>
          ))}
          {/* lama di luce che attraversa l'oro */}
          <g clipPath="url(#crownclip)">
            <rect x={sweep} y={-220} width={60} height={320} fill="#FFFFFF" opacity={0.55} transform="skewX(-20)" />
          </g>
          {/* scintille sulle gemme */}
          {gems.map((g, i) => {
            const tw = Math.max(0, Math.sin(frame / 5 + i * 1.9));
            return <path key={i} d={`M${g.x + 14} ${g.y - 40 - 22 * tw} L${g.x + 18} ${g.y - 44} L${g.x + 14 + 22 * tw} ${g.y - 40} L${g.x + 18} ${g.y - 36} Z`} fill="#FFF" opacity={tw * land} />;
          })}
        </g>
      </svg>
      {/* nastro col nome */}
      {seg.title ? (
        <div style={{position: 'absolute', top: 1010, width: '100%', textAlign: 'center', opacity: ribbon, transform: `scaleX(${0.4 + 0.6 * ribbon})`}}>
          <span style={{display: 'inline-block', fontFamily: 'Anton', fontSize: 86, letterSpacing: 4, color: '#FFF3DA', padding: '6px 60px',
            background: 'linear-gradient(#B0203A, #6A0C1E)', clipPath: 'polygon(0 0, 100% 0, 96% 50%, 100% 100%, 0 100%, 4% 50%)', textShadow: '0 4px 12px #000'}}>{seg.title}</span>
          {seg.sub ? <div style={{fontSize: 42, fontWeight: 800, color: theme.gold, marginTop: 14, textShadow: '0 4px 14px #000'}}>{seg.sub}</div> : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
