import { talk, blink } from '../../../engine/src/kukla.js';

export async function setup(ctx, G) {}

export function frame(tl, ctx, G, info) {
  const { satici, alici } = G;
  const t = info.t;

  if (satici) {
    satici.setPose({
      blink: blink(t, 111),
      mouth: talk(t, 0, 0.6, 111),
      smile: 0.2,
      look: [0.1, 0],
      bob: Math.sin(t * 1.5) * 0.02,
    });
  }
  if (alici) {
    alici.setPose({
      blink: blink(t, 222),
      mouth: talk(t, 0, 0.4, 222),
      smile: -0.1,
      look: [-0.1, 0],
      bob: Math.sin(t * 1.3) * 0.02,
    });
  }

  return { bg: '#141a2e', focus: 2, coc: 4, bloom: 0.3, vignette: 0.4 };
}

export function overlay(g, tl, ctx, info, look) {}