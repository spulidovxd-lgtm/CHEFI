import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {C, DISPLAY, UI} from '../brand';
import {Glow, Kinetic, glass, sp, tw, useClock} from '../kit';

export const Price: React.FC = () => {
  const {t, k} = useClock();
  const pill = sp(t, k(4), 'pop');
  return (
    <AbsoluteFill>
      <Glow x={960} y={540} size={1500} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            fontFamily: DISPLAY,
            fontWeight: 800,
            fontSize: 520,
            letterSpacing: '-0.04em',
            color: 'transparent',
            WebkitTextStroke: '3px rgba(51,67,196,0.4)',
            transform: `translateX(${interpolate(t, [-12, k(8) + 12], [120, -120])}px)`,
            opacity: tw(t, -12, 24),
          }}
        >
          FREE
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 30}}>
        <Kinetic t={t} at={k(0)} size={110} segs={[{text: 'Free', color: C.gold}, {text: ' for workers'}]} />
        <Kinetic t={t} at={k(2)} size={64} stagger={1} segs={[{text: 'COP 49,900/month', color: C.gold}, {text: ' for restaurants'}]} />
        <div
          style={{
            ...glass(999),
            padding: '16px 40px',
            fontFamily: UI,
            fontWeight: 700,
            fontSize: 48,
            color: C.white,
            transform: `scale(${pill})`,
            opacity: Math.min(1, pill * 2),
          }}
        >
          <span style={{color: C.gold}}>30-day</span> free trial
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
