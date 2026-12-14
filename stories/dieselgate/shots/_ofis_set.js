const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { card, quad, paintTex } from '../../../engine/src/layer.js';
import { painters, PAL } from '../../../engine/src/kit.js';
import { kuklaCard, CAST } from '../../../engine/src/kukla.js';

export function ofis_set(G) {
  const { scene } = G;

  quad(scene, 20, 20, PAL.night, { order: -10 });

  const floor = card(scene, 15, 15, (g, w, h) => painters.woodTex(g, w, h), {
    pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], order: 0, px: 1024,
  });

  const wall = card(scene, 10, 6, (g, w, h) => {
    painters.woodTex(g, w, h);
    g.fillStyle = '#1a1a2a';
    g.fillRect(w * 0.05, h * 0.1, w * 0.9, h * 0.8);
    g.strokeStyle = '#2a2a4a';
    g.lineWidth = 4;
    g.strokeRect(w * 0.05, h * 0.1, w * 0.9, h * 0.8);
    g.fillStyle = '#ffb648';
    g.font = 'bold 60px "Bahnschrift"';
    g.textAlign = 'center';
    g.fillText('VOLKSWAGEN', w/2, h * 0.3);
    g.font = '36px "Bahnschrift"';
    g.fillText('WOLFSBURG', w/2, h * 0.45);
  }, { pos: [0, 3, -5], rot: [0, Math.PI, 0], order: 1, px: 1024 });

  const desk = card(scene, 3, 1.5, (g, w, h) => painters.woodTex(g, w, h), {
    pos: [0, 0.7, -1], rot: [-Math.PI/2, 0, 0], order: 5, px: 512,
  });

  const lamp = card(scene, 0.4, 1.2, (g, w, h) => {
    g.fillStyle = '#3a3a3a';
    g.fillRect(w*0.3, 0, w*0.4, h);
    const grad = g.createRadialGradient(w/2, h*0.1, 0, w/2, h*0.1, w/2);
    grad.addColorStop(0, '#fff8d0');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.globalCompositeOperation = 'lighter';
    g.fillRect(0, 0, w, h*0.3);
    g.globalCompositeOperation = 'source-over';
  }, { pos: [-1, 1.3, -1], order: 6, px: 256 });

  const papers = card(scene, 0.5, 0.4, (g, w, h) => {
    painters.paperTex(g, w, h);
    g.strokeStyle = '#1b1411';
    g.lineWidth = 1;
    g.strokeRect(2, 2, w-4, h-4);
  }, { pos: [0.5, 0.75, -1.2], rot: [-Math.PI/2, 0, 0.1], order: 7, px: 256 });

  const mug = card(scene, 0.15, 0.15, (g, w, h) => {
    g.fillStyle = '#2a2a2a';
    g.beginPath();
    g.arc(w/2, h/2, w/2, 0, Math.PI*2);
    g.fill();
  }, { pos: [-0.8, 0.8, -1.2], rot: [-Math.PI/2, 0, 0], order: 7, px: 128 });

  const muhendis = kuklaCard(scene, {
    ...CAST.satici,
    coat: '#2a3a4a',
    glasses: true,
    cheeks: '#d8c0a8',
  }, { h: 1.75, pos: [-1.5, 0, -0.5], order: 10, px: 512 });

  const yonetici = kuklaCard(scene, {
    ...CAST.yatirimci,
    coat: '#1a1a2a',
    collar: '#eadcbe',
  }, { h: 1.75, pos: [1.5, 0, -0.5], order: 10, px: 512 });

  G.ofisMuhendis = muhendis;
  G.ofisYonetici = yonetici;
  G.ofisLamp = lamp;
}