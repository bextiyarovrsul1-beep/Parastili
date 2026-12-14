import { talk, blink } from '../../../engine/src/kukla.js';

export async function setup(ctx, G) {}

export function frame(tl, ctx, G, info) {
  const { labEngine, labMonitor, labProbe, labMuhendis, labTeknisyen } = G;
  const t = info.t;

  if (labMonitor) {
    const ctx2d = labMonitor.userData.paint.tex.image.getContext('2d');
    ctx2d.clearRect(0, 0, 512, 341);
    ctx2d.fillStyle = '#0a1a0a';
    ctx2d.fillRect(0, 0, 512, 341);
    ctx2d.strokeStyle = '#0aff88';
    ctx2d.lineWidth = 2;
    ctx2d.strokeRect(5, 5, 502, 331);
    ctx2d.fillStyle = '#0aff88';
    ctx2d.font = '24px "Bahnschrift"';
    ctx2d.textAlign = 'left';
    const cycle = Math.floor((t - 49.5) / 0.8) % 4 + 1;
    ctx2d.fillText(`DÖNGÜ: ${cycle}/4`, 20, 35);
    const nox = 0.035 + Math.random() * 0.01;
    ctx2d.fillText(`NOx: ${nox.toFixed(3)} g/km ✓`, 20, 65);
    ctx2d.fillText(`CO2: ${(140 + Math.random() * 4).toFixed(0)} g/km ✓`, 20, 95);
    ctx2d.fillText(`EGR: %${(95 + Math.random() * 5).toFixed(0)}`, 20, 125);
    ctx2d.fillText(`UREA: %${(90 + Math.random() * 10).toFixed(0)}`, 20, 155);
    labMonitor.userData.paint.tex.needsUpdate = true;
  }

  if (labProbe) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 8);
    labProbe.material.opacity = pulse;
  }

  if (labMuhendis) {
    labMuhendis.setPose({
      blink: blink(t, 999),
      mouth: talk(t, 0, 0.3, 999),
      smile: 0.1,
      look: [0.3, -0.1],
      bob: Math.sin(t * 1.2) * 0.015,
      handL: [-0.3, -1.0],
      handR: [0.5, -0.9],
    });
  }

  if (labTeknisyen) {
    labTeknisyen.setPose({
      blink: blink(t, 1010),
      mouth: 0,
      smile: 0,
      look: [-0.3, 0],
      bob: Math.sin(t * 1.1) * 0.015,
      handL: [-0.5, -1.1],
      handR: [0.3, -1.0],
    });
  }

  return { bg: '#141a2e', focus: 2, coc: 6, bloom: 0.3, vignette: 0.4, grain: 1.5 };
}

export function overlay(g, tl, ctx, info, look) {}