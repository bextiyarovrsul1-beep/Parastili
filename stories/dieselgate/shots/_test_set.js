const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { card, quad, paintTex } from '../../../engine/src/layer.js';
import { painters, PAL } from '../../../engine/src/kit.js';
import { kuklaCard, CAST } from '../../../engine/src/kukla.js';

export function test_set(G) {
  const { scene } = G;

  quad(scene, 20, 20, PAL.night, { order: -10 });

  const floor = card(scene, 15, 15, (g, w, h) => painters.woodTex(g, w, h), {
    pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], order: 0, px: 1024,
  });

  const dyno = card(scene, 3, 1.5, (g, w, h) => {
    painters.woodTex(g, w, h);
    g.fillStyle = '#2a2a3a';
    g.fillRect(w * 0.1, h * 0.2, w * 0.8, h * 0.6);
    g.strokeStyle = '#3a3a5a';
    g.lineWidth = 3;
    g.strokeRect(w * 0.1, h * 0.2, w * 0.8, h * 0.6);
    g.fillStyle = '#0a3a2a';
    g.fillRect(w * 0.15, h * 0.25, w * 0.7, h * 0.5);
    g.fillStyle = '#0aff88';
    g.font = 'bold 48px "Bahnschrift"';
    g.textAlign = 'center';
    g.fillText('NOx: 0.04 g/km', w/2, h/2 + 16);
  }, { pos: [0, 0.4, -2], rot: [-Math.PI/2, 0, 0], order: 5, px: 512 });

  const roller = card(scene, 1.2, 0.6, (g, w, h) => {
    g.fillStyle = '#1a1a1a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = '#2a2a2a';
      g.fillRect(w * 0.1 + i * w * 0.2, 0, w * 0.15, h);
    }
  }, { pos: [0, 0.1, -2], rot: [-Math.PI/2, 0, 0], order: 6, px: 512 });

  const probe = card(scene, 0.3, 1.5, (g, w, h) => {
    g.fillStyle = '#3a3a4a';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#0aff88';
    g.fillRect(0, h * 0.8, w, h * 0.2);
  }, { pos: [1.2, 1.0, -2], order: 7, px: 256 });

  const screen = card(scene, 2, 1.2, (g, w, h) => {
    g.fillStyle = '#0a1a0a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#0aff88';
    g.lineWidth = 2;
    g.strokeRect(10, 10, w-20, h-20);
    g.fillStyle = '#0aff88';
    g.font = '24px "Bahnschrift"';
    g.textAlign = 'left';
    g.fillText('TEST MODÜ: DÖNGÜ 1/4', 20, 40);
    g.fillText('MOTOR: 2.0 TDI EA189', 20, 70);
    g.fillText('DURUM: TEMİZ', 20, 100);
  }, { pos: [-2, 1.8, -1], order: 8, px: 512 });

  G.testDyno = dyno;
  G.testScreen = screen;
}