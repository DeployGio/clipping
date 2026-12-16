import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Theme} from './Short';

export type CaptionWord = {t: string; s: number; e: number};
export type CaptionGroup = {s: number; e: number; words: CaptionWord[]};

// Sottotitoli a gruppi di poche parole, parola corrente evidenziata con un piccolo "pop".
export const Captions: React.FC<{groups: CaptionGroup[]; theme: Theme}> = ({groups, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const g = groups.find((x) => t >= x.s && t < x.e);
  if (!g) return null;
  const enter = spring({frame: Math.round((t - g.s) * fps), fps, config: {damping: 14, stiffness: 180}});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center'}}>
      <div style={{
        position: 'absolute', top: 1250, left: 50, width: 840, /* zona sicura: a destra i pulsanti di YouTube */ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', rowGap: 4,
        transform: `scale(${0.85 + 0.15 * enter})`, opacity: enter,
      }}>
        {g.words.map((w, i) => {
          const active = t >= w.s && t < w.e;
          const pop = active ? spring({frame: Math.round((t - w.s) * fps), fps, config: {damping: 10, stiffness: 260}}) : 0;
          return (
            <span key={i} style={{
              display: 'inline-block', fontSize: 92, fontWeight: 800, margin: '0 24px',
              color: active ? '#FFE54C' : '#FFFFFF', textTransform: 'uppercase',
              transform: `translateY(${-12 * pop}px) scale(${1 + 0.04 * pop})`,
              WebkitTextStroke: '10px black', paintOrder: 'stroke fill',
              textShadow: '0 8px 18px rgba(0,0,0,0.55)',
            }}>{w.t}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
