// Download NotebookLM artifacts via Playwright's download event.
import { chromium } from 'patchright';
import fs from 'fs';

const COOKIES_FILE = '/Users/jblake/.notebooklm-mcp/auth.json';
const OUT = '/Users/jblake/Downloads/dogs-evolved';

const AUDIO_URL = 'https://lh3.googleusercontent.com/notebooklm/AKXwDQHDbI0GgJqF2BVsFS-_ebldx1dO00aSBBoYXnRM3_AWLhm5ETFe65GdaNovZW_sWGe5aVvAOq3Hbaaj-V2ajSBJpwoQ3FPz6hONsD8ked_WxB5sio7Z23pooAhDTm-tJEskAl2k4GF5pGxawDIFo69RDv3r7g=m140-dv';
const VIDEO_URL = 'https://lh3.googleusercontent.com/notebooklm/AKXwDQHvu2w0hiSd7i_H-ln2pWnuuQvJW4TlhWZ6SowTOpQOkiJyHFeSo9UpHa0WJ0z8vr_EwwGbgq6MYtuWANVsq2hU4O175aIfVgmOmxAGdiO30cY8MO4oZWgpmfdlL4nXaGECVzL-UMI3cGITYInu5rKzM0_t9XE=m22-dv';

const auth = JSON.parse(fs.readFileSync(COOKIES_FILE, 'utf-8'));
const cookies = Object.entries(auth.cookies).flatMap(([name, value]) => [
  { name, value, domain: '.google.com', path: '/', secure: true, sameSite: 'None' },
  { name, value, domain: '.googleusercontent.com', path: '/', secure: true, sameSite: 'None' },
]);

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ acceptDownloads: true });
await ctx.addCookies(cookies);

const page = await ctx.newPage();
await page.goto('https://notebooklm.google.com/', { waitUntil: 'domcontentloaded', timeout: 30000 });

async function dl(label, url, outName) {
  console.log(`\n→ ${label}`);
  try {
    // Use a click-anchor trick: inject an <a download> and click it; Playwright catches download
    const dlPromise = page.waitForEvent('download', { timeout: 60000 });
    await page.evaluate((u) => {
      const a = document.createElement('a');
      a.href = u;
      a.download = '';
      document.body.appendChild(a);
      a.click();
    }, url);
    const download = await dlPromise;
    const path = `${OUT}/${outName}`;
    await download.saveAs(path);
    const stat = fs.statSync(path);
    console.log(`  ✅ saved ${path} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
  } catch (e) {
    console.log(`  ❌ download failed: ${e.message}`);
  }
}

await dl('audio (podcast)', AUDIO_URL, 'audio-podcast.m4a');
await dl('video (overview)', VIDEO_URL, 'video-overview.mp4');

await ctx.close();
await browser.close();
console.log('\ndone.');
