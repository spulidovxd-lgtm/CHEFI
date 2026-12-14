import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {C, DISPLAY, UI} from '../brand';
import {Cursor, EASE_CAM, Eyebrow, Glow, Words, glass, sp, squish, tw, useClock} from '../kit';

// Values from the site's first sample job (Fogón Central, line cook).
const FIELDS = [
  {label: 'Role', value: 'Line cook'},
  {label: 'Pay', value: 'COP 1,800,000 / month'},
  {label: 'Hours', value: 'Mon–Fri · 7am–3pm'},
  {label: 'Contract', value: 'Full-time'},
];
const CARD = {x: 1040, y: 150, w: 720};
const BTN_Y = CARD.y + 690; // button center

export const Publish: React.FC = () => {
  const {t, k} = useClock();
  const starts = [k(1), k(2), k(3), k(4)];
  const press = k(6);
  const card = sp(t, -12);
  const move = tw(t, k(5), press - k(5), 0, 1, EASE_CAM);
  const cx = interpolate(move, [0, 1], [1780, CARD.x + CARD.w / 2 + 60]);
  const cy = interpolate(move, [0, 1], [1040, BTN_Y + 10]);
  const done = tw(t, press + 8, 16);
  return (
    <AbsoluteFill>
      <Glow x={1400} y={520} size={1300} />
      <div style={{position: 'absolute', left: 150, top: 320}}>
        <Eyebrow t={t} at={k(0)} text="FOR RESTAURANT OWNERS" />
        <Words
          t={t}
          size={108}
          words={[
            {text: 'Post', at: k(0.5)},
            {text: 'the', at: k(1)},
          ]}
        />
        <Words
          t={t}
          size={108}
          words={[
            {text: 'REAL', at: k(1.5), color: C.gold},
            {text: 'JOB.', at: k(2), color: C.gold},
          ]}
        />
        <div style={{marginTop: 24, opacity: tw(t, k(3), 24), fontFamily: UI, fontWeight: 500, fontSize: 32, color: C.soft}}>Pay, hours and duties, upfront</div>
      </div>
      <AbsoluteFill style={{perspective: 1400}}>
        <div
          style={{
            position: 'absolute',
            left: CARD.x,
            top: CARD.y,
            width: CARD.w,
            ...glass(32),
            padding: '36px 44px 40px',
            boxSizing: 'border-box',
            fontFamily: UI,
            color: C.white,
            opacity: Math.min(1, card * 1.4),
            transform: `translateY(${(1 - card) * 80}px) rotateY(${interpolate(t, [-12, k(8)], [-12, -4])}deg)`,
            transformOrigin: '0 50%',
          }}
        >
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, letterSpacing: '-0.02em'}}>New vacancy</div>
          <div style={{fontWeight: 500, fontSize: 28, color: C.soft, marginTop: 4}}>Fogón Central · Cali</div>
          {FIELDS.map((f, i) => {
            const chars = Math.max(0, Math.min(f.value.length, Math.floor((t - starts[i]) / 1.5)));
            const filled = chars === f.value.length;
            const ok = sp(t, starts[i] + Math.ceil(f.value.length * 1.5), 'pop');
            const typingNow = t >= starts[i] && !filled;
            return (
              <div key={f.label} style={{marginTop: 20}}>
                <div style={{fontWeight: 600, fontSize: 28, color: C.soft}}>{f.label}</div>
                <div
                  style={{
                    marginTop: 8,
                    height: 66,
                    borderRadius: 16,
                    background: 'rgba(238,240,252,0.07)',
                    border: `1.5px solid ${typingNow ? C.gold : 'rgba(238,240,252,0.2)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 22px',
                    fontWeight: 600,
                    fontSize: 30,
                  }}
                >
                  <span style={{color: i === 1 ? C.gold : C.white}}>{f.value.slice(0, chars)}</span>
                  {typingNow ? <span style={{width: 3, height: 34, background: C.gold, marginLeft: 3}} /> : null}
                  <svg width={30} height={30} viewBox="0 0 24 24" style={{marginLeft: 'auto', opacity: filled ? Math.min(1, ok) : 0, transform: `scale(${ok})`}}>
                    <circle cx="12" cy="12" r="11" fill={C.gold} />
                    <path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke={C.ink} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            );
          })}
          <div
            style={{
              marginTop: 30,
              height: 84,
              borderRadius: 42,
              background: done > 0 ? `linear-gradient(160deg, ${C.gold}, #FFB703)` : `linear-gradient(160deg, ${C.mid}, ${C.chefi})`,
              color: done > 0 ? C.ink : C.white,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 32,
              boxShadow: `0 14px 36px rgba(${done > 0 ? '255,200,61' : '51,67,196'},0.45)`,
              transform: `scale(${squish(t, press)})`,
            }}
          >
            {done > 0 ? 'Published ✓' : 'Publish vacancy'}
          </div>
        </div>
      </AbsoluteFill>
      <Cursor x={cx} y={cy} scale={squish(t, press)} opacity={tw(t, k(5), 12) * (1 - tw(t, k(7), 20))} />
    </AbsoluteFill>
  );
};
