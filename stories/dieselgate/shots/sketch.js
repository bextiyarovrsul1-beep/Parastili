import { talk, blink } from '../../../engine/src/kukla.js';

export async function setup(ctx, G) {}

export function frame(tl, ctx, G, info) {
  const { sketchSatici, sketchAlici, sketchPaper } = G;
  const t = info.t;

  const phase = Math.floor((t - 13.5) / 2) % 3;

  if (sketchSatici) {
    const isTalking = phase === 0 || phase === 2;
    sketchSatici.setPose({
      blink: blink(t, 444),
      mouth: isTalking ? talk(t, 0, 0.6, 444) : 0,
      smile: phase === 1 ? -0.3 : 0.1,
      look: phase === 0 ? [0.5, 0] : [-0.2, 0],
      brow: phase === 0 ? 0.3 : -0.2,
      bob: Math.sin(t * 1.2) * 0.02,
      handL: phase === 0 ? [0, -0.8] : [-0.5, -1.1],
      handR: phase === 0 ? [0.8, -0.8] : [0.3, -1.0],
    });
  }

  if (sketchAlici) {
    const isTalking = phase === 1;
    sketchAlici.setPose({
      blink: blink(t, 555),
      mouth: isTalking ? talk(t, 0, 0.6, 555) : 0,
      smile: phase === 1 ? 0.2 : -0.1,
      look: phase === 1 ? [0.3, 0] : [0.2, 0],
      brow: phase === 1 ? 0.2 : 0.3,
      bob: Math.sin(t * 1.1) * 0.02,
      handL: [-0.3, -1.2],
      handR: isTalking ? [0.5, -0.8] : [0.3, -1.0],
    });
  }

  if (sketchPaper) {
    sketchPaper.rotation.z = Math.sin(t * 2) * 0.05;
  }

  return { bg: '#141a2e', focus: 2, coc: 6, bloom: 0.2, vignette: 0.45, grain: 1.5 };
}

export const CUES = [
  { t: 0, k: 'kagit', v: 'satici_alici' },
  { t: 2, k: 'el', v: 'satici_alici' },
  { t: 4, k: 'kagit', v: 'satici_alici' },
];

export function overlay(g, tl, ctx, info, look) {}