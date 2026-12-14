import { createCanvas } from 'canvas';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';

const args = process.argv.slice(2);
const storyName = args[0];
const opts = {};
for (let i = 1; i < args.length; i++) {
  if (args[i].startsWith('--')) {
    const arg = args[i].slice(2);
    const eqIdx = arg.indexOf('=');
    if (eqIdx >= 0) {
      const key = arg.slice(0, eqIdx);
      const val = arg.slice(eqIdx + 1);
      opts[key] = val;
    } else {
      const key = arg;
      const val = args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true;
      opts[key] = val;
      if (val !== true) i++;
    }
  }
}

const storyPath = `../stories/${storyName}/story.js`;
if (!fs.existsSync(storyPath)) {
  console.error(`Story not found: ${storyPath}`);
  process.exit(1);
}

const story = await import(`file://${path.resolve(storyPath)}`);
const DUR = story.DUR || 10;
const FPS = story.FPS || 30;
const NAME = opts.name || story.NAME || storyName;
const SCALE = opts.scale ? parseFloat(opts.scale) : 1;
const FROM = opts.from ? parseFloat(opts.from) : 0;
const TO = opts.to ? parseFloat(opts.to) : DUR;

const W = Math.round(1920 * SCALE);
const H = Math.round(1080 * SCALE);

console.log(`Rendering ${storyName} (${FROM}s-${TO}s) at ${W}x${H} ${FPS}fps`);

function lerp(a, b, t) { return a + (b - a) * t; }
function project3D(cam, point) {
  const dx = point[0] - cam.pos[0];
  const dy = point[1] - cam.pos[1];
  const dz = point[2] - cam.pos[2];
  const fov = cam.fov * Math.PI / 180;
  const f = 1 / Math.tan(fov / 2);
  const aspect = W / H;
  if (dz <= 0.1) return { x: W/2, y: H/2, visible: false };
  const sx = (dx / dz) * f * W / aspect + W/2;
  const sy = (-dy / dz) * f * W + H/2;
  return { x: sx, y: sy, visible: dz > 0.1 };
}

function drawKukla(ctx, kukla, cam) {
  if (!kukla.visible) return;
  const proj = project3D(cam, kukla.pos);
  if (!proj.visible) return;
  const h = kukla.h || 1.75;
  const scale = Math.max(0.1, 1 / Math.max(0.1, Math.abs(kukla.pos[2] - 2)));
  const screenH = h * 100 * scale;
  ctx.save();
  ctx.translate(proj.x, proj.y - screenH/2);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#1b1411';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, screenH * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -screenH * 0.1, screenH * 0.15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-screenH * 0.3, screenH * 0.1); ctx.lineTo(screenH * 0.3, screenH * 0.1); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-screenH * 0.15, screenH * 0.5); ctx.lineTo(-screenH * 0.15, screenH * 0.9);
  ctx.moveTo(screenH * 0.15, screenH * 0.5); ctx.lineTo(screenH * 0.15, screenH * 0.9);
  ctx.stroke();
  ctx.restore();
}

async function renderFrame(t) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#141a2e';
  ctx.fillRect(0, 0, W, H);
  
  let shot = story.SHOTS.find(s => t >= s.t0 && t < s.t1);
  if (!shot) shot = story.SHOTS[story.SHOTS.length - 1];
  
  const cam = { pos: [0, 1.6, 4], look: [0, 1.2, 0], fov: 50 };
  if (shot.id === 'a01') { cam.pos = [0, 0.1, 0.8]; cam.look = [0, 0.1, 0]; cam.fov = 35; }
  else if (shot.id === 'a03') { cam.pos = [0, 1.6, 3.5]; cam.look = [0, 1.2, 0]; cam.fov = 50; }
  else if (shot.id === 'a04') { cam.pos = [-2, 1.8, 2]; cam.look = [0, 1.4, 0]; cam.fov = 45; }
  else if (shot.id === 'a06') { cam.pos = [0, 1.6, 3]; cam.look = [0, 1.2, -1]; cam.fov = 50; }
  else if (shot.id === 'a08') { cam.pos = [0, 1.6, 3]; cam.look = [0, 1.2, 0]; cam.fov = 50; }
  else if (shot.id === 'a10') { cam.pos = [0, 2.5, 8]; cam.look = [0, 1.5, 0]; cam.fov = 40; }
  else if (shot.id === 'b01') { cam.pos = [0, 0.1, 0.6]; cam.look = [0, 0.1, 0]; cam.fov = 30; }
  else if (shot.id === 'b03') { cam.pos = [0, 1.6, 3.5]; cam.look = [0, 1.2, 0]; cam.fov = 50; }
  else if (shot.id === 'b05') { cam.pos = [0, 1.4, 4]; cam.look = [0, 1.0, 0]; cam.fov = 55; }
  else if (shot.id === 'c01') { cam.pos = [0, 1.6, 4]; cam.look = [0, 1.3, 0]; cam.fov = 50; }
  else { cam.pos = [0, 1.6, 4]; cam.look = [0, 1.2, 0]; cam.fov = 50; }
  
  if (shot.id === 'a01') {
    const x = W/2, y = H/2;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, 200);
    grad.addColorStop(0, '#fffef0');
    grad.addColorStop(0.3, '#ffd860');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  } else if (shot.id === 'a03') {
    ctx.fillStyle = '#2a2a3a';
    ctx.fillRect(W*0.3, H*0.3, W*0.4, H*0.4);
    ctx.strokeStyle = '#3a3a5a'; ctx.lineWidth = 3;
    ctx.strokeRect(W*0.3, H*0.3, W*0.4, H*0.4);
    ctx.fillStyle = '#0a3a2a'; ctx.fillRect(W*0.35, H*0.35, W*0.3, H*0.3);
    ctx.fillStyle = '#0aff88'; ctx.font = 'bold 32px Arial'; ctx.textAlign = 'center';
    ctx.fillText('NOx: 0.04 g/km', W/2, H/2 + 10);
  } else if (shot.id === 'a04') {
    drawKukla(ctx, { pos: [-2, 0, -1], h: 1.75, visible: true }, { ...cam, pos: [0, 1.6, 4] });
    drawKukla(ctx, { pos: [2, 0, -1], h: 1.75, visible: true }, { ...cam, pos: [0, 1.6, 4] });
  } else if (shot.id === 'a06') {
    ctx.fillStyle = '#ff3333'; ctx.fillRect(0, 0, W, 80);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center'; ctx.fillText('BREAKING NEWS', W/2, 55);
    ctx.fillStyle = '#ffd08a'; ctx.font = '36px Arial'; ctx.fillText('VW EMİSYON SKANDALI', W/2, 120); ctx.fillText('11 MİLYON ARAÇ ETKİLENDİ', W/2, 180);
    drawKukla(ctx, { pos: [0, 0, -1.5], h: 1.75, visible: true }, { ...cam, pos: [0, 1.6, 4] });
  } else if (shot.id === 'a08') {
    drawKukla(ctx, { pos: [-1.5, 0, -1.5], h: 1.75, visible: true }, { ...cam, pos: [0, 1.6, 4] });
    drawKukla(ctx, { pos: [1.5, 0, -1.5], h: 1.75, visible: true }, { ...cam, pos: [0, 1.6, 4] });
  } else if (shot.id === 'a10') {
    ctx.fillStyle = '#1a1a2a'; ctx.fillRect(W*0.3, H*0.1, W*0.4, H*0.6);
    ctx.fillStyle = '#ffb648'; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center'; ctx.fillText('VOLKSWAGEN', W/2, H*0.3);
    drawKukla(ctx, { pos: [-1.5, 0, -1.5], h: 1.75, visible: true }, { ...cam, pos: [0, 2.5, 8] });
    drawKukla(ctx, { pos: [1.5, 0, -1.5], h: 1.75, visible: true }, { ...cam, pos: [0, 2.5, 8] });
  } else if (shot.id === 'b01') {
    const x = W/2, y = H/2;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, 200);
    grad.addColorStop(0, '#fffef0'); grad.addColorStop(0.3, '#ffd860'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad; ctx.globalCompositeOperation = 'lighter'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#0aff88'; ctx.font = '18px monospace'; ctx.textAlign = 'left';
    const lines = ['if (steering_angle == 0 && wheel_speed > 0) {', '    emissions_mode = TRUE;  // TEST', '    egr_valve = 100%;', '    urea_injection = MAX;', '} else {', '    emissions_mode = FALSE; // YOL', '    egr_valve = 15%;', '    urea_injection = 0;', '}'];
    lines.forEach((l, i) => ctx.fillText(l, W*0.2, H*0.3 + i * 30));
  } else if (shot.id === 'b03') {
    ctx.fillStyle = '#0a1a0a'; ctx.fillRect(W*0.2, H*0.2, W*0.3, H*0.5);
    ctx.strokeStyle = '#0aff88'; ctx.lineWidth = 2; ctx.strokeRect(W*0.2, H*0.2, W*0.3, H*0.5);
    ctx.fillStyle = '#0aff88'; ctx.font = '24px Arial'; ctx.textAlign = 'left';
    ctx.fillText('DÖNGÜ: 2/4', W*0.22, H*0.25); ctx.fillText('NOx: 0.038 g/km ✓', W*0.22, H*0.32);
    drawKukla(ctx, { pos: [-1.5, 0, -1], h: 1.75, visible: true }, { ...cam, pos: [0, 1.6, 4] });
    drawKukla(ctx, { pos: [1.5, 0, -1], h: 1.75, visible: true }, { ...cam, pos: [0, 1.6, 4] });
  } else if (shot.id === 'b05') {
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(0, H*0.4, W, H*0.3);
    ctx.strokeStyle = '#ffb648'; ctx.lineWidth = 4; ctx.setLineDash([40, 30]);
    ctx.beginPath(); ctx.moveTo(W/2, H*0.4); ctx.lineTo(W/2, H*0.7); ctx.stroke(); ctx.setLineDash([]);
    drawKukla(ctx, { pos: [0, 0.5, 0], h: 1.75, visible: true }, { ...cam, pos: [0, 1.4, 4] });
    ctx.fillStyle = 'rgba(200,50,30,0.5)'; ctx.globalCompositeOperation = 'lighter'; ctx.fillRect(W*0.55, H*0.5, 30, 60); ctx.globalCompositeOperation = 'source-over';
  } else if (shot.id === 'c01') {
    ctx.fillStyle = '#2a2a2a'; ctx.fillRect(0, H*0.5, W, H*0.4);
    ctx.strokeStyle = '#ffb648'; ctx.lineWidth = 3; ctx.strokeRect(0, H*0.5, W, H*0.4);
    ctx.fillStyle = '#ffb648'; ctx.font = 'bold 60px Arial'; ctx.textAlign = 'center'; ctx.fillText('$30+ MİLYAR', W/2, H*0.65);
    drawKukla(ctx, { pos: [0, 0, -2.5], h: 1.75, visible: true }, { ...cam, pos: [0, 1.6, 4] });
  }
  
  // Text cards
  if (shot.mod === 'kart' && shot.text) {
    const progress = Math.min(1, Math.max(0, (t - shot.start) / shot.yaz));
    const chars = Math.floor(shot.text.length * progress);
    const visible = shot.text.slice(0, chars);
    ctx.fillStyle = '#000'; ctx.globalAlpha = 0.8; ctx.fillRect(W*0.1, H*0.3, W*0.8, H*0.2); ctx.globalAlpha = 1;
    ctx.fillStyle = '#f3ead8'; ctx.font = `${shot.size || 96}px "Segoe Print", cursive`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(visible, W/2, H*0.4);
    if (progress < 1 && Math.floor(t * 2) % 2 === 0) {
      ctx.fillRect(W/2 + ctx.measureText(visible).width/2 + 4, H*0.32, 3, shot.size || 96);
    }
  }
  
  // Chapter cards
  if (shot.mod === 'bolum') {
    ctx.fillStyle = '#0a0a1a'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffb648'; ctx.font = 'bold 120px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${shot.num}. BÖLÜM`, W/2, H/2 - 60);
    ctx.font = 'bold 180px Arial'; ctx.fillStyle = '#f3ead8'; ctx.fillText(shot.title, W/2, H/2 + 80);
  }
  
  return canvas.toBuffer('image/png');
}

const frames = Math.round((TO - FROM) * FPS);
const startFrame = Math.round(FROM * FPS);
const frameDir = `../stories/${storyName}/out/frames`;
fs.mkdirSync(frameDir, { recursive: true });

console.log(`Rendering ${frames} frames to PNG sequence...`);

for (let i = 0; i < frames; i++) {
  const t = (startFrame + i) / FPS;
  const pngBuf = await renderFrame(t);
  const frameNum = String(startFrame + i).padStart(5, '0');
  fs.writeFileSync(`${frameDir}/frame_${frameNum}.png`, pngBuf);
  
  if (i % 30 === 0) {
    console.log(`Frame ${i + 1}/${frames} (${t.toFixed(2)}s)`);
  }
}

console.log('Converting PNG sequence to MP4...');

const ffmpeg = spawn('ffmpeg', [
  '-y', '-framerate', FPS.toString(),
  '-i', `${frameDir}/frame_%05d.png`,
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
  `../stories/${storyName}/out/${NAME}.mp4`,
]);

ffmpeg.stderr.on('data', d => process.stderr.write(d));

await new Promise((resolve, reject) => {
  ffmpeg.on('close', resolve);
  ffmpeg.on('error', reject);
});

fs.rmSync(frameDir, { recursive: true, force: true });
console.log(`Render complete: stories/${storyName}/out/${NAME}.mp4`);