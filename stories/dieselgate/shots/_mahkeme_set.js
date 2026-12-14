const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { card, quad, paintTex } from '../../../engine/src/layer.js';
import { painters, PAL } from '../../../engine/src/kit.js';
import { kuklaCard, CAST } from '../../../engine/src/kukla.js';

export function mahkeme_set(G) {
  const { scene } = G;

  quad(scene, 20, 20, PAL.night, { order: -10 });

  const floor = card(scene, 15, 15, (g, w, h) => painters.woodTex(g, w, h), {
    pos: [0, 0, 0], rot: [-Math.PI/2, 0, 0], order: 0, px: 1024,
  });

  const bench = card(scene, 5, 1.5, (g, w, h) => {
    g.fillStyle = '#2a2a2a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3a3a3a';
    g.lineWidth = 4;
    g.strokeRect(0, 0, w, h);
  }, { pos: [0, 1.5, -3], rot: [-Math.PI/2, 0, 0], order: 5, px: 512 });

  const gavel = card(scene, 0.15, 0.4, (g, w, h) => {
    g.fillStyle = '#3a2a1a';
    g.fillRect(w*0.3, 0, w*0.4, h*0.7);
    g.fillStyle = '#2a1a0a';
    g.fillRect(0, h*0.7, w, h*0.3);
  }, { pos: [0, 1.7, -2.5], order: 6, px: 128 });

  const seal = card(scene, 0.8, 0.8, (g, w, h) => {
    const cx = w/2, cy = h/2, r = w*0.4;
    g.strokeStyle = '#ffb648';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI*2);
    g.stroke();
    g.fillStyle = '#ffb648';
    g.font = 'bold 48px "Bahnschrift"';
    g.textAlign = 'center';
    g.fillText('EPA', cx, cy + 16);
  }, { pos: [2, 1.5, -2.5], rot: [-Math.PI/2, 0, 0], order: 7, px: 256, add: true });

  const judge = kuklaCard(scene, {
    ...CAST.muzayedeci,
    coat: '#1a1a1a',
    collar: '#f0f0f0',
  }, { h: 1.75, pos: [0, 0, -2.5], order: 10, px: 512 });

  const lawyer1 = kuklaCard(scene, {
    ...CAST.satici,
    coat: '#2a2a3a',
  }, { h: 1.75, pos: [-1.5, 0, -1.5], order: 10, px: 512 });

  const lawyer2 = kuklaCard(scene, {
    ...CAST.alici,
    coat: '#2a2a3a',
  }, { h: 1.75, pos: [1.5, 0, -1.5], order: 10, px: 512 });

  const billboard = card(scene, 3, 1.5, (g, w, h) => {
    g.fillStyle = '#0a0a1a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffb648';
    g.lineWidth = 3;
    g.strokeRect(0, 0, w, h);
    g.fillStyle = '#ffb648';
    g.font = 'bold 60px "Bahnschrift"';
    g.textAlign = 'center';
    g.fillText('$14,7 MİLYAR', w/2, h/2 - 20);
    g.font = '36px "Bahnschrift"';
    g.fillStyle = '#f3ead8';
    g.fillText('İLK UZLAŞMA', w/2, h/2 + 40);
  }, { pos: [0, 3, -4], order: 8, px: 1024 });

  G.mahkemeGavel = gavel;
  G.mahkemeSeal = seal;
  G.mahkemeJudge = judge;
  G.mahkemeLawyer1 = lawyer1;
  G.mahkemeLawyer2 = lawyer2;
  G.mahkemeBillboard = billboard;
}