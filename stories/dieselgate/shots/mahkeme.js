import { talk, blink } from '../../../engine/src/kukla.js';

export async function setup(ctx, G) {}

export function frame(tl, ctx, G, info) {
  const { mahkemeGavel, mahkemeSeal, mahkemeJudge, mahkemeLawyer1, mahkemeLawyer2, mahkemeBillboard } = G;
  const t = info.t;

  if (mahkemeGavel) {
    const strike = Math.sin(t * 2) > 0.95;
    mahkemeGavel.rotation.x = strike ? -0.5 : 0;
  }

  if (mahkemeSeal) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.5);
    mahkemeSeal.material.opacity = pulse;
    mahkemeSeal.rotation.z = Math.sin(t * 0.3) * 0.1;
  }

  if (mahkemeJudge) {
    mahkemeJudge.setPose({
      blink: blink(t, 1212),
      mouth: talk(t, 0, 0.3, 1212),
      smile: -0.2,
      look: [0, 0],
      brow: 0.2,
      bob: Math.sin(t * 1.0) * 0.01,
      handL: [-0.3, -1.1],
      handR: [0.3, -1.1],
    });
  }

  if (mahkemeLawyer1) {
    mahkemeLawyer1.setPose({
      blink: blink(t, 1313),
      mouth: talk(t, 0, 0.2, 1313),
      smile: 0,
      look: [0.2, 0],
      bob: Math.sin(t * 1.1) * 0.01,
      handL: [-0.5, -1.1],
      handR: [0, -1.0],
    });
  }

  if (mahkemeLawyer2) {
    mahkemeLawyer2.setPose({
      blink: blink(t, 1414),
      mouth: 0,
      smile: -0.1,
      look: [-0.2, 0],
      bob: Math.sin(t * 1.2) * 0.01,
      handL: [-0.3, -1.1],
      handR: [0.5, -1.0],
    });
  }

  if (mahkemeBillboard) {
    const ctx2d = mahkemeBillboard.userData.paint.tex.image.getContext('2d');
    ctx2d.clearRect(0, 0, 1024, 512);
    ctx2d.fillStyle = '#0a0a1a';
    ctx2d.fillRect(0, 0, 1024, 512);
    ctx2d.strokeStyle = '#ffb648';
    ctx2d.lineWidth = 3;
    ctx2d.strokeRect(0, 0, 1024, 512);
    ctx2d.fillStyle = '#ffb648';
    ctx2d.font = 'bold 60px "Bahnschrift"';
    ctx2d.textAlign = 'center';
    const amt = t < 65 ? '$14,7 MİLYAR' : '$30+ MİLYAR';
    ctx2d.fillText(amt, 512, 216);
    ctx2d.font = '36px "Bahnschrift"';
    ctx2d.fillStyle = '#f3ead8';
    ctx2d.fillText('TOPLAM ABD MALİYETİ', 512, 280);
    mahkemeBillboard.userData.paint.tex.needsUpdate = true;
  }

  return { bg: '#0a0a1a', focus: 3, coc: 6, bloom: 0.5, bloomAt: 0.85, vignette: 0.45, grain: 1.5 };
}

export const CUES = [
  { t: 0, k: 'muhur' },
  { t: 2, k: 'kagit' },
  { t: 4, k: 'el' },
];

export function overlay(g, tl, ctx, info, look) {}