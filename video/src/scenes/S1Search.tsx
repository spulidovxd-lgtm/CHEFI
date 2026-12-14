import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, Logo, UI} from '../brand';
import {Cursor, EASE_CAM, Glow, SearchIcon, glass, squish, tw} from '../kit';

const QUERY = 'line cook, Cali';
const BAR = {x: 420, y: 376, w: 1080, h: 128};
const BTN = {x: BAR.x + BAR.w - 64 - 16, y: BAR.y + BAR.h / 2}; // button center

const Grid: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{perspective: 900, perspectiveOrigin: '50% 30%', overflow: 'hidden'}}>
    <div
      style={{
        position: 'absolute',
        left: -1600,
        right: -1600,
        top: 520,
        height: 2400,
        transform: 'rotateX(64deg)',
        transformOrigin: '50% 0',
        backgroundImage:
          'linear-gradient(rgba(201,207,245,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(201,207,245,0.06) 2px, transparent 2px)',
        backgroundSize: '120px 120px',
        backgroundPosition: `0 ${-t * 1.2}px`,
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 30%, black 100%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage:
          'linear-gradient(rgba(201,207,245,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(201,207,245,0.06) 2px, transparent 2px)',
        backgroundSize: '120px 120px',
        backgroundPosition: `${-t * 0.3}px 0`,
        WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 52%)',
      }}
    />
  </AbsoluteFill>
);

const Bar: React.FC = () => {
  const t = useCurrentFrame();
  const slide = tw(t, 0, 26);
  const typed = QUERY.slice(0, Math.max(0, Math.min(QUERY.length, Math.floor((t - 30) / 3) + 1)));
  const typing = t >= 30 && t < 30 + QUERY.length * 3;
  const caretOn = t < 180 && (typing || Math.floor(t / 15) % 2 === 0);
  const btnScale = squish(t, 180);
  return (
    <div
      style={{
        position: 'absolute',
        left: BAR.x,
        top: BAR.y,
        width: BAR.w,
        height: BAR.h,
        ...glass(BAR.h / 2),
        display: 'flex',
        alignItems: 'center',
        paddingLeft: 44,
        gap: 26,
        opacity: slide,
        transform: `translateX(${(1 - slide) * 260}px)`,
        boxSizing: 'border-box',
      }}
    >
      <SearchIcon size={46} />
      <div style={{fontFamily: UI, fontWeight: 500, fontSize: 52, color: C.white, display: 'flex', alignItems: 'center'}}>
        {typed}
        <span style={{display: 'inline-block', width: 4, height: 58, marginLeft: 6, background: C.gold, opacity: caretOn ? 1 : 0}} />
      </div>
      <div
        style={{
          position: 'absolute',
          right: 16,
          top: 16,
          width: 96,
          height: 96,
          borderRadius: 48,
          background: `linear-gradient(160deg, ${C.mid}, ${C.chefi})`,
          boxShadow: '0 10px 30px rgba(51,67,196,0.55), inset 0 1px 0 rgba(255,255,255,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${btnScale})`,
        }}
      >
        <svg width={44} height={44} viewBox="0 0 24 24">
          <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke={C.white} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

export const S1Search: React.FC = () => {
  const t = useCurrentFrame();
  const pull = interpolate(t, [40, 160], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_CAM});
  const camScale = interpolate(pull, [0, 1], [1.9, 1]);
  const drop = tw(t, 184, 24);
  const rowIn = tw(t, 196, 20);
  const hover = tw(t, 240, 12);
  // cursor path: in from bottom right to the button, click on the beat (180), then onto the result row
  const toBtn = tw(t, 120, 50, 0, 1, EASE_CAM);
  const toRow = tw(t, 212, 28, 0, 1, EASE_CAM);
  const cx = interpolate(toBtn, [0, 1], [1700, BTN.x]) + interpolate(toRow, [0, 1], [0, 1140 - BTN.x]);
  const cy = interpolate(toBtn, [0, 1], [980, BTN.y]) + interpolate(toRow, [0, 1], [0, 600 - BTN.y]);
  const click = squish(t, 180);
  const bar = <Bar />;
  return (
    <AbsoluteFill>
      <Grid t={t} />
      <Glow x={960} y={470} size={1500} />
      <AbsoluteFill style={{perspective: 1600}}>
        <AbsoluteFill
          style={{
            transformOrigin: '720px 440px',
            transform: `scale(${camScale}) rotateX(${14 * (1 - pull)}deg) rotateZ(${-3 * (1 - pull)}deg)`,
          }}
        >
          {t < 32 ? (
            <CameraMotionBlur shutterAngle={180} samples={6}>
              {bar}
            </CameraMotionBlur>
          ) : (
            bar
          )}
          <div
            style={{
              position: 'absolute',
              left: BAR.x,
              top: BAR.y + BAR.h + 22,
              width: BAR.w,
              height: 150,
              ...glass(28),
              opacity: drop,
              transform: `translateY(${(1 - drop) * -24}px) scaleY(${0.9 + 0.1 * drop})`,
              transformOrigin: '50% 0',
              display: 'flex',
              alignItems: 'center',
              padding: '0 20px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                flex: 1,
                height: 110,
                borderRadius: 20,
                display: 'flex',
                alignItems: 'center',
                gap: 34,
                padding: '0 28px',
                position: 'relative',
                background: `rgba(51,67,196,${0.35 * hover})`,
                opacity: rowIn,
                transform: `translateY(${(1 - rowIn) * 16}px)`,
              }}
            >
              <div style={{position: 'absolute', left: 0, top: 18, bottom: 18, width: 6, borderRadius: 3, background: C.gold, opacity: hover}} />
              <Logo size={46} />
              <div style={{fontFamily: UI, fontWeight: 600, fontSize: 44, color: C.white}}>Jobs that match you</div>
              <svg width={36} height={36} viewBox="0 0 24 24" style={{marginLeft: 'auto'}}>
                <path d="M9 5l7 7-7 7" fill="none" stroke={C.soft} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <Cursor x={cx} y={cy} scale={click} opacity={tw(t, 120, 14)} />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
