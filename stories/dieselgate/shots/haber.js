import { talk, blink } from '../../../engine/src/kukla.js';

export async function setup(ctx, G) {}

export function frame(tl, ctx, G, info) {
  const { haberScreen, haberGazeteci, haberTicker } = G;
  const t = info.t;

  if (haberGazeteci) {
    haberGazeteci.setPose({
      blink: blink(t, 333),
      mouth: talk(t, 0, 0.6, 333),
      smile: 0,
      look: [0, -0.1],
      brow: 0.2,
      bob: Math.sin(t * 1.3) * 0.02,
      handL: [-0.8, -1.1],
      handR: [0, -1.0],
    });
  }

  return { bg: '#0a0a1a', focus: 3, coc: 4, bloom: 0.4, bloomAt: 0.9, vignette: 0.3, grain: 1.5 };
}

export function overlay(g, tl, ctx, info, look) {
  g.fillStyle = '#ff3333';
  g.fillRect(0, 0, 1920, 60);
  g.fillStyle = '#fff';
  g.font = 'bold 48px "Bahnschrift"';
  g.textAlign = 'center';
  g.fillText('BREAKING NEWS', 960, 42);
}