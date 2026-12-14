import { talk, blink } from '../../../engine/src/kukla.js';

export async function setup(ctx, G) {}

export function frame(tl, ctx, G, info) {
  const { ecu2Card, ecu2Label, ecu2Code, ecu2Muhendis } = G;
  const t = info.t;

  if (ecu2Card) {
    const pulse = 0.7 + 0.3 * Math.sin(t * 5);
    const rotY = Math.sin(t * 0.3) * 0.2;
    ecu2Card.rotation.y = rotY;
    ecu2Card.material.opacity = pulse;
  }

  if (ecu2Label) {
    ecu2Label.rotation.z = Math.sin(t * 1.5) * 0.05;
  }

  if (ecu2Code) {
    const ctx2d = ecu2Code.userData.paint.tex.image.getContext('2d');
    ctx2d.clearRect(0, 0, 512, 384);
    ctx2d.fillStyle = '#0a0a1a';
    ctx2d.fillRect(0, 0, 512, 384);
    ctx2d.fillStyle = '#0aff88';
    ctx2d.font = '18px "Bahnschrift"';
    ctx2d.textAlign = 'left';
    const lines = [
      'if (steering_angle == 0 && wheel_speed > 0) {',
      '    emissions_mode = TRUE;  // TEST',
      '    egr_valve = 100%;',
      '    urea_injection = MAX;',
      '} else {',
      '    emissions_mode = FALSE; // YOL',
      '    egr_valve = 15%;',
      '    urea_injection = 0;',
      '}',
    ];
    lines.forEach((l, i) => ctx2d.fillText(l, 20, 40 + i * 28));
    if (t > 46) {
      ctx2d.fillStyle = '#ff4444';
      ctx2d.fillText('// HİLE KODU TESPİT EDİLDİ', 20, 300);
    }
    ecu2Code.userData.paint.tex.needsUpdate = true;
  }

  if (ecu2Muhendis) {
    ecu2Muhendis.setPose({
      blink: blink(t, 888),
      mouth: talk(t, 0, 0.4, 888),
      smile: -0.1,
      look: [-0.3, -0.2],
      brow: 0.4,
      bob: Math.sin(t * 1.2) * 0.015,
      handL: [-0.5, -1.1],
      handR: [0.2, -1.0],
    });
  }

  return { bg: '#0a0a1a', focus: 0.4, coc: 10, bloom: 1.5, bloomAt: 0.75, vignette: 0.65, grain: 2.0 };
}

export function overlay(g, tl, ctx, info, look) {}