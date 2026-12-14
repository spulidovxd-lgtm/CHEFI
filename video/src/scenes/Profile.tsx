import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {C, DISPLAY, Spatula, UI} from '../brand';
import {EASE_CAM, Eyebrow, Glow, Words, glass, sp, tw, useClock} from '../kit';

// From the site's sample profile (Andrea M.) and its profile checklist and badges.
const CHECKS = ['Add your role', 'Add 3 or more skills', 'Upload your résumé'];
const SKILLS = ['Grill', 'Knife skills', 'Food safety', 'Prep'];

const Check: React.FC<{p: number}> = ({p}) => (
  <div
    style={{
      width: 40,
      height: 40,
      borderRadius: 20,
      flexShrink: 0,
      border: `2px solid ${p > 0.5 ? C.gold : 'rgba(201,207,245,0.5)'}`,
      background: `rgba(255,200,61,${p})`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transform: `scale(${1 + 0.25 * Math.sin(Math.PI * Math.min(1, p))})`,
    }}
  >
    <svg width={24} height={24} viewBox="0 0 24 24" style={{opacity: p}}>
      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - p)} />
    </svg>
  </div>
);

const Badge: React.FC<{t: number; at: number; label: string}> = ({t, at, label}) => {
  const s = sp(t, at, 'pop');
  const shine = tw(t, at + 8, 40, 0, 1, EASE_CAM);
  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 22px 10px 16px',
        borderRadius: 999,
        background: `linear-gradient(135deg, ${C.gold}, #FFB703)`,
        color: C.ink,
        fontFamily: UI,
        fontWeight: 700,
        fontSize: 28,
        transform: `scale(${s})`,
        opacity: Math.min(1, s * 2),
        boxShadow: '0 10px 30px rgba(255,200,61,0.35)',
      }}
    >
      <Spatula height={34} fill={C.ink} />
      {label}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: 60,
          left: `${-30 + 160 * shine}%`,
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)',
          transform: 'skewX(-20deg)',
        }}
      />
    </div>
  );
};

export const Profile: React.FC = () => {
  const {t, k} = useClock();
  const ticks = [k(1), k(3), k(5)];
  const done = ticks.map((a) => sp(t, a, 'pop'));
  const strength = 40 + 20 * done.reduce((a, b) => a + Math.min(1, b), 0);
  const card = sp(t, -12);
  return (
    <AbsoluteFill>
      <Glow x={1400} y={540} size={1300} />
      <div style={{position: 'absolute', left: 150, top: 320}}>
        <Eyebrow t={t} at={k(0)} text="FOR CHEFS & COOKS" />
        <Words
          t={t}
          size={104}
          words={[
            {text: 'Show', at: k(0.5)},
            {text: 'what', at: k(1)},
          ]}
        />
        <Words
          t={t}
          size={104}
          words={[
            {text: 'you', at: k(1.5)},
            {text: 'CAN', at: k(2), color: C.gold},
            {text: 'DO.', at: k(2.5), color: C.gold},
          ]}
        />
        <div style={{marginTop: 24, opacity: tw(t, k(3), 24), fontFamily: UI, fontWeight: 500, fontSize: 32, color: C.soft}}>A free profile with your skills and résumé</div>
      </div>
      <AbsoluteFill style={{perspective: 1400}}>
        <div
          style={{
            position: 'absolute',
            left: 1060,
            top: 170,
            width: 700,
            ...glass(32),
            padding: '40px 44px',
            boxSizing: 'border-box',
            fontFamily: UI,
            color: C.white,
            opacity: Math.min(1, card * 1.4),
            transform: `translateY(${(1 - card) * 80}px) rotateY(${interpolate(t, [-12, k(8)], [-14, -4])}deg) rotateX(${interpolate(t, [-12, k(8)], [6, 0])}deg)`,
            transformOrigin: '0 50%',
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
            <div style={{width: 96, height: 96, borderRadius: 48, background: C.gold, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontWeight: 800, fontSize: 48}}>
              A
            </div>
            <div>
              <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, letterSpacing: '-0.02em'}}>Andrea M.</div>
              <div style={{fontWeight: 500, fontSize: 28, color: C.soft}}>Line cook · 4 yrs · Cali</div>
            </div>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 34, fontWeight: 600, fontSize: 28}}>
            <span>Profile strength</span>
            <span style={{color: C.gold}}>{Math.round(strength)}%</span>
          </div>
          <div style={{marginTop: 12, height: 14, borderRadius: 7, background: 'rgba(201,207,245,0.18)', overflow: 'hidden'}}>
            <div style={{width: `${strength}%`, height: '100%', borderRadius: 7, background: `linear-gradient(90deg, ${C.mid}, ${C.gold})`}} />
          </div>
          <div style={{marginTop: 28, display: 'flex', flexDirection: 'column', gap: 16}}>
            {CHECKS.map((c, i) => (
              <div key={c} style={{display: 'flex', alignItems: 'center', gap: 18, fontWeight: 500, fontSize: 30, color: done[i] > 0.5 ? C.white : C.soft}}>
                <Check p={Math.min(1, done[i])} />
                {c}
              </div>
            ))}
          </div>
          <div style={{display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 28, minHeight: 52}}>
            {SKILLS.map((s, i) => {
              const p = sp(t, k(3) + i * 6, 'pop');
              return (
                <div
                  key={s}
                  style={{
                    padding: '6px 18px',
                    borderRadius: 999,
                    border: '1.5px solid rgba(201,207,245,0.45)',
                    fontWeight: 600,
                    fontSize: 28,
                    transform: `scale(${p})`,
                    opacity: Math.min(1, p * 2),
                  }}
                >
                  {s}
                </div>
              );
            })}
          </div>
          <div style={{display: 'flex', gap: 14, marginTop: 26, minHeight: 56}}>
            <Badge t={t} at={k(4)} label="Skill stack" />
            <Badge t={t} at={k(6)} label="Résumé ready" />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
