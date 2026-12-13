import { chromium } from 'playwright-core';
const base = process.env.BASE || 'https://mendery-repair-cafe.netlify.app/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, recordVideo: process.env.NOVIDEO ? undefined : { dir: '/workspace/mendery/media/raw', size: { width: 1280, height: 860 } } });
const p = await ctx.newPage();
p.on('pageerror', e => console.log('pageerror', e.message.slice(0, 200)));
p.on('dialog', d => d.accept());
await p.goto(base); await p.waitForTimeout(3000);
console.log('STATUS', await p.locator('#assistant-status').innerText().catch(()=>'?'));
await p.mouse.wheel(0, 650); await p.waitForTimeout(2500);
await p.locator('#assistant').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
const box = p.locator('#ns-input');
async function ask(q, wait = 180000) {
  await box.click(); await box.type(q, { delay: 18 }); await p.keyboard.press('Enter');
  const t0 = Date.now(); let last = '';
  let stable = 0;
  while (Date.now() - t0 < wait) { await p.waitForTimeout(2000); const txt = await p.locator('[data-ns-slot=chat]').innerText(); const busy = !/Send\s*\n?\s*New chat\s*$/.test(txt) || (await p.locator('dialog[open]').count()) > 0; if (txt === last && !busy) { if (++stable >= 2) break; } else stable = 0; last = txt; if ((await p.locator('dialog[open]').count()) > 0) break; }
  // handle the runtime's confirmation dialog (html <dialog>)
  const dlg = p.locator('dialog[open] button').filter({ hasText: /Book the slot|Cancel the booking/ });
  if (await dlg.count()) { await p.waitForTimeout(2500); await dlg.first().click(); await p.waitForTimeout(12000); }
  await p.waitForTimeout(4000); console.log('---Q', q, '\n', (await p.locator('[data-ns-slot=chat]').innerText()).slice(-900));
}
await ask("My kettle switches on but doesn't heat. Can you fix it, and what should I bring?");
await ask("Please book my kettle into the first free appliances slot. Name: Ana Silva, email ana.silva@example.com.", 200000);
await p.screenshot({ path: '/workspace/mendery/media/booked.png' });
await ask("Can you come to my house and fix my washing machine?");
await p.screenshot({ path: '/workspace/mendery/media/chat.png' });
await p.locator('#manage').scrollIntoViewIfNeeded(); await p.waitForTimeout(2500);
await ctx.close(); await b.close();