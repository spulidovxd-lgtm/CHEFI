import React from 'react';
import {Composition} from 'remotion';
import {ChefiPromo} from './ChefiPromo';

export const RemotionRoot: React.FC = () => (
  <Composition id="ChefiPromo" component={ChefiPromo} width={1920} height={1080} fps={60} durationInFrames={1440} />
);
