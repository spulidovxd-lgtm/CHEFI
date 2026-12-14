import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile} from 'remotion';
import {C, DISPLAY, Logo, UI} from '../brand';
import {JOBS, cop} from '../data';
import {EASE_CAM, Eyebrow, Glow, Kinetic, SearchIcon, WordSwap, sp, tw, useClock} from '../kit';

const PW = 480;
const PH = 900;
const CHIPS = ['Salary', 'Location', 'Contract', 'Shift', 'Rating'];
const ACTIVE = [0, 3, 4]; // the chip that lights up on each pulse, in sync with the headline
const ROWS = [JOBS[0], JOBS[1], JOBS[4]];

const Screen: React.FC<{t: number; k: (n: number) => number}> = ({t, k}) => {
  const hits = [k(1), k(3), k(5)];
  const step = hits.filter((h) => t >= h).length - 1; // which filter is on
  // rows reshuffle a little every time a filter changes
  const orders = [
    [0, 1, 2],
    [1, 0, 2],
    [2, 0, 1],
  ];
  return (
    <div
      style={{
        position: 'absolute',
        inset: 14,
        borderRadius: 52,
        overflow: 'hidden',
        background: C.wash,
        fontFamily: UI,
        color: C.ink,
        padding: '34px 26px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 26}}>
        <Logo size={34} color={C.chefi} />
        <div style={{width: 52, height: 52, borderRadius: 26, background: C.gold, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 28}}>
          A
        </div>
      </div>
      <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, lineHeight: 1.05, letterSpacing: '-0.03em'}}>Find your kitchen</div>
      <div
        style={{
          marginTop: 20,
          height: 64,
          borderRadius: 32,
          background: C.white,
          border: `1.5px solid ${C.soft}`,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '0 20px',
          fontSize: 28,
          color: '#5A628F',
        }}
      >
        <SearchIcon size={28} color="#5A628F" />
        line cook, Cali
      </div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20}}>
        {CHIPS.map((c, i) => {
          const s = sp(t, k(0) + i * 6, 'pop');
          const on = ACTIVE.map((a, j) => (a === i ? tw(t, hits[j], 12) * (1 - (j < 2 ? tw(t, hits[j + 1], 12) : 0)) : 0)).reduce((a, b) => a + b, 0);
          return (
            <div
              key={c}
              style={{
                padding: '8px 18px',
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 28,
                background: `rgba(12,25,141,${on})`,
                color: on > 0.5 ? C.white : C.chefi,
                border: `1.5px solid ${on > 0.5 ? C.chefi : C.soft}`,
                transform: `scale(${s * (1 + 0.08 * on * (1 - on) * 4)})`,
                opacity: Math.min(1, s * 2),
              }}
            >
              {c}
            </div>
          );
        })}
      </div>
      <div style={{position: 'relative', marginTop: 24, height: 3 * 108}}>
        {ROWS.map((j, i) => {
          const p = sp(t, k(1) + i * 6);
          const slot = (s: number) => orders[Math.max(0, s)].indexOf(i);
          const prev = slot(step - 1);
          const cur = slot(step);
          const move = step > 0 ? tw(t, hits[step], 20, 0, 1, EASE_CAM) : 1;
          const y = interpolate(move, [0, 1], [prev, cur]) * 108;
          return (
            <div
              key={j.role}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: y,
                display: 'flex',
                gap: 14,
                alignItems: 'center',
                background: C.white,
                borderRadius: 22,
                padding: 12,
                boxShadow: '0 6px 18px rgba(10,16,51,0.08)',
                opacity: p,
                transform: `translateY(${(1 - p) * 40}px)`,
              }}
            >
              <Img src={staticFile(j.photo)} style={{width: 80, height: 80, borderRadius: 16, objectFit: 'cover', flexShrink: 0}} />
              <div style={{minWidth: 0}}>
                <div style={{fontWeight: 700, fontSize: 28, whiteSpace: 'nowrap'}}>{j.role}</div>
                <div style={{fontWeight: 700, fontSize: 28, color: C.chefi, whiteSpace: 'nowrap', letterSpacing: '-0.01em'}}>
                  {cop(j.pay)}
                  <span style={{color: '#5A628F', fontWeight: 500}}>/{j.unit === 'month' ? 'mo' : 'shift'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Filters: React.FC = () => {
  const {t, k} = useClock();
  const enter = sp(t, -12);
  const ry = interpolate(t, [-12, k(8) + 12], [-26, -12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_CAM});
  const bob = Math.sin((t / k(4)) * Math.PI) * 6;
  return (
    <AbsoluteFill>
      <Glow x={1300} y={540} size={1300} />
      <AbsoluteFill style={{perspective: 1200, perspectiveOrigin: '68% 50%', opacity: Math.min(1, enter * 1.5)}}>
        <div
          style={{
            position: 'absolute',
            left: 1300 - PW / 2,
            top: 540 - PH / 2,
            width: PW,
            height: PH,
            borderRadius: 64,
            background: `linear-gradient(150deg, #1B2470, ${C.ink})`,
            border: '2px solid rgba(238,240,252,0.28)',
            boxShadow: '0 50px 120px rgba(3,6,30,0.6)',
            transform: `translateY(${(1 - enter) * 120 + bob}px) rotateX(4deg) rotateZ(-2deg) rotateY(${ry}deg)`,
          }}
        >
          <Screen t={t} k={k} />
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 150, top: 330}}>
        <Eyebrow t={t} at={k(0)} text="FOR CHEFS & COOKS" />
        <Kinetic t={t} at={k(0.5)} size={100} stagger={1} segs={[{text: 'Filter by'}]} />
        <WordSwap t={t} words={['SALARY', 'SHIFT', 'RATING']} at={[k(1), k(3), k(5)]} size={110} />
        <div style={{marginTop: 22, opacity: tw(t, k(2), 24), fontFamily: UI, fontWeight: 500, fontSize: 32, color: C.soft}}>
          Salary · location · contract · shift · rating
        </div>
      </div>
    </AbsoluteFill>
  );
};
