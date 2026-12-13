import React from 'react';
import {Composition} from 'remotion';
import {Short, ShortProps, defaultProps} from './Short';

export const Root: React.FC = () => (
  <Composition
    id="Short"
    component={Short}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={300}
    defaultProps={defaultProps}
    calculateMetadata={({props}) => ({
      durationInFrames: Math.max(30, Math.round((props as ShortProps).duration * 30)),
    })}
  />
);
