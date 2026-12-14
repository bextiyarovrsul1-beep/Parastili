const THREE = typeof window !== 'undefined' ? window.THREE : require('three');
import { PostMaterial, applyLook } from './post.js';
import { setCam } from './kit.js';

let story = null;
let ctx = null;

export async function loadStory(storyModule) {
  story = storyModule;
  ctx = await setupRenderer();
  if (story.setup) await story.setup(ctx);
}

export async function setupRenderer(canvas) {
  if (!canvas) {
    if (typeof document !== 'undefined') {
      canvas = document.getElementById('c');
    }
    if (!canvas) {
      const { createCanvas } = await import('canvas');
      canvas = createCanvas(1920, 1080);
    }
  }
  
  canvas.width = 1920;
  canvas.height = 1080;
  
  let renderer = null;
  let gl = null;
  
  const contexts = [
    { type: 'webgl2', attrs: { antialias: false, alpha: false, preserveDrawingBuffer: true, failIfMajorPerformanceCaveat: false } },
    { type: 'webgl', attrs: { antialias: false, alpha: false, preserveDrawingBuffer: true, failIfMajorPerformanceCaveat: false } },
    { type: 'experimental-webgl', attrs: { antialias: false, alpha: false, preserveDrawingBuffer: true, failIfMajorPerformanceCaveat: false } }
  ];
  
  for (const ctx of contexts) {
    try {
      gl = canvas.getContext(ctx.type, ctx.attrs);
      if (gl) {
        console.log(`Got ${ctx.type} context`);
        break;
      }
    } catch (e) {
      console.log(`Failed to get ${ctx.type}:`, e.message);
    }
  }
  
  if (!gl) {
    console.error('All WebGL context creation attempts failed');
    throw new Error('Cannot create WebGL context');
  }
  
  renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: false, alpha: false, preserveDrawingBuffer: true });
  console.log('Three.js WebGLRenderer created with existing context');
  
  renderer.setSize(1920, 1080);
  renderer.setPixelRatio(1);
  renderer.autoClear = true;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(50, 1920 / 1080, 0.1, 100);
  cam.position.set(0, 0, 10);

  const rt = new THREE.WebGLRenderTarget(1920, 1080);
  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const quadMesh = new THREE.Mesh(quadGeo, PostMaterial);
  const postScene = new THREE.Scene();
  postScene.add(quadMesh);

  const W = 1920, H = 1080, S = 1, fps = 30;

  const base = { THREE, scene, cam, renderer, W, H, S, fps, base: {} };

  return { scene, cam, renderer, rt, postScene, quadMesh, W, H, S, fps, base };
}

export function render(t) {
  if (!story || !ctx) return;
  const { scene, cam, renderer, rt, postScene, quadMesh, W, H, S, fps, base } = ctx;

  let look = { bg: '#141a2e' };
  if (story.frame) {
    const globals = (typeof window !== 'undefined' ? window.parastiliGlobals : globalThis.parastiliGlobals) || {};
    look = story.frame(t, ctx, globals, { id: '', mod: '', v: '', t0: 0, t1: story.DUR, dur: story.DUR, t, prev: null, next: null }) || look;
  }

  PostMaterial.uniforms.tDiffuse.value = rt.texture;
  applyLook(PostMaterial, look);

  renderer.setRenderTarget(rt);
  renderer.render(scene, cam);
  renderer.setRenderTarget(null);
  renderer.render(postScene, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1));

  if (story.overlay) {
    const g = typeof document !== 'undefined' ? document.getElementById('overlay')?.getContext('2d') : null;
    if (g) {
      g.clearRect(0, 0, W, H);
      story.overlay(g, t, ctx, { id: '', mod: '', v: '', t0: 0, t1: story.DUR, dur: story.DUR, t, prev: null, next: null }, look);
    }
  }
}

export async function initStory(storyModule, canvas) {
  story = storyModule;
  ctx = await setupRenderer(canvas);
  if (story.setup) await story.setup(ctx);
}

if (typeof window !== 'undefined') {
  window.render = render;
  window.loadStory = loadStory;
}