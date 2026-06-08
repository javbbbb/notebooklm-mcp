// Click "Create new notebook" and observe what happens next.
import { chromium } from 'patchright';

const STATE = '/Users/jblake/Library/Application Support/notebooklm-mcp/browser_state/state.json';

const browser = await chromium.launch({
  headless: true,
  args: ['--disable-blink-features=AutomationControlled'],
});
const ctx = await browser.newContext({ storageState: STATE, viewport: { width: 1400, height: 900 } });
const page = await ctx.newPage();

console.log('→ goto NotebookLM ...');
await page.goto('https://notebooklm.google.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(6000);
await page.waitForSelector('[aria-label="Create new notebook"]', { timeout: 30000 });

console.log('→ URL before click:', page.url());

await page.click('[aria-label="Create new notebook"]');
console.log('→ clicked Create new notebook');

// Watch what happens for ~12s
for (let s = 1; s <= 12; s++) {
  await page.waitForTimeout(1000);
  console.log(`  [${s}s] URL: ${page.url()}`);
}

// Dump current visible buttons/inputs
const elements = await page.$$eval('button, [role="button"], input, textarea, [contenteditable]', els =>
  els.map((b, i) => ({
    i,
    tag: b.tagName,
    text: (b.innerText || '').trim().slice(0, 80),
    aria: b.getAttribute('aria-label') || '',
    placeholder: b.getAttribute('placeholder') || '',
    type: b.getAttribute('type') || '',
    visible: !!(b.offsetWidth || b.offsetHeight || b.getClientRects().length),
  })).filter(b => b.visible && (b.text || b.aria || b.placeholder))
);

console.log(`\n=== ${elements.length} visible interactive elements after click ===`);
for (const e of elements.slice(0, 40)) {
  console.log(`<${e.tag}> text="${e.text}" | aria="${e.aria}" | placeholder="${e.placeholder}"`);
}

await page.screenshot({ path: '/tmp/notebooklm-after-create.png', fullPage: true });
console.log('\n→ screenshot: /tmp/notebooklm-after-create.png');

await ctx.close();
await browser.close();
