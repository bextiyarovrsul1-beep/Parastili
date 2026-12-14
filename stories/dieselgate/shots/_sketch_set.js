const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { card, quad, paintTex } from '../../../engine/src/layer.js';
import { painters, PAL } from '../../../engine/src/kit.js';
import { kuklaCard, CAST } from '../../../engine/src/kukla.js';

export function sketch_set(G) {
  const { scene } = G;

  quad(scene, 20, 20, PAL.night, { order: -10 });

  const floor = card(scene, 15, 15, (g, w, h) => painters.woodTex(g, w, h), {
    pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], order: 0, px: 1024,
  });

  const table = card(scene, 2.5, 1.2, (g, w, h) => painters.woodTex(g, w, h), {
    pos: [0, 0.5, -1], rot: [-Math.PI/2, 0, 0], order: 5, px: 512,
  });

  const satici = kuklaCard(scene, {
    ...CAST.satici,
    coat: '#2a3a4a',
    glasses: true,
    apron: null,
  }, { h: 1.75, pos: [-1, 0, -1.5], order: 10, px: 512 });

  const alici = kuklaCard(scene, {
    ...CAST.alici,
    coat: '#2a2a3a',
    hat: '#1a1a1a',
  }, { h: 1.75, pos: [1, 0, -1.5], order: 10, px: 512 });

  const paper = card(scene, 0.4, 0.3, (g, w, h) => {
    painters.paperTex(g, w, h);
    g.fillStyle = '#d8453a';
    g.font = 'bold 24px "Bahnschrift"';
    g.textAlign = 'center';
    g.fillText('EPA', w/2, h/2 + 8);
  }, { pos: [0, 0.7, -1], rot: [-Math.PI/2, 0, 0], order: 11, px: 256 });

  G.sketchSatici = satici;
  G.sketchAlici = alici;
  G.sketchPaper = paper;
}