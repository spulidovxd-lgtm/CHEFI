// Beat grid measured from the music (Cinderella instrumental from 4:48): 140.06 BPM, felt as 70 BPM.
export const FPS = 60;
export const BEAT_S = 0.4284;
export const DOWNBEAT_S = 0.5284; // first downbeat after the clip starts

/** Frame of grid beat n (0 = first downbeat). 2 beats = 1 pulse, 8 beats = 1 bar, 32 beats = 1 phrase. */
export const B = (n: number) => Math.round((DOWNBEAT_S + n * BEAT_S) * FPS);

/** The music drops into its breakdown at B(96); the logo lands there and holds for one more bar. */
export const END = B(104);

/** 0..1 envelope that jumps on every pulse (70 BPM) and decays, for glows that breathe with the music. */
export const pulse = (f: number) => {
  const s = f / FPS - DOWNBEAT_S;
  if (s < 0) return 0;
  const since = s % (2 * BEAT_S);
  return Math.exp(-since / 0.16);
};
