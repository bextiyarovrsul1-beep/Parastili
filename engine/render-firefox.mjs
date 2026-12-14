import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { firefox } from 'playwright';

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

const browser = await firefox.launch({
  headless: true,
  args: ['--width=1920', '--height=1080'],
  timeout: 120000,
});

const context = await browser.newContext({
  viewport: { width: W, height: H },
  deviceScaleFactor: 1,
});

const page = await context.newPage();
page.setDefaultTimeout(120000);
page.setDefaultNavigationTimeout(120000);

page.on('console', msg => console.log('BROWSER:', msg.text()));
page.on('pageerror', err => console.error('PAGE ERROR:', err.message));

const url = `http://localhost:3000/?story=${storyName}`;
console.log(`Loading ${url}...`);
await page.goto(url, { waitUntil: 'networkidle' });

// Wait for DOM to be fully ready
await page.waitForFunction(() => document.readyState === 'complete', { timeout: 30000 });
await page.waitForFunction(() => document.getElementById('c') !== null, { timeout: 10000 });

// Wait for loadStory to be available and call it manually
const loadResult = await page.evaluate(async () => {
  try {
    const storyName = new URLSearchParams(window.location.search).get('story') || 'dieselgate';
    const storyPath = `./stories/${storyName}/story.js`;
    const storyModule = await import(storyPath);
    if (window.loadStory) {
      await window.loadStory(storyModule.default || storyModule);
      return { success: true, message: 'Story loaded via loadStory' };
    } else {
      return { success: false, message: 'loadStory not found' };
    }
  } catch (e) {
    return { success: false, message: e.message };
  }
});
console.log('Load result:', loadResult);

await page.waitForFunction(() => window.render && window.loadStory && window.storyLoaded === true, { timeout: 120000 });
console.log('Story loaded');

const frames = Math.round((TO - FROM) * FPS);
const startFrame = Math.round(FROM * FPS);

const frameDir = `../stories/${storyName}/out/frames`;
fs.mkdirSync(frameDir, { recursive: true });

console.log(`Rendering ${frames} frames to PNG sequence...`);

for (let i = 0; i < frames; i++) {
  const t = (startFrame + i) / FPS;
  
  await page.evaluate((time) => {
    window.render(time);
  }, t);
  await new Promise(r => setTimeout(r, 1000 / FPS));
  
  const base64 = await page.evaluate(() => {
    const canvas = document.getElementById('c');
    return canvas.toDataURL('image/png').split(',')[1];
  });
  
  const buf = Buffer.from(base64, 'base64');
  const frameNum = String(startFrame + i).padStart(5, '0');
  fs.writeFileSync(`${frameDir}/frame_${frameNum}.png`, buf);
  
  if (i % 30 === 0) {
    console.log(`Frame ${i + 1}/${frames} (${t.toFixed(2)}s)`);
  }
}

console.log('Converting PNG sequence to MP4...');

const ffmpeg = spawn('ffmpeg', [
  '-y',
  '-framerate', FPS.toString(),
  '-i', `${frameDir}/frame_%05d.png`,
  '-c:v', 'libx264',
  '-preset', 'medium',
  '-crf', '20',
  '-pix_fmt', 'yuv420p',
  `../stories/${storyName}/out/${NAME}.mp4`,
]);

ffmpeg.stderr.on('data', d => process.stderr.write(d));

await new Promise((resolve, reject) => {
  ffmpeg.on('close', resolve);
  ffmpeg.on('error', reject);
});

// Clean up frame files
fs.rmSync(frameDir, { recursive: true, force: true });

await browser.close();
console.log(`Render complete: stories/${storyName}/out/${NAME}.mp4`);