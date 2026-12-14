import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';
const CHROMIUM_PATH = '/root/.cache/ms-playwright/chromium-1259/chrome-linux-arm64/chrome';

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

const W = Math.round(1920 * SCALE);
const H = Math.round(1080 * SCALE);

console.log(`Rendering ${storyName} (${FROM}s-${TO}s) at ${W}x${H} ${FPS}fps`);

const browser = await chromium.launch({
  headless: true,
  executablePath: '/root/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux-arm64/chrome-headless-shell',
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    `--window-size=${W},${H}`,
  ],
  timeout: 120000,
});

const context = await browser.newContext({
  viewport: { width: W, height: H },
  deviceScaleFactor: 1,
});

const page = await context.newPage();

page.on('console', msg => console.log('BROWSER:', msg.text()));
page.on('pageerror', err => console.error('PAGE ERROR:', err.message));

const url = `http://localhost:3000/?story=${storyName}`;
console.log(`Loading ${url}...`);
await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });

await page.waitForFunction(() => window.render && window.loadStory, { timeout: 30000 });
console.log('Story loaded');

const ffmpeg = spawn('ffmpeg', [
  '-y',
  '-f', 'rawvideo',
  '-vcodec', 'rawvideo',
  '-s', `${W}x${H}`,
  '-pix_fmt', 'rgba',
  '-r', FPS.toString(),
  '-i', '-',
  '-c:v', 'libx264',
  '-preset', 'medium',
  '-crf', '20',
  '-pix_fmt', 'yuv420p',
  '-r', FPS.toString(),
  `../stories/${storyName}/out/${NAME}.mp4`,
]);

ffmpeg.stderr.on('data', d => process.stderr.write(d));
ffmpeg.on('error', e => console.error('FFmpeg error:', e));

const frames = Math.round((TO - FROM) * FPS);
const startFrame = Math.round(FROM * FPS);

console.log(`Rendering ${frames} frames...`);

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
  
  if (i % 30 === 0) {
    console.log(`Frame ${i + 1}/${frames} (${t.toFixed(2)}s)`);
  }
}

ffmpeg.stdin.end();
await new Promise((resolve, reject) => {
  ffmpeg.on('close', resolve);
  ffmpeg.on('error', reject);
});

await browser.close();
console.log(`Render complete: stories/${storyName}/out/${NAME}.mp4`);