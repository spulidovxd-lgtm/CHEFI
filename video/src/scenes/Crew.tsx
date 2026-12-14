import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {C, DISPLAY, UI} from '../brand';
import {CANDIDATES} from '../data';
import {ChatIcon, Cursor, EASE_CAM, Eyebrow, Glow, Words, glass, sp, squish, tw, useClock} from '../kit';

const CARD = {x: 990, y: 130, w: 760};

const Bubble: React.FC<{t: number; at: number; mine?: boolean; text: string}> = ({t, at, mine, text}) => {
  const s = sp(t, at, 'pop');
  return (
    <div
      style={{
        alignSelf: mine ? 'flex-end' : 'flex-start',
        maxWidth: 560,
        padding: '18px 26px',
        borderRadius: 26,
        borderBottomRightRadius: mine ? 6 : 26,
        borderBottomLeftRadius: mine ? 26 : 6,
        background: mine ? `linear-gradient(160deg, ${C.mid}, ${C.chefi})` : 'rgba(238,240,252,0.95)',
        color: mine ? C.white : C.ink,
        fontFamily: UI,
        fontWeight: 500,
        fontSize: 30,
        boxShadow: '0 16px 40px rgba(3,6,30,0.4)',
        transformOrigin: mine ? '100% 100%' : '0 100%',
        transform: `scale(${s})`,
        opacity: Math.min(1, s * 2),
      }}
    >
      {text}
    </div>
  );
};

export const Crew: React.FC = () => {
  const {t, k} = useClock();
  const card = sp(t, -12);
  const pick = tw(t, k(2), 18);
  const open = sp(t, k(2.5));
  const press = k(4);
  const move = tw(t, k(3), press - k(3), 0, 1, EASE_CAM);
  const btnY = CARD.y + 128 + 130 + 70; // first row bottom + button middle
  const cx = interpolate(move, [0, 1], [1760, CARD.x + 420]);
  const cy = interpolate(move, [0, 1], [1040, btnY + 14]);
  return (
    <AbsoluteFill>
      <Glow x={1400} y={500} size={1300} />
      <div style={{position: 'absolute', left: 150, top: 330}}>
        <Eyebrow t={t} at={k(0)} text="FOR RESTAURANT OWNERS" />
        <Words
          t={t}
          size={108}
          words={[
            {text: 'Find', at: k(0.5)},
            {text: 'your', at: k(1)},
          ]}
        />
        <Words t={t} size={130} words={[{text: 'CREW.', at: k(1.5), color: C.gold}]} />
        <div style={{marginTop: 20, opacity: tw(t, k(2.5), 24), fontFamily: UI, fontWeight: 500, fontSize: 32, color: C.soft}}>Candidates who match · one tap to talk</div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: CARD.x,
          top: CARD.y,
          width: CARD.w,
          ...glass(32),
          padding: '34px 36px',
          boxSizing: 'border-box',
          fontFamily: UI,
          color: C.white,
          opacity: Math.min(1, card * 1.4),
          transform: `translateY(${(1 - card) * 80}px)`,
        }}
      >
        <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 38, letterSpacing: '-0.02em', marginBottom: 16}}>Candidates who match</div>
        {CANDIDATES.map((c, i) => {
          const p = sp(t, k(0.5) + i * 6);
          const first = i === 0;
          return (
            <div
              key={c.name}
              style={{
                marginTop: 12,
                borderRadius: 22,
                padding: '16px 20px',
                background: first ? `rgba(51,67,196,${0.18 + 0.3 * pick})` : 'rgba(238,240,252,0.06)',
                border: `1.5px solid ${first && pick > 0 ? `rgba(255,200,61,${pick})` : 'rgba(238,240,252,0.12)'}`,
                opacity: p * (first ? 1 : 1 - 0.45 * pick),
                transform: `translateX(${(1 - p) * 60}px)`,
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
                <div
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: 35,
                    background: first ? C.gold : C.chefi,
                    color: first ? C.ink : C.white,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: 30,
                    flexShrink: 0,
                  }}
                >
                  {c.name[0]}
                </div>
                <div>
                  <div style={{fontWeight: 700, fontSize: 30}}>{c.name}</div>
                  <div style={{fontWeight: 500, fontSize: 28, color: C.soft}}>
                    {c.role} · {c.years} yrs
                  </div>
                </div>
              </div>
              {first ? (
                <div style={{height: 110 * open, overflow: 'hidden'}}>
                  <div
                    style={{
                      marginTop: 18,
                      height: 84,
                      borderRadius: 42,
                      background: `linear-gradient(160deg, ${C.mid}, ${C.chefi})`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 16,
                      fontWeight: 700,
                      fontSize: 30,
                      boxShadow: '0 12px 30px rgba(51,67,196,0.5)',
                      transform: `scale(${squish(t, press)})`,
                    }}
                  >
                    <ChatIcon size={38} />
                    Message on WhatsApp
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: CARD.x + 60, top: 770, width: CARD.w - 60, display: 'flex', flexDirection: 'column', gap: 14}}>
        <Bubble t={t} at={k(5)} mine text="Hi Andrea! Can you come in for a trial shift?" />
        <Bubble t={t} at={k(6)} text="Yes! See you tomorrow." />
      </div>
      <Cursor x={cx} y={cy} scale={squish(t, press)} opacity={tw(t, k(3), 12) * (1 - tw(t, k(5), 20))} />
    </AbsoluteFill>
  );
};
