import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {C, UI} from './brand';
import {Background, Circles, Grain, LEAD, Scene, Vignette} from './kit';
import {S1Search} from './scenes/S1Search';
import {S2Pay} from './scenes/S2Pay';
import {S3Rating} from './scenes/S3Rating';
import {S4Sides} from './scenes/S4Sides';
import {S5Tap} from './scenes/S5Tap';
import {S6Price} from './scenes/S6Price';
import {S7Logo} from './scenes/S7Logo';

// Beat-aligned scene boundaries (60 fps, 120 BPM: one beat = 30 frames). Neighbours overlap by 14 frames.
const SCENES: [number, number, React.FC][] = [
  [0, 270, S1Search],
  [270, 510, S2Pay],
  [510, 750, S3Rating],
  [750, 1020, S4Sides],
  [1020, 1110, S5Tap],
  [1110, 1230, S6Price],
  [1230, 1440, S7Logo],
];

export const ChefiPromo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: C.ink, fontFamily: UI, overflow: 'hidden'}}>
      <Background />
      <Circles opacity={interpolate(f, [256, 290], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      {SCENES.map(([start, end, Comp], i) => {
        const first = i === 0;
        const last = i === SCENES.length - 1;
        const from = first ? 0 : start - LEAD;
        const to = last ? end : end + LEAD;
        return (
          <Sequence key={start} from={from} durationInFrames={to - from} name={Comp.name}>
            <Scene dur={to - from} seed={i} enter={!first} exit={!last}>
              <Comp />
            </Scene>
          </Sequence>
        );
      })}
      <Vignette />
      <Grain />
      <AbsoluteFill style={{backgroundColor: C.deep, opacity: interpolate(f, [1420, 1440], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
      {/* Music slot: cuts land every 30 frames, so a licensed 120 BPM track fits the edit.
      <Audio src={staticFile('music.mp3')} /> */}
    </AbsoluteFill>
  );
};
