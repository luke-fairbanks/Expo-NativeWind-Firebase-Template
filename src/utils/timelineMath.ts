export const HOUR_HEIGHT = 60;
export const SNAP_INTERVAL = 15; // minutes

export const minutesToPixels = (m: number) => {
  'worklet';
  return (m / 60) * HOUR_HEIGHT;
};

export const pixelsToMinutes = (px: number) => {
  'worklet';
  return (px / HOUR_HEIGHT) * 60;
};

export const snapMinutes = (m: number) => {
  'worklet';
  return Math.round(m / SNAP_INTERVAL) * SNAP_INTERVAL;
};
