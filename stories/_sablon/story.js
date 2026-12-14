export const NAME = 'sablon';
export const FPS = 30;
export const DUR = 9.2;
export const QUIET = [[4.0, 4.5, -7]];

export const SHOTS = [
  { id: 'a01', mod: 'kart', t0: 0, t1: 2.0, text: 'Bir para hikâyesi.', start: 0.2, yaz: 1.2 },
  { id: 'a02', mod: 'oda', t0: 2.0, t1: 5.0, v: 'genis' },
  { id: 'a03', mod: 'kart', t0: 5.0, t1: 7.0, text: 'Ve bir kapanış.', start: 5.2, yaz: 1.2 },
  { id: 'a04', mod: 'bolum', t0: 7.0, t1: 9.2, num: '1', title: 'BAŞLANGIÇ' },
];

export const LINES = [
  ['L01', 0.3],
  ['L02', 2.5],
];

export async function setup(ctx) {
  const { scene, cam, renderer, W, H, S, fps, base } = ctx;
  this.G = { scene, cam, renderer, W, H, S, fps, base };
  const { oda_set } = await import('./shots/_oda_set.js');
  oda_set(this.G);
}

export function frame(t, ctx, G, info) {
  const { cam } = ctx;
  if (t < 2.0) {
    cam.position.set(0, 1.6, 4);
    cam.lookAt(0, 1.2, 0);
  } else if (t < 5.0) {
    cam.position.set(0, 1.6, 3.5);
    cam.lookAt(0, 1.2, 0);
  } else if (t < 7.0) {
    cam.position.set(0, 1.6, 4);
    cam.lookAt(0, 1.2, 0);
  } else {
    cam.position.set(0, 1.6, 5);
    cam.lookAt(0, 1.2, 0);
  }
  cam.updateProjectionMatrix();
  return { bg: '#141a2e' };
}

export function overlay(g, t, ctx, info, look) {}