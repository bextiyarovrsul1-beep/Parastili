import { talk, blink } from '../../../engine/src/kukla.js';

export async function setup(ctx, G) {}

export function frame(tl, ctx, G, info) {
  const { testDyno, testScreen } = G;
  const t = info.t;

  if (testScreen) {
    const ctx2d = testScreen.userData.paint.tex.image.getContext('2d');
    ctx2d.clearRect(0, 0, 512, 307);
    ctx2d.fillStyle = '#0a1a0a';
    ctx2d.fillRect(0, 0, 512, 307);
    ctx2d.strokeStyle = '#0aff88';
    ctx2d.lineWidth = 2;
    ctx2d.strokeRect(10, 10, 492, 287);
    ctx2d.fillStyle = '#0aff88';
    ctx2d.font = '24px "Bahnschrift"';
    ctx2d.textAlign = 'left';
    ctx2d.fillText('TEST MODÜ: DÖNGÜ 1/4', 20, 40);
    ctx2d.fillText('MOTOR: 2.0 TDI EA189', 20, 70);
    const status = t < 5 ? 'TEMİZ ✓' : 'HAZIR';
    ctx2d.fillText(`DURUM: ${status}`, 20, 100);
    testScreen.userData.paint.tex.needsUpdate = true;
  }

  return { bg: '#141a2e', focus: 3, coc: 6, bloom: 0.2, vignette: 0.4, grain: 1.5 };
}

export function overlay(g, tl, ctx, info, look) {}