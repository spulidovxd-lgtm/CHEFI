import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {C, DISPLAY, Spatula, fontsReady} from '../brand';
import {EASE_CAM, Glow, Kinetic, sp, tw, useT} from '../kit';

const SIZE = 200; // logo font size; spatula is 1.3em tall like the site logo
const SH = SIZE * 1.3;
const SW = SH / 3;
const GAP = SIZE * 0.06;
const REVEAL = 60; // beat

export const S7Logo: React.FC = () => {
  const t = useT();
  const chef = useRef<HTMLSpanElement>(null);
  const [w, setW] = useState(0);
  const [handle] = useState(() => delayRender('Measure CHEF width'));
  useLayoutEffect(() => {
    fontsReady().then(() => {
      setW(chef.current?.offsetWidth ?? 0); // layout width: not affected by the scene's transforms
      continueRender(handle);
    });
  }, [handle]);

  const rise = sp(t, -4);
  const reveal = sp(t, REVEAL);
  const shift = tw(t, REVEAL, 50, 0, 1, EASE_CAM);
  // group starts with the spatula at screen center and ends with the whole logo centered
  const groupX = -(w + GAP + SW / 2) * (1 - shift) - ((w + GAP + SW) / 2) * shift;
  const pulse = 0.5 + 0.5 * Math.cos(((t % 30) / 30) * Math.PI * 2);
  const ring = tw(t, REVEAL, 50);
  return (
    <AbsoluteFill>
      <Glow x={960} y={500} size={1400} opacity={rise} />
      <div style={{position: 'absolute', left: 960, top: 470, transform: `translateX(${groupX}px)`}}>
        <div style={{display: 'flex', alignItems: 'flex-end', transform: 'translateY(-50%)'}}>
          <div style={{overflow: 'hidden', paddingBottom: SIZE * 0.1, marginBottom: -SIZE * 0.1}}>
            <span
              ref={chef}
              style={{
                display: 'block',
                fontFamily: DISPLAY,
                fontWeight: 800,
                fontSize: SIZE,
                lineHeight: 1,
                letterSpacing: '-0.04em',
                color: C.white,
                transform: `translateX(${(1 - reveal) * 105}%)`,
              }}
            >
              CHEF
            </span>
          </div>
          <div
            style={{
              marginLeft: GAP,
              marginBottom: -SIZE * 0.16,
              color: C.white,
              opacity: Math.min(1, rise * 1.4),
              transform: `translateY(${(1 - rise) * 240}px) scale(${0.8 + 0.2 * rise})`,
              filter: `drop-shadow(0 0 ${10 + 10 * pulse}px rgba(255,200,61,${0.45 + 0.25 * pulse})) drop-shadow(1px 0 0 ${C.gold})`,
              position: 'relative',
            }}
          >
            <Spatula height={SH} />
            {ring > 0 && ring < 1 ? (
              <div
                style={{
                  position: 'absolute',
                  left: SW / 2 - 520 * ring,
                  top: SH / 2 - 520 * ring,
                  width: 1040 * ring,
                  height: 1040 * ring,
                  borderRadius: '50%',
                  border: `2px solid ${C.gold}`,
                  opacity: 0.6 * (1 - ring),
                }}
              />
            ) : null}
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', justifyContent: 'center'}}>
        <Kinetic t={t} at={120} size={44} font="ui" weight={600} tracking={0.12} stagger={2} segs={[{text: 'Moving Gastronomy', color: C.soft}]} />
      </div>
    </AbsoluteFill>
  );
};
