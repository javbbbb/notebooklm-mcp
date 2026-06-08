// Load auth via state.json (same as MCP runtime), dump NotebookLM homepage buttons.
import { chromium } from 'patchright';

const STATE = '/Users/jblake/Library/Application Support/notebooklm-mcp/browser_state/state.json';

const browser = await chromium.launch({
  headless: true,
  args: ['--disable-blink-features=AutomationControlled'],
});
const ctx = await browser.newContext({
  storageState: STATE,
  viewport: { width: 1400, height: 900 },
});
const page = await ctx.newPage();

console.log('→ loading notebooklm.google.com ...');
await page.goto('https://notebooklm.google.com/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(3000);

console.log('→ URL after load:', page.url());

const buttons = await page.$$eval('button, [role="button"]', (btns) =>
  btns.map((b, i) => ({
    i,
    tag: b.tagName,
    text: (b.innerText || '').trim().slice(0, 60),
    aria: b.getAttribute('aria-label') || '',
    classes: (b.className || '').toString().slice(0, 80),
    visible: !!(b.offsetWidth || b.offsetHeight || b.getClientRects().length),
  })).filter(b => b.visible && (b.text || b.aria))
);

console.log(`\n=== ${buttons.length} visible button-like elements ===`);
for (const b of buttons) {
  console.log(`[${b.i}] <${b.tag}> text="${b.text}" | aria="${b.aria}"`);
}

await ctx.close();
await browser.close();
console.log('\ndone.');
