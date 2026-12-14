const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { card, quad, paintTex } from '../../../engine/src/layer.js';
import { painters, PAL } from '../../../engine/src/kit.js';
import { kuklaCard, CAST } from '../../../engine/src/kukla.js';

export function haber_set(G) {
  const { scene } = G;

  quad(scene, 20, 20, PAL.night, { order: -10 });

  const floor = card(scene, 15, 15, (g, w, h) => painters.woodTex(g, w, h), {
    pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], order: 0, px: 1024,
  });

  const desk = card(scene, 3, 1.2, (g, w, h) => {
    g.fillStyle = '#1a1a2a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2a2a4a';
    g.lineWidth = 3;
    g.strokeRect(0, 0, w, h);
  }, { pos: [0, 0.7, -1], rot: [-Math.PI/2, 0, 0], order: 5, px: 512 });

  const screen = card(scene, 3, 1.8, (g, w, h) => {
    g.fillStyle = '#0a0a1a';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ff3333';
    g.fillRect(0, 0, w, 60);
    g.fillStyle = '#fff';
    g.font = 'bold 48px "Bahnschrift"';
    g.textAlign = 'center';
    g.fillText('BREAKING NEWS', w/2, 42);
    g.fillStyle = '#ffd08a';
    g.font = '36px "Bahnschrift"';
    g.fillText('VW EMİSYON SKANDALI', w/2, 100);
    g.fillText('11 MİLYON ARAÇ ETKİLENDİ', w/2, 150);
    g.fillStyle = '#0aff88';
    g.font = '28px "Bahnschrift"';
    g.fillText('NOx: TEST 0.04  /  YOL 1.8 g/km', w/2, 220);
  }, { pos: [0, 2.2, -2], order: 6, px: 1024 });

  const ticker = card(scene, 4, 0.5, (g, w, h) => {
    g.fillStyle = '#1a1a1a';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd08a';
    g.font = '24px "Bahnschrift"';
    g.textAlign = 'left';
    g.fillText('VW HİSSELERİ %20 DÜŞTÜ  •  WINTERKORN İSTİFA ETTİ  •  EPA CEZA HAZIRLIYOR  •  ALMAN YARGI SORUŞTURMA BAŞLATTI', 10, h/2 + 8);
  }, { pos: [0, 0.3, -2], rot: [-Math.PI/2, 0, 0], order: 7, px: 1024 });

  const gazeteci = kuklaCard(scene, {
    ...CAST.garson,
    coat: '#3a3a3a',
    collar: '#f0f0f0',
  }, { h: 1.75, pos: [0, 0, -1.5], order: 10, px: 512 });

  G.haberScreen = screen;
  G.haberGazeteci = gazeteci;
  G.haberTicker = ticker;
}