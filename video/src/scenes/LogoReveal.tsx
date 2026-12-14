import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {C, DISPLAY, Spatula, UI, fontsReady} from '../brand';
import {EASE_CAM, Glow, Kinetic, sp, tw, useClock} from '../kit';

const SIZE = 200; // logo font size; the spatula is 1.3em tall like the site logo
const SH = SIZE * 1.3;
const SW = SH / 3;
const GAP = SIZE * 0.06;

/** The spatula rises, then "CHEF" slides out from behind it so the spatula becomes the I. */
const LogoReveal: React.FC<{tagline: string; taglineAt: number; footer?: string; footerAt?: number}> = ({tagline, taglineAt, footer, footerAt = 0}) => {
  const {t, k} = useClock();
  const chef = useRef<HTMLSpanElement>(null);
  const [w, setW] = useState(0);
  const [handle] = useState(() => delayRender('Measure CHEF width'));
  useLayoutEffect(() => {
    fontsReady().then(() => {
      setW(chef.current?.offsetWidth ?? 0); // layout width: not affected by the scene's transforms
      continueRender(handle);
    });
  }, [handle]);

  const reveal = k(2);
  const rise = sp(t, -6);
  const out = sp(t, reveal);
  const shift = tw(t, reveal, 56, 0, 1, EASE_CAM);
  const groupX = -(w + GAP + SW / 2) * (1 - shift) - ((w + GAP + SW) / 2) * shift;
  const beatPhase = (t % (k(2) || 1)) / (k(2) || 1); // glow breathes once per pulse
  const glow = 0.5 + 0.5 * Math.cos(beatPhase * Math.PI * 2);
  const ring = tw(t, reveal, 56);
  return (
    <AbsoluteFill>
      <Glow x={960} y={480} size={1500} opacity={rise} />
      <div style={{position: 'absolute', left: 960, top: 460, transform: `translateX(${groupX}px)`}}>
        <div style={{display: 'flex', alignItems: 'flex-end', transform: 'translateY(-50%)'}}>
          <div style={{overflow: 'hidden'}}>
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
                transform: `translateX(${(1 - out) * 105}%)`,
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
              filter: `drop-shadow(0 0 ${10 + 12 * glow}px rgba(255,200,61,${0.4 + 0.3 * glow})) drop-shadow(1px 0 0 ${C.gold})`,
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
      <div style={{position: 'absolute', left: 0, right: 0, top: 680, display: 'flex', justifyContent: 'center'}}>
        <Kinetic t={t} at={taglineAt} size={44} font="ui" weight={600} tracking={0.08} stagger={1} segs={[{text: tagline, color: C.soft}]} />
      </div>
      {footer ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 770,
            textAlign: 'center',
            fontFamily: UI,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: '0.18em',
            color: C.gold,
            opacity: tw(t, footerAt, 30),
            transform: `translateY(${(1 - tw(t, footerAt, 30)) * 14}px)`,
          }}
        >
          {footer}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Brand: React.FC = () => {
  const {k} = useClock();
  return <LogoReveal tagline="Hiring, made only for restaurants." taglineAt={k(3.5)} />;
};

export const Outro: React.FC = () => {
  const {k} = useClock();
  return <LogoReveal tagline="Moving Gastronomy" taglineAt={k(3.5)} footer="STARTING IN CALI" footerAt={k(5.5)} />;
};
