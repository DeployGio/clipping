// Video su misura: il colpo alla banca centrale del Bangladesh (2016). Quasi un miliardo di dollari fermato dal nome
// di una via, "Jupiter". Un filo visivo: i fogli degli ordini di pagamento che volano verso New York, si stampano,
// si bloccano, finiscono a via Jupiter. Ogni frase ha la sua azione, agganciata alle parole della voce.
import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import {SuMisuraProps, quando, tra, molla, useT, fraseOra, INK} from './kit';
import {Persona, posaC} from '../Persone';

const ORO = '#F2C14E', ROSSO = '#E0352B', BLU = '#1B2A4A', VERDE = '#2FB57A', CARTA = '#F7F2E6', BD = '#006A4E';
const lin = (t: number, a: number, b: number, v0: number, v1: number) =>
  interpolate(t, [a, Math.max(b, a + 0.05)], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// ---------------------------------------------------------------- definizioni comuni (luci, materiali)
const Defs: React.FC = () => (
  <defs>
    <filter id="ombra" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#000" floodOpacity="0.35" /></filter>
    <filter id="grana" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.10 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
    <filter id="muro" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="4" seed="11" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
    <filter id="sfoca"><feGaussianBlur stdDeviation="5" /></filter>
    <filter id="bagliore" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
    <linearGradient id="alba" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F7B267" /><stop offset="0.55" stopColor="#F4D6A0" /><stop offset="1" stopColor="#FBEFD8" /></linearGradient>
    <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4F8FD6" /><stop offset="0.7" stopColor="#A8D4F5" /><stop offset="1" stopColor="#E8F4FF" /></linearGradient>
    <linearGradient id="notte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060A24" /><stop offset="0.7" stopColor="#1A2350" /><stop offset="1" stopColor="#2E2A55" /></linearGradient>
    <linearGradient id="ufficio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D9E2E8" /><stop offset="1" stopColor="#AEBCC6" /></linearGradient>
    <linearGradient id="pav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6B5A4A" /><stop offset="1" stopColor="#3A3028" /></linearGradient>
    <linearGradient id="legno" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6E4A2C" /><stop offset="0.5" stopColor="#8E623A" /><stop offset="1" stopColor="#6A4428" /></linearGradient>
    <linearGradient id="metallo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#EEF2F5" /><stop offset="0.45" stopColor="#B3BCC5" /><stop offset="0.55" stopColor="#D1D8DE" /><stop offset="1" stopColor="#8A949E" /></linearGradient>
    <linearGradient id="pietra" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#CFC6B4" /><stop offset="0.5" stopColor="#EAE3D3" /><stop offset="1" stopColor="#BDB3A0" /></linearGradient>
    <linearGradient id="mare" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2F6FA8" /><stop offset="1" stopColor="#123A63" /></linearGradient>
    <linearGradient id="feltro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1F7A4A" /><stop offset="1" stopColor="#0E4A2A" /></linearGradient>
    <linearGradient id="soldiG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9BD59B" /><stop offset="1" stopColor="#4E9A5A" /></linearGradient>
    <radialGradient id="schermoG" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stopColor="#1E3A2A" /><stop offset="1" stopColor="#07120C" /></radialGradient>
    <radialGradient id="lampada" cx="0.5" cy="0" r="1"><stop offset="0" stopColor="#FFF1C4" stopOpacity="0.6" /><stop offset="1" stopColor="#FFF1C4" stopOpacity="0" /></radialGradient>
    <radialGradient id="vignetta" cx="0.5" cy="0.4" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.5" /></radialGradient>
  </defs>
);

// ---------------------------------------------------------------- pezzi disegnati
const Cifra: React.FC<{x: number; y: number; testo: string; size?: number; col?: string; o?: number}> = ({x, y, testo, size = 90, col = 'white', o = 1}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Anton, sans-serif" fontSize={size} fill={col} stroke={INK} strokeWidth={size / 14}
    paintOrder="stroke" opacity={o}>{testo}</text>
);

const Etichetta: React.FC<{x: number; y: number; sopra?: string; testo: string; col?: string; p: number}> = ({x, y, sopra, testo, col = ROSSO, p}) => {
  if (p <= 0.001) return null;
  const w = Math.max(320, testo.length * 40 + 90);
  return (
    <g transform={`translate(${x} ${y}) scale(${p}) rotate(${(1 - p) * -8})`} opacity={Math.min(1, p * 2)} filter="url(#ombra)">
      <rect x={-w / 2} y={-58} width={w} height={116} rx={16} fill={col} stroke={INK} strokeWidth={6} />
      <rect x={-w / 2 + 10} y={-50} width={w - 20} height={18} rx={8} fill="white" opacity={0.18} />
      {sopra ? <text x={0} y={-22} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={28} fill="white" opacity={0.9}>{sopra}</text> : null}
      <text x={0} y={sopra ? 38 : 24} textAnchor="middle" fontFamily="Anton, sans-serif" fontSize={sopra ? 60 : 68} fill="white">{testo}</text>
    </g>
  );
};

// mazzetta di dollari
const Mazzetta: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <ellipse cx={0} cy={44} rx={110} ry={12} fill="#000" opacity={0.25} />
    {[0, 1, 2].map((k) => <rect key={k} x={-100} y={-30 + k * 10} width={200} height={70} rx={6} fill="url(#soldiG)" stroke={INK} strokeWidth={4} />)}
    <rect x={-100} y={-30} width={200} height={70} rx={6} fill="url(#soldiG)" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={5} rx={26} ry={26} fill="#CDEBC5" stroke="#2F6B3A" strokeWidth={3} />
    <text x={0} y={18} textAnchor="middle" fontFamily="Anton" fontSize={36} fill="#2F6B3A">$</text>
    <rect x={-18} y={-30} width={36} height={70} fill="#F4E3B0" stroke={INK} strokeWidth={3} />
    <text x={-78} y={-6} fontFamily="Anton" fontSize={20} fill="#2F6B3A">100</text>
  </g>
);

// foglio di un ordine di pagamento (il filo visivo del video)
const Ordine: React.FC<{x: number; y: number; s?: number; r?: number; importo?: string; a?: string; timbro?: 'ok' | 'stop' | 'errore' | null; pt?: number}> =
  ({x, y, s = 1, r = 0, importo = '$ 25.000.000', a = 'NEW YORK', timbro = null, pt = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-118} y={-150} width={236} height={300} rx={6} fill="#000" opacity={0.2} transform="translate(8 10)" />
    <rect x={-118} y={-150} width={236} height={300} rx={6} fill={CARTA} stroke={INK} strokeWidth={5} />
    <rect x={-118} y={-150} width={236} height={46} rx={6} fill={BD} />
    <text x={0} y={-118} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={22} fill="white">ORDINE DI PAGAMENTO</text>
    <text x={-96} y={-70} fontFamily="Montserrat" fontWeight={700} fontSize={18} fill="#666">A:</text>
    <text x={-60} y={-70} fontFamily="Montserrat" fontWeight={800} fontSize={20} fill={INK}>{a}</text>
    {[0, 1, 2].map((k) => <rect key={k} x={-96} y={-50 + k * 24} width={150 - k * 30} height={8} rx={4} fill="#C9C0AE" />)}
    <text x={0} y={60} textAnchor="middle" fontFamily="Anton" fontSize={38} fill={INK}>{importo}</text>
    <path d="M-80,110 q20,-24 40,0 t40,0 t40,0" stroke="#3A4C8A" strokeWidth={4} fill="none" />
    {timbro ? (
      <g transform={`translate(10 10) rotate(-14) scale(${1 + (1 - pt) * 0.8})`} opacity={pt}>
        <rect x={-110} y={-40} width={220} height={80} rx={10} fill="none" stroke={timbro === 'ok' ? VERDE : ROSSO} strokeWidth={9} />
        <text x={0} y={18} textAnchor="middle" fontFamily="Anton" fontSize={50} fill={timbro === 'ok' ? VERDE : ROSSO}>
          {timbro === 'ok' ? 'PAGATO' : timbro === 'stop' ? 'BLOCCATO' : 'ERRORE?'}</text>
      </g>
    ) : null}
  </g>
);

// edificio della banca centrale (torre bianca di Dacca, stilizzata)
const BancaDacca: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={300} ry={26} fill="#000" opacity={0.25} />
    <rect x={-190} y={-860} width={380} height={860} fill="url(#pietra)" stroke={INK} strokeWidth={6} />
    {Array.from({length: 13}).map((_, r) => Array.from({length: 6}).map((__, c) => {
      const acceso = Math.sin(r * 3.1 + c * 1.7 + Math.floor(t * 0.7)) > 0.5;
      return <rect key={`${r}-${c}`} x={-170 + c * 58} y={-830 + r * 62} width={40} height={42} fill={acceso ? '#FFE8A3' : '#5C7894'} stroke="#3E4A56" strokeWidth={2} />;
    }))}
    <rect x={-190} y={-860} width={60} height={860} fill="white" opacity={0.15} />
    <rect x={-230} y={-120} width={460} height={120} fill="#E6DFCF" stroke={INK} strokeWidth={6} />
    {[-170, -90, -10, 70, 150].map((cx) => <rect key={cx} x={cx} y={-110} width={22} height={110} fill="#D2C8B4" stroke="#8A8070" strokeWidth={2} />)}
    <rect x={-210} y={-180} width={420} height={56} rx={6} fill={BD} stroke={INK} strokeWidth={5} />
    <text x={0} y={-140} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="white">BANGLADESH BANK</text>
    <rect x={-6} y={-980} width={8} height={120} fill="#777" />
    <g transform={`translate(2 -975)`}>
      <path d={`M0,0 Q40,${-6 + Math.sin(t * 4) * 6} 80,0 V48 Q40,${42 + Math.sin(t * 4) * 6} 0,48 Z`} fill={BD} stroke={INK} strokeWidth={3} />
      <circle cx={36} cy={24} r={14} fill="#F42A41" />
    </g>
  </g>
);

// palazzo della Federal Reserve di New York (pietra, finestre ad arco)
const FedNY: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={280} ry={24} fill="#000" opacity={0.25} />
    <rect x={-240} y={-620} width={480} height={620} fill="#B9A98C" stroke={INK} strokeWidth={6} />
    <rect x={-240} y={-620} width={480} height={620} fill="#888" filter="url(#muro)" />
    {Array.from({length: 7}).map((_, r) => <path key={r} d={`M-240,${-620 + r * 90} H240`} stroke="#9A8A6E" strokeWidth={3} />)}
    {Array.from({length: 4}).map((_, r) => Array.from({length: 5}).map((__, c) => (
      <path key={`${r}-${c}`} d={`M${-200 + c * 85},${-560 + r * 130 + 90} v-60 a22,22 0 0 1 44,0 v60 Z`} fill="#3E4E62" stroke="#2A2D34" strokeWidth={3} />
    )))}
    <path d="M-60,0 v-110 a60,60 0 0 1 120,0 v110 Z" fill="#2A2D34" stroke={INK} strokeWidth={5} />
    <rect x={-250} y={-640} width={500} height={30} fill="#A89878" stroke={INK} strokeWidth={5} />
    <rect x={-200} y={-700} width={400} height={56} rx={6} fill={BLU} stroke={INK} strokeWidth={5} />
    <text x={0} y={-660} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={28} fill="white">FEDERAL RESERVE</text>
  </g>
);

// skyline lontano (sfocato, più chiaro)
const Skyline: React.FC<{y: number; col: string; seed?: number; o?: number}> = ({y, col, seed = 1, o = 0.6}) => (
  <g opacity={o} filter="url(#sfoca)">
    {Array.from({length: 16}).map((_, k) => {
      const h = 120 + ((k * 73 * seed) % 260), w = 60 + ((k * 37 * seed) % 50);
      return <rect key={k} x={k * 72 - 40} y={y - h} width={w} height={h} fill={col} />;
    })}
  </g>
);

// computer d'ufficio con schermo
const Computer: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode; glow?: string}> = ({x, y, s = 1, children, glow = '#39FF88'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={190} rx={200} ry={18} fill="#000" opacity={0.3} />
    <rect x={-40} y={120} width={80} height={60} fill="#3A3E46" stroke={INK} strokeWidth={5} />
    <rect x={-120} y={170} width={240} height={22} rx={8} fill="#4A4F58" stroke={INK} strokeWidth={5} />
    <rect x={-260} y={-200} width={520} height={330} rx={18} fill="#2A2D34" stroke={INK} strokeWidth={6} />
    <rect x={-236} y={-176} width={472} height={282} rx={8} fill="url(#schermoG)" />
    <rect x={-236} y={-176} width={472} height={282} rx={8} fill={glow} opacity={0.05} />
    <g>{children}</g>
    <path d="M-220,-160 L-120,-160 L-200,80 Z" fill="white" opacity={0.06} />
  </g>
);

// stampante d'ufficio: foglio che esce (u 0-1) oppure inceppata
const Stampante: React.FC<{x: number; y: number; s?: number; t: number; ferma: number; riparte: number}> = ({x, y, s = 1, t, ferma, riparte}) => {
  const esce = riparte > 0 ? (t * 0.9) % 1 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={150} rx={300} ry={24} fill="#000" opacity={0.3} />
      {/* foglio che esce quando riparte */}
      {riparte > 0 ? <g opacity={riparte}><rect x={-120} y={-150 - esce * 140} width={240} height={150} fill={CARTA} stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((k) => <rect key={k} x={-100} y={-130 - esce * 140 + k * 26} width={160 - k * 30} height={9} rx={4} fill="#B8AE98" />)}</g> : null}
      <rect x={-140} y={-170} width={280} height={60} fill="#F1F1EE" stroke={INK} strokeWidth={5} />
      <rect x={-260} y={-120} width={520} height={260} rx={26} fill="#E3E5E8" stroke={INK} strokeWidth={6} />
      <rect x={-260} y={-120} width={520} height={40} rx={20} fill="white" opacity={0.5} />
      <rect x={-200} y={30} width={400} height={30} rx={6} fill="#2A2D34" />
      <rect x={-180} y={60} width={360} height={60} rx={8} fill="#C9CDD2" stroke={INK} strokeWidth={4} />
      <rect x={130} y={-80} width={100} height={50} rx={8} fill="#2A2D34" />
      <text x={180} y={-46} textAnchor="middle" fontFamily="Anton" fontSize={28} fill={ferma > 0 && riparte <= 0 ? (Math.floor(t * 4) % 2 ? ROSSO : '#550') : '#39FF88'}>
        {ferma > 0 && riparte <= 0 ? 'ERR' : 'OK'}</text>
      {/* foglio inceppato, accartocciato */}
      {ferma > 0 && riparte <= 0 ? (
        <g opacity={ferma}>
          <path d="M-100,-110 L-60,-190 L-10,-160 L30,-210 L80,-170 L110,-110 Z" fill={CARTA} stroke={INK} strokeWidth={4} />
          <path d="M-60,-190 L-30,-140 M30,-210 L20,-140" stroke="#B8AE98" strokeWidth={3} />
        </g>
      ) : null}
    </g>
  );
};

// cartello stradale filippino "JUPITER ST."
const Cartello: React.FC<{x: number; y: number; s?: number; r?: number; t: number; giove?: number}> = ({x, y, s = 1, r = 0, t, giove = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r + Math.sin(t * 1.6) * 1.2}) scale(${s})`}>
    <rect x={-10} y={-20} width={20} height={520} fill="url(#metallo)" stroke={INK} strokeWidth={4} />
    <g filter="url(#ombra)">
      <rect x={-300} y={-150} width={600} height={160} rx={16} fill="#1F6B3A" stroke="white" strokeWidth={10} />
      <rect x={-300} y={-150} width={600} height={160} rx={16} fill="none" stroke={INK} strokeWidth={4} />
      <rect x={-286} y={-138} width={572} height={28} rx={10} fill="white" opacity={0.15} />
      <text x={0} y={-42} textAnchor="middle" fontFamily="Anton" fontSize={96} fill="white">JUPITER ST.</text>
    </g>
    {giove > 0 ? (
      <g transform={`translate(0 ${70}) scale(${giove})`}>
        <rect x={-190} y={0} width={380} height={86} rx={12} fill={ORO} stroke={INK} strokeWidth={5} />
        <text x={0} y={62} textAnchor="middle" fontFamily="Anton" fontSize={58} fill={INK}>= VIA GIOVE</text>
      </g>
    ) : null}
  </g>
);

const Nave: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2) * 8}) rotate(${Math.sin(t * 1.5) * 1.5}) scale(${s})`}>
    <path d="M-420,0 L-380,120 H380 L440,0 Z" fill="#8E2B2B" stroke={INK} strokeWidth={6} />
    <path d="M-420,0 L-404,46 H424 L440,0 Z" fill="#2A2D34" />
    <rect x={-360} y={-40} width={640} height={40} fill="#5A626C" stroke={INK} strokeWidth={5} />
    {[-300, -170, -40, 90].map((cx) => <rect key={cx} x={cx} y={-34} width={100} height={28} rx={4} fill="#6F7882" stroke="#3A3E46" strokeWidth={3} />)}
    <rect x={240} y={-200} width={150} height={200} fill="#EDEDED" stroke={INK} strokeWidth={5} />
    {[0, 1, 2].map((k) => <rect key={k} x={256 + k * 44} y={-180} width={30} height={26} fill="#5C7894" />)}
    <rect x={300} y={-280} width={34} height={80} fill="#2A2D34" stroke={INK} strokeWidth={4} />
    <text x={-60} y={90} textAnchor="middle" fontFamily="Anton" fontSize={60} fill="white">JUPITER</text>
    {[0, 1, 2].map((k) => <circle key={k} cx={317 + Math.sin(t * 2 + k) * 10} cy={-300 - ((t * 60 + k * 50) % 150)} r={18 + k * 4} fill="#999" opacity={0.4} />)}
  </g>
);

const Mare: React.FC<{t: number; y: number}> = ({t, y}) => (
  <g>
    <rect y={y} width={1080} height={1920 - y} fill="url(#mare)" />
    {Array.from({length: 14}).map((_, k) => (
      <path key={k} d={`M${((k * 130 + t * 40) % 1300) - 150},${y + 30 + (k % 5) * 60} q30,-14 60,0 t60,0`} stroke="white" strokeWidth={5} fill="none" opacity={0.35} />
    ))}
  </g>
);

const Fiche: React.FC<{x: number; y: number; s?: number; col?: string; r?: number}> = ({x, y, s = 1, col = ROSSO, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <ellipse cx={0} cy={8} rx={52} ry={20} fill="#000" opacity={0.3} />
    <ellipse cx={0} cy={0} rx={52} ry={20} fill={col} stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={-6 + Math.cos(k) * 40} y={-6 + Math.sin(k) * 14} width={12} height={8} fill="white" />)}
    <ellipse cx={0} cy={0} rx={30} ry={11} fill="none" stroke="white" strokeWidth={3} />
  </g>
);

const BandieraNK: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
  const w = (k: number) => Math.sin(t * 3 + k) * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-8} y={-10} width={12} height={420} fill="#777" />
      <g transform={`skewY(${w(0) * 0.3})`}>
        <rect x={4} y={0} width={300} height={200} fill="#024FA2" stroke={INK} strokeWidth={4} />
        <rect x={4} y={34} width={300} height={8} fill="white" />
        <rect x={4} y={42} width={300} height={116} fill="#ED1C27" />
        <rect x={4} y={158} width={300} height={8} fill="white" />
        <circle cx={104} cy={100} r={44} fill="white" />
        <path d="M104,62 L113,90 L142,90 L118,107 L127,135 L104,118 L81,135 L90,107 L66,90 L95,90 Z" fill="#ED1C27" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- il video
export const Attuale: React.FC<SuMisuraProps> = ({parole, frasi}) => {
  const t = useT();
  const Q = (f: number, w?: string) => quando(frasi, parole, f, w);
  const F = (f: number) => frasi[f] ?? {s: 999, e: 999, testo: ''};
  const {i: fi} = fraseOra(frasi, t);

  // stanze: gruppi di frasi nello stesso posto
  const stanze: [number, number][] = [[0, 0], [1, 2], [3, 4], [5, 6], [7, 9], [10, 12], [13, 16], [17, 18], [19, 19], [20, 20]];
  const si = Math.max(0, stanze.findIndex(([a, b]) => fi >= a && fi <= b));
  const inizio = F(stanze[si][0]).s;
  const pIn = si === 0 ? 1 : tra(t, inizio, inizio + 0.35, Easing.out(Easing.cubic));
  const respiro = 1 + 0.012 * Math.sin(t * 0.9);   // la camera respira sempre un poco

  const Impiegato = (x: number, y: number, s: number, az?: string, r = 0, mood: any = 'calm', flip = false, prop?: string, walking = false) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={90} ry={16} fill="#000" opacity={0.3} />
      <Persona tipo="generico" colori={['#F4F4F0', '#2F3E5C', '#2A2D34']} pelle="#B07A50" capelli="#1A1410" baffi mood={mood} flip={flip}
        posa={posaC(az, t, r, 3, walking)} frame={t * 30} prop={prop} />
    </g>
  );
  const Hacker = (x: number, y: number, s: number, az?: string, r = 0, flip = false) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={90} ry={16} fill="#000" opacity={0.35} />
      <Persona tipo="hacker" mood="angry" flip={flip} posa={posaC(az, t, r, 3, false)} frame={t * 30} />
    </g>
  );

  let scena: React.ReactNode = null;

  if (si === 0) {
    // AGGANCIO: montagna di soldi, contatore fino a 1 MILIARDO; su "via" cala il cartello e i soldi si fermano (STOP)
    const m = tra(t, 0.1, Q(0, 'dollari') + 0.3, Easing.out(Easing.cubic));
    const tv = Q(0, 'via');
    const cala = molla(t, tv - 0.3, 30, 10);
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1920} fill="url(#notte)" />
        <path d="M540,-40 L80,1250 H1000 Z" fill="url(#lampada)" opacity={0.5} />
        {Array.from({length: 30}).map((_, k) => {
          const vola = t < tv ? (t * 260 + k * 140) % 1500 : ((tv * 260 + k * 140) % 1500);
          return <Mazzetta key={k} x={(k * 151) % 1080} y={-150 + vola} s={0.55} r={(k * 47) % 60 - 30 + (t < tv ? t * 40 : tv * 40)} />;
        })}
        {Array.from({length: 9}).map((_, k) => <Mazzetta key={`p${k}`} x={540 + (k % 3 - 1) * 200} y={1120 - Math.floor(k / 3) * 70} s={1} />)}
        <Cifra x={540} y={360} testo={m < 0.999 ? `$ ${Math.round(951 * m)} MILIONI` : '$ 1 MILIARDO'} size={112} col={ORO} />
        <g transform={`translate(0 ${(1 - cala) * -1100})`}><Cartello x={540} y={640} s={1} t={t} /></g>
        {t > tv + 0.3 ? <g opacity={tra(t, tv + 0.3, tv + 0.5)}><Etichetta x={540} y={1000} testo="FERMATI DA UNA VIA?!" col={ROSSO} p={molla(t, tv + 0.3)} /></g> : null}
        <rect width={1080} height={1920} fill="#888" filter="url(#grana)" />
      </svg>
    );
  } else if (si === 1) {
    // DACCA -> la banca; poi la camera si allarga: a destra New York, una linea di dollari collega le due banche
    const tB = Q(2, 'banca'), tNY = Q(2, 'dollari') + 0.3;
    const largo = tra(t, tNY - 0.6, tNY + 0.4);
    const sc = 1.25 - 0.25 * largo;
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1920} fill="url(#alba)" />
        <circle cx={760} cy={360} r={110} fill="#FFE2A0" opacity={0.8} />
        <circle cx={760} cy={360} r={200} fill="#FFE2A0" opacity={0.25} filter="url(#bagliore)" />
        <g transform={`translate(${540 - 540 * sc + largo * -40} ${960 - 960 * sc}) scale(${sc})`}>
          <Skyline y={1180} col="#C79A6A" seed={2} />
          <Skyline y={1220} col="#9A6E4A" seed={5} o={0.7} />
          <rect y={1200} width={2200} height={900} fill="#8C7A5E" />
          <rect y={1200} width={2200} height={900} fill="#888" filter="url(#muro)" />
          {/* risciò che passano: dettaglio di Dacca */}
          {[0, 1].map((k) => (
            <g key={k} transform={`translate(${((t * (90 + k * 40) + k * 500) % 1400) - 200} ${1290 + k * 40})`}>
              <circle cx={-40} cy={30} r={26} fill="none" stroke={INK} strokeWidth={5} /><circle cx={50} cy={30} r={26} fill="none" stroke={INK} strokeWidth={5} />
              <path d="M-70,-50 Q0,-110 70,-50 V10 H-70 Z" fill={k ? '#E0352B' : '#2F6EB5'} stroke={INK} strokeWidth={5} />
            </g>
          ))}
          <g opacity={0.35 + 0.65 * tra(t, tB - 0.4, tB)} transform={`translate(0 ${(1 - tra(t, F(1).s, F(1).s + 1.2)) * 500})`}><BancaDacca x={540 - 290 * largo} y={1220} s={0.95 - 0.3 * largo} t={t} /></g>
        </g>
        {largo > 0 ? (
          <g transform={`translate(${(1 - largo) * 600} 0)`}>
            <rect x={540} y={0} width={540} height={1150} fill="url(#cielo)" />
            <Skyline y={1150} col="#6C7C92" seed={3} o={0.8} />
            <rect x={540} y={1150} width={540} height={770} fill="#7A7468" />
            <FedNY x={810} y={1150} s={0.85} />
            <rect x={534} y={0} width={12} height={1920} fill={INK} />
            <text x={810} y={200} textAnchor="middle" fontFamily="Anton" fontSize={60} fill={BLU}>NEW YORK</text>
          </g>
        ) : null}
        <Etichetta x={540} y={260} sopra="FEBBRAIO 2016" testo="DACCA, BANGLADESH" col={BD} p={molla(t, Q(1, 'dacca')) * (1 - tra(t, tB - 0.2, tB))} />
        {largo > 0 ? (
          <g>
            {Array.from({length: 8}).map((_, k) => {
              const u = ((t * 0.5 + k / 8) % 1);
              return <Mazzetta key={k} x={330 + u * 520} y={720 - Math.sin(u * Math.PI) * 200} s={0.35 * largo} r={u * 30} />;
            })}
            <Etichetta x={540} y={260} sopra="I SUOI DOLLARI" testo="A NEW YORK" col={BLU} p={molla(t, tNY)} />
          </g>
        ) : null}
        <rect width={1080} height={1920} fill="url(#vignetta)" />
      </svg>
    );
  } else if (si === 2) {
    // HACKER NASCOSTI: ufficio della banca, sul computer arriva la mail col curriculum, clic, un verme verde entra;
    // sotto il pavimento (spaccato) l'hacker nascosto
    const tM = Q(4, 'mail'), tC = Q(4, 'curriculum'), tS = Q(4, 'scaricare');
    const nascosti = Q(3, 'nascondono');
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1200} fill="url(#ufficio)" />
        {Array.from({length: 9}).map((_, k) => <rect key={k} x={k * 130} y={0} width={4} height={1200} fill="#9AA8B2" opacity={0.5} />)}
        <rect x={60} y={120} width={300} height={220} fill="#BFE0F5" stroke="#6E7E8A" strokeWidth={8} />
        <path d="M60,230 H360 M210,120 V340" stroke="#6E7E8A" strokeWidth={6} />
        <rect x={720} y={150} width={240} height={150} fill="white" stroke={INK} strokeWidth={4} />
        <text x={840} y={210} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={24} fill={BD}>BANGLADESH</text>
        <text x={840} y={246} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={24} fill={BD}>BANK</text>
        <rect y={900} width={1080} height={300} fill="url(#legno)" />
        <rect y={900} width={1080} height={16} fill="#A87A4A" />
        <Computer x={540} y={680} s={1.05}>
          {t < tM ? (
            <g>{[0, 1, 2, 3].map((k) => <rect key={k} x={-200} y={-140 + k * 40} width={240 + ((k * 90) % 160)} height={16} rx={6} fill="#2F7A55" />)}</g>
          ) : (
            <g transform={`scale(${molla(t, tM)})`}>
              <rect x={-200} y={-150} width={400} height={230} rx={10} fill="white" />
              <rect x={-200} y={-150} width={400} height={44} rx={10} fill="#2F6EB5" />
              <text x={-180} y={-120} fontFamily="Montserrat" fontWeight={800} fontSize={22} fill="white">✉  Candidatura di lavoro</text>
              <g transform={`translate(0 ${-10}) scale(${t > tC ? 1 + 0.06 * Math.sin(t * 8) : 1})`}>
                <rect x={-150} y={-60} width={300} height={90} rx={10} fill="#F2F2F2" stroke="#888" strokeWidth={3} />
                <rect x={-136} y={-46} width={50} height={62} fill={ROSSO} />
                <text x={-40} y={-4} fontFamily="Montserrat" fontWeight={800} fontSize={26} fill={INK}>curriculum</text>
              </g>
              {t > tS ? <g opacity={tra(t, tS, tS + 0.2)}>
                <rect x={-110} y={44} width={220} height={18} rx={9} fill="#DDD" />
                <rect x={-110} y={44} width={220 * tra(t, tS, tS + 0.8)} height={18} rx={9} fill={VERDE} />
              </g> : null}
            </g>
          )}
          {/* puntatore che clicca */}
          {t > tC - 0.6 && t < tS + 1 ? (
            <path transform={`translate(${lin(t, tC - 0.6, tC, 160, 30)} ${lin(t, tC - 0.6, tC, 100, -10)}) scale(${t > tC && t < tC + 0.15 ? 0.85 : 1})`}
              d="M0,0 L0,48 L12,36 L22,58 L30,54 L20,32 L36,32 Z" fill="white" stroke={INK} strokeWidth={3} />
          ) : null}
        </Computer>
        {/* il verme verde che entra nel computer dopo il download */}
        {t > tS + 0.5 ? (
          <g opacity={1 - tra(t, F(4).e - 0.1, F(4).e + 0.3)}>
            {Array.from({length: 8}).map((_, k) => {
              const u = Math.min(1, (t - tS - 0.5) * 0.9) - k * 0.04;
              return <circle key={k} cx={540 + Math.sin(u * 9) * 60} cy={780 + u * 300} r={22 - k * 2} fill="#39FF88" stroke={INK} strokeWidth={3} />;
            })}
          </g>
        ) : null}
        {/* spaccato sotto la scrivania: il covo nascosto */}
        <rect y={1200} width={1080} height={720} fill="#11141C" />
        <rect y={1200} width={1080} height={720} fill="#888" filter="url(#muro)" />
        <rect y={1194} width={1080} height={14} fill={INK} />
        {Array.from({length: 6}).map((_, k) => <path key={k} d={`M${120 + k * 170},1208 V1920`} stroke="#39FF88" strokeWidth={3} opacity={0.25 + 0.2 * Math.sin(t * 3 + k)} />)}
        <g opacity={tra(t, nascosti - 0.3, nascosti + 0.2)}>
          {Hacker(380, 1820, 0.9, 'programma', nascosti)}
          {Hacker(760, 1820, 0.9, 'programma', nascosti + 0.2, true)}
        </g>
        <Etichetta x={540} y={420} sopra="DA UN ANNO" testo="HACKER NASCOSTI" col={INK} p={molla(t, nascosti) * (1 - tra(t, tM - 0.2, tM))} />
      </svg>
    );
  } else if (si === 3) {
    // GIOVEDÌ SERA: la banca si spegne, gli hacker lavorano; 35 ordini partono verso New York, contatore dei milioni
    const tChiude = Q(5, 'chiude'), tLav = Q(5, 'lavoro');
    const tMand = Q(6, 'mandano'), n = Math.floor(35 * tra(t, tMand, Q(6, 'pagamento') + 0.6, Easing.linear));
    const buio = tra(t, tChiude - 0.2, tChiude + 0.5);
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1920} fill="url(#notte)" />
        {Array.from({length: 40}).map((_, k) => <circle key={k} cx={(k * 211) % 1080} cy={(k * 97) % 700} r={1.5 + (k % 3)} fill="white" opacity={0.4 + 0.4 * Math.sin(t * 2 + k)} />)}
        <circle cx={860} cy={240} r={70} fill="#F5F0D8" /><circle cx={890} cy={220} r={64} fill="#1A2350" />
        <g transform={`translate(${-buio * 0} 0)`}>
          <BancaDacca x={250} y={1150} s={0.8} t={t} />
          <rect x={98} y={462} width={304} height={688} fill="#060A24" opacity={0.75 * buio} />
        </g>
        <FedNY x={850} y={1150} s={0.6} />
        <rect y={1150} width={1080} height={770} fill="#14182A" />
        {/* gli ordini che volano */}
        {Array.from({length: Math.min(n, 35)}).map((_, k) => {
          const start = tMand + k * 0.11;
          const u = tra(t, start, start + 1.4, Easing.inOut(Easing.quad));
          return u < 1 ? <Ordine key={k} x={250 + u * 600} y={700 - Math.sin(u * Math.PI) * 420 + (k % 4) * 20} s={0.32} r={-20 + u * 40} /> : null;
        })}
        {/* l'hacker al lavoro, nel riquadro */}
        <g opacity={tra(t, tLav - 0.3, tLav)} transform="translate(0 0)">
          <rect x={400} y={760} width={280} height={360} rx={20} fill="#0B0F1E" stroke="#39FF88" strokeWidth={4} />
          <g transform="translate(540 1100)">{Hacker(0, 0, 0.55, 'programma', tLav)}</g>
          <text x={540} y={800} textAnchor="middle" fontFamily="Anton" fontSize={30} fill="#39FF88">GIOVEDÌ, ORE 20</text>
        </g>
        <Cifra x={540} y={440} testo={`${n} ORDINI`} size={80} col="white" o={n > 0 ? 1 : 0} />
        <Cifra x={540} y={300} testo={`$ ${Math.round(951 * n / 35)} MILIONI`} size={100} col={ORO} o={tra(t, tMand, tMand + 0.3)} />
        <Etichetta x={540} y={300} sopra="GIOVEDÌ SERA" testo="LA BANCA CHIUDE" col={BLU} p={molla(t, tChiude - 0.4) * (1 - tra(t, tMand - 0.2, tMand))} />
      </svg>
    );
  } else if (si === 4) {
    // LA STAMPANTE: stampa gli ordini -> bloccata dagli hacker; venerdì l'impiegato la trova ferma e alza le spalle;
    // sabato riparte, telefono a New York: CHIUSO, WEEKEND
    const tSt = Q(7, 'stampa'), tBl = Q(7, 'bloccato');
    const tVen = Q(8, 'venerdì'), tGu = Q(8, 'guasto');
    const tSab = Q(9, 'sabato'), tWk = Q(9, 'weekend'), tNes = Q(9, 'nessuno');
    const ferma = tra(t, tBl, tBl + 0.3);
    const riparte = t > tSab - 0.3 ? tra(t, tSab - 0.3, tSab) : 0;
    const calendario = t < tVen ? 'GIOVEDÌ' : t < tSab - 0.3 ? 'VENERDÌ' : 'SABATO';
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1920} fill="url(#ufficio)" />
        {Array.from({length: 9}).map((_, k) => <rect key={k} x={k * 130} y={0} width={4} height={1300} fill="#9AA8B2" opacity={0.5} />)}
        <rect x={700} y={110} width={300} height={260} fill="#BFE0F5" stroke="#6E7E8A" strokeWidth={8} />
        <rect x={700} y={110} width={300} height={260} fill="#FFF3C4" opacity={0.25 + 0.15 * Math.sin(t)} />
        {/* calendario da muro */}
        <g transform="translate(220 230)" filter="url(#ombra)">
          <rect x={-130} y={-110} width={260} height={230} rx={10} fill="white" stroke={INK} strokeWidth={5} />
          <rect x={-130} y={-110} width={260} height={60} rx={10} fill={ROSSO} />
          <text x={0} y={-66} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="white">FEB 2016</text>
          <text x={0} y={40} textAnchor="middle" fontFamily="Anton" fontSize={54} fill={INK}>{calendario}</text>
          <text x={0} y={96} textAnchor="middle" fontFamily="Anton" fontSize={40} fill="#888">{calendario === 'GIOVEDÌ' ? '4' : calendario === 'VENERDÌ' ? '5' : '6'}</text>
        </g>
        <rect y={1050} width={1080} height={870} fill="url(#pav)" />
        <rect x={140} y={880} width={800} height={60} rx={8} fill="url(#legno)" stroke={INK} strokeWidth={5} />
        <rect x={170} y={940} width={30} height={300} fill="#4A3424" /><rect x={880} y={940} width={30} height={300} fill="#4A3424" />
        <Stampante x={540} y={740} s={1} t={t} ferma={ferma} riparte={riparte} />
        {/* fogli che escono finché funziona */}
        {t < tBl ? Array.from({length: 3}).map((_, k) => {
          const u = ((t - tSt) * 0.8 + k / 3) % 1;
          return t > tSt ? <Ordine key={k} x={540 + u * 260} y={600 - u * 360} s={0.4} r={u * 30} /> : null;
        }) : null}
        {/* la mano dell'hacker: lucchetto verde sulla stampante */}
        {t > tBl && t < tVen ? <g transform={`translate(540 520) scale(${molla(t, tBl)})`}>
          <rect x={-60} y={-30} width={120} height={100} rx={14} fill="#39FF88" stroke={INK} strokeWidth={5} />
          <path d="M-36,-30 V-60 a36,36 0 0 1 72,0 V-30" fill="none" stroke={INK} strokeWidth={10} />
          <text x={0} y={-90} textAnchor="middle" fontFamily="Anton" fontSize={44} fill={INK}>BLOCCATA</text>
        </g> : null}
        {/* l'impiegato */}
        {t > tVen - 0.3 ? Impiegato(lin(t, tVen - 0.3, tVen + 0.8, -120, 220), 1560, 1.15,
          t > tGu ? 'braccia_su' : t > tVen + 0.8 ? 'indica' : undefined, t > tGu ? tGu : tVen + 0.8, t > tGu ? 'calm' : 'shock', false, undefined, t < tVen + 0.8) : null}
        {t > tGu && t < tSab - 0.3 ? <g transform={`translate(330 1120) scale(${molla(t, tGu)})`}>
          <rect x={-160} y={-60} width={320} height={110} rx={30} fill="white" stroke={INK} strokeWidth={5} />
          <text y={18} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={60} fill={INK}>Un guasto...</text>
        </g> : null}
        {/* sabato: telefono a New York, chiuso */}
        {t > tWk - 0.2 ? (
          <g transform={`translate(760 470) scale(${molla(t, tWk - 0.2)})`}>
            <rect x={-220} y={-150} width={440} height={300} rx={24} fill={BLU} stroke={INK} strokeWidth={6} filter="url(#ombra)" />
            <text x={0} y={-90} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="white">NEW YORK</text>
            <text x={0} y={-10} textAnchor="middle" fontFamily="Anton" fontSize={84} fill={ORO}>WEEKEND</text>
            <text x={0} y={80} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={34} fill="white" opacity={t > tNes ? 1 : 0}>
              {Math.floor(t * 3) % 2 ? '☎ ... ☎ ...' : '☎ ...'}</text>
          </g>
        ) : null}
        {t > tSab - 0.3 ? Impiegato(220, 1560, 1.15, 'telefono', tSab, t > tNes ? 'sad' : 'calm', false, 'telefono') : null}
      </svg>
    );
  } else if (si === 5) {
    // NEW YORK: la scrivania della Fed; 5 ordini timbrati PAGATO (101 milioni); quello per lo Sri Lanka: FANDATION cerchiato -> BLOCCATO
    const tCin = Q(10, 'cinque'), tCent = Q(10, 'centouno');
    const tSri = Q(11, 'venti'), tFa = Q(11, 'fandation'), tA = Q(11, 'con');
    const tNota = Q(12, 'nota'), tFerm = Q(12, 'fermano');
    const zoom = tra(t, tSri - 0.2, tSri + 0.5);
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1920} fill="#3A2E28" />
        <rect width={1080} height={1920} fill="url(#legno)" opacity={0.9} />
        {Array.from({length: 26}).map((_, k) => <path key={k} d={`M0,${k * 76 + Math.sin(k) * 10} Q540,${k * 76 + 30} 1080,${k * 76 - 10}`} stroke="#5A3C22" strokeWidth={3} opacity={0.5} fill="none" />)}
        <path d="M540,-40 L60,1500 H1020 Z" fill="url(#lampada)" opacity={0.45} />
        <Etichetta x={540} y={190} sopra="INTANTO A" testo="NEW YORK" col={BLU} p={molla(t, F(10).s) * (1 - zoom)} />
        <g opacity={1 - zoom * 0.85}>
          {[0, 1, 2, 3, 4].map((k) => {
            const tk = tCin + k * 0.22;
            const timbro = k === 0 ? 'errore' : 'ok';
            return <Ordine key={k} x={200 + (k % 3) * 340 + (k > 2 ? 170 : 0)} y={560 + (k > 2 ? 380 : 0)} s={0.95} r={(k * 7) % 12 - 6}
              importo={k === 0 ? '$ 20.000.000' : k === 4 ? '$ 21.000.000' : '$ 20.000.000'} a={k === 0 ? 'SRI LANKA' : 'MANILA'}
              timbro={t > tk ? (k === 0 ? (t > tSri ? 'errore' : 'ok') : 'ok') : null} pt={tra(t, tk, tk + 0.15)} />;
          })}
        </g>
        <Cifra x={540} y={1180} testo="$ 101 MILIONI" size={120} col={ORO} o={tra(t, tCent - 0.1, tCent + 0.2) * (1 - zoom)} />
        {zoom > 0 ? (
          <g transform={`translate(540 ${760}) scale(${0.8 + zoom * 1.1})`} opacity={zoom}>
            <rect x={-260} y={-300} width={520} height={600} rx={8} fill="#000" opacity={0.2} transform="translate(10 14)" />
            <rect x={-260} y={-300} width={520} height={600} rx={8} fill={CARTA} stroke={INK} strokeWidth={5} />
            <rect x={-260} y={-300} width={520} height={70} rx={8} fill={BD} />
            <text x={0} y={-252} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="white">ORDINE DI PAGAMENTO</text>
            <text x={-220} y={-170} fontFamily="Montserrat" fontWeight={700} fontSize={26} fill="#666">DESTINATARIO:</text>
            <text x={0} y={-100} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={700} fontSize={46} fill={INK}>SHALIKA</text>
            <text x={0} y={-40} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={700} fontSize={46} fill={INK}>F<tspan fill={t > tA ? ROSSO : INK}>A</tspan>NDATION</text>
            <text x={0} y={30} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={26} fill="#666">SRI LANKA</text>
            <text x={0} y={140} textAnchor="middle" fontFamily="Anton" fontSize={60} fill={INK}>$ 20.000.000</text>
            {t > tA ? <ellipse cx={-62} cy={-56} rx={40 * tra(t, tA, tA + 0.3)} ry={44 * tra(t, tA, tA + 0.3)} fill="none" stroke={ROSSO} strokeWidth={8} /> : null}
            {t > tA ? <g opacity={tra(t, tA + 0.2, tA + 0.5)}>
              <text x={120} y={-150} fontFamily="Caveat" fontWeight={700} fontSize={50} fill={ROSSO}>Foundation?</text>
              <path d="M40,-140 Q-20,-120 -40,-90" stroke={ROSSO} strokeWidth={6} fill="none" />
            </g> : null}
            {t > tFerm - 0.1 ? <g transform={`translate(0 230) rotate(-10) scale(${1 + (1 - molla(t, tFerm - 0.1)) * 0.8})`} opacity={tra(t, tFerm - 0.1, tFerm + 0.1)}>
              <rect x={-200} y={-50} width={400} height={100} rx={12} fill="none" stroke={ROSSO} strokeWidth={10} />
              <text x={0} y={30} textAnchor="middle" fontFamily="Anton" fontSize={72} fill={ROSSO}>BLOCCATO</text>
            </g> : null}
          </g>
        ) : null}
        {t > tNota ? <g transform={`translate(540 230) scale(${molla(t, tNota)})`}><Etichetta x={0} y={0} testo="UNA BANCA SE NE ACCORGE" col={VERDE} p={1} /></g> : null}
        {t > tFa && t < tNota ? <Etichetta x={540} y={230} sopra="ERRORE DI BATTITURA" testo={'"FANDATION"'} col={ROSSO} p={molla(t, tFa)} /> : null}
      </svg>
    );
  } else if (si === 6) {
    // MANILA, VIA JUPITER: 81 milioni arrivano in banca; il cartello; la nave JUPITER sotto sanzioni; allarme a New York,
    // 30 ordini timbrati BLOCCATO; 850 milioni salvati
    const tMan = Q(13, 'manila'), tVia = Q(13, 'jupiter'), tGio = Q(13, 'giove');
    const tNave = Q(14, 'nave'), tSanz = Q(14, 'nera');
    const tPar = Q(15, 'parola'), tBlo = Q(15, 'bloccano');
    const tSalv = F(16).s;
    const vNave = t > tNave - 0.4 && t < tPar - 0.2;
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        {!vNave && t < tPar - 0.2 ? (
          <g>
            <rect width={1080} height={1920} fill="url(#cielo)" />
            <Skyline y={900} col="#7FA3C4" seed={4} o={0.7} />
            {/* palme e banca filippina */}
            {[120, 960].map((px, k) => (
              <g key={k} transform={`translate(${px} 1100) rotate(${Math.sin(t * 1.3 + k) * 3})`}>
                <path d="M0,0 Q-10,-250 10,-440" stroke="#6B4E36" strokeWidth={26} fill="none" />
                {[0, 1, 2, 3, 4].map((j) => <path key={j} d={`M10,-440 Q${-120 + j * 60},-520 ${-200 + j * 100},-400`} stroke="#2E8B4A" strokeWidth={30} fill="none" strokeLinecap="round" />)}
              </g>
            ))}
            <rect x={240} y={560} width={600} height={540} fill="url(#pietra)" stroke={INK} strokeWidth={6} />
            {Array.from({length: 3}).map((_, r) => Array.from({length: 4}).map((__, c) => <rect key={`${r}-${c}`} x={280 + c * 140} y={600 + r * 110} width={100} height={80} fill="#5C7894" stroke="#3E4A56" strokeWidth={3} />))}
            <rect x={440} y={960} width={200} height={140} fill="#2A2D34" />
            <rect x={260} y={520} width={560} height={64} rx={8} fill="#1F4AA8" stroke={INK} strokeWidth={5} />
            <text x={540} y={564} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={34} fill="white">BANCA · MANILA</text>
            <rect y={1100} width={1080} height={820} fill="#6E6A64" />
            <rect y={1100} width={1080} height={20} fill="#9A958C" />
            {/* jeepney che passa: dettaglio di Manila */}
            <g transform={`translate(${((t * 160) % 1600) - 300} 1180)`}>
              <rect x={-150} y={-100} width={300} height={100} rx={14} fill="#E8B83A" stroke={INK} strokeWidth={5} />
              <rect x={-130} y={-84} width={200} height={40} fill="#8EC5E8" />
              <circle cx={-90} cy={6} r={26} fill="#222" /><circle cx={90} cy={6} r={26} fill="#222" />
            </g>
            {/* i soldi arrivano */}
            {Array.from({length: 6}).map((_, k) => {
              const u = tra(t, tMan + k * 0.15, tMan + 0.9 + k * 0.15);
              return u > 0 && u < 1 ? <Mazzetta key={k} x={-100 + u * 640} y={300 + u * 600 + k * 10} s={0.5} r={u * 40} /> : null;
            })}
            <Cifra x={540} y={300} testo="$ 81 MILIONI" size={120} col={ORO} o={tra(t, tMan, tMan + 0.3) * (1 - tra(t, tVia - 0.2, tVia))} />
            <g transform={`translate(0 ${(1 - molla(t, tVia - 0.3, 30, 10)) * -900})`}><Cartello x={540} y={330} s={1.05} t={t} giove={molla(t, tGio)} /></g>
          </g>
        ) : vNave ? (
          <g>
            <rect width={1080} height={1920} fill="url(#cielo)" />
            <Mare t={t} y={1000} />
            <Nave x={540} y={1000} s={1.05} t={t} />
            <Etichetta x={540} y={300} sopra="ANCHE UNA NAVE" testo="JUPITER" col={BLU} p={molla(t, tNave)} />
            {t > tSanz ? <g transform={`translate(540 520) rotate(-8) scale(${molla(t, tSanz)})`}>
              <rect x={-280} y={-60} width={560} height={120} rx={14} fill={ROSSO} stroke={INK} strokeWidth={6} />
              <text x={0} y={26} textAnchor="middle" fontFamily="Anton" fontSize={70} fill="white">LISTA NERA USA</text>
            </g> : null}
          </g>
        ) : (
          <g>
            <rect width={1080} height={1920} fill="#1A1F2C" />
            <rect width={1080} height={1920} fill={ROSSO} opacity={0.12 + 0.1 * Math.sin(t * 10)} />
            <Computer x={540} y={520} s={1.1} glow={ROSSO}>
              <rect x={-236} y={-176} width={472} height={282} fill={ROSSO} opacity={0.15 + 0.15 * Math.sin(t * 10)} />
              <text x={0} y={-90} textAnchor="middle" fontFamily="Anton" fontSize={64} fill={ROSSO}>⚠ ALLARME</text>
              <text x={0} y={10} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={700} fontSize={50} fill="white">"JUPITER"</text>
              <text x={0} y={70} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={26} fill="#FFB0A8">PAROLA SOSPETTA</text>
            </Computer>
            {Array.from({length: 30}).map((_, k) => {
              const tk = tBlo + k * 0.04;
              return <Ordine key={k} x={150 + (k % 6) * 156} y={1060 + Math.floor(k / 6) * 150} s={0.42} r={(k * 13) % 14 - 7}
                timbro={t > tk ? 'stop' : null} pt={tra(t, tk, tk + 0.12)} importo="$ 28.000.000" />;
            })}
            {t > tSalv ? <g>
              <rect width={1080} height={1920} fill="#000" opacity={0.45 * tra(t, tSalv, tSalv + 0.3)} />
              <Cifra x={540} y={860} testo="$ 850 MILIONI" size={130} col={ORO} o={tra(t, tSalv, tSalv + 0.2)} />
              <Etichetta x={540} y={1010} testo="SALVATI DA UN NOME" col={VERDE} p={molla(t, Q(16, 'salvati'))} />
            </g> : null}
          </g>
        )}
      </svg>
    );
  } else if (si === 7) {
    // CASINÒ: i soldi sul tavolo verde diventano fiches, la roulette gira, le fiches spariscono; ritrovati solo 15
    const tCas = Q(17, 'casinò'), tFi = Q(17, 'fiches'), tSp = Q(17, 'sparisce');
    const tRit = Q(18, 'quindici');
    const giro = t * 260;
    const sparite = tra(t, tSp, tSp + 0.8);
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1920} fill="#2A0E14" />
        {Array.from({length: 12}).map((_, k) => <circle key={k} cx={60 + k * 90} cy={80} r={14} fill={ORO} opacity={0.5 + 0.5 * Math.sin(t * 6 + k)} />)}
        {Array.from({length: 12}).map((_, k) => <circle key={`b${k}`} cx={60 + k * 90} cy={180} r={10} fill={ROSSO} opacity={0.5 + 0.5 * Math.sin(t * 6 + k + 2)} />)}
        <text x={540} y={150} textAnchor="middle" fontFamily="Anton" fontSize={60} fill={ORO} opacity={tra(t, tCas - 0.3, tCas)}>CASINÒ · MANILA</text>
        <path d="M-40,560 Q540,420 1120,560 V1920 H-40 Z" fill="url(#feltro)" stroke="#5A3C22" strokeWidth={30} />
        <path d="M-40,560 Q540,420 1120,560" stroke="#8E623A" strokeWidth={12} fill="none" />
        {/* roulette */}
        <g transform="translate(540 860)">
          <ellipse cx={0} cy={20} rx={300} ry={110} fill="#000" opacity={0.35} />
          <ellipse cx={0} cy={0} rx={290} ry={120} fill="url(#legno)" stroke={INK} strokeWidth={6} />
          <g transform="scale(1 0.41)">
            <g transform={`rotate(${giro})`}>
              {Array.from({length: 18}).map((_, k) => <path key={k} d={`M0,0 L${Math.cos((k / 18) * Math.PI * 2) * 230},${Math.sin((k / 18) * Math.PI * 2) * 230} A230,230 0 0 1 ${Math.cos(((k + 1) / 18) * Math.PI * 2) * 230},${Math.sin(((k + 1) / 18) * Math.PI * 2) * 230} Z`} fill={k === 0 ? VERDE : k % 2 ? ROSSO : '#151515'} />)}
              <circle r={80} fill="url(#metallo)" stroke={INK} strokeWidth={5} />
            </g>
            <circle cx={Math.cos(-t * 5) * 200} cy={Math.sin(-t * 5) * 200} r={16} fill="white" />
          </g>
        </g>
        {/* soldi -> fiches */}
        {Array.from({length: 10}).map((_, k) => {
          const x = 160 + (k % 5) * 190, y = 1180 + Math.floor(k / 5) * 140;
          const fiche = t > tFi + k * 0.06;
          const drift = sparite * (700 + k * 30);
          return (
            <g key={k} opacity={1 - sparite} transform={`translate(${(k % 2 ? 1 : -1) * drift * 0.3} ${-drift})`}>
              {!fiche ? <Mazzetta x={x} y={y} s={0.6} r={(k * 17) % 20 - 10} /> : (
                <g transform={`translate(${x} ${y}) scale(${molla(t, tFi + k * 0.06)})`}>
                  {[0, 1, 2, 3].map((j) => <Fiche key={j} x={0} y={-j * 14} s={1} col={[ROSSO, '#1F4AA8', '#151515', ORO][(k + j) % 4]} />)}
                </g>
              )}
            </g>
          );
        })}
        {t > tSp ? <Cifra x={540} y={380} testo="SPARITI" size={130} col="white" o={tra(t, tSp, tSp + 0.3) * (1 - tra(t, F(18).s - 0.2, F(18).s))} /> : null}
        {t > F(18).s ? (
          <g>
            <rect width={1080} height={1920} fill="#000" opacity={0.5 * tra(t, F(18).s, F(18).s + 0.3)} />
            <g transform={`translate(540 620) scale(${molla(t, F(18).s)})`}>
              <text x={0} y={-120} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} fill="white">RITROVATI</text>
              <Cifra x={0} y={60} testo={`${Math.round(15 * tra(t, F(18).s, tRit + 0.3))} su 81`} size={170} col={ORO} />
              <text x={0} y={140} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} fill="white">MILIONI</text>
            </g>
          </g>
        ) : null}
      </svg>
    );
  } else if (si === 8) {
    // L'FBI: dossier con il timbro, bandiera della Corea del Nord, stanza buia di hacker
    const tF = F(19).s + 0.8, tC = Q(19, 'corea');
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1920} fill="#0C1018" />
        {Array.from({length: 7}).map((_, k) => (
          <g key={k} transform={`translate(${80 + k * 150} 1040)`}>
            <rect x={-60} y={-200} width={120} height={90} rx={6} fill="#0E1A12" stroke="#2A2D34" strokeWidth={4} />
            {[0, 1, 2].map((j) => <rect key={j} x={-50} y={-190 + j * 24} width={30 + ((t * 120 + k * 37 + j * 13) % 70)} height={8} fill="#39FF88" opacity={0.8} />)}
          </g>
        ))}
        <g opacity={0.25 + 0.75 * tra(t, tC - 0.3, tC)}>
          {Hacker(300, 1180, 0.85, 'programma', F(19).s)}
          {Hacker(780, 1180, 0.85, 'programma', F(19).s + 0.2, true)}
        </g>
        <g opacity={tra(t, tC - 0.3, tC)} transform={`translate(0 ${(1 - molla(t, tC - 0.3)) * -500})`}><BandieraNK x={600} y={300} s={1.25} t={t} /></g>
        <g transform={`translate(${lin(t, F(19).s, tF, -400, 300)} 520) rotate(-6)`} opacity={1 - tra(t, tC - 0.3, tC) * 0.4}>
          <rect x={-200} y={-140} width={400} height={280} rx={10} fill="#D9B56A" stroke={INK} strokeWidth={6} filter="url(#ombra)" />
          <rect x={-200} y={-170} width={160} height={40} rx={8} fill="#D9B56A" stroke={INK} strokeWidth={6} />
          <text x={0} y={-30} textAnchor="middle" fontFamily="Anton" fontSize={90} fill={BLU}>FBI</text>
          <text x={0} y={60} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill={INK}>CASO BANGLADESH</text>
        </g>
        <Etichetta x={540} y={150} sopra="SECONDO L'FBI" testo="COREA DEL NORD" col={ROSSO} p={molla(t, tC)} />
      </svg>
    );
  } else {
    // FINALE: torna all'aggancio. Il miliardo che vola si ferma di colpo sotto il cartello: JUPITER ST. = VIA GIOVE
    const tG = Q(20, 'giove');
    const tQ = Q(20, 'quasi');
    scena = (
      <svg width={1080} height={1920}>
        <Defs />
        <rect width={1080} height={1920} fill="url(#notte)" />
        <path d="M540,-40 L80,1250 H1000 Z" fill="url(#lampada)" opacity={0.5} />
        {Array.from({length: 30}).map((_, k) => {
          const ferma = t > tG ? tG : t;
          return <Mazzetta key={k} x={(k * 151) % 1080} y={-150 + ((ferma * 260 + k * 140) % 1500)} s={0.55} r={(k * 47) % 60 - 30 + ferma * 40} />;
        })}
        {Array.from({length: 9}).map((_, k) => <Mazzetta key={`p${k}`} x={540 + (k % 3 - 1) * 200} y={1120 - Math.floor(k / 3) * 70} s={1} />)}
        <Cifra x={540} y={360} testo="$ 1 MILIARDO" size={112} col={ORO} o={tra(t, F(20).s, tQ)} />
        <Cartello x={540} y={640} s={1} t={t} giove={molla(t, tG - 0.15)} />
      </svg>
    );
  }

  return (
    <AbsoluteFill style={{background: '#111'}}>
      <AbsoluteFill style={{transform: `translateX(${(1 - pIn) * 1080}px) scale(${respiro})`, filter: pIn < 1 ? `blur(${(1 - pIn) * 6}px)` : undefined}}>
        {scena}
      </AbsoluteFill>
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.4) 100%)'}} />
    </AbsoluteFill>
  );
};
