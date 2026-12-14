import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {C} from '../brand';
import {Photo, Words, tw, useClock} from '../kit';

const STRIP = ['photos/prep.webp', 'photos/plating.webp', 'photos/hero.webp', 'photos/kitchen.webp'];

/** Opening: a slow pan across real kitchens, then the line that sets up the story. */
export const Hook1: React.FC = () => {
  const {t, k} = useClock();
  const x = interpolate(t, [-32, k(8) + 24], [260, -1180]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{perspective: 1600}}>
        <div
          style={{
            position: 'absolute',
            top: 250,
            left: 0,
            display: 'flex',
            gap: 56,
            transform: `translateX(${x}px) rotateY(-8deg)`,
            opacity: tw(t, -32, 40),
          }}
        >
          {STRIP.map((src, i) => (
            <Photo key={src} src={src} w={860} h={580} t={t + 32} dur={k(8) + 56} dim={0.6} from={[-2 - i, 0, 1.1]} to={[2 + i, -1, 1.16]} />
          ))}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(7,13,77,0.55), rgba(7,13,77,0) 80%)'}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
        <Words
          t={t}
          size={116}
          words={[
            {text: 'Every', at: k(0)},
            {text: 'great', at: k(1)},
            {text: 'plate', at: k(2)},
          ]}
        />
        <Words
          t={t}
          size={116}
          words={[
            {text: 'starts', at: k(4)},
            {text: 'with', at: k(4.5)},
            {text: 'a', at: k(5)},
            {text: 'CREW.', at: k(6), color: C.gold},
          ]}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** The problem, in one human line (from the narrative: workers can't see the job before they take it). */
export const Hook2: React.FC = () => {
  const {t, k} = useClock();
  return (
    <AbsoluteFill>
      <Photo
        src="photos/team.webp"
        w={880}
        h={620}
        t={t + 24}
        dur={k(8) + 36}
        dim={0.45}
        from={[3, 1, 1.06]}
        to={[-3, -1, 1.18]}
        style={{position: 'absolute', left: 930, top: 230, transform: `rotate(${interpolate(t, [-24, k(8)], [2, -1])}deg)`}}
      />
      <div style={{position: 'absolute', left: 150, top: 330}}>
        <Words
          t={t}
          size={92}
          words={[
            {text: 'Nobody', at: k(0)},
            {text: 'shows', at: k(1)},
            {text: 'you', at: k(1.5)},
          ]}
        />
        <Words
          t={t}
          size={124}
          words={[
            {text: 'the', at: k(2.5)},
            {text: 'KITCHEN', at: k(3), color: C.gold},
          ]}
        />
        <Words
          t={t}
          size={64}
          style={{marginTop: 10}}
          words={[
            {text: 'before', at: k(5)},
            {text: 'day', at: k(5.5)},
            {text: 'one.', at: k(6)},
          ]}
        />
      </div>
    </AbsoluteFill>
  );
};
