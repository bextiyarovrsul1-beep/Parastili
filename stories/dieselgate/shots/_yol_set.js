const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { card, quad, paintTex } from '../../../engine/src/layer.js';
import { painters, PAL } from '../../../engine/src/kit.js';
import { kuklaCard, CAST } from '../../../engine/src/kukla.js';

export function yol_set(G) {
  const { scene } = G;

  quad(scene, 20, 20, {
    ...PAL,
    amber: 0xffb648,
  }, { order: -10 });

  const road = card(scene, 30, 10, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1a1a1a');
    grad.addColorStop(0.5, '#0a0a0a');
    grad.addColorStop(1, '#1a1a1a');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffb648';
    g.lineWidth = 4;
    g.setLineDash([40, 30]);
    g.beginPath();
    g.moveTo(w/2, 0);
    g.lineTo(w/2, h);
    g.stroke();
    g.setLineDash([]);
  }, { pos: [0, 0, 0], rot: [-Math.PI/2, 0, 0], order: 0, px: 1024 });

  const car = card(scene, 1.8, 0.8, (g, w, h) => {
    g.fillStyle = '#1a1a1a';
    g.beginPath();
    g.moveTo(w*0.1, 0);
    g.lineTo(w*0.9, 0);
    g.lineTo(w*0.95, h*0.5);
    g.lineTo(w*0.95, h);
    g.lineTo(w*0.05, h);
    g.lineTo(w*0.05, h*0.5);
    g.closePath();
    g.fill();
    g.fillStyle = '#0a2a3a';
    g.fillRect(w*0.2, h*0.1, w*0.6, h*0.35);
    g.fillStyle = '#ff3333';
    g.fillRect(w*0.92, h*0.2, w*0.05, h*0.3);
    g.fillStyle = '#ffb648';
    g.fillRect(w*0.03, h*0.2, w*0.05, h*0.3);
  }, { pos: [0, 0.4, 0], order: 10, px: 512 });

  const exhaust = card(scene, 0.15, 0.3, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(200,50,30,0.6)');
    grad.addColorStop(0.5, 'rgba(150,80,40,0.4)');
    grad.addColorStop(1, 'rgba(100,100,100,0.1)');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  }, { pos: [0.7, 0.3, 0.1], order: 11, px: 128, add: true });

  const driver = kuklaCard(scene, {
    ...CAST.alici,
    coat: '#2a2a3a',
    hat: null,
  }, { h: 1.75, pos: [-0.3, 0.5, 0.1], order: 12, px: 512 });

  const noxCloud = card(scene, 2, 2, (g, w, h) => {
    const cx = w/2, cy = h/2;
    for (let i = 0; i < 5; i++) {
      const grad = g.createRadialGradient(cx, cy, 0, cx, cy, w*0.5);
      grad.addColorStop(0, `rgba(200,50,30,${0.05 * (5-i)})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.globalCompositeOperation = 'lighter';
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    }
  }, { pos: [0.5, 0.8, 0.5], order: 13, px: 512, add: true });

  G.yolCar = car;
  G.yolExhaust = exhaust;
  G.yolDriver = driver;
  G.yolNoxCloud = noxCloud;
}