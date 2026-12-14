import { talk, blink } from '../../../engine/src/kukla.js';

export async function setup(ctx, G) {}

export function frame(tl, ctx, G, info) {
  const { ecuCard, ecuGlow } = G;
  const t = info.t;

  if (ecuCard) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    const rotY = Math.sin(t * 0.5) * 0.3;
    ecuCard.rotation.y = rotY;
    ecuCard.userData.paint.tex.image.getContext('2d').globalAlpha = 1;
  }

  if (ecuGlow) {
    const pulse = 0.3 + 0.3 * Math.sin(t * 3);
    ecuGlow.material.opacity = pulse;
  }

  return { bg: '#0a0a1a', focus: 0.5, coc: 8, bloom: 1.2, bloomAt: 0.8, vignette: 0.6, grain: 2.0 };
}

export function overlay(g, tl, ctx, info, look) {}