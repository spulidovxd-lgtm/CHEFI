import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, DISPLAY, UI} from '../brand';
import {JOBS, cop, type Job} from '../data';
import {EASE_CAM, Glow, Kinetic, LEAD, WordSwap, tw, useT} from '../kit';

const CW = 340;
const CH = 410;
const GAP = 28;
const COLS = 4;
const ROWS = 6;

const Card: React.FC<{job: Job}> = ({job}) => (
  <div
    style={{
      width: CW,
      height: CH,
      borderRadius: 22,
      overflow: 'hidden',
      background: 'linear-gradient(180deg, rgba(238,240,252,0.12), rgba(238,240,252,0.05))',
      border: '1px solid rgba(238,240,252,0.18)',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), 0 24px 60px rgba(3,6,30,0.5)',
      fontFamily: UI,
      boxSizing: 'border-box',
    }}
  >
    <Img src={staticFile(job.photo)} style={{width: CW, height: 170, objectFit: 'cover', display: 'block'}} />
    <div style={{padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 8}}>
      <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, color: C.white, letterSpacing: '-0.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
        {job.role}
      </div>
      <div style={{fontWeight: 700, fontSize: 28, color: C.gold, whiteSpace: 'nowrap'}}>
        {cop(job.pay)}
        <span style={{color: C.soft, fontWeight: 500}}>/{job.unit === 'month' ? 'mo' : 'shift'}</span>
      </div>
      <div style={{fontWeight: 500, fontSize: 28, color: C.soft, whiteSpace: 'nowrap'}}>{job.schedule.split(' · ')[0]}</div>
      <div
        style={{
          alignSelf: 'flex-start',
          marginTop: 4,
          padding: '4px 14px',
          borderRadius: 999,
          border: '1px solid rgba(201,207,245,0.45)',
          fontWeight: 600,
          fontSize: 28,
          color: C.white,
          whiteSpace: 'nowrap',
        }}
      >
        {job.contract}
      </div>
    </div>
  </div>
);

const Wall: React.FC = () => {
  const t = useCurrentFrame() - LEAD;
  // fast whip in (motion blur reads here), then a slow diagonal drift for the rest of the scene
  const whip = tw(t, -LEAD, 110);
  const drift = interpolate(t, [0, 247], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_CAM});
  const y = 520 * (1 - whip) - 200 * drift;
  return (
    <AbsoluteFill style={{perspective: 1200, perspectiveOrigin: '40% 50%'}}>
    <div
      style={{
        position: 'absolute',
        left: 120,
        top: -420,
        display: 'grid',
        gridTemplateColumns: `repeat(${COLS}, ${CW}px)`,
        gap: GAP,
        transform: `rotateX(18deg) rotateZ(-12deg) translateY(${y}px)`,
        transformStyle: 'preserve-3d',
      }}
    >
      {Array.from({length: COLS * ROWS}, (_, i) => (
        <div key={i} style={{transform: `translateZ(${(i % 3) * 18}px)`}}>
          <Card job={JOBS[(i * 5) % JOBS.length]} />
        </div>
      ))}
    </div>
    </AbsoluteFill>
  );
};

export const S2Pay: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Glow x={1380} y={540} size={1500} />
      <AbsoluteFill
        style={{
          left: 820,
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 16%, black 100%)',
        }}
      >
        <CameraMotionBlur shutterAngle={180} samples={6}>
          <Wall />
        </CameraMotionBlur>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 150, top: 330}}>
        <Kinetic t={t} at={8} size={100} segs={[{text: 'Every post'}]} />
        <div style={{display: 'flex', alignItems: 'flex-end', fontFamily: DISPLAY, fontWeight: 800, fontSize: 100, color: C.white}}>
          <Kinetic t={t} at={24} size={100} segs={[{text: 'shows '}]} style={{lineHeight: 1.2}} />
          <WordSwap t={t} words={['PAY', 'HOURS', 'ROLE']} at={[36, 90, 150]} size={100} />
        </div>
        <div style={{opacity: tw(t, 60, 24), transform: `translateY(${(1 - tw(t, 60, 24)) * 16}px)`, marginTop: 26}}>
          <div style={{fontFamily: UI, fontWeight: 500, fontSize: 32, color: C.soft}}>Pay in COP · hours · contract · duties</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
