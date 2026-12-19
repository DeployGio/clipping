// Video su misura: il rapinatore del succo di limone (Pittsburgh 1995) e l'effetto Dunning-Kruger.
// Stile: cartone caldo e buffo, colori limone/giallo, luci e ombre curate. Ogni frase ha la sua azione sulla parola giusta.
import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import {SuMisuraProps, quando, tra, molla, Tra, useT, fraseOra, W, INK} from './kit';
import {Persona, posaC} from '../Persone';

const ORO = '#F2C14E', ROSSO = '#E0352B', BLU = '#1B2A4A', LIMONE = '#FFE14D', VERDE = '#2FB57A';

// ---------------------------------------------------------------- pezzi disegnati
const Cifra: React.FC<{x: number; y: number; testo: string; size?: number; col?: string; o?: number}> = ({x, y, testo, size = 90, col = 'white', o = 1}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Anton, sans-serif" fontSize={size} fill={col} stroke={INK} strokeWidth={size / 14} paintOrder="stroke" opacity={o}>{testo}</text>
);

const Etichetta: React.FC<{x: number; y: number; sopra?: string; testo: string; col?: string; p: number}> = ({x, y, sopra, testo, col = ROSSO, p}) => {
  const w = Math.max(300, testo.length * 38 + 80);
  return (
    <g transform={`translate(${x} ${y}) scale(${p}) rotate(${(1 - p) * -8})`} opacity={Math.min(1, p * 2)} filter="url(#ombra)">
      <rect x={-w / 2} y={-54} width={w} height={108} rx={14} fill={col} stroke={INK} strokeWidth={6} />
      {sopra ? <text x={0} y={-22} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={26} fill="white" opacity={0.85}>{sopra}</text> : null}
      <text x={0} y={sopra ? 34 : 22} textAnchor="middle" fontFamily="Anton, sans-serif" fontSize={sopra ? 58 : 66} fill="white">{testo}</text>
    </g>
  );
};

const Fumetto: React.FC<{x: number; y: number; testo: string; p: number; w?: number; coda?: number}> = ({x, y, testo, p, w = 520, coda = -1}) => {
  const righe = testo.split('\n');
  const h = 60 + righe.length * 56;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={Math.min(1, p * 2)} filter="url(#ombra)">
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={40} fill="white" stroke={INK} strokeWidth={6} />
      <path d={`M${coda * 60},${h / 2 - 4} l${coda * 50},70 l${-coda * 10},-70 Z`} fill="white" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={coda * 60 - 20} y={h / 2 - 12} width={70} height={14} fill="white" />
      {righe.map((r, i) => <text key={i} x={0} y={-h / 2 + 70 + i * 56} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={54} fill={INK}>{r}</text>)}
    </g>
  );
};

const Limone: React.FC<{x: number; y: number; s?: number; r?: number; meta?: boolean; spremi?: number}> = ({x, y, s = 1, r = 0, meta, spremi = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * (1 - spremi * 0.15)} ${s * (1 + spremi * 0.08)})`}>
    <ellipse cx={4} cy={10} rx={96} ry={66} fill="black" opacity={0.2} />
    {meta ? (
      <g>
        <ellipse rx={92} ry={64} fill={LIMONE} stroke={INK} strokeWidth={6} />
        <ellipse rx={74} ry={50} fill="#FFF6B0" />
        {Array.from({length: 8}).map((_, k) => <path key={k} d={`M0,0 L${Math.cos(k * 0.785) * 70},${Math.sin(k * 0.785) * 46}`} stroke="#F2D23A" strokeWidth={5} />)}
        <ellipse rx={10} ry={8} fill="#FFFBE0" />
      </g>
    ) : (
      <g>
        <path d="M-96,0 Q-90,-62 0,-64 Q90,-62 96,0 Q90,62 0,64 Q-90,62 -96,0 Z" fill={LIMONE} stroke={INK} strokeWidth={6} />
        <path d="M-96,0 l-18,-6 l2,14 Z M96,0 l18,-6 l-2,14 Z" fill="#E8C82E" stroke={INK} strokeWidth={4} />
        <ellipse cx={-30} cy={-28} rx={34} ry={14} fill="white" opacity={0.55} />
        {Array.from({length: 14}).map((_, k) => <circle key={k} cx={-70 + ((k * 37) % 140)} cy={-40 + ((k * 23) % 80)} r={2.5} fill="#E8C82E" />)}
      </g>
    )}
  </g>
);

// faccia grande da cartone (aggancio e finale): succo che cola, occhi che bruciano
const Faccia: React.FC<{t: number; succo: number; brucia?: number; fantasma?: number; sorriso?: number}> = ({t, succo, brucia = 0, fantasma = 0, sorriso = 0.5}) => (
  <g opacity={1 - fantasma * 0.75}>
    <ellipse cx={540} cy={1250} rx={330} ry={150} fill="#2F3E5C" stroke={INK} strokeWidth={8} />
    <rect x={470} y={1000} width={140} height={160} fill="#C98E62" stroke={INK} strokeWidth={7} />
    <ellipse cx={540} cy={720} rx={290} ry={330} fill="#C98E62" stroke={INK} strokeWidth={8} />
    <ellipse cx={460} cy={600} rx={120} ry={70} fill="white" opacity={0.12} />
    <path d="M260,560 Q260,330 540,320 Q820,330 820,560 Q760,430 540,430 Q320,430 260,560 Z" fill="#1A1A1A" stroke={INK} strokeWidth={6} />
    <ellipse cx={250} cy={730} rx={40} ry={70} fill="#B77E54" stroke={INK} strokeWidth={6} /><ellipse cx={830} cy={730} rx={40} ry={70} fill="#B77E54" stroke={INK} strokeWidth={6} />
    {[430, 650].map((ex, k) => (
      <g key={ex}>
        <ellipse cx={ex} cy={690} rx={62} ry={52 - brucia * 30} fill={brucia > 0.3 ? '#FFB0B0' : 'white'} stroke={INK} strokeWidth={6} />
        <circle cx={ex + 8} cy={694} r={24 - brucia * 10} fill={INK} />
        <circle cx={ex + 16} cy={684} r={7} fill="white" />
        {brucia > 0.3 ? <path d={`M${ex - 30},${745} q-6,${30 + Math.sin(t * 6 + k) * 10} 4,${60}`} stroke="#7FD3FF" strokeWidth={14} fill="none" strokeLinecap="round" /> : null}
        <path d={`M${ex - 60},${620 - brucia * 10} Q${ex},${590 + brucia * 20} ${ex + 60},${620 - brucia * 10}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      </g>
    ))}
    <path d="M540,720 q-30,70 0,90 q20,4 30,-6" stroke={INK} strokeWidth={7} fill="#B77E54" />
    <path d={`M430,${880} Q540,${880 + 70 * sorriso} 650,${880}`} stroke={INK} strokeWidth={10} fill={sorriso > 0.6 ? '#7A2E2E' : 'none'} strokeLinecap="round" />
    {/* succo di limone che cola sulla faccia */}
    {succo > 0 ? Array.from({length: 9}).map((_, k) => {
      const x = 330 + k * 52, l = Math.min(1, succo * 1.4 - k * 0.05) * (120 + (k % 3) * 80);
      return l > 0 ? <g key={k} opacity={0.85}><path d={`M${x},${520 + (k % 2) * 30} v${l}`} stroke={LIMONE} strokeWidth={18} strokeLinecap="round" /><circle cx={x} cy={520 + (k % 2) * 30 + l + Math.sin(t * 4 + k) * 4} r={13} fill={LIMONE} /></g> : null;
    }) : null}
    {succo > 0 ? <ellipse cx={540} cy={700} rx={290} ry={330} fill={LIMONE} opacity={0.18 * succo} /> : null}
    {fantasma > 0 ? <ellipse cx={540} cy={720} rx={300} ry={340} fill="none" stroke="white" strokeWidth={8} strokeDasharray="22 16" opacity={fantasma} /> : null}
  </g>
);

const Polaroid: React.FC<{x: number; y: number; s?: number; r?: number; svil: number; vuota: boolean; children?: React.ReactNode}> = ({x, y, s = 1, r = 0, svil, vuota, children}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} filter="url(#ombra)">
    <rect x={-170} y={-200} width={340} height={400} rx={8} fill="#FBFBF6" stroke={INK} strokeWidth={5} />
    <rect x={-145} y={-175} width={290} height={290} fill="#2A2A2A" />
    <g opacity={svil}>
      <rect x={-145} y={-175} width={290} height={290} fill="#E8DCC0" />
      <rect x={-145} y={-175} width={290} height={120} fill="#D6C7A4" />
      <path d="M-145,30 L-60,-40 L20,10 L145,-70 V115 H-145 Z" fill="#CBB892" opacity={0.6} />
      {vuota ? <g><rect x={-30} y={-150} width={60} height={20} fill="#AAA" /><circle cx={0} cy={-120} r={18} fill="#FFF6C8" /></g> : children}
    </g>
  </g>
);

const Telecamera: React.FC<{x: number; y: number; s?: number; r?: number; t: number; rec?: boolean}> = ({x, y, s = 1, r = 0, t, rec = true}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-12} y={-80} width={24} height={60} fill="#555" />
    <rect x={-90} y={-30} width={150} height={70} rx={14} fill="#E8E8E8" stroke={INK} strokeWidth={5} />
    <rect x={60} y={-20} width={36} height={50} rx={6} fill="#333" stroke={INK} strokeWidth={4} />
    <circle cx={96} cy={5} r={14} fill="#5AB8D8" stroke={INK} strokeWidth={3} />
    {rec ? <circle cx={-60} cy={-10} r={9} fill={ROSSO} opacity={Math.floor(t * 2) % 2 ? 1 : 0.3} /> : null}
  </g>
);

const Banca: React.FC<{t: number; nome: string; col: string}> = ({t, nome, col}) => (
  <g>
    <rect width={1080} height={1130} fill="#E9E1CF" />
    <rect width={1080} height={1130} fill="#888" filter="url(#grana)" />
    {[0, 1, 2, 3].map((k) => <g key={k}><rect x={60 + k * 270} y={120} width={70} height={900} fill="#F4EEDF" stroke="#C9BFA6" strokeWidth={4} /><rect x={50 + k * 270} y={110} width={90} height={24} fill="#D9CFB4" /></g>)}
    <rect x={0} y={60} width={1080} height={90} fill={col} />
    <text x={540} y={124} textAnchor="middle" fontFamily="Anton" fontSize={60} fill="white">{nome}</text>
    {/* orologio */}
    <g transform="translate(900 260)"><circle r={60} fill="white" stroke={INK} strokeWidth={6} /><path d={`M0,0 L${Math.sin(t * 0.5) * 34},${-Math.cos(t * 0.5) * 34} M0,0 L${Math.sin(t * 6) * 48},${-Math.cos(t * 6) * 48}`} stroke={INK} strokeWidth={6} strokeLinecap="round" /></g>
    {/* bancone con vetro */}
    <rect x={560} y={800} width={520} height={330} fill="url(#legno)" stroke={INK} strokeWidth={6} />
    <rect x={560} y={560} width={520} height={240} fill="#BFE3F2" opacity={0.35} stroke="#8AB8CC" strokeWidth={5} />
    <path d="M600,580 l60,200 M680,580 l40,140" stroke="white" strokeWidth={8} opacity={0.5} />
    <rect x={0} y={1130} width={1080} height={800} fill="#B8A88A" />
    {Array.from({length: 7}).map((_, k) => <path key={k} d={`M${k * 180},1130 L${k * 180 - 200},1920`} stroke="#A39375" strokeWidth={4} />)}
    <path d="M0,1130 H1080" stroke="#8A7A5E" strokeWidth={8} />
  </g>
);

const Soggiorno: React.FC<{t: number; notte?: boolean}> = ({t, notte}) => (
  <g>
    <rect width={1080} height={1130} fill={notte ? '#3A3550' : '#E8D9B0'} />
    {Array.from({length: 14}).map((_, k) => <rect key={k} x={k * 80} y={0} width={34} height={1130} fill={notte ? '#332E48' : '#E0CFA0'} opacity={0.7} />)}
    <rect width={1080} height={1130} fill="#888" filter="url(#grana)" />
    <g transform="translate(160 330)"><rect x={-110} y={-130} width={220} height={260} fill={notte ? '#0B1030' : '#9CC9F0'} stroke="#F4EEDF" strokeWidth={14} />{notte ? <circle cx={40} cy={-50} r={30} fill="#FFF3C4" /> : <circle cx={40} cy={-50} r={34} fill="#FFE58A" />}<path d="M0,-130 V130 M-110,0 H110" stroke="#F4EEDF" strokeWidth={8} /></g>
    <rect y={1040} width={1080} height={90} fill="#8A6A44" stroke={INK} strokeWidth={4} />
    <rect y={1130} width={1080} height={800} fill="url(#legno)" />
    {Array.from({length: 9}).map((_, k) => <path key={k} d={`M0,${1160 + k * 80} H1080`} stroke="#5A3E26" strokeWidth={4} />)}
    <g transform="translate(540 980)"><path d="M-330,150 V-20 Q-330,-90 -260,-90 H260 Q330,-90 330,-20 V150 Z" fill="#B3463A" stroke={INK} strokeWidth={6} /><rect x={-300} y={40} width={600} height={110} rx={20} fill="#C9574A" stroke={INK} strokeWidth={5} /></g>
    {notte ? <ellipse cx={540} cy={600} rx={500} ry={400} fill="#7FB8FF" opacity={0.08 + 0.04 * Math.sin(t * 12)} /> : null}
  </g>
);

const Tv: React.FC<{x: number; y: number; s?: number; t: number; children?: React.ReactNode}> = ({x, y, s = 1, t, children}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#ombra)">
    <rect x={-260} y={-190} width={520} height={360} rx={28} fill="#5A3E26" stroke={INK} strokeWidth={7} />
    <rect x={-230} y={-160} width={400} height={300} rx={18} fill="#0E1A22" stroke={INK} strokeWidth={5} />
    <g transform="translate(-30 -10)">{children}</g>
    <rect x={-230} y={-160} width={400} height={300} rx={18} fill="white" opacity={0.04 + 0.03 * Math.sin(t * 20)} />
    {[0, 1].map((k) => <circle key={k} cx={215} cy={-90 + k * 70} r={18} fill="#2A1E14" stroke={INK} strokeWidth={4} />)}
    <path d="M-160,170 l-40,80 M160,170 l40,80" stroke={INK} strokeWidth={10} />
  </g>
);

const Grafico: React.FC<{p: number; t: number}> = ({p, t}) => {
  // la curva di Dunning-Kruger: sicurezza (su) contro competenza (destra)
  const pts = Array.from({length: 60}).map((_, i) => {
    const x = i / 59;
    const y = 0.95 * Math.exp(-Math.pow((x - 0.12) / 0.09, 2)) + 0.12 + 0.7 * Math.max(0, x - 0.3) ** 1.2 * (x > 0.3 ? 1 : 0) - 0.08 * Math.exp(-Math.pow((x - 0.35) / 0.08, 2));
    return [140 + x * 800, 1000 - y * 560];
  });
  const n = Math.max(2, Math.floor(p * pts.length));
  const d = pts.slice(0, n).map((q, i) => `${i ? 'L' : 'M'}${q[0]},${q[1]}`).join(' ');
  const last = pts[n - 1];
  return (
    <g>
      <rect x={90} y={360} width={900} height={720} rx={24} fill="white" stroke={INK} strokeWidth={6} filter="url(#ombra)" />
      <path d="M140,420 V1000 H960" stroke={INK} strokeWidth={6} fill="none" />
      <text x={150} y={410} fontFamily="Montserrat" fontWeight={800} fontSize={30} fill={INK}>SICUREZZA</text>
      <text x={950} y={1050} textAnchor="end" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill={INK}>QUANTO NE SAI</text>
      <path d={d} stroke={ROSSO} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={14} fill={ROSSO} />
      {p > 0.25 ? <g opacity={tra(p, 0.25, 0.4)}><Limone x={236} y={420 + Math.sin(t * 3) * 6} s={0.5} r={-10} /></g> : null}
    </g>
  );
};
// ---------------------------------------------------------------- grafica curata (Gio 19/12): luci, ombre, materiali
const Defs: React.FC = () => (
  <defs>
    <filter id="ombra" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#000" floodOpacity="0.35" /></filter>
    <filter id="grana" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.10 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
    <filter id="cemento" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="4" seed="8" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.22 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
    <filter id="sfoca"><feGaussianBlur stdDeviation="6" /></filter>
    <filter id="bagliore" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
    <radialGradient id="faro" cx="0.5" cy="0.38" r="0.6"><stop offset="0" stopColor="#3E5A92" /><stop offset="0.55" stopColor="#1B2A4A" /><stop offset="1" stopColor="#0B1226" /></radialGradient>
    <linearGradient id="muroG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2B2F38" /><stop offset="0.55" stopColor="#4A505C" /><stop offset="1" stopColor="#30343C" /></linearGradient>
    <linearGradient id="pavG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A3E46" /><stop offset="1" stopColor="#16181D" /></linearGradient>
    <linearGradient id="cieloG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4F8FD6" /><stop offset="0.7" stopColor="#A8D4F5" /><stop offset="1" stopColor="#E8F4FF" /></linearGradient>
    <linearGradient id="notteG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060A24" /><stop offset="0.7" stopColor="#1A2350" /><stop offset="1" stopColor="#3A2E5A" /></linearGradient>
    <linearGradient id="erbaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6FB352" /><stop offset="1" stopColor="#3E7A34" /></linearGradient>
    <linearGradient id="metallo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E4E9EE" /><stop offset="0.45" stopColor="#A9B2BC" /><stop offset="0.55" stopColor="#C8D0D8" /><stop offset="1" stopColor="#7C8691" /></linearGradient>
    <linearGradient id="legno" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6E4A2C" /><stop offset="0.5" stopColor="#8A5E38" /><stop offset="1" stopColor="#6A4428" /></linearGradient>
    <linearGradient id="carta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2E6CC" /><stop offset="1" stopColor="#D9C8A4" /></linearGradient>
    <radialGradient id="cono" cx="0.5" cy="0" r="1"><stop offset="0" stopColor="#FFF1C4" stopOpacity="0.55" /><stop offset="1" stopColor="#FFF1C4" stopOpacity="0" /></radialGradient>
  </defs>
);

// muro del sotterraneo: cemento con grana, pannelli rivettati, tubi, lampade con coni di luce, pavimento lucido
const Sotterraneo: React.FC<{t: number; w?: number; x0?: number}> = ({t, w = 1080, x0 = 0}) => (
  <g>
    <rect x={x0} width={w} height={1140} fill="url(#muroG)" />
    <rect x={x0} width={w} height={1140} fill="#888" filter="url(#cemento)" />
    {Array.from({length: Math.ceil(w / 270)}).map((_, k) => (
      <g key={k} transform={`translate(${x0 + k * 270} 0)`}>
        <rect x={10} y={640} width={250} height={480} rx={6} fill="#3E434D" stroke="#2A2D34" strokeWidth={4} />
        {[0, 1, 2, 3].map((j) => <circle key={j} cx={j % 2 ? 248 : 22} cy={j < 2 ? 652 : 1108} r={5} fill="#7C8691" />)}
        <path d="M40,700 H230 M40,1060 H230" stroke="#4E5460" strokeWidth={3} />
      </g>
    ))}
    <rect x={x0} y={70} width={w} height={22} fill="#5E646E" stroke="#2A2D34" strokeWidth={3} />
    <rect x={x0} y={104} width={w} height={12} fill="#8A6A2E" stroke="#2A2D34" strokeWidth={2} />
    {Array.from({length: Math.ceil(w / 360)}).map((_, k) => {
      const lx = x0 + 180 + k * 360, fl = 0.85 + 0.15 * Math.sin(t * 9 + k * 3) * Math.sin(t * 2.3 + k);
      return (
        <g key={k}>
          <path d={`M${lx - 40},150 L${lx - 260},1140 H${lx + 260} L${lx + 40},150 Z`} fill="url(#cono)" opacity={0.55 * fl} />
          <rect x={lx - 50} y={120} width={100} height={30} rx={8} fill="#2A2D34" />
          <ellipse cx={lx} cy={152} rx={44} ry={10} fill="#FFF1C4" opacity={fl} />
          <ellipse cx={lx} cy={160} rx={90} ry={40} fill="#FFF1C4" opacity={0.25 * fl} filter="url(#bagliore)" />
        </g>
      );
    })}
    <rect x={x0} y={1130} width={w} height={800} fill="url(#pavG)" />
    <rect x={x0} y={1130} width={w} height={8} fill="#5E646E" />
    {Array.from({length: 12}).map((_, k) => <path key={k} d={`M${x0 + k * 110},1138 L${x0 + k * 110 - 240},1920`} stroke="#2A2D34" strokeWidth={3} opacity={0.6} />)}
    {Array.from({length: 18}).map((_, k) => {
      const px = x0 + ((k * 173 + t * 14) % w), py = 300 + ((k * 97 + t * 9) % 800);
      return <circle key={k} cx={px} cy={py} r={2 + (k % 3)} fill="#FFF1C4" opacity={0.35} />;
    })}
  </g>
);

// panno di velluto con faro dall'alto (aggancio e finale)
const Velluto: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#faro)" />
    {Array.from({length: 9}).map((_, k) => <path key={k} d={`M${k * 135 - 40},0 Q${k * 135 + 30 + Math.sin(t + k) * 12},600 ${k * 135 - 20},1300`} stroke="#0B1226" strokeWidth={34} opacity={0.35} fill="none" />)}
    <path d="M540,-40 L120,1180 H960 Z" fill="url(#cono)" opacity={0.45} />
    <ellipse cx={540} cy={1060} rx={460} ry={90} fill="#0B1226" opacity={0.6} />
    <rect width={1080} height={1920} fill="#888" filter="url(#grana)" />
  </g>
);

const Nuvole: React.FC<{t: number; y?: number}> = ({t, y = 120}) => (
  <g>
    {[0, 1, 2, 3].map((k) => {
      const x = ((k * 330 + t * (14 + k * 4)) % 1500) - 200;
      return (
        <g key={k} transform={`translate(${x} ${y + (k % 2) * 90}) scale(${0.8 + (k % 3) * 0.25})`} opacity={0.92}>
          <ellipse cx={0} cy={0} rx={90} ry={40} fill="white" /><ellipse cx={60} cy={-20} rx={60} ry={42} fill="white" /><ellipse cx={-50} cy={-14} rx={50} ry={34} fill="white" />
          <ellipse cx={10} cy={16} rx={110} ry={18} fill="#D8E8F5" />
        </g>
      );
    })}
  </g>
);


// ---------------------------------------------------------------- il video
export const Attuale: React.FC<SuMisuraProps> = ({parole, frasi}) => {
  const t = useT();
  const Q = (f: number, w?: string) => quando(frasi, parole, f, w);
  const F = (f: number) => frasi[f] ?? {s: 999, e: 999, testo: ''};
  const {i: fi} = fraseOra(frasi, t);
  const stanze: [number, number][] = [[0, 0], [1, 1], [2, 4], [5, 7], [8, 12], [13, 15], [16, 18], [19, 23], [24, 24]];
  const si = stanze.findIndex(([a, b]) => fi >= a && fi <= b);
  const inizio = F(stanze[si][0]).s;
  const pIn = si === 0 ? 1 : tra(t, inizio, inizio + 0.35, Easing.out(Easing.cubic));

  const Wheeler = (x: number, y: number, s: number, az?: string, r = 0, mood: any = 'happy', flip = false, prop?: string, walking = false, succo = 0) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Persona tipo="generico" colori={['#2F3E5C', '#F2C14E', '#2A2D34']} pelle="#C98E62" capelli="#1A1A1A" mood={mood} flip={flip}
        posa={posaC(az, t, r, 3, walking)} frame={t * 30} prop={prop} />
      {succo > 0 ? Array.from({length: 5}).map((_, k) => <circle key={k} cx={(flip ? -1 : 1) * (-20 + k * 12)} cy={-470 + ((t * 60 + k * 17) % 60)} r={5} fill={LIMONE} opacity={succo} />) : null}
    </g>
  );
  const Amico = (x: number, y: number, s: number, az?: string, r = 0, flip = false) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Persona tipo="ragazzo" colori={['#2FB57A', '#E0352B', '#2F3E5C']} pelle="#8E5B3E" capelli="#1A1A1A" mood="sly" flip={flip} posa={posaC(az, t, r, 3, false)} frame={t * 30} />
    </g>
  );

  let scena: React.ReactNode = null;

  if (si === 0) {
    // AGGANCIO: primo piano, il limone si spreme sulla faccia, il succo cola, il contorno diventa "invisibile"
    const tl = Q(0, 'limone');
    const spremi = tra(t, tl - 0.3, tl + 0.3);
    const ti = Q(0, 'invisibile');
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1920} fill="url(#faro)" />
        <path d="M540,-40 L80,1300 H1000 Z" fill="url(#cono)" opacity={0.4} />
        <Faccia t={t} succo={tra(t, tl, tl + 1.2)} fantasma={tra(t, ti, ti + 0.6) * (0.6 + 0.4 * Math.sin(t * 5))} sorriso={0.8} />
        <g transform={`translate(${540 + (1 - molla(t, tl - 0.8)) * 600} 330)`}>
          <Limone x={0} y={0} s={1.5} r={-25} meta spremi={spremi} />
          {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={-20 + k * 10} cy={70 + ((t * 300 + k * 40) % 180)} r={9} fill={LIMONE} opacity={spremi} />)}
        </g>
        <Tra t={t} a={ti} b={F(1).s}><Etichetta x={540} y={1180} testo="INVISIBILE?" col={BLU} p={molla(t, ti)} /></Tra>
      </svg>
    );
  } else if (si === 1) {
    // PITTSBURGH, GENNAIO 1995: città con i ponti gialli, i fiumi, la neve che cade
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1920} fill="url(#cieloG)" />
        <Nuvole t={t} y={200} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const h = 260 + ((k * 97) % 320);
          return <g key={k}><rect x={40 + k * 125} y={820 - h} width={110} height={h} fill={['#7A8CA8', '#5E6E88', '#8E9CB6', '#6A7A96'][k % 4]} stroke={INK} strokeWidth={4} />
            {Array.from({length: Math.floor(h / 50)}).map((_, j) => <rect key={j} x={56 + k * 125} y={840 - h + j * 50} width={78} height={18} fill="#C8D8EE" opacity={0.7} />)}</g>;
        })}
        <rect y={820} width={1080} height={320} fill="#3E6E9A" />
        {Array.from({length: 10}).map((_, k) => <path key={k} d={`M${((k * 140 + t * 30) % 1200) - 100},${860 + (k % 4) * 60} h80`} stroke="#8EC5E8" strokeWidth={5} opacity={0.6} />)}
        {/* ponte giallo */}
        <path d="M-20,900 H1100" stroke="#F2C14E" strokeWidth={26} />
        <path d="M120,900 Q540,640 960,900" stroke="#F2C14E" strokeWidth={20} fill="none" />
        {Array.from({length: 15}).map((_, k) => { const x = 160 + k * 54; const y = 900 - 260 * (1 - Math.pow((x - 540) / 420, 2)); return <path key={k} d={`M${x},${y} V900`} stroke="#F2C14E" strokeWidth={6} />; })}
        <rect y={1130} width={1080} height={800} fill="#E8EEF4" />
        {Array.from({length: 50}).map((_, k) => <circle key={k} cx={(k * 211 + Math.sin(t + k) * 30) % 1080} cy={((k * 97) + t * (60 + (k % 4) * 20)) % 1150} r={3 + (k % 3) * 2} fill="white" opacity={0.85} />)}
        <Etichetta x={540} y={300} sopra="STATI UNITI" testo="PITTSBURGH" col={ROSSO} p={molla(t, Q(1, 'pittsburgh'))} />
        <Etichetta x={540} y={450} sopra="GENNAIO" testo="1995" col={BLU} p={molla(t, Q(1, '1995'))} />
      </svg>
    );
  } else if (si === 2) {
    // IL TRUCCO: l'amico spiega; il foglio scritto col limone resta bianco; il pensiero di Wheeler
    const t3 = F(3).s, tb = Q(3, 'bianco');
    const t4 = F(4).s;
    const scritta = 'TI VEDO';
    const nScr = Math.floor(Math.max(0, Math.min(1, (t - Q(3, 'scrivi')) / 0.9)) * scritta.length);
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <Soggiorno t={t} />
        {Wheeler(300, 1150, 1.3, t > t4 ? 'parla' : undefined, t4, t > t4 ? 'happy' : 'calm', false)}
        {Amico(790, 1150, 1.25, t < t3 ? 'parla' : 'indica', F(2).s, true)}
        <Tra t={t} a={Q(2, 'trucco')} b={t3}><Fumetto x={720} y={330} testo={'Ti spiego\nun trucco...'} p={molla(t, Q(2, 'trucco'))} w={420} coda={1} /></Tra>
        <Tra t={t} a={t3} b={t4}>
          <g transform={`translate(540 430) rotate(-4) scale(${molla(t, t3)})`} filter="url(#ombra)">
            <rect x={-260} y={-180} width={520} height={360} fill="#FBF8EE" stroke={INK} strokeWidth={5} />
            {Array.from({length: 7}).map((_, k) => <path key={k} d={`M-230,${-130 + k * 44} H230`} stroke="#B8D8F0" strokeWidth={3} />)}
            <text x={0} y={30} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={120} fill="#E8C82E" opacity={t > tb ? 1 - tra(t, tb, tb + 0.6) : 0.9}>{scritta.slice(0, nScr)}</text>
            <g transform={`translate(${-160 + nScr * 48} ${t < tb ? 0 : -60}) rotate(30)`}><rect x={-8} y={-120} width={16} height={120} fill="#8A6A44" /><path d="M-10,0 l10,30 l10,-30 Z" fill={LIMONE} stroke={INK} strokeWidth={3} /></g>
            {t > tb ? <Cifra x={0} y={150} testo="BIANCO!" size={60} col={LIMONE} /> : null}
          </g>
        </Tra>
        <Tra t={t} a={t4} b={F(5).s}>
          <g transform={`translate(420 380) scale(${molla(t, t4)})`} filter="url(#ombra)">
            <ellipse rx={300} ry={200} fill="white" stroke={INK} strokeWidth={6} />
            {[[150, 230, 30], [110, 290, 18]].map(([cx, cy, r], k) => <circle key={k} cx={-cx} cy={cy} r={r} fill="white" stroke={INK} strokeWidth={5} />)}
            <g transform="translate(-90 0) scale(0.32)"><Faccia t={t} succo={1} sorriso={0.8} fantasma={0.6 + 0.4 * Math.sin(t * 4)} /></g>
            <g opacity={tra(t, Q(4, 'telecamere'), Q(4, 'telecamere') + 0.3)}>
              <Telecamera x={140} y={-20} s={0.8} t={t} />
              <path d="M70,-90 L230,70 M230,-90 L70,70" stroke={ROSSO} strokeWidth={18} strokeLinecap="round" opacity={tra(t, Q(4, 'vedono'), Q(4, 'vedono') + 0.2)} />
            </g>
          </g>
        </Tra>
      </svg>
    );
  } else if (si === 3) {
    // LA PROVA CON LA POLAROID: si spreme il limone in faccia, flash, la foto si sviluppa ed è vuota;
    // poi si vede che la macchina puntava sul soffitto, ma lui alza il pollice
    const tl = Q(5, 'limone'), tp = Q(5, 'polaroid');
    const flash = t > tp && t < tp + 0.25 ? 1 - (t - tp) / 0.25 : 0;
    const t6 = F(6).s, t7 = F(7).s, tf = Q(7, 'funziona');
    const camR = t > t7 ? -70 * tra(t, t7, t7 + 0.6) : 0;
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        {/* bagno: piastrelle, specchio, lavandino */}
        <rect width={1080} height={1130} fill="#CFE6E8" />
        {Array.from({length: 18}).map((_, r) => Array.from({length: 10}).map((_, c) => <rect key={`${r}${c}`} x={c * 110 + 4} y={r * 64 + 4} width={104} height={58} rx={4} fill="#DCF0F2" stroke="#B8D4D8" strokeWidth={2} />))}
        <g transform="translate(760 430)" filter="url(#ombra)"><rect x={-200} y={-260} width={400} height={480} rx={30} fill="#9FD6E8" stroke="#C9C9C9" strokeWidth={16} /><path d="M-150,-200 l90,-40 M-150,-130 l170,-80" stroke="white" strokeWidth={14} opacity={0.6} /></g>
        <g transform="translate(760 980)"><path d="M-220,0 H220 Q200,120 0,130 Q-200,120 -220,0 Z" fill="white" stroke={INK} strokeWidth={6} /><rect x={-20} y={-80} width={40} height={80} fill="#C0C0C0" stroke={INK} strokeWidth={4} /></g>
        <rect y={1130} width={1080} height={800} fill="#A8C4C8" />
        {Array.from({length: 10}).map((_, k) => <path key={k} d={`M${k * 120},1130 V1920`} stroke="#94B0B4" strokeWidth={4} />)}
        {Wheeler(330, 1150, 1.35, t < tp ? 'esulta' : t > tf ? 'esulta' : 'parla', t < tp ? tl : tf, t > t6 && t < tf ? 'shock' : 'happy', false, t > tp && t < t6 ? 'telefono' : undefined, false, tra(t, tl, tl + 0.4))}
        <Tra t={t} a={tl - 0.4} b={tp}><g transform={`translate(330 ${520 + Math.sin(t * 8) * 6})`}><Limone x={0} y={0} s={0.9} meta spremi={tra(t, tl, tl + 0.3)} />{[0, 1, 2].map((k) => <circle key={k} cx={-10 + k * 10} cy={60 + ((t * 300 + k * 40) % 120)} r={8} fill={LIMONE} />)}</g></Tra>
        {/* la polaroid in mano: puntata verso l'alto (sbagliato) */}
        <Tra t={t} a={tp - 0.3} b={F(8).s}>
          <g transform={`translate(560 ${560}) rotate(${camR})`}>
            <rect x={-90} y={-60} width={180} height={120} rx={16} fill="#F4F4F0" stroke={INK} strokeWidth={5} />
            <rect x={-90} y={-60} width={180} height={34} rx={10} fill="#3A3A3A" />
            {[ROSSO, ORO, VERDE, '#3D7BE0'].map((c, k) => <rect key={k} x={-80 + k * 18} y={-20} width={14} height={60} fill={c} />)}
            <circle cx={30} cy={10} r={34} fill="#222" stroke={INK} strokeWidth={4} /><circle cx={30} cy={10} r={16} fill="#5AB8D8" />
            {t > t7 ? <path d="M30,-60 V-260" stroke={ROSSO} strokeWidth={8} strokeDasharray="20 14" opacity={tra(t, t7 + 0.3, t7 + 0.6)} /> : null}
          </g>
        </Tra>
        {/* la foto che esce e si sviluppa */}
        <Tra t={t} a={t6 - 0.1} b={t7 + 0.4}>
          <Polaroid x={720 + (t > t7 ? 0 : 0)} y={interpolate(t, [t6, t6 + 0.6], [620, 420], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} s={1.2} r={6} svil={tra(t, t6 + 0.3, t6 + 1.6)} vuota />
          {t > Q(6, 'non') ? <g transform={`translate(720 420) scale(${molla(t, Q(6, 'non'))})`}><Cifra x={0} y={30} testo="NESSUNO!" size={90} col={LIMONE} /></g> : null}
        </Tra>
        <Tra t={t} a={tf} b={F(8).s}><Fumetto x={600} y={300} testo="FUNZIONA!" p={molla(t, tf)} w={420} /></Tra>
        <rect width={1080} height={1920} fill="white" opacity={flash} />
      </svg>
    );
  } else if (si === 4) {
    // LE BANCHE: entra a volto scoperto, occhi che bruciano, soldi nel sacchetto, guarda la telecamera;
    // seconda banca; il monitor di sicurezza mostra la sua faccia nitidissima
    const t8 = F(8).s, t9 = F(9).s, t10 = F(10).s, t11 = F(11).s, t12 = F(12).s;
    const seconda = t >= t11;
    const brucia = tra(t, Q(9, 'bruciano') - 0.2, Q(9, 'bruciano') + 0.3);
    const entra = seconda ? tra(t, t11, t11 + 1.4) : tra(t, t8, Q(8, 'banca') + 0.8);
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <Banca t={t} nome={seconda ? 'SECONDA BANCA' : 'BANCA'} col={seconda ? '#2F6E4A' : '#1F3A68'} />
        <Telecamera x={160} y={230} s={1.2} r={20} t={t} />
        <path d={`M270,280 L${560 + Math.sin(t) * 30},1100 H${200 + Math.sin(t) * 30} Z`} fill="#FF4D4D" opacity={0.07} />
        {/* impiegata dietro il vetro */}
        <g transform="translate(860 840) scale(0.95)"><Persona tipo="donna" colori={['#6A2E8E', '#E8C14A', '#2A2A30']} pelle="#F1C9A5" capelli="#6B3A1E" mood={t > t10 ? 'shock' : 'calm'} flip posa={posaC(t > Q(10, 'soldi') ? 'conta_soldi' : undefined, t, Q(10, 'soldi'), 3, false)} frame={t * 30} /></g>
        {Wheeler(interpolate(entra, [0, 1], [-160, 430]), 1150, 1.35, entra < 1 ? 'cammina' : t > Q(10, 'telecamere') && t < t11 ? 'indica' : 'parla', entra < 1 ? t8 : Q(10, 'telecamere'), brucia > 0.3 && t < t10 ? 'sad' : 'happy', false, t > Q(10, 'soldi') ? 'soldi' : undefined, entra < 1, 1)}
        {/* occhi che bruciano: zoom sul viso */}
        <Tra t={t} a={t9} b={t10}>
          <g transform={`translate(600 420) scale(${0.42 * molla(t, t9)}) translate(-540 -700)`}>
            <circle cx={540} cy={720} r={430} fill="white" stroke={INK} strokeWidth={14} />
            <Faccia t={t} succo={1} brucia={brucia} sorriso={0.2} />
          </g>
          <Tra t={t} a={Q(9, 'bruciano')} b={t10}><Cifra x={600} y={180} testo="BRUCIA!" size={80} col={ROSSO} /></Tra>
        </Tra>
        <Tra t={t} a={Q(8, 'maschera')} b={t9}><Etichetta x={540} y={320} sopra="NIENTE MASCHERA" testo="VOLTO SCOPERTO" col={ROSSO} p={molla(t, Q(8, 'maschera'))} /></Tra>
        <Tra t={t} a={Q(10, 'telecamere')} b={t11}><Fumetto x={330} y={430} testo="Tanto non mi vedi!" p={molla(t, Q(10, 'telecamere'))} w={520} /></Tra>
        {/* il monitor della sorveglianza: la faccia si vede benissimo */}
        <Tra t={t} a={t12} b={F(13).s}>
          <g transform={`translate(540 520) scale(${molla(t, t12)})`} filter="url(#ombra)">
            <rect x={-330} y={-250} width={660} height={480} rx={24} fill="#2A2A2A" stroke={INK} strokeWidth={8} />
            <rect x={-300} y={-220} width={600} height={400} fill="#9AA8A0" />
            <g transform="translate(0 -20) scale(0.5) translate(-540 -760)"><Faccia t={t} succo={0.6} sorriso={0.8} /></g>
            <rect x={-300} y={-220} width={600} height={400} fill="#3A5A44" opacity={0.25} />
            {Array.from({length: 20}).map((_, k) => <rect key={k} x={-300} y={-220 + k * 20} width={600} height={3} fill="black" opacity={0.12} />)}
            <text x={-280} y={-180} fontFamily="Montserrat" fontWeight={800} fontSize={28} fill="white">CAM 2  06-01-1995</text>
            <circle cx={270} cy={-190} r={10} fill={ROSSO} opacity={Math.floor(t * 2) % 2} />
            <path d={`M-120,-170 h-40 v40 M120,-170 h40 v40 M-120,130 h-40 v-40 M120,130 h40 v-40`} stroke={LIMONE} strokeWidth={8} fill="none" />
          </g>
          <Cifra x={540} y={180} testo="NITIDISSIMO" size={86} col={LIMONE} />
        </Tra>
      </svg>
    );
  } else if (si === 5) {
    // IL TELEGIORNALE: la foto in TV alle 23, uno spettatore la riconosce e telefona; la polizia arriva, 00:10
    const t13 = F(13).s, t14 = F(14).s, t15 = F(15).s;
    const ora = t < t15 ? '23:00' : t < Q(15, 'mezzanotte') ? '23:30' : '00:10';
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <Soggiorno t={t} notte />
        <Tv x={540} y={520} s={1.25} t={t}>
          <rect x={-200} y={-150} width={400} height={300} fill="#1F3A68" />
          <rect x={-200} y={90} width={400} height={60} fill={ROSSO} />
          <text x={0} y={132} textAnchor="middle" fontFamily="Anton" fontSize={36} fill="white">LO AVETE VISTO?</text>
          <g transform="translate(0 -30) scale(0.3) translate(-540 -720)"><Faccia t={t} succo={0} sorriso={0.8} /></g>
          <text x={-185} y={-120} fontFamily="Anton" fontSize={30} fill="white">NEWS</text>
          <text x={185} y={-120} textAnchor="end" fontFamily="Anton" fontSize={30} fill={LIMONE}>{ora}</text>
        </Tv>
        <Etichetta x={540} y={130} sopra="19 APRILE" testo={ora === '00:10' ? 'ORE 00:10' : 'ORE 23:00'} col={BLU} p={molla(t, t13)} />
        {/* spettatore sul divano */}
        <g transform="translate(300 1150) scale(1.2)"><Persona tipo="generico" colori={['#B86F50', '#2F6E4A', '#2F3E5C']} pelle="#F1C9A5" capelli="#6B3A1E" barba mood={t > Q(14, 'riconosce') ? 'shock' : 'calm'} posa={posaC(t > Q(14, 'polizia') ? 'telefono' : t > Q(14, 'riconosce') ? 'indica' : undefined, t, t > Q(14, 'polizia') ? Q(14, 'polizia') : Q(14, 'riconosce'), 3, false)} frame={t * 30} prop={t > Q(14, 'polizia') ? 'telefono' : undefined} /></g>
        <Tra t={t} a={Q(14, 'riconosce')} b={t15}><Fumetto x={720} y={1000} testo={t > Q(14, 'polizia') ? 'Polizia? È lui!' : 'Ma è Wheeler!'} p={molla(t, Q(14, 'riconosce'))} w={480} coda={-1} /></Tra>
        {/* arresto: luci blu e rosse dalla finestra, sirena */}
        <Tra t={t} a={t15} b={F(16).s}>
          <rect width={1080} height={1130} fill={Math.floor(t * 4) % 2 ? '#3D7BE0' : ROSSO} opacity={0.18} />
          <g transform={`translate(${interpolate(t, [t15, t15 + 0.8], [1300, 780], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} 1150) scale(1.2)`}><Persona tipo="poliziotto" pelle="#E0B48C" capelli="#8A5A2B" mood="angry" flip posa={posaC(t < t15 + 0.8 ? 'corre' : 'indica', t, t15, 3, false)} frame={t * 30} /></g>
          <Cifra x={540} y={1060} testo="ARRESTATO" size={110} col={LIMONE} o={tra(t, Q(15, 'arrestano'), Q(15, 'arrestano') + 0.3)} />
        </Tra>
      </svg>
    );
  } else if (si === 6) {
    // L'INTERROGATORIO: le foto sul tavolo, la sua faccia sconvolta, la frase; poi 24 anni e mezzo
    const t16 = F(16).s, t17 = F(17).s, t18 = F(18).s;
    const lampada = 0.9 + 0.1 * Math.sin(t * 13);
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1920} fill="#2B2F38" />
        <rect width={1080} height={1130} fill="#888" filter="url(#cemento)" />
        <path d="M540,0 v120" stroke="#222" strokeWidth={6} />
        <path d="M460,120 h160 l-30,50 h-100 Z" fill="#3A3E46" stroke={INK} strokeWidth={4} />
        <path d="M480,170 L80,1300 H1000 L600,170 Z" fill="url(#cono)" opacity={0.7 * lampada} />
        <rect x={140} y={900} width={800} height={60} fill="url(#legno)" stroke={INK} strokeWidth={6} />
        <path d="M180,960 v170 M900,960 v170" stroke={INK} strokeWidth={14} />
        {Wheeler(380, 1150, 1.35, t > t17 ? 'braccia_su' : 'parla', t > t17 ? t17 : t16, t > Q(16, 'foto') ? 'shock' : 'calm', false)}
        <g transform={`translate(${interpolate(t, [t16, t16 + 0.6], [1300, 800], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} 1150) scale(1.3)`}><Persona tipo="detective" pelle="#E0B48C" capelli="#8A5A2B" mood="sly" flip posa={posaC('indica', t, Q(16, 'mostrano'), 3, false)} frame={t * 30} /></g>
        {[0, 1, 2].map((k) => (
          <g key={k} opacity={tra(t, Q(16, 'foto') + k * 0.2, Q(16, 'foto') + k * 0.2 + 0.2)}>
            <Polaroid x={360 + k * 180} y={830} s={0.42} r={-12 + k * 12} svil={1} vuota={false}>
              <g transform="translate(0 -30) scale(0.22) translate(-540 -720)"><Faccia t={t} succo={0.5} sorriso={0.8} /></g>
            </Polaroid>
          </g>
        ))}
        <Tra t={t} a={Q(17, 'limone') - 1.2} b={t18}><Fumetto x={540} y={330} testo={'Ma io mi ero messo\nil succo di limone!'} p={molla(t, Q(17, 'messo') - 0.3)} w={720} coda={-1} /></Tra>
        <Tra t={t} a={t18} b={F(19).s}>
          <g transform={`translate(0 ${(tra(t, t18, t18 + 0.6, Easing.out(Easing.bounce)) - 1) * 1300})`}>
            {Array.from({length: 9}).map((_, k) => <rect key={k} x={40 + k * 125} y={0} width={30} height={1140} fill="#3A3E46" stroke={INK} strokeWidth={4} />)}
            <rect x={0} y={300} width={1080} height={30} fill="#3A3E46" stroke={INK} strokeWidth={4} />
          </g>
          <g transform={`translate(540 260) scale(${molla(t, Q(18, 'ventiquattro'))})`}><Cifra x={0} y={0} testo="24 ANNI E MEZZO" size={110} col={LIMONE} /></g>
        </Tra>
      </svg>
    );
  } else if (si === 7) {
    // LO PSICOLOGO: studio all'università, il giornale, la domanda, gli esperimenti, la curva
    const t19 = F(19).s, t20 = F(20).s, t21 = F(21).s, t22 = F(22).s, t23 = F(23).s;
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1130} fill="#E8DCC0" />
        <rect width={1080} height={1130} fill="#888" filter="url(#grana)" />
        {/* libreria */}
        <rect x={0} y={150} width={1080} height={20} fill="#6A4428" />
        {Array.from({length: 26}).map((_, k) => <rect key={k} x={10 + k * 41} y={40 + (k % 3) * 10} width={34} height={110 - (k % 3) * 10} fill={['#B3463A', '#2F6E4A', '#1F3A68', '#C9822E', '#6A2E8E'][k % 5]} stroke={INK} strokeWidth={3} />)}
        <rect y={1130} width={1080} height={800} fill="url(#legno)" />
        <Tra t={t} a={t19} b={t20}>
          <rect width={1080} height={1920} fill="#1B2A4A" opacity={0.85} />
          <g transform={`translate(540 600) scale(${molla(t, t19)})`}><Cifra x={0} y={0} testo="MA NON" size={150} col="white" /><Cifra x={0} y={170} testo="FINISCE QUI" size={130} col={LIMONE} /></g>
        </Tra>
        {t >= t20 && t < t23 ? (
          <g>
            <g transform="translate(330 1150) scale(1.3)"><Persona tipo="giornalista" colori={['#5A5E6A', '#B3261E', '#2A2D34']} pelle="#F1C9A5" capelli="#BBBBBB" mood={t > t21 ? 'shock' : 'calm'} posa={posaC(t < t21 ? 'parla' : 'parla', t, t20, 3, false)} frame={t * 30} prop={t < t21 ? 'giornale' : undefined} /></g>
            <Tra t={t} a={t20} b={t22}>
              <g transform={`translate(780 520) rotate(4) scale(${molla(t, Q(20, 'giornale'))})`} filter="url(#ombra)">
                <rect x={-220} y={-260} width={440} height={520} fill="#F4F0E4" stroke={INK} strokeWidth={5} />
                <text x={0} y={-200} textAnchor="middle" fontFamily="Anton" fontSize={44} fill={INK}>POST-GAZETTE</text>
                <path d="M-200,-180 H200" stroke={INK} strokeWidth={4} />
                <text x={0} y={-120} textAnchor="middle" fontFamily="Anton" fontSize={42} fill={ROSSO}>RAPINATORE</text>
                <text x={0} y={-74} textAnchor="middle" fontFamily="Anton" fontSize={42} fill={ROSSO}>"INVISIBILE"</text>
                <g transform="translate(-90 40) scale(0.18) translate(-540 -720)"><Faccia t={t} succo={0.6} sorriso={0.8} /></g>
                <Limone x={110} y={40} s={0.5} />
                {Array.from({length: 4}).map((_, k) => <path key={k} d={`M-190,${150 + k * 26} H190`} stroke="#999" strokeWidth={6} />)}
              </g>
            </Tra>
            <Tra t={t} a={t21} b={t22}>
              <Fumetto x={540} y={330} testo={'Sbaglia così tanto...\ne ne è così sicuro?'} p={molla(t, t21)} w={720} coda={-1} />
              {[0, 1, 2].map((k) => <text key={k} x={760 + k * 90} y={620 + Math.sin(t * 4 + k) * 20} fontFamily="Anton" fontSize={110} fill={ORO} stroke={INK} strokeWidth={6} paintOrder="stroke">?</text>)}
            </Tra>
            <Tra t={t} a={t22} b={t23}>
              <g transform={`translate(780 560) scale(${molla(t, Q(22, 'esperimenti'))})`} filter="url(#ombra)">
                <rect x={-200} y={-200} width={400} height={400} rx={12} fill="white" stroke={INK} strokeWidth={6} />
                {Array.from({length: 5}).map((_, k) => <g key={k}><rect x={-170} y={-170 + k * 70} width={36} height={36} fill="none" stroke={INK} strokeWidth={4} />{t > Q(22, 'esperimenti') + 0.3 + k * 0.25 ? <path d={`M-166,${-152 + k * 70} l12,12 l22,-24`} stroke={VERDE} strokeWidth={7} fill="none" /> : null}<path d={`M-110,${-152 + k * 70} H160`} stroke="#999" strokeWidth={6} /></g>)}
              </g>
              <Etichetta x={540} y={230} sopra="STUDIO PUBBLICATO" testo="1999" col={BLU} p={molla(t, Q(22, '1999'))} />
            </Tra>
          </g>
        ) : null}
        <Tra t={t} a={t23} b={F(24).s}>
          <Grafico p={tra(t, t23, F(23).e)} t={t} />
          <Etichetta x={540} y={240} sopra="CHI SA POCO" testo="SI SENTE UN GENIO" col={ROSSO} p={molla(t, Q(23, 'poco'))} />
        </Tra>
      </svg>
    );
  } else {
    // FINALE: il nome dell'effetto, poi si torna alla faccia col limone (loop con l'inizio)
    const t24 = F(24).s, tl = Q(24, 'limone');
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1920} fill="url(#faro)" />
        <path d="M540,-40 L80,1300 H1000 Z" fill="url(#cono)" opacity={0.4} />
        {t < tl - 0.4 ? (
          <g>
            {Array.from({length: 8}).map((_, k) => <g key={k} transform={`translate(${540 + Math.cos(k * 0.785 + t * 0.6) * 330} ${700 + Math.sin(k * 0.785 + t * 0.6) * 330})`}><Limone x={0} y={0} s={0.55} r={k * 45} meta={k % 2 === 0} /></g>)}
            <g transform={`translate(540 640) scale(${molla(t, Q(24, 'effetto'))})`}><Cifra x={0} y={0} testo="EFFETTO" size={110} col="white" /><Cifra x={0} y={130} testo="DUNNING-KRUGER" size={100} col={LIMONE} /></g>
          </g>
        ) : (
          <g>
            <Faccia t={t} succo={tra(t, tl, tl + 1)} fantasma={0.5 + 0.4 * Math.sin(t * 5)} sorriso={0.8} />
            <g transform={`translate(${540 + (1 - molla(t, tl - 0.4)) * 600} 330)`}><Limone x={0} y={0} s={1.5} r={-25} meta spremi={tra(t, tl, tl + 0.3)} /></g>
          </g>
        )}
      </svg>
    );
  }

  return (
    <AbsoluteFill style={{background: '#111'}}>
      <AbsoluteFill style={{transform: `translateX(${(1 - pIn) * 1080}px)`, filter: pIn < 1 ? `blur(${(1 - pIn) * 6}px)` : undefined}}>
        {scena}
      </AbsoluteFill>
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.4) 100%)'}} />
    </AbsoluteFill>
  );
};
