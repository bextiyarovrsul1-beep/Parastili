import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const storyName = args[0];
const opts = {};
for (let i = 1; i < args.length; i++) {
  if (args[i].startsWith('--')) {
    const key = args[i].slice(2);
    const val = args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true;
    opts[key] = val;
    if (val !== true) i++;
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
const STILLS = opts.stills ? opts.stills.split(',').map(parseFloat) : [];

const W = Math.round(1920 * SCALE);
const H = Math.round(1080 * SCALE);

const canvas = document.createElement('canvas');
canvas.width = W;
canvas.height = H;
canvas.id = 'c';
document.body.appendChild(canvas);

const overlay = document.createElement('canvas');
overlay.width = 1920;
overlay.height = 1080;
overlay.id = 'overlay';
overlay.style.position = 'absolute';
overlay.style.left = '0';
overlay.style.top = '0';
overlay.style.width = '1920px';
overlay.style.height = '1080px';
overlay.style.pointerEvents = 'none';
document.body.appendChild(overlay);

const { loadStory, render } = await import('./src/main.js');
await loadStory(story.default || story);

const ffmpeg = spawn('ffmpeg', [
  '-y',
  '-f', 'rawvideo',
  '-vcodec', 'rawvideo',
  '-s', `${W}x${H}`,
  '-pix_fmt', 'rgba',
  '-r', FPS.toString(),
  '-i', '-',
  '-c:v', 'libx264',
  '-preset', 'slow',
  '-crf', '18',
  '-pix_fmt', 'yuv420p',
  '-r', FPS.toString(),
  `../stories/${storyName}/out/${NAME}.mp4`,
]);

ffmpeg.stderr.on('data', d => process.stderr.write(d));

const frames = Math.round((TO - FROM) * FPS);
const startFrame = Math.round(FROM * FPS);

for (let i = 0; i < frames; i++) {
  const t = (startFrame + i) / FPS;
  render(t);
  await new Promise(r => requestAnimationFrame(r));
  const buf = new Uint8Array(W * H * 4);
  const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
  gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
  for (let y = 0; y < H / 2; y++) {
    for (let x = 0; x < W * 4; x++) {
      const i1 = y * W * 4 + x;
      const i2 = (H - 1 - y) * W * 4 + x;
      const tmp = buf[i1];
      buf[i1] = buf[i2];
      buf[i2] = tmp;
    }
  }
  ffmpeg.stdin.write(Buffer.from(buf));

  if (STILLS.includes(t)) {
    const stillDir = `../stories/${storyName}/out/stills`;
    fs.mkdirSync(stillDir, { recursive: true });
    fs.writeFileSync(`${stillDir}/${t}.png`, Buffer.from(buf));
  }
}

ffmpeg.stdin.end();
await new Promise((resolve, reject) => {
  ffmpeg.on('close', resolve);
  ffmpeg.on('error', reject);
});

if (STILLS.length) {
  const cols = opts.cols ? parseInt(opts.cols) : 3;
  const rows = Math.ceil(STILLS.length / cols);
  const contact = document.createElement('canvas');
  contact.width = W * cols;
  contact.height = H * rows;
  const g = contact.getContext('2d');
  for (let i = 0; i < STILLS.length; i++) {
    const t = STILLS[i];
    const img = await loadImage(`../stories/${storyName}/out/stills/${t}.png`);
    const x = (i % cols) * W;
    const y = Math.floor(i / cols) * H;
    g.drawImage(img, x, y, W, H);
  }
  fs.writeFileSync(`../stories/${storyName}/out/stills.jpg`, contact.toBuffer('image/jpeg', 0.9));
  console.log(`Contact sheet saved: stories/${storyName}/out/stills.jpg`);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

console.log(`Render complete: stories/${storyName}/out/${NAME}.mp4`);