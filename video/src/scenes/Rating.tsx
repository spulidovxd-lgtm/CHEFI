import React from 'react';
import {AbsoluteFill, interpolate, random} from 'remotion';
import {C, DISPLAY, Spatula, UI} from '../brand';
import {Eyebrow, Glow, Kinetic, glass, sp, tw, useClock} from '../kit';

const SH = 170; // spatula height
const SW = SH / 3;
const SGAP = 56;

const Burst: React.FC<{t: number; at: number}> = ({t, at}) => {
  if (t < at) return null;
  const p = tw(t, at, 40);
  const fade = 1 - tw(t, at + 10, 34);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: -110 * p,
          top: -110 * p,
          width: 220 * p,
          height: 220 * p,
          borderRadius: '50%',
          border: `3px solid ${C.gold}`,
          opacity: 0.7 * fade,
        }}
      />
      {Array.from({length: 16}, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + random(`a${i}`) * 0.3;
        const d = 40 + (150 + random(`d${i}`) * 80) * p;
        const s = 8 + random(`s${i}`) * 8;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: Math.cos(a) * d - s / 2,
              top: Math.sin(a) * d - s / 2,
              width: s,
              height: s,
              borderRadius: '50%',
              background: i % 4 === 0 ? C.white : C.gold,
              opacity: fade,
            }}
          />
        );
      })}
    </>
  );
};

export const Rating: React.FC = () => {
  const {t, k} = useClock();
  const FILLS = [k(2), k(3), k(4), k(5), k(6)]; // one spatula per beat
  const card = sp(t, -12);
  const rowW = 5 * SW + 4 * SGAP;
  return (
    <AbsoluteFill>
      <Glow x={1420} y={540} size={1300} />
      <div style={{position: 'absolute', left: 150, top: 280}}>
        <Eyebrow t={t} at={k(0)} text="FOR CHEFS & COOKS" />
        <Kinetic t={t} at={k(0.5)} size={110} stagger={1} segs={[{text: 'Rate the'}]} />
        <Kinetic t={t} at={k(1)} size={120} stagger={1} segs={[{text: 'KITCHEN', color: C.gold}]} />
        <div style={{marginTop: 30, opacity: tw(t, k(2), 24), transform: `translateY(${(1 - tw(t, k(2), 24)) * 16}px)`}}>
          <div style={{fontFamily: UI, fontWeight: 500, fontSize: 32, color: C.soft}}>Only verified hires rate · after 15 days on the job</div>
        </div>
      </div>
      <AbsoluteFill style={{perspective: 1200}}>
        <div
          style={{
            position: 'absolute',
            left: 1050,
            top: 220,
            width: 720,
            height: 620,
            ...glass(28),
            padding: '44px 50px',
            boxSizing: 'border-box',
            opacity: Math.min(1, card * 1.4),
            transform: `translateX(${(1 - card) * 140}px) rotateY(${interpolate(card, [0, 1], [-24, -7]) + tw(t, 30, k(8), 0, 3)}deg)`,
            transformOrigin: '0 50%',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 18px',
              borderRadius: 999,
              border: `1.5px solid ${C.gold}`,
              color: C.gold,
              fontFamily: UI,
              fontWeight: 600,
              fontSize: 28,
            }}
          >
            <svg width={26} height={26} viewBox="0 0 24 24">
              <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={C.gold} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Verified hire
          </div>
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, lineHeight: 1.12, color: C.white, marginTop: 24, letterSpacing: '-0.02em'}}>
            How was the kitchen
            <br />
            to work in?
          </div>
          <div style={{position: 'relative', width: rowW, height: SH, margin: '40px auto 0'}}>
            {FILLS.map((at, i) => {
              const s = sp(t, at, 'pop');
              const scale = interpolate(s, [0, 0.35, 1], [1, 1.3, 1], {extrapolateRight: 'extend'});
              const lit = Math.min(1, s * 1.5);
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: i * (SW + SGAP),
                    top: 0,
                    transform: `translateY(${-14 * Math.sin(Math.PI * Math.min(1, s))}px) scale(${scale}) rotate(${-10 * (1 - Math.min(1, s)) * (s > 0 ? 1 : 0)}deg)`,
                    transformOrigin: '50% 70%',
                  }}
                >
                  <Spatula height={SH} fill="rgba(201,207,245,0.12)" stroke={C.soft} strokeWidth={1.4} />
                  <Spatula
                    height={SH}
                    fill={C.gold}
                    style={{position: 'absolute', left: 0, top: 0, opacity: lit, filter: `drop-shadow(0 0 ${14 * lit}px rgba(255,200,61,0.6))`}}
                  />
                </div>
              );
            })}
            <div style={{position: 'absolute', left: 4 * (SW + SGAP) + SW / 2, top: SH * 0.25}}>
              <Burst t={t} at={FILLS[4]} />
            </div>
          </div>
          <div style={{fontFamily: UI, fontWeight: 500, fontSize: 28, color: C.soft, textAlign: 'center', marginTop: 30}}>
            Environment · Leadership · Pay · Hours
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
