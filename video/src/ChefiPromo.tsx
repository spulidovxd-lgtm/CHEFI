import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {B, END, pulse} from './beats';
import {C, UI} from './brand';
import {Background, BeatGlow, Circles, EASE_PAN, Grain, HALF, Scene, Transition, Vignette} from './kit';
import {Crew} from './scenes/Crew';
import {Filters} from './scenes/Filters';
import {Hook1, Hook2} from './scenes/Hook';
import {Brand, Outro} from './scenes/LogoReveal';
import {Pay} from './scenes/Pay';
import {Price} from './scenes/Price';
import {Profile} from './scenes/Profile';
import {Publish} from './scenes/Publish';
import {Rating} from './scenes/Rating';
import {Search} from './scenes/Search';

// Every cut sits on a bar of the track (8 grid beats = 3.43 s); b0 = the scene's first beat.
// The logo lands on the breakdown at B(96).
const SCENES: {b0: number; enter?: Transition; Comp: React.FC}[] = [
  {b0: 0, Comp: Hook1},
  {b0: 8, enter: 'fade', Comp: Hook2},
  {b0: 16, enter: 'whipL', Comp: Search},
  {b0: 32, enter: 'zoom', Comp: Brand},
  {b0: 40, enter: 'whipL', Comp: Pay},
  {b0: 48, enter: 'whipL', Comp: Filters},
  {b0: 56, enter: 'whipU', Comp: Profile},
  {b0: 64, enter: 'whipL', Comp: Rating},
  {b0: 72, enter: 'zoom', Comp: Publish},
  {b0: 80, enter: 'whipL', Comp: Crew},
  {b0: 88, enter: 'whipL', Comp: Price},
  {b0: 96, enter: 'zoom', Comp: Outro},
];

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Where the camera has travelled so far through the whip pans, so the background circles ride along. */
const camAt = (f: number) => {
  let x = 0;
  let y = 0;
  for (const s of SCENES) {
    if (s.enter !== 'whipL' && s.enter !== 'whipU') continue;
    const c = B(s.b0);
    const p = interpolate(f, [c - HALF[s.enter], c + HALF[s.enter]], [0, 1], {...clamp, easing: EASE_PAN});
    if (s.enter === 'whipL') x -= 1920 * p;
    else y -= 1080 * p;
  }
  return {x, y};
};

export const ChefiPromo: React.FC = () => {
  const f = useCurrentFrame();
  const decor = interpolate(f, [B(16) - 12, B(16) + 12], [0, 1], clamp);
  return (
    <AbsoluteFill style={{backgroundColor: C.ink, fontFamily: UI, overflow: 'hidden'}}>
      <Background />
      <BeatGlow env={pulse(f)} opacity={interpolate(f, [B(96), B(98)], [1, 0.5], clamp)} />
      <Circles opacity={decor} cam={camAt(f)} />
      {SCENES.map(({b0, enter, Comp}, i) => {
        const next = SCENES[i + 1];
        const from = enter ? B(b0) - HALF[enter] : 0;
        const to = next?.enter ? B(next.b0) + HALF[next.enter] : END;
        return (
          <Sequence key={b0} from={from} durationInFrames={to - from} name={Comp.name}>
            <Scene dur={to - from} seed={i} b0={b0} lead={B(b0) - from} enter={enter} exit={next?.enter}>
              <Comp />
            </Scene>
          </Sequence>
        );
      })}
      <Vignette />
      <Grain />
      <AbsoluteFill style={{backgroundColor: '#000', opacity: interpolate(f, [0, 36], [1, 0], clamp)}} />
      <AbsoluteFill style={{backgroundColor: C.deep, opacity: interpolate(f, [END - 36, END], [0, 1], clamp)}} />
      {/* Private preview only: the song is not licensed and is never committed (public/music is gitignored). */}
      <Audio src={staticFile('music/cinderella-instrumental.m4a')} />
    </AbsoluteFill>
  );
};
