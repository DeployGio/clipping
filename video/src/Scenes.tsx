import React from 'react';
import {
  AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import type {Segment, Theme} from './Short';
import {PhotoCard} from './MapScene';

const W = 1080;

const Backdrop: React.FC<{theme: Theme}> = ({theme}) => {
  const frame = useCurrentFrame();
  const x = 50 + 12 * Math.sin(frame / 50);
  return (
    <AbsoluteFill style={{
      background: `radial-gradient(circle at ${x}% 30%, ${theme.gold}22 0%, ${theme.bg} 55%), ${theme.bg}`,
    }} />
  );
};

// Immagine d'epoca: effetto documentario (zoom e spostamento lenti) oppure cartolina che salta fuori.
export const PhotoScene: React.FC<{seg: Segment; theme: Theme}> = ({seg, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = (seg.end - seg.start) * fps;
  const p = interpolate(frame, [0, dur], [0, 1], {extrapolateRight: 'clamp'});
  const src = staticFile(seg.src);
  if (seg.variant === 'card') {
    const pop = spring({frame: frame - 4, fps, config: {damping: 12, stiffness: 120}});
    return (
      <AbsoluteFill>
        <Img src={src} style={{position: 'absolute', width: '120%', height: '120%', left: `${-10 - 6 * p}%`, top: '-10%', objectFit: 'cover', filter: 'blur(30px) brightness(0.45)'}} />
        <PhotoCard src={seg.src} caption={seg.caption} p={pop} top={260} width={900} />
      </AbsoluteFill>
    );
  }
  const zoomIn = (seg.seed ?? 0) % 2 === 0;
  const scale = zoomIn ? 1 + 0.14 * p : 1.14 - 0.14 * p;
  const pan = ((seg.seed ?? 0) % 3 - 1) * 40 * p;
  const capP = interpolate(frame, [6, 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Img src={src} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(36px) brightness(0.5)', transform: 'scale(1.2)'}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', transform: `translateY(-180px)`}}>
        <Img src={src} style={{width: W + 40, maxHeight: 1250, objectFit: 'contain', transform: `scale(${scale}) translateX(${pan}px)`, boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}} />
      </AbsoluteFill>
      {seg.caption ? (
        <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', opacity: capP, transform: `translateY(${(1 - capP) * 20}px)`}}>
          <span style={{background: theme.bg + 'DD', color: theme.gold, fontSize: 48, fontWeight: 800, padding: '10px 26px', borderRadius: 16, letterSpacing: 1}}>{seg.caption}</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// Clip video (stock o animazione pre-renderizzata), riempie il 9:16.
export const VideoScene: React.FC<{seg: Segment}> = ({seg}) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile(seg.src)} muted startFrom={Math.round((seg.offset ?? 0) * fps)}
        style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  );
};

export const TitleScene: React.FC<{seg: Segment; theme: Theme}> = ({seg, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lines: string[] = seg.lines?.length ? seg.lines : [''];
  const size = Math.max(...lines.map((l) => l.length)) <= 9 ? 150 : 112;
  return (
    <AbsoluteFill>
      <Backdrop theme={theme} />
      <div style={{position: 'absolute', top: 430 - 90 * (lines.length - 1), width: '100%', textAlign: 'center'}}>
        {lines.map((l, i) => {
          const s = spring({frame: frame - i * 6, fps, config: {damping: 13, stiffness: 140}});
          return (
            <div key={i} style={{
              fontSize: size, fontWeight: 800, lineHeight: 1.15, color: i === lines.length - 1 ? theme.gold : theme.ink,
              transform: `translateY(${(1 - s) * 60}px) scale(${0.9 + 0.1 * s})`, opacity: s, letterSpacing: 2,
              textShadow: '0 10px 30px rgba(0,0,0,0.5)',
            }}>{l}</div>
          );
        })}
        {seg.sub ? (() => {
          const s = spring({frame: frame - lines.length * 6 - 4, fps, config: {damping: 16}});
          return (
            <div style={{marginTop: 24, opacity: s}}>
              <div style={{width: 520 * s, height: 5, background: theme.gold, margin: '0 auto 22px'}} />
              <div style={{fontSize: 50, fontWeight: 800, color: theme.ink, opacity: 0.85}}>{seg.sub}</div>
            </div>
          );
        })() : null}
      </div>
    </AbsoluteFill>
  );
};

export const CounterScene: React.FC<{seg: Segment; theme: Theme}> = ({seg, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = (seg.end - seg.start) * fps;
  const p = interpolate(frame, [0, dur * 0.7], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const v = Math.round((seg.value ?? 0) * p);
  const icons = seg.icons ? Math.round(120 * p) : 0;
  return (
    <AbsoluteFill>
      <Backdrop theme={theme} />
      <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center'}}>
        <div style={{fontSize: 230, fontWeight: 800, color: theme.gold, textShadow: '0 12px 30px rgba(0,0,0,0.5)'}}>{String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}</div>
        <div style={{fontSize: 76, fontWeight: 800, color: theme.ink, marginTop: -10}}>{seg.label}</div>
      </div>
      {icons > 0 ? (
        <div style={{position: 'absolute', top: 640, left: 90, width: 900, display: 'flex', flexWrap: 'wrap', gap: 14}}>
          {Array.from({length: icons}, (_, i) => (
            <svg key={i} width={46} height={58} viewBox="0 0 46 58">
              <circle cx={23} cy={13} r={11} fill={theme.ink} />
              <rect x={9} y={28} width={28} height={30} rx={8} fill={theme.ink} />
            </svg>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const TelegramScene: React.FC<{seg: Segment; theme: Theme}> = ({seg, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = (seg.end - seg.start) * fps;
  const lines: string[] = seg.lines ?? [];
  const total = lines.reduce((a, l) => a + l.length, 0);
  let chars = Math.round(total * interpolate(frame, [4, dur * 0.75], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const enter = spring({frame, fps, config: {damping: 14}});
  return (
    <AbsoluteFill>
      <Backdrop theme={theme} />
      <div style={{
        position: 'absolute', left: 90, right: 90, top: 200, minHeight: 820, background: '#EDE3C8', borderRadius: 8,
        boxShadow: '0 30px 60px rgba(0,0,0,0.55)', transform: `translateY(${(1 - enter) * 120}px) rotate(${-1.5 * enter}deg)`,
        overflow: 'hidden',
      }}>
        <div style={{background: '#A8352A', color: '#FBF3E2', fontSize: 52, fontWeight: 800, padding: '26px 40px', letterSpacing: 2}}>{seg.header}</div>
        <div style={{padding: '40px 50px', fontFamily: 'Courier New, monospace', fontWeight: 700, fontSize: 56, color: '#2A221B', lineHeight: 1.6}}>
          {lines.map((l, i) => {
            const part = l.slice(0, Math.max(0, chars));
            chars -= l.length;
            return <div key={i}>{part}{chars < 0 && chars > -l.length - 1 && frame % 16 < 8 ? '▌' : ''}</div>;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Linea del tempo: due date agli estremi, un punto che viaggia e "brucia" gli anni.
export const TimelineScene: React.FC<{seg: Segment; theme: Theme}> = ({seg, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = (seg.end - seg.start) * fps;
  const [a, b] = [seg.from ?? '', seg.to ?? ''];
  const enter = spring({frame, fps, config: {damping: 15}});
  const p = interpolate(frame, [8, dur * 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const x0 = 140, x1 = 940, y = 760;
  const x = x0 + (x1 - x0) * p;
  const ticks = 24;
  return (
    <AbsoluteFill>
      <Backdrop theme={theme} />
      {seg.title ? <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontSize: 64, fontWeight: 800, color: theme.ink, opacity: enter}}>{seg.title}</div> : null}
      <svg width={W} height={1920} style={{position: 'absolute'}}>
        <line x1={x0} y1={y} x2={x0 + (x1 - x0) * enter} y2={y} stroke={theme.ink} strokeOpacity={0.35} strokeWidth={10} strokeLinecap="round" />
        <line x1={x0} y1={y} x2={x} y2={y} stroke={theme.gold} strokeWidth={12} strokeLinecap="round" />
        {Array.from({length: ticks + 1}, (_, i) => {
          const tx = x0 + (x1 - x0) * i / ticks;
          const on = tx <= x;
          return <line key={i} x1={tx} y1={y - (i % 6 === 0 ? 34 : 18)} x2={tx} y2={y + (i % 6 === 0 ? 34 : 18)}
            stroke={on ? theme.gold : theme.ink} strokeOpacity={on ? 1 : 0.3 * enter} strokeWidth={i % 6 === 0 ? 6 : 3} />;
        })}
        <circle cx={x} cy={y} r={30 + 6 * Math.sin(frame / 4)} fill={theme.gold} opacity={0.25} />
        <circle cx={x} cy={y} r={20} fill={theme.gold} stroke={theme.bg} strokeWidth={6} />
      </svg>
      {[[a, x0, 0], [b, x1, 1]].map(([txt, px, i]) => {
        const s = spring({frame: frame - (i ? dur * 0.7 : 4), fps, config: {damping: 11, stiffness: 140}});
        return (
          <div key={String(i)} style={{position: 'absolute', top: y + 70, left: i ? W - 60 - 520 : 60, width: 520, textAlign: i ? 'right' : 'left',
            fontSize: 70, fontWeight: 800, color: i ? theme.gold : theme.ink, opacity: s, transform: `translateY(${(1 - s) * 40}px) scale(${0.8 + 0.2 * s})`}}>{txt}</div>
        );
      })}
    </AbsoluteFill>
  );
};

// Confronto: due metà che entrano dai lati, "VS" che pulsa al centro.
export const CompareScene: React.FC<{seg: Segment; theme: Theme}> = ({seg, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const l = spring({frame, fps, config: {damping: 14}});
  const r = spring({frame: frame - 8, fps, config: {damping: 14}});
  const vs = spring({frame: frame - 16, fps, config: {damping: 8, stiffness: 200}});
  const [left, right] = [seg.left ?? '', seg.right ?? ''];
  const box = (txt: string, color: string, p: number, side: number): React.ReactNode => (
    <div style={{position: 'absolute', top: 360, height: 760, width: 470, left: side ? 560 : 50,
      transform: `translateX(${(1 - p) * (side ? 600 : -600)}px) rotate(${(side ? 2 : -2) * p}deg)`,
      background: color, borderRadius: 30, boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '120px 24px 30px'}}>
      <div style={{fontSize: Math.min(88, Math.floor(640 / Math.max(txt.length, 1))), fontWeight: 800, color: '#FFFFFF', textAlign: 'center', lineHeight: 1.1,
        textShadow: '0 6px 20px rgba(0,0,0,0.4)'}}>{txt}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Backdrop theme={theme} />
      {seg.title ? <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', fontSize: 60, fontWeight: 800, color: theme.ink, opacity: l}}>{seg.title}</div> : null}
      {box(left, seg.leftColor ?? '#6B3FA0', l, 0)}
      {box(right, seg.rightColor ?? theme.red, r, 1)}
      <div style={{position: 'absolute', top: 650, left: 440, width: 200, height: 200, borderRadius: 100, background: theme.bg,
        border: `8px solid ${theme.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        transform: `scale(${vs * (1 + 0.05 * Math.sin(frame / 5))})`, fontSize: 84, fontWeight: 800, color: theme.gold}}>VS</div>
    </AbsoluteFill>
  );
};

// Pergamena: si srotola, il testo appare scritto a mano, poi arriva il sigillo di ceralacca.
export const ScrollScene: React.FC<{seg: Segment; theme: Theme}> = ({seg, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = (seg.end - seg.start) * fps;
  const open = spring({frame, fps, config: {damping: 16, stiffness: 90}});
  const lines: string[] = seg.lines ?? [];
  const total = lines.reduce((a, x) => a + x.length, 0) || 1;
  let chars = Math.round(total * interpolate(frame, [10, dur * 0.7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const seal = spring({frame: frame - dur * 0.72, fps, config: {damping: 9, stiffness: 180}});
  const h = 980 * open;
  return (
    <AbsoluteFill>
      <Backdrop theme={theme} />
      <div style={{position: 'absolute', left: 110, right: 110, top: 220 + (980 - h) / 2, height: h, overflow: 'hidden',
        background: 'radial-gradient(ellipse at 50% 40%, #F3E6C4 0%, #E2CC98 70%, #C9A96B 100%)',
        boxShadow: '0 30px 70px rgba(0,0,0,0.6), inset 0 0 80px rgba(120,80,30,0.45)', borderRadius: 10}}>
        {seg.header ? <div style={{marginTop: 60, textAlign: 'center', fontFamily: 'Caveat', fontSize: 84, fontWeight: 700, color: '#5A2E14'}}>{seg.header}</div> : null}
        <div style={{padding: '30px 70px', fontFamily: 'Caveat', fontSize: 74, lineHeight: 1.25, color: '#3B2414'}}>
          {lines.map((x, i) => {
            const part = x.slice(0, Math.max(0, chars));
            chars -= x.length;
            return <div key={i}>{part}</div>;
          })}
        </div>
        {seg.sign ? <div style={{position: 'absolute', right: 80, bottom: 70, fontFamily: 'Caveat', fontSize: 64, color: '#3B2414', opacity: seal}}>{seg.sign}</div> : null}
      </div>
      {[0, 1].map((i) => (
        <div key={i} style={{position: 'absolute', left: 80, right: 80, height: 54, borderRadius: 27, top: i ? 220 + (980 + h) / 2 - 27 : 220 + (980 - h) / 2 - 27,
          background: 'linear-gradient(#8B5A2B, #C99A5B 50%, #6E4420)', boxShadow: '0 10px 20px rgba(0,0,0,0.5)'}} />
      ))}
      <div style={{position: 'absolute', left: 150, top: 1020, width: 170, height: 170, borderRadius: 85, background: 'radial-gradient(circle at 40% 35%, #D9473A, #8E1C14)',
        transform: `scale(${seal}) rotate(${-15 * seal}deg)`, boxShadow: '0 8px 20px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 70, fontWeight: 800, color: '#F5C9B8', opacity: seal > 0.01 ? 1 : 0}}>{(seg.seal ?? '★').slice(0, 2)}</div>
    </AbsoluteFill>
  );
};
