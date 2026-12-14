import React from 'react';
import {AbsoluteFill, interpolate, random} from 'remotion';
import {C, Logo, UI} from '../brand';
import {Cursor, EASE_CAM, Glow, SearchIcon, glass, squish, tw, useClock} from '../kit';

const QUERY = 'line cook, Cali';
const BAR = {x: 420, y: 376, w: 1080, h: 128};
const BTN = {x: BAR.x + BAR.w - 64 - 16, y: BAR.y + BAR.h / 2};
const ROW = {x: 1140, y: 600};

// Human typing rhythm: 3-6 frames between keys, seeded so every render is identical.
const KEY_AT = Array.from(QUERY).reduce<number[]>((acc, _, i) => [...acc, (acc[i - 1] ?? 0) + (i ? 3 + Math.round(random(`key${i}`) * 3) : 0)], []);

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
  </AbsoluteFill>
);

export const Search: React.FC = () => {
  const {t, k} = useClock();
  const typeStart = k(1);
  const typed = QUERY.slice(0, KEY_AT.filter((a) => t >= typeStart + a).length);
  const typing = t >= typeStart && t < typeStart + KEY_AT[KEY_AT.length - 1] + 6;
  const click = k(8); // bar downbeat
  const caretOn = t < click && (typing || Math.floor(t / 26) % 2 === 0);
  const pull = interpolate(t, [k(2), k(7)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_CAM});
  const push = interpolate(t, [k(12), k(16) + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_CAM});
  const camScale = interpolate(pull, [0, 1], [1.8, 1]) * (1 + 0.3 * push);
  const drop = tw(t, click + 4, 26);
  const rowIn = tw(t, k(9), 22);
  const hover = tw(t, k(11), 16);
  const toBtn = tw(t, k(5), k(7.6) - k(5), 0, 1, EASE_CAM);
  const toRow = tw(t, k(10), k(11) - k(10), 0, 1, EASE_CAM);
  const cx = interpolate(toBtn, [0, 1], [1700, BTN.x]) + interpolate(toRow, [0, 1], [0, ROW.x - BTN.x]);
  const cy = interpolate(toBtn, [0, 1], [980, BTN.y]) + interpolate(toRow, [0, 1], [0, ROW.y - BTN.y]);
  const press = squish(t, click);
  return (
    <AbsoluteFill>
      <Grid t={t} />
      <Glow x={960} y={470} size={1500} />
      <AbsoluteFill style={{perspective: 1600}}>
        <AbsoluteFill
          style={{
            transformOrigin: `${interpolate(push, [0, 1], [720, ROW.x - 300])}px ${interpolate(push, [0, 1], [440, ROW.y])}px`,
            transform: `scale(${camScale}) rotateX(${12 * (1 - pull)}deg) rotateZ(${-3 * (1 - pull)}deg)`,
          }}
        >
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
                transform: `scale(${press})`,
              }}
            >
              <svg width={44} height={44} viewBox="0 0 24 24">
                <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke={C.white} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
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
              <div style={{filter: `drop-shadow(0 0 ${14 * hover}px rgba(255,200,61,0.5))`}}>
                <Logo size={46} />
              </div>
              <div style={{fontFamily: UI, fontWeight: 600, fontSize: 44, color: C.white}}>Jobs that match you</div>
              <svg width={36} height={36} viewBox="0 0 24 24" style={{marginLeft: 'auto'}}>
                <path d="M9 5l7 7-7 7" fill="none" stroke={C.soft} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <Cursor x={cx} y={cy} scale={press} opacity={tw(t, k(5), 14) * (1 - tw(t, k(13), 20))} />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
