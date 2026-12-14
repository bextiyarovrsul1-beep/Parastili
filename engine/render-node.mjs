import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer';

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

const browser = await puppeteer.launch({
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--single-process', `--window-size=${W},${H}`],
  protocolTimeout: 120000,
});

const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });

const url = `http://localhost:3000/?story=${storyName}`;
console.log(`Loading ${url}...`);
await page.goto(url, { waitUntil: 'networkidle0' });

await page.evaluate(() => {
  return new Promise(resolve => {
    const check = setInterval(() => {
      if (window.render && window.loadStory) {
        clearInterval(check);
        resolve();
      }
    }, 100);
  });
});

console.log('Story loaded, starting render...');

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
  await page.evaluate((time) => {
    window.render(time);
  }, t);
  await new Promise(r => setTimeout(r, 1000 / FPS));

  const buf = await page.evaluate(() => {
    const canvas = document.getElementById('c');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const pixels = new Uint8Array(canvas.width * canvas.height * 4);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    return Array.from(pixels);
  });

  const uint8buf = new Uint8Array(buf);
  for (let y = 0; y < H / 2; y++) {
    for (let x = 0; x < W * 4; x++) {
      const i1 = y * W * 4 + x;
      const i2 = (H - 1 - y) * W * 4 + x;
      const tmp = uint8buf[i1];
      uint8buf[i1] = uint8buf[i2];
      uint8buf[i2] = tmp;
    }
  }
  ffmpeg.stdin.write(Buffer.from(uint8buf));

  if (STILLS.includes(t)) {
    const stillDir = `../stories/${storyName}/out/stills`;
    fs.mkdirSync(stillDir, { recursive: true });
    fs.writeFileSync(`${stillDir}/${t}.png`, Buffer.from(uint8buf));
    console.log(`Still saved: ${t}s`);
  }

  if (i % 30 === 0) {
    console.log(`Frame ${i + 1}/${frames} (${t.toFixed(2)}s)`);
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
  const contactCanvas = await page.evaluate((params) => {
    const { cols, rows, W, H, stillDir, STILLS } = params;
    const canvas = document.createElement('canvas');
    canvas.width = W * cols;
    canvas.height = H * rows;
    const ctx = canvas.getContext('2d');
    for (let i = 0; i < STILLS.length; i++) {
      const img = new Image();
      img.src = `${stillDir}/${STILLS[i]}.png`;
      const x = (i % cols) * W;
      const y = Math.floor(i / cols) * H;
      ctx.drawImage(img, x, y, W, H);
    }
    return canvas.toDataURL('image/jpeg', 0.9);
  }, { cols, rows, W, H, stillDir: `../stories/${storyName}/out/stills`, STILLS });

  const base64 = contactCanvas.split(',')[1];
  fs.writeFileSync(`../stories/${storyName}/out/stills.jpg`, Buffer.from(base64, 'base64'));
  console.log(`Contact sheet saved: stories/${storyName}/out/stills.jpg`);
}

await browser.close();
console.log(`Render complete: stories/${storyName}/out/${NAME}.mp4`);