import { chromium } from 'playwright-core';
import fs from 'node:fs';
// Headless recording of the full Mendery flow with captions. Writes media/raw/*.webm and /tmp/mendery-events.json.
const base = process.env.BASE || 'https://mendery-repair-cafe.netlify.app/';
const W = 1920, H = 1080;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: '/workspace/mendery/media/raw', size: { width: W, height: H } } });
const T0 = Date.now(); const events = [];
const now = () => (Date.now() - T0) / 1000;
const ev = (name, extra = {}) => { events.push({ t: +now().toFixed(2), name, ...extra }); console.log('EV', now().toFixed(1), name); };
const p = await ctx.newPage();
let parked = true;
const park = async () => { if (!parked) return; await p.evaluate(() => { const c = document.querySelector('[data-ns-slot=chat]'); if (!c) return; const r = c.getBoundingClientRect(); const d = r.top - 70; if (Math.abs(d) > 4) window.scrollBy(0, d); }); };
const showEl = async (sel, ms) => { parked = false; await p.locator(sel).scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(ms); parked = true; await park(); await p.waitForTimeout(500); };
const errors = [];
p.on('console', m => { if (m.text().startsWith('[mendery]')) console.log('  ', m.text()); });
p.on('pageerror', e => errors.push('pageerror ' + e.message.slice(0, 200)));
await p.goto(base); await p.waitForTimeout(3500);
console.log('STATUS', await p.locator('#assistant-status').innerText().catch(() => '?'));
await p.evaluate(() => {
  const d = document.createElement('div'); d.id = 'demo-caption';
  d.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);max-width:1400px;padding:14px 28px;background:rgba(20,20,20,.88);color:#fff;font:600 28px/1.35 system-ui,sans-serif;border-radius:14px;z-index:99999;text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.35);display:none';
  document.body.appendChild(d);
});
const cap = async (t) => p.evaluate((t) => { const d = document.getElementById('demo-caption'); d.textContent = t; d.style.display = t ? 'block' : 'none'; }, t);
const box = p.locator('#ns-input');
const chatText = () => p.locator('[data-ns-slot=chat]').innerText();
async function ask(q, caption) {
  await cap(caption); ev('caption', { caption });
  await park(); await box.click(); await park(); ev('type-start', { q });
  await box.type(q, { delay: 22 }); await p.keyboard.press('Enter'); ev('sent');
  const t0 = Date.now(); let last = '', stable = 0, confirmed = false;
  while (Date.now() - t0 < 300000) {
    await p.waitForTimeout(1000); await park();
    const dlg = p.locator('dialog[open] button').filter({ hasText: /Book the slot|Cancel the booking/ });
    if (await dlg.count()) { ev('dialog'); await cap('The browser asks you to confirm before anything irreversible happens.'); await p.waitForTimeout(4000); await dlg.first().click(); confirmed = true; ev('confirmed'); await cap(caption); stable = 0; continue; }
    const txt = await chatText();
    const idle = /Send\s*\n?\s*New chat\s*$/.test(txt) && !/…/.test(txt.slice(-300));
    if (idle && txt === last) { if (++stable >= 2) break; } else stable = 0;
    last = txt;
  }
  ev('reply'); await cap(caption);
  await p.waitForTimeout(4000);
  const txt = await chatText();
  console.log('---Q', q, '| confirmed:', confirmed);
  console.log(txt.split('\n').filter(Boolean).slice(-7).join('\n'));
  return { txt, confirmed };
}
async function newChat() { ev('new-chat'); await park(); await p.locator('button', { hasText: 'New chat' }).first().click(); await p.waitForTimeout(2500); await park(); }
ev('start');
await cap('Mendery: a repair café site with an on-page assistant (Pixelcraft)'); await p.waitForTimeout(4000);
await p.locator('#assistant').scrollIntoViewIfNeeded(); await p.waitForTimeout(1000); await park();
ev('intro-done');
const results = [];
results.push(await ask("My kettle switches on but doesn't heat. Can you fix it, and what should I bring?", '1. Ask: the triage agent checks the café guides'));
await newChat();
results.push(await ask("What free appliances slots are there?", '2. Find free slots: a read action on the page'));
results.push(await ask(process.env.FILL || "Please fill in the booking form for my kettle, which doesn't heat, with the first slot. I'm Ana Silva, ana.silva@example.com.", '3. Fill the booking form for review (a write action)'));
ev('show-form'); await showEl('#book-form', 4000); ev('form-shown');
const book = await ask("Looks right. Book it now.", '4. Book: irreversible, so the browser asks to confirm');
results.push(book);
await park(); await p.screenshot({ path: '/workspace/mendery/media/booked.png' });
const receipt = await p.locator('#receipt').innerText().catch(() => '');
console.log('RECEIPT', receipt.replace(/\s+/g, ' '));
await cap('Booking code shown on the page'); ev('show-receipt'); await showEl('#receipt', 5000); ev('receipt-shown');
await newChat();
results.push(await ask("Can you come to my house and fix my washing machine?", '5. It declines what the café cannot do'));
await park(); await p.screenshot({ path: '/workspace/mendery/media/chat.png' });
await cap('Mendery Repair Café · Pixelcraft'); ev('outro'); await p.waitForTimeout(4000);
const bad = results.filter(r => /⚠️|HTTP 4|HTTP 5|reached its limit/.test(r.txt));
const code = (receipt.match(/MD-[A-Z0-9]{4}/) || [])[0];
const declined = /can.?t|cannot|not|unable|don.?t|no\b/i.test(results.at(-1).txt.split('\n').slice(-8).join(' '));
const badge = await p.locator('.ns-llmbadge').innerText().catch(() => '');
console.log('BADGE', badge);
console.log('RESULT', JSON.stringify({ code, confirmed: book.confirmed, errorsInChat: bad.length, declined, pageErrors: errors }));
ev('end');
const video = p.video();
await ctx.close(); await b.close();
const vp = await video.path();
fs.writeFileSync('/tmp/mendery-events.json', JSON.stringify({ video: vp, events, code }, null, 1));
console.log('VIDEO', vp);
process.exit(code && book.confirmed && !bad.length && declined ? 0 : 3);
