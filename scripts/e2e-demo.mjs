import { chromium } from 'playwright-core';
import fs from 'node:fs';
// Full live flow with captions. RECORD=1 records video to media/raw. RUN=name labels the log.
const base = process.env.BASE || 'https://mendery-repair-cafe.netlify.app/';
const record = !!process.env.RECORD;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: record ? { dir: '/workspace/mendery/media/raw', size: { width: 1280, height: 800 } } : undefined });
const T0 = Date.now(); const fast = [];
const p = await ctx.newPage();
// Clicking the chat input scrolls the page so the top of the chat (the messages) goes off screen.
// Keep the page parked so the chat log is in view, except while we deliberately show the form or receipt.
let parked = true;
const park = async () => { if (!parked) return; await p.evaluate(() => { const c = document.querySelector('[data-ns-slot=chat]'); if (!c) return; const r = c.getBoundingClientRect(); const d = r.top - 84; if (Math.abs(d) > 4) window.scrollBy(0, d); }); };
const showEl = async (sel, ms) => { parked = false; await p.locator(sel).scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(ms); parked = true; await park(); await p.waitForTimeout(500); };
const errors = [];
p.on('console', m => { if (m.text().startsWith('[mendery]')) console.log('  ', m.text()); });
p.on('pageerror', e => errors.push('pageerror ' + e.message.slice(0, 200)));
await p.goto(base); await p.waitForTimeout(3500);
const status = await p.locator('#assistant-status').innerText().catch(() => '?');
console.log('STATUS', status);
await p.evaluate(() => {
  const d = document.createElement('div'); d.id = 'demo-caption';
  d.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);max-width:1000px;padding:12px 22px;background:rgba(20,20,20,.88);color:#fff;font:600 21px/1.35 system-ui,sans-serif;border-radius:12px;z-index:99999;text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.35);display:none';
  document.body.appendChild(d);
});
const cap = async (t) => p.evaluate((t) => { const d = document.getElementById('demo-caption'); d.textContent = t; d.style.display = t ? 'block' : 'none'; }, t);
const box = p.locator('#ns-input');
const chatText = () => p.locator('[data-ns-slot=chat]').innerText();
async function ask(q, caption, wait = 480000) {
  await cap(caption);
  await park(); await box.click(); await park(); await box.type(q, { delay: 22 }); await p.keyboard.press('Enter');
  const t0 = Date.now(); let last = '', stable = 0, confirmed = false; let wStart = Date.now(); let wEnd = null;
  await cap(caption + '  (sped up while the free AI model thinks)');
  while (Date.now() - t0 < wait) {
    await p.waitForTimeout(1500); await park();
    const dlg = p.locator('dialog[open] button').filter({ hasText: /Book the slot|Cancel the booking/ });
    if (await dlg.count()) { fast.push([wStart, Date.now()]); await cap('The browser asks you to confirm before anything irreversible happens.'); await p.waitForTimeout(3500); await dlg.first().click(); confirmed = true; wStart = Date.now() + 800; await cap(caption + '  (sped up while the free AI model thinks)'); stable = 0; continue; }
    const txt = await chatText();
    const idle = /Send\s*\n?\s*New chat\s*$/.test(txt) && !/…/.test(txt.slice(-300));
    if (idle && !wEnd) wEnd = Date.now() - 1500;
    if (!idle) wEnd = null;
    if (idle && txt === last) { if (++stable >= 2) break; } else stable = 0;
    last = txt;
  }
  fast.push([wStart, wEnd || Date.now()]); await cap(caption);
  await p.waitForTimeout(3500);
  const txt = await chatText();
  console.log('---Q', q, '| confirmed:', confirmed, '| secs:', Math.round((Date.now() - t0) / 1000));
  console.log(txt.split('\n').filter(Boolean).slice(-6).join('\n'));
  return { txt, confirmed };
}
async function newChat() { await park(); await p.locator('button', { hasText: 'New chat' }).first().click(); await p.waitForTimeout(2500); await park(); }
await cap('Mendery: a repair café site with an on-page assistant (Pixelcraft)'); await p.waitForTimeout(3500);
await p.mouse.wheel(0, 650); await p.waitForTimeout(1200);
await p.locator('#assistant').scrollIntoViewIfNeeded(); await p.waitForTimeout(1200); await park();
const results = [];
results.push(await ask("My kettle switches on but doesn't heat. Can you fix it, and what should I bring?", '1. Ask: the triage agent checks the café guides'));
await newChat();
results.push(await ask("What free appliances slots are there?", '2. Find free slots: a read action on the page'));
results.push(await ask("Please fill in the booking form for my kettle with the first slot. I'm Ana Silva, ana.silva@example.com.", '3. Fill the booking form for review (a write action)'));
await showEl('#book-form', 3000);
const book = await ask("Looks right. Book it now.", '4. Book: irreversible, so the browser asks to confirm');
results.push(book);
await park(); await p.screenshot({ path: '/workspace/mendery/media/booked.png' });
const receipt = await p.locator('#receipt').innerText().catch(() => '');
console.log('RECEIPT', receipt.replace(/\s+/g, ' '));
await cap('Booking code shown on the page'); await showEl('#receipt', 4000);
await newChat();
results.push(await ask("Can you come to my house and fix my washing machine?", '5. It declines what the café cannot do'));
await park(); await p.screenshot({ path: '/workspace/mendery/media/chat.png' });
await cap('Mendery Repair Café · Pixelcraft'); await p.waitForTimeout(2500);
const bad = results.filter(r => /⚠️|HTTP 4|HTTP 5|reached its limit/.test(r.txt));
const code = (receipt.match(/MD-[A-Z0-9]{4}/) || [])[0];
const declined = /can.?t|cannot|not|unable|don.?t/i.test(results.at(-1).txt.split('\n').slice(-8).join(' '));
console.log('RESULT', JSON.stringify({ code, confirmed: book.confirmed, errorsInChat: bad.length, declined, pageErrors: errors }));
const endT = (Date.now() - T0) / 1000;
await ctx.close(); await b.close();
fs.writeFileSync('/tmp/markers.json', JSON.stringify({ fast: fast.map(([a, b]) => [(a - T0) / 1000, (b - T0) / 1000]), end: endT }));
process.exit(code && book.confirmed && !bad.length && declined ? 0 : 3);
