import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';
import type {Theme} from './Short';

export type CoverProps = {image: string; lines: string[]; tag: string; theme: Theme};

export const defaultCover: CoverProps = {
  image: '', lines: ['LE CAROTE', 'ERANO VIOLA'], tag: 'STORIA VERA',
  theme: {ink: '#F5E9D2', gold: '#E8B24A', red: '#D63A2E', sea: '#0E1B2A', land: '#C4A46C', landEdge: '#785C34', bg: '#181411'},
};

// Copertina 9:16: immagine d'epoca a tutto schermo, 2 righe enormi (l'ultima evidenziata), etichetta in alto.
export const Cover: React.FC<CoverProps> = ({image, lines, tag, theme}) => {
  const [handle] = useState(() => delayRender('font-cover'));
  useEffect(() => {
    new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat-ExtraBold.ttf')})`, {weight: '800'}).load()
      .then((f) => {(document.fonts as any).add(f); continueRender(handle);}).catch(() => continueRender(handle));
  }, [handle]);
  const longest = Math.max(...lines.map((l) => l.length), 1);
  const size = Math.min(150, Math.floor(1350 / longest));
  return (
    <AbsoluteFill style={{background: theme.bg}}>
      {image ? <Img src={staticFile(image)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.1) saturate(1.15)'}} /> : null}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.92) 100%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      {tag ? (
        <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center'}}>
          <span style={{background: theme.red, color: '#FFFFFF', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 54,
            padding: '14px 34px', borderRadius: 14, letterSpacing: 3, boxShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>{tag}</span>
        </div>
      ) : null}
      <div style={{position: 'absolute', bottom: 330, left: 50, right: 50, textAlign: 'center'}}>
        {lines.map((l, i) => (
          <div key={i} style={{
            fontFamily: 'Montserrat', fontWeight: 800, fontSize: size, lineHeight: 1.05, textTransform: 'uppercase',
            color: i === lines.length - 1 ? '#FFE54C' : '#FFFFFF',
            WebkitTextStroke: '14px black', paintOrder: 'stroke fill', textShadow: '0 14px 40px rgba(0,0,0,0.8)',
            transform: `rotate(${i === lines.length - 1 ? -2 : 0}deg)`,
          }}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
