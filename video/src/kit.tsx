import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {B, FPS} from './beats';
import {C, DISPLAY, UI} from './brand';

export const EASE_IN = Easing.bezier(0.16, 1, 0.3, 1); // entrances
export const EASE_OUT = Easing.bezier(0.7, 0, 0.84, 0); // exits
export const EASE_CAM = Easing.inOut(Easing.cubic); // camera moves
export const EASE_PAN = Easing.bezier(0.65, 0, 0.35, 1); // whip pans: slow out, fast through the cut, slow in

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Tween from a to b, starting at frame `from`, over `dur` frames. */
export const tw = (t: number, from: number, dur: number, a = 0, b = 1, easing = EASE_IN) =>
  interpolate(t, [from, from + dur], [a, b], {...clamp, easing});

/** Spring starting at frame `from`. soft = no bounce (text, cards); pop = small overshoot (icons, buttons). */
export const sp = (t: number, from: number, kind: 'soft' | 'pop' = 'soft') =>
  spring({
    frame: Math.max(0, t - from),
    fps: FPS,
    config: kind === 'soft' ? {damping: 200} : {damping: 14, stiffness: 120, mass: 0.8},
  });

export type Transition = 'fade' | 'whipL' | 'whipU' | 'zoom';
export const HALF: Record<Transition, number> = {fade: 24, whipL: 12, whipU: 12, zoom: 12};

const Clock = createContext({lead: 0, b0: 0});

/** Scene clock: t = frames since the scene's beat (negative during the incoming transition); k(n) = frame of beat n. */
export const useClock = () => {
  const {lead, b0} = useContext(Clock);
  const t = useCurrentFrame() - lead;
  return {t, k: (n: number) => B(b0 + n) - B(b0)};
};

/** Button squish: press at frame `at`, release with a small overshoot. Returns a scale. */
export const squish = (t: number, at: number) =>
  t < at + 5 ? 1 - 0.07 * tw(t, at, 5, 0, 1, Easing.out(Easing.quad)) : 0.93 + 0.07 * sp(t, at + 5, 'pop');

export const glass = (radius = 16): React.CSSProperties => ({
  background: 'rgba(238,240,252,0.06)',
  border: '1px solid rgba(238,240,252,0.18)',
  borderRadius: radius,
  backdropFilter: 'blur(12px)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), 0 30px 80px rgba(3,6,30,0.45)',
});

type ShellProps = {dur: number; seed: number; enter?: Transition; exit?: Transition; children: React.ReactNode};

const Camera: React.FC<ShellProps> = ({dur, seed, enter, exit, children}) => {
  const f = useCurrentFrame();
  const hin = enter ? HALF[enter] : 0;
  const hout = exit ? HALF[exit] : 0;
  const e = enter ? interpolate(f, [0, 2 * hin], [0, 1], {...clamp, easing: enter === 'fade' ? EASE_CAM : EASE_PAN}) : 1;
  const x = exit ? interpolate(f, [dur - 2 * hout, dur], [0, 1], {...clamp, easing: exit === 'fade' ? EASE_CAM : EASE_PAN}) : 0;
  let tx = 0;
  let ty = 0;
  let s = 1;
  let o = 1;
  let blur = 0;
  if (enter === 'whipL') tx += 1920 * (1 - e);
  if (enter === 'whipU') ty += 1080 * (1 - e);
  if (enter === 'zoom') (s *= 0.72 + 0.28 * e), (o *= e), (blur += 14 * (1 - e));
  if (enter === 'fade') (o *= e), (blur += 8 * (1 - e)), (s *= 1.04 - 0.04 * e);
  if (exit === 'whipL') tx -= 1920 * x;
  if (exit === 'whipU') ty -= 1080 * x;
  if (exit === 'zoom') (s *= 1 + 1.3 * x), (o *= 1 - x), (blur += 16 * x);
  if (exit === 'fade') (o *= 1 - x), (blur += 8 * x);
  // the camera never stops: a slow lateral pan and push-in across the whole scene
  const d = interpolate(f, [0, dur], [-1, 1], {...clamp, easing: EASE_CAM});
  const dir = random(`pan${seed}`) < 0.5 ? -1 : 1;
  tx += dir * 34 * d;
  ty += (random(`ty${seed}`) - 0.5) * 16 * d;
  s *= 1.02 + 0.02 * d;
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        transform: `translate(${tx}px, ${ty}px) scale(${s})`,
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Scene wrapper: transitions in/out (whip pans get real motion blur) and a camera that keeps drifting. */
export const Scene: React.FC<ShellProps & {b0: number; lead: number}> = ({b0, lead, ...props}) => {
  const f = useCurrentFrame();
  const {dur, enter, exit} = props;
  const whipIn = (enter === 'whipL' || enter === 'whipU') && f <= 2 * HALF[enter] + 1;
  const whipOut = (exit === 'whipL' || exit === 'whipU') && f >= dur - 2 * HALF[exit] - 1;
  const body = <Camera {...props} />;
  return (
    <Clock.Provider value={{lead, b0}}>
      {whipIn || whipOut ? (
        <CameraMotionBlur shutterAngle={180} samples={8}>
          {body}
        </CameraMotionBlur>
      ) : (
        body
      )}
    </Clock.Provider>
  );
};

export const Background: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 85% at 50% 45%, ${C.deep} 0%, ${C.deep} 45%, ${C.ink} 100%)`}} />
);

/** #0C198D glow behind the scene's subject. */
export const Glow: React.FC<{x: number; y: number; size: number; opacity?: number}> = ({x, y, size, opacity = 1}) => (
  <div
    style={{
      position: 'absolute',
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: '50%',
      opacity,
      background: 'radial-gradient(circle, rgba(12,25,141,0.95) 0%, rgba(12,25,141,0.35) 38%, rgba(12,25,141,0) 70%)',
    }}
  />
);

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 75% at 50% 50%, rgba(3,5,25,0) 55%, rgba(3,5,25,0.6) 100%)'}} />
);

/** Seeded film grain, new pattern every frame. */
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: 0.03, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 97} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

const LAYERS = [
  {speed: 0.3, blur: 12, count: 7, rMin: 30, rMax: 70},
  {speed: 0.6, blur: 4, count: 6, rMin: 18, rMax: 46},
  {speed: 1, blur: 0, count: 5, rMin: 60, rMax: 150},
];

/** Three parallax layers of soft circles, kept toward the edges; they also slide with the camera's whip pans. */
export const Circles: React.FC<{opacity: number; cam: {x: number; y: number}}> = ({opacity, cam}) => {
  const f = useCurrentFrame();
  if (opacity <= 0) return null;
  return (
    <AbsoluteFill style={{opacity}}>
      {LAYERS.map((L, li) => (
        <AbsoluteFill key={li} style={{filter: L.blur ? `blur(${L.blur}px)` : undefined}}>
          {Array.from({length: L.count + 2}, (_, i) => {
            const k = `${li}-${i}`;
            const gold = i >= L.count; // two small gold dots per layer
            const r = gold ? 5 + random(`gr${k}`) * 5 : L.rMin + random(`r${k}`) * (L.rMax - L.rMin);
            const left = random(`side${k}`) < 0.5;
            const spanX = 1920 + 2 * r + 400;
            const x0 = (left ? random(`x${k}`) * 420 : 1920 - random(`x${k}`) * 420) + cam.x * L.speed * 0.35;
            const x = (((x0 + r + 200) % spanX) + spanX) % spanX - r - 200;
            const span = 1080 + 2 * r + 200;
            const y = ((((random(`y${k}`) * span - f * L.speed * 1.4 + cam.y * L.speed * 0.35) % span) + span) % span) - r - 100;
            const sway = Math.sin((f / 240) * Math.PI * 2 * (0.5 + random(`s${k}`))) * 18 * L.speed;
            const color = gold ? C.gold : random(`c${k}`) < 0.55 ? C.mid : C.chefi;
            return (
              <div
                key={k}
                style={{
                  position: 'absolute',
                  left: x + sway - r,
                  top: y,
                  width: 2 * r,
                  height: 2 * r,
                  borderRadius: '50%',
                  background: color,
                  opacity: gold ? 0.85 : 0.55 + random(`o${k}`) * 0.35,
                }}
              />
            );
          })}
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};

/** Center glow that breathes with every pulse of the music. */
export const BeatGlow: React.FC<{env: number; opacity: number}> = ({env, opacity}) => (
  <AbsoluteFill style={{opacity: opacity * (0.55 + 0.45 * env)}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 60% at 50% 48%, rgba(51,67,196,0.32) 0%, rgba(12,25,141,0.18) 45%, rgba(12,25,141,0) 75%)'}} />
  </AbsoluteFill>
);

/** Emotional word-by-word reveal: each word rises out of a soft blur on its own beat. */
export const Words: React.FC<{
  t: number;
  words: {text: string; at: number; color?: string}[];
  size: number;
  style?: React.CSSProperties;
}> = ({t, words, size, style}) => (
  <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.04em', color: C.white, whiteSpace: 'nowrap', ...style}}>
    {words.map((w, i) => {
      const p = sp(t, w.at);
      return (
        <span
          key={i}
          style={{
            display: 'inline-block',
            marginRight: '0.24em',
            color: w.color,
            opacity: Math.min(1, p * 1.5),
            filter: p < 0.995 ? `blur(${10 * (1 - p)}px)` : undefined,
            transform: `translateY(${34 * (1 - p)}px) scale(${1.06 - 0.06 * p})`,
            textShadow: w.color === C.gold ? `0 0 ${28 * p}px rgba(255,200,61,0.35)` : '0 6px 30px rgba(3,6,30,0.55)',
          }}
        >
          {w.text}
        </span>
      );
    })}
  </div>
);

/** Photo in a rounded frame with a slow Ken Burns pan and a Chefi-blue grade. Never wider than 1000 px. */
export const Photo: React.FC<{
  src: string;
  w: number;
  h: number;
  t: number;
  dur: number;
  from?: [number, number, number]; // x%, y%, scale at the start
  to?: [number, number, number];
  dim?: number;
  radius?: number;
  style?: React.CSSProperties;
}> = ({src, w, h, t, dur, from = [-3, 0, 1.08], to = [3, 0, 1.14], dim = 0.35, radius = 28, style}) => {
  const p = interpolate(t, [0, dur], [0, 1], {...clamp, easing: EASE_CAM});
  const [x, y, s] = from.map((v, i) => v + (to[i] - v) * p);
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: radius, overflow: 'hidden', boxShadow: '0 40px 100px rgba(3,6,30,0.6)', ...style}}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `translate(${x}%, ${y}%) scale(${s})`,
          filter: 'saturate(0.85) contrast(1.06)',
        }}
      />
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(7,13,77,${dim * 0.6}) 0%, rgba(7,13,77,${dim}) 100%)`, mixBlendMode: 'multiply'}} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 50% at 80% 10%, rgba(255,200,61,0.18), transparent 70%)', mixBlendMode: 'screen'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: radius, boxShadow: 'inset 0 0 0 1px rgba(238,240,252,0.18)'}} />
    </div>
  );
};

/** Small gold label above a headline, e.g. FOR CHEFS & COOKS. */
export const Eyebrow: React.FC<{t: number; at: number; text: string}> = ({t, at, text}) => {
  const p = sp(t, at);
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        fontFamily: UI,
        fontWeight: 700,
        fontSize: 28,
        letterSpacing: `${0.3 - 0.12 * p}em`,
        color: C.gold,
        opacity: p,
        transform: `translateX(${(1 - p) * -24}px)`,
        marginBottom: 18,
      }}
    >
      <span style={{width: 40 * p, height: 3, borderRadius: 2, background: C.gold, display: 'inline-block'}} />
      {text}
    </div>
  );
};

export type Seg = {text: string; color?: string};

/** Kinetic type: letters track in (wide spacing, blur, rise) with a per-letter stagger. */
export const Kinetic: React.FC<{
  t: number;
  at: number;
  segs: Seg[];
  size: number;
  font?: 'display' | 'ui';
  weight?: number;
  tracking?: number; // final letter-spacing in em
  stagger?: number;
  style?: React.CSSProperties;
}> = ({t, at, segs, size, font = 'display', weight = 800, tracking = -0.04, stagger = 2, style}) => {
  let i = 0;
  return (
    <div
      style={{
        fontFamily: font === 'display' ? DISPLAY : UI,
        fontWeight: font === 'display' ? 800 : weight,
        fontSize: size,
        lineHeight: 1.08,
        whiteSpace: 'nowrap',
        color: C.white,
        ...style,
      }}
    >
      {segs.map((s, si) =>
        Array.from(s.text).map((ch, ci) => {
          const p = sp(t, at + i++ * stagger);
          return (
            <span
              key={`${si}-${ci}`}
              style={{
                display: 'inline-block',
                color: s.color,
                opacity: Math.min(1, p * 1.6),
                letterSpacing: `${interpolate(p, [0, 1], [0.5, tracking])}em`,
                filter: p < 0.995 ? `blur(${8 * (1 - p)}px)` : undefined,
                transform: `translateY(${20 * (1 - p)}px)`,
              }}
            >
              {ch === ' ' ? ' ' : ch}
            </span>
          );
        }),
      )}
    </div>
  );
};

/** Word swap: the old word slides up out of a mask with blur while the new one slides in from below (14 frames). */
export const WordSwap: React.FC<{
  t: number;
  words: string[];
  at: number[]; // frame each word comes in
  size: number;
  color?: string;
  font?: 'display' | 'ui';
  weight?: number;
  tracking?: number;
}> = ({t, words, at, size, color = C.gold, font = 'display', weight = 800, tracking = -0.04}) => {
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a));
  const base: React.CSSProperties = {
    fontFamily: font === 'display' ? DISPLAY : UI,
    fontWeight: font === 'display' ? 800 : weight,
    fontSize: size,
    letterSpacing: `${tracking}em`,
    lineHeight: 1.2,
    whiteSpace: 'nowrap',
  };
  return (
    <span style={{...base, display: 'inline-block', position: 'relative', overflow: 'hidden', verticalAlign: 'bottom', color}}>
      <span style={{visibility: 'hidden'}}>{longest}</span>
      {words.map((w, i) => {
        const inP = tw(t, at[i], 14);
        const outP = i < words.length - 1 ? tw(t, at[i + 1], 14, 0, 1, EASE_OUT) : 0;
        if (inP <= 0 || outP >= 1) return null;
        const blur = 8 * (1 - inP) + 8 * outP;
        return (
          <span
            key={w}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              transform: `translateY(${(1 - inP) * 100 - outP * 100}%)`,
              opacity: inP * (1 - outP),
              filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
            }}
          >
            {w}
          </span>
        );
      })}
    </span>
  );
};

/** Mouse pointer; the tip is at (x, y). */
export const Cursor: React.FC<{x: number; y: number; scale?: number; opacity?: number}> = ({x, y, scale = 1, opacity = 1}) => (
  <svg
    width={44}
    height={60}
    viewBox="0 0 22 30"
    style={{
      position: 'absolute',
      left: x,
      top: y,
      opacity,
      transform: `scale(${scale})`,
      transformOrigin: '0 0',
      filter: 'drop-shadow(0 8px 14px rgba(3,6,30,0.55))',
      overflow: 'visible',
    }}
  >
    <path d="M1 1 L1 24 L7 18.5 L11 28 L15 26.3 L11 17 L19 17 Z" fill={C.white} stroke={C.ink} strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);

/** Generic speech bubble (not a third-party logo). */
export const ChatIcon: React.FC<{size: number; color?: string}> = ({size, color = C.white}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
    <path
      d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <circle cx="8.5" cy="9.5" r="1.2" fill={color} />
    <circle cx="12" cy="9.5" r="1.2" fill={color} />
    <circle cx="15.5" cy="9.5" r="1.2" fill={color} />
  </svg>
);

export const SearchIcon: React.FC<{size: number; color?: string}> = ({size, color = C.soft}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
    <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke={color} strokeWidth={2.2} />
    <path d="M15.5 15.5 L21 21" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
  </svg>
);
