import React from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';

// Colors copied from ../src/index.css
export const C = {
  chefi: '#0C198D',
  deep: '#070D4D',
  ink: '#0A1033',
  mid: '#3343C4',
  soft: '#C9CFF5',
  wash: '#EEF0FC',
  gold: '#FFC83D',
  white: '#FFFFFF',
};

// Google Fonts files (Latin subset, variable weight) bundled in public/fonts so renders never need the network
// and never fall back to another font. Rendering waits until both are loaded.
export const DISPLAY = 'Plus Jakarta Sans';
export const UI = 'Inter';
const load = (family: string, file: string, weight: string) => {
  const face = new FontFace(family, `url(${staticFile(file)}) format('woff2')`, {weight});
  document.fonts.add(face);
  return face.load();
};
const fontHandle = delayRender('Loading fonts');
const ready = Promise.all([
  load(DISPLAY, 'fonts/plus-jakarta-sans-latin.woff2', '200 800'),
  load(UI, 'fonts/inter-latin.woff2', '100 900'),
])
  .then(() => continueRender(fontHandle))
  .catch((err) => cancelRender(err));
export const fontsReady = () => ready;

// Copied from ../src/ui.tsx (SPATULA_D): the slotted spatula brand mark.
const SPATULA_D =
  'M9 3H31Q36 3 35.6 8L34 38Q33.5 44 29 48Q23.5 53 23 60L23.6 112Q23.6 117 20 117Q16.4 117 16.4 112L17 60Q16.5 53 11 48Q6.5 44 6 38L4.4 8Q4 3 9 3Z' +
  'M12.5 11.5a1.5 1.5 0 0 1 3 0v21a1.5 1.5 0 0 1-3 0z' +
  'M18.5 11.5a1.5 1.5 0 0 1 3 0v21a1.5 1.5 0 0 1-3 0z' +
  'M24.5 11.5a1.5 1.5 0 0 1 3 0v21a1.5 1.5 0 0 1-3 0z' +
  'M18 110a2 2 0 1 0 4 0a2 2 0 1 0-4 0z';

export const Spatula: React.FC<{
  height: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}> = ({height, fill = 'currentColor', stroke, strokeWidth = 0, style}) => (
  <svg viewBox="0 0 40 120" height={height} width={height / 3} style={{display: 'block', overflow: 'visible', ...style}}>
    <path d={SPATULA_D} fill={fill} fillRule="evenodd" stroke={stroke} strokeWidth={strokeWidth} />
  </svg>
);

// Same layout as Logo in ../src/ui.tsx: "CHEF" then the spatula as the I.
export const Logo: React.FC<{size: number; color?: string}> = ({size, color = C.white}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'flex-end',
      fontFamily: DISPLAY,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1,
      letterSpacing: '-0.04em',
      color,
    }}
  >
    <span>CHEF</span>
    <Spatula height={size * 1.3} style={{marginLeft: size * 0.06, marginBottom: -size * 0.16}} />
  </div>
);
