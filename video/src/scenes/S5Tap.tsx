import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {C, UI} from '../brand';
import {ChatIcon, Cursor, EASE_CAM, Glow, Kinetic, glass, sp, squish, tw, useT} from '../kit';

const PRESS = 30; // on the beat
const BTN = {x: 960 - 380, y: 490, w: 760, h: 140};

export const S5Tap: React.FC = () => {
  const t = useT();
  const btnIn = sp(t, -4);
  const press = squish(t, PRESS);
  const ripple = tw(t, PRESS + 2, 30);
  const bubble = sp(t, PRESS + 12, 'pop');
  const move = tw(t, 4, 24, 0, 1, EASE_CAM);
  const cx = interpolate(move, [0, 1], [1560, 1090]);
  const cy = interpolate(move, [0, 1], [1010, 575]);
  return (
    <AbsoluteFill>
      <Glow x={960} y={560} size={1400} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 200, display: 'flex', justifyContent: 'center'}}>
        <Kinetic t={t} at={0} size={110} stagger={1} segs={[{text: 'Talk in '}, {text: 'ONE', color: C.gold}, {text: ' tap'}]} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: BTN.x,
          top: BTN.y,
          width: BTN.w,
          height: BTN.h,
          borderRadius: BTN.h / 2,
          overflow: 'hidden',
          background: `linear-gradient(160deg, ${C.mid}, ${C.chefi} 60%)`,
          border: '1px solid rgba(255,255,255,0.22)',
          boxShadow: `0 24px 70px rgba(51,67,196,${0.35 + 0.3 * ripple * (1 - ripple)}), inset 0 1px 0 rgba(255,255,255,0.3)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 22,
          opacity: Math.min(1, btnIn * 1.5),
          transform: `scale(${(0.8 + 0.2 * btnIn) * press})`,
        }}
      >
        {ripple > 0 && ripple < 1 ? (
          <div
            style={{
              position: 'absolute',
              left: 1090 - BTN.x - 600 * ripple,
              top: 575 - BTN.y - 600 * ripple,
              width: 1200 * ripple,
              height: 1200 * ripple,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.22)',
              opacity: 1 - ripple,
            }}
          />
        ) : null}
        <ChatIcon size={58} />
        <div style={{fontFamily: UI, fontWeight: 700, fontSize: 48, color: C.white}}>Message on WhatsApp</div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 1000,
          top: 680,
          ...glass(28),
          borderBottomLeftRadius: 6,
          padding: '22px 30px',
          fontFamily: UI,
          fontWeight: 500,
          fontSize: 32,
          color: C.white,
          transformOrigin: '0 0',
          transform: `scale(${bubble})`,
          opacity: Math.min(1, bubble * 2),
        }}
      >
        Hi! Is the line cook job still open?
      </div>
      <Cursor x={cx} y={cy} scale={press} opacity={tw(t, 2, 10)} />
    </AbsoluteFill>
  );
};
