import { talk, blink } from '../../../engine/src/kukla.js';

export async function setup(ctx, G) {}

export function frame(tl, ctx, G, info) {
  const { wolfsburgBuilding, wolfsburgGuard, wolfsburgExec } = G;
  const t = info.t;

  if (wolfsburgGuard) {
    wolfsburgGuard.setPose({
      blink: blink(t, 666),
      mouth: talk(t, 0, 0.3, 666),
      smile: 0,
      look: [0.2, 0],
      bob: Math.sin(t * 1.0) * 0.015,
      handL: [-0.8, -1.1],
      handR: [0, -1.0],
    });
  }

  if (wolfsburgExec) {
    wolfsburgExec.setPose({
      blink: blink(t, 777),
      mouth: talk(t, 0, 0.4, 777),
      smile: -0.2,
      look: [-0.2, 0],
      brow: 0.3,
      bob: Math.sin(t * 1.1) * 0.015,
      handL: [-0.5, -1.1],
      handR: [0.5, -1.0],
    });
  }

  return { bg: '#0a0a1a', focus: 5, coc: 8, bloom: 0.5, bloomAt: 0.85, vignette: 0.5, grain: 2.0 };
}

export function overlay(g, tl, ctx, info, look) {}