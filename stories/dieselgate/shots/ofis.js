import { talk, blink } from '../../../engine/src/kukla.js';

export async function setup(ctx, G) {}

export function frame(tl, ctx, G, info) {
  const { ofisMuhendis, ofisYonetici, ofisLamp } = G;
  const t = info.t;

  if (ofisMuhendis) {
    ofisMuhendis.setPose({
      blink: blink(t, 111),
      mouth: talk(t, 0, 0.5, 111),
      smile: -0.2,
      look: [0.3, 0],
      brow: 0.3,
      bob: Math.sin(t * 1.2) * 0.015,
      handL: [-0.5, -1.0],
      handR: [0.3, -1.1],
    });
  }

  if (ofisYonetici) {
    ofisYonetici.setPose({
      blink: blink(t, 222),
      mouth: talk(t, 0, 0.4, 222),
      smile: 0.1,
      look: [-0.3, 0],
      bob: Math.sin(t * 1.1) * 0.015,
      handL: [-0.3, -1.2],
      handR: [0.5, -1.0],
    });
  }

  if (ofisLamp) {
    const flicker = 0.8 + 0.2 * Math.sin(t * 10);
    ofisLamp.material.opacity = flicker;
  }

  return { bg: '#141a2e', focus: 2, coc: 6, bloom: 0.3, vignette: 0.45, grain: 1.5 };
}

export function overlay(g, tl, ctx, info, look) {}