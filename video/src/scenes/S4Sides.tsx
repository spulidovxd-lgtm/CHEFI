import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, DISPLAY, Logo, UI} from '../brand';
import {CANDIDATES, JOBS, cop} from '../data';
import {EASE_CAM, Glow, Kinetic, LEAD, SearchIcon, WordSwap, sp, squish, tw, useT} from '../kit';

const FLIP = 150; // beat where the phone turns around
const PW = 480;
const PH = 900;
const CHIPS = ['Salary', 'Location', 'Contract', 'Shift', 'Rating'];

const Sweep: React.FC<{t: number; at: number}> = ({t, at}) => {
  const p = tw(t, at, 50, 0, 1, EASE_CAM);
  if (p <= 0 || p >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(115deg, transparent 40%, rgba(255,255,255,0.35) 50%, transparent 60%)',
        transform: `translateX(${interpolate(p, [0, 1], [-120, 120])}%)`,
        pointerEvents: 'none',
      }}
    />
  );
};

const screen: React.CSSProperties = {
  position: 'absolute',
  inset: 14,
  borderRadius: 52,
  overflow: 'hidden',
  background: C.wash,
  fontFamily: UI,
  color: C.ink,
  padding: '34px 26px',
  boxSizing: 'border-box',
  backfaceVisibility: 'hidden',
  transform: 'translateZ(1px)',
};

const TopBar: React.FC<{right: string}> = ({right}) => (
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 26}}>
    <Logo size={34} color={C.chefi} />
    <div
      style={{
        width: 52,
        height: 52,
        borderRadius: 26,
        background: C.chefi,
        color: C.white,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: 28,
      }}
    >
      {right}
    </div>
  </div>
);

const WorkerScreen: React.FC<{t: number}> = ({t}) => (
  <div style={screen}>
    <TopBar right="A" />
    <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, lineHeight: 1.05, letterSpacing: '-0.03em', color: C.ink}}>Find your kitchen</div>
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
        const s = sp(t, 60 + i * 8, 'pop');
        const active = i === 0;
        return (
          <div
            key={c}
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              fontWeight: 600,
              fontSize: 28,
              background: active ? C.chefi : C.white,
              color: active ? C.white : C.chefi,
              border: `1.5px solid ${active ? C.chefi : C.soft}`,
              transform: `scale(${s})`,
              opacity: Math.min(1, s * 2),
            }}
          >
            {c}
          </div>
        );
      })}
    </div>
    {[JOBS[0], JOBS[1]].map((j, i) => {
      const p = sp(t, 104 + i * 8);
      return (
        <div
          key={j.role}
          style={{
            marginTop: i ? 14 : 24,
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
          <div>
            <div style={{fontWeight: 700, fontSize: 28}}>{j.role}</div>
            <div style={{fontWeight: 700, fontSize: 28, color: C.chefi, whiteSpace: 'nowrap', letterSpacing: '-0.01em'}}>
              {cop(j.pay)}
              <span style={{color: '#5A628F', fontWeight: 500}}>/mo</span>
            </div>
          </div>
        </div>
      );
    })}
    <Sweep t={t} at={20} />
  </div>
);

const RestaurantScreen: React.FC<{t: number}> = ({t}) => {
  const btn = squish(t, 210);
  const list = tw(t, 214, 20);
  return (
    <div style={{...screen, transform: 'rotateY(180deg) translateZ(1px)'}}>
      <TopBar right="F" />
      <div style={{fontWeight: 600, fontSize: 28, color: '#5A628F'}}>Fogón Central · Cali</div>
      <div
        style={{
          marginTop: 18,
          height: 84,
          borderRadius: 42,
          background: `linear-gradient(160deg, ${C.mid}, ${C.chefi})`,
          color: C.white,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: 30,
          boxShadow: '0 12px 28px rgba(12,25,141,0.35)',
          transform: `scale(${btn})`,
        }}
      >
        + Publish vacancy
      </div>
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 34,
          letterSpacing: '-0.02em',
          marginTop: 30,
          opacity: list,
          transform: `translateY(${(1 - list) * 16}px)`,
        }}
      >
        Candidates who match
      </div>
      {CANDIDATES.map((c, i) => {
        const p = sp(t, 226 + i * 8);
        return (
          <div
            key={c.name}
            style={{
              marginTop: 14,
              display: 'flex',
              gap: 16,
              alignItems: 'center',
              background: C.white,
              borderRadius: 22,
              padding: '14px 16px',
              boxShadow: '0 6px 18px rgba(10,16,51,0.08)',
              opacity: p,
              transform: `translateX(${(1 - p) * 60}px)`,
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                background: i === 0 ? C.gold : C.chefi,
                color: i === 0 ? C.ink : C.white,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 28,
                flexShrink: 0,
              }}
            >
              {c.name[0]}
            </div>
            <div>
              <div style={{fontWeight: 700, fontSize: 28}}>{c.name}</div>
              <div style={{fontWeight: 500, fontSize: 28, color: '#5A628F'}}>
                {c.role} · {c.years} yrs
              </div>
            </div>
          </div>
        );
      })}
      <Sweep t={t} at={FLIP + 36} />
    </div>
  );
};

const Phone: React.FC = () => {
  const t = useCurrentFrame() - LEAD;
  const enter = sp(t, -4);
  const flip = tw(t, FLIP, 34, 0, 1, EASE_CAM);
  const ry = interpolate(enter, [0, 1], [-42, -22]) + tw(t, 0, FLIP, 0, 8, EASE_CAM) + 180 * flip - tw(t, FLIP + 34, 90, 0, 6, EASE_CAM);
  return (
    <AbsoluteFill style={{perspective: 1200, perspectiveOrigin: '68% 50%', opacity: Math.min(1, enter * 1.5)}}>
      <div
        style={{
          position: 'absolute',
          left: 1300 - PW / 2,
          top: 540 - PH / 2,
          width: PW,
          height: PH,
          transformStyle: 'preserve-3d',
          transform: `translateY(${(1 - enter) * 140}px) rotateX(4deg) rotateZ(-2deg) rotateY(${ry}deg)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 64,
            background: `linear-gradient(150deg, #1B2470, ${C.ink})`,
            border: '2px solid rgba(238,240,252,0.28)',
            boxShadow: '0 50px 120px rgba(3,6,30,0.6)',
            transformStyle: 'preserve-3d',
          }}
        >
          <WorkerScreen t={t} />
          <RestaurantScreen t={t} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const S4Sides: React.FC = () => {
  const t = useT();
  const moving = t > FLIP - 6 && t < FLIP + 40;
  return (
    <AbsoluteFill>
      <Glow x={1300} y={540} size={1300} />
      {moving ? (
        <CameraMotionBlur shutterAngle={180} samples={6}>
          <Phone />
        </CameraMotionBlur>
      ) : (
        <Phone />
      )}
      <div style={{position: 'absolute', left: 150, top: 340}}>
        <Kinetic t={t} at={8} size={100} segs={[{text: 'Find your'}]} />
        <WordSwap t={t} words={['KITCHEN', 'CREW']} at={[22, FLIP]} size={120} />
        <div style={{marginTop: 22}}>
          <WordSwap t={t} words={['For workers · free', 'For restaurants']} at={[40, FLIP + 6]} size={34} color={C.soft} font="ui" weight={500} tracking={0} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
