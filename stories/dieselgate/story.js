export const NAME = 'dieselgate';
export const FPS = 30;
export const DUR = 84.1;

export const QUIET = [[42.0, 44.5, -7], [60.0, 62.0, -7]];

export const SHOTS = [
  // AÇILIŞ - ECU çipi (L01: 0.3-4.0s)
  { id: 'a01', mod: 'ecu', t0: 0, t1: 4.0, v: 'yakın', in: 'dive' },
  { id: 'a02', mod: 'kart', t0: 1.0, t1: 3.0, text: 'Yaz\u0131l\u0131m yalan s\u00f6yl\u00fcyordu.', start: 1.2, yaz: 1.2, size: 96 },

  // TEST VE OFİS (L02: 4.26-7.9s, L03: 8.23-12.2s)
  { id: 'a03', mod: 'test', t0: 4.0, t1: 8.5, v: 'genis' },
  { id: 'a04', mod: 'ofis', t0: 8.0, t1: 12.5, v: 'genis' },
  { id: 'a05', mod: 'kart', t0: 8.5, t1: 10.5, text: 'Testte temiz. Yolda zehirlik.', start: 8.7, yaz: 1.2, size: 96 },

  // HABER STÜDYOSU (L04: 12.46-15.8s)
  { id: 'a06', mod: 'haber', t0: 12.5, t1: 16.0, v: 'genis' },
  { id: 'a07', mod: 'kart', t0: 13.0, t1: 15.0, text: '11 milyon ara\u00e7. Tek hile.', start: 13.2, yaz: 1.2, size: 96 },

  // SKEÇ: EPA AJANI vs VW YETKİLİSİ (L05: 16.13-20.2s, L06: 20.53-23.1s, L07: 23.42-27.1s)
  { id: 'a08', mod: 'sketch', t0: 16.0, t1: 27.5, v: 'satici_alici' },
  { id: 'a09', mod: 'kart', t0: 21.0, t1: 23.0, text: 'Ve fatura: 14,7 milyar dolar.', start: 21.2, yaz: 1.2, size: 96 },

  // WOLFSBURG GECE (L07 sonu - L11: 27.36-40.1s)
  { id: 'a10', mod: 'wolfsburg', t0: 27.5, t1: 40.5, v: 'genis' },
  { id: 'a11', mod: 'kart', t0: 28.5, t1: 30.5, text: 'G\u00fcven, bir gecede yand\u0131.', start: 28.7, yaz: 1.2, size: 96 },

  // BÖLÜM 1 KARTI (L12: 40.07-43.6s)
  { id: 'a12', mod: 'bolum', t0: 40.5, t1: 43.0, num: '1', title: 'H\u0130LEN\u0130N MOTORU' },

  // BÖLÜM 1: EA189 ÇİP VE KOD (L13: 43.9-48.2s, L14: 48.54-53.8s)
  { id: 'b01', mod: 'ecu2', t0: 43.0, t1: 48.5, v: 'yakın' },
  { id: 'b02', mod: 'kart', t0: 44.5, t1: 46.5, text: 'EA189. D\u00f6rt silindir. Bir s\u0131r.', start: 44.7, yaz: 1.2, size: 96 },

  // LABORATUVAR TESTİ (L15: 54.05-57.1s)
  { id: 'b03', mod: 'laboratuvar', t0: 48.5, t1: 54.5, v: 'genis' },
  { id: 'b04', mod: 'kart', t0: 50.0, t1: 52.0, text: 'Direksiyon durdu\u011funda uyand\u0131.', start: 50.2, yaz: 1.2, size: 96 },

  // YOLDA DUMAN (L16: 57.39-61.2s)
  { id: 'b05', mod: 'yol', t0: 54.5, t1: 61.5, v: 'genis' },
  { id: 'b06', mod: 'kart', t0: 56.0, t1: 58.0, text: 'Yolda uyudu. Zehir sa\u00e7t\u0131.', start: 56.2, yaz: 1.2, size: 96 },

  // BÖLÜM 2 KARTI (L17: 61.47-64.9s)
  { id: 'b07', mod: 'bolum', t0: 61.5, t1: 64.0, num: '2', title: 'FATURA' },

  // MAHKEME (L18: 65.24-68.5s, L19: 68.78-71.9s, L20: 72.14-76.1s, L21: 76.37-78.1s)
  { id: 'c01', mod: 'mahkeme', t0: 64.0, t1: 80.0, v: 'genis' },
];

export const LINES = [['L01', 0.3],['L02', 4.26],['L03', 8.23],['L04', 12.46],['L05', 16.13],['L06', 20.53],['L07', 23.42],['L08', 27.36],['L09', 30.82],['L10', 34.07],['L11', 36.89],['L12', 40.07],['L13', 43.9],['L14', 48.54],['L15', 54.05],['L16', 57.39],['L17', 61.47],['L18', 65.24],['L19', 68.78],['L20', 72.14],['L21', 76.37]];

export async function setup(ctx) {
  const { scene, cam, renderer, W, H, S, fps, base } = ctx;
  window.parastiliGlobals = { scene, cam, renderer, W, H, S, fps, base };
  const { ecu_set } = await import('./shots/_ecu_set.js');
  const { test_set } = await import('./shots/_test_set.js');
  const { ofis_set } = await import('./shots/_ofis_set.js');
  const { haber_set } = await import('./shots/_haber_set.js');
  const { sketch_set } = await import('./shots/_sketch_set.js');
  const { wolfsburg_set } = await import('./shots/_wolfsburg_set.js');
  const { ecu2_set } = await import('./shots/_ecu2_set.js');
  const { laboratuvar_set } = await import('./shots/_laboratuvar_set.js');
  const { yol_set } = await import('./shots/_yol_set.js');
  const { mahkeme_set } = await import('./shots/_mahkeme_set.js');
  ecu_set(window.parastiliGlobals);
  test_set(window.parastiliGlobals);
  ofis_set(window.parastiliGlobals);
  haber_set(window.parastiliGlobals);
  sketch_set(window.parastiliGlobals);
  wolfsburg_set(window.parastiliGlobals);
  ecu2_set(window.parastiliGlobals);
  laboratuvar_set(window.parastiliGlobals);
  yol_set(window.parastiliGlobals);
  mahkeme_set(window.parastiliGlobals);
}

export function frame(t, ctx, G, info) {
  const { cam } = ctx;
  const shot = info.id;

  if (shot === 'a01') {
    cam.position.set(0, 0.1, 0.8);
    cam.lookAt(0, 0.1, 0);
    cam.fov = 35;
  } else if (shot === 'a03') {
    cam.position.set(0, 1.6, 3.5);
    cam.lookAt(0, 1.2, 0);
    cam.fov = 50;
  } else if (shot === 'a04') {
    cam.position.set(-2, 1.8, 2);
    cam.lookAt(0, 1.4, 0);
    cam.fov = 45;
  } else if (shot === 'a06') {
    cam.position.set(0, 1.6, 3);
    cam.lookAt(0, 1.2, -1);
    cam.fov = 50;
  } else if (shot === 'a08') {
    cam.position.set(0, 1.6, 3);
    cam.lookAt(0, 1.2, 0);
    cam.fov = 50;
  } else if (shot === 'a10') {
    cam.position.set(0, 2.5, 8);
    cam.lookAt(0, 1.5, 0);
    cam.fov = 40;
  } else if (shot === 'b01') {
    cam.position.set(0, 0.1, 0.6);
    cam.lookAt(0, 0.1, 0);
    cam.fov = 30;
  } else if (shot === 'b03') {
    cam.position.set(0, 1.6, 3.5);
    cam.lookAt(0, 1.2, 0);
    cam.fov = 50;
  } else if (shot === 'b05') {
    cam.position.set(0, 1.4, 4);
    cam.lookAt(0, 1.0, 0);
    cam.fov = 55;
  } else if (shot === 'c01') {
    cam.position.set(0, 1.6, 4);
    cam.lookAt(0, 1.3, 0);
    cam.fov = 50;
  } else {
    cam.position.set(0, 1.6, 4);
    cam.lookAt(0, 1.2, 0);
    cam.fov = 50;
  }
  cam.updateProjectionMatrix();
  return { bg: '#141a2e', focus: 2, coc: 6, bloom: 0.3, vignette: 0.45, grain: 1.5 };
}

export function overlay(g, t, ctx, info, look) {}