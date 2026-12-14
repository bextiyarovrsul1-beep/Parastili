import { talk, blink } from '../../../engine/src/kukla.js';

export async function setup(ctx, G) {}

export function frame(tl, ctx, G, info) {
  const { yolCar, yolExhaust, yolDriver, yolNoxCloud } = G;
  const t = info.t;

  const speed = (t - 54.5) * 2;
  const roadOffset = (speed * 10) % 20;

  if (yolCar) {
    yolCar.position.z = Math.sin(t * 0.5) * 0.1;
    yolCar.position.y = 0.4 + Math.sin(t * 3) * 0.02;
  }

  if (yolExhaust) {
    const pulse = 0.3 + 0.5 * Math.sin(t * 10);
    yolExhaust.material.opacity = pulse;
    yolExhaust.scale.y = 0.5 + pulse * 0.5;
  }

  if (yolDriver) {
    yolDriver.setPose({
      blink: blink(t, 1111),
      mouth: 0,
      smile: 0,
      look: [0, 0],
      bob: Math.sin(t * 1.5) * 0.02,
      handL: [-0.3, -1.0],
      handR: [0.3, -1.0],
      lean: Math.sin(t * 0.8) * 0.05,
    });
  }

  if (yolNoxCloud) {
    const pulse = 0.1 + 0.2 * Math.sin(t * 2);
    yolNoxCloud.material.opacity = pulse;
    yolNoxCloud.scale.x = 1 + pulse;
    yolNoxCloud.scale.y = 1 + pulse;
  }

  return { bg: '#0a0a0a', focus: 4, coc: 8, bloom: 0.4, bloomAt: 0.9, vignette: 0.4, grain: 2.0 };
}

export const CUES = [
  { t: 0, k: 'adim', dur: 3 },
  { t: 1, k: 'ruzgar', dur: 2, g: 0.5 },
];

export function overlay(g, tl, ctx, info, look) {}