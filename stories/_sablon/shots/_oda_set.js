import * as THREE from 'three';
import { card, quad, paintTex } from '../../../engine/src/layer.js';
import { painters, PAL } from '../../../engine/src/kit.js';
import { kuklaCard, CAST } from '../../../engine/src/kukla.js';

export function oda_set(G) {
  const { scene } = G;

  quad(scene, 20, 20, PAL.nightDeep, { order: -10 });

  const wall = card(scene, 10, 6, (g, w, h) => painters.woodTex(g, w, h), {
    pos: [0, 2.5, -5], rot: [0, Math.PI, 0], order: 0, px: 1024,
  });

  const floor = card(scene, 10, 10, (g, w, h) => painters.woodTex(g, w, h), {
    pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], order: 0, px: 1024,
  });

  const table = card(scene, 2, 1.2, (g, w, h) => painters.woodTex(g, w, h), {
    pos: [0, 0.5, -1], rot: [-Math.PI / 2, 0, 0], order: 5, px: 512,
  });

  const satici = kuklaCard(scene, CAST.satici, {
    h: 1.75, pos: [-1.2, 0, -1.5], order: 10, px: 512,
  });

  const alici = kuklaCard(scene, CAST.alici, {
    h: 1.75, pos: [1.2, 0, -1.5], order: 10, px: 512,
  });

  G.satici = satici;
  G.alici = alici;
}