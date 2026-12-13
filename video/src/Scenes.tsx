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
