/**
 * Browser check for phase 1 against a running backend (a throwaway copy, never the real one).
 *
 *   APP_URL=http://localhost:5173 API_URL=http://localhost:4100/api \
 *   STAFF_FILE=/path/to/copy/src/stubs/staff_users.json JWT_SECRET_FILE=/path/to/copy/.env \
 *   CHROME_PATH=... node tests/browser/check.mjs
 *
 * Staff phone numbers are read from STAFF_FILE at run time and are never printed or saved.
 * Demo PINs are the backend's seed values. Screenshots go to tests/browser/output/.
 */
import { createHmac } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const APP = process.env.APP_URL ?? 'http://localhost:5173';
const API = process.env.API_URL ?? 'http://localhost:4100/api';
const OUT = new URL('./output/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const staffRaw = JSON.parse(readFileSync(process.env.STAFF_FILE, 'utf8'));
const staff = Array.isArray(staffRaw) ? staffRaw : Object.values(staffRaw).find(Array.isArray);
const PIN = { owner: '1234', floor_staff: '5678', accountant: '4321' };
const phoneOf = (role) => staff.find((s) => s.role === role).phone;
const secret = /^JWT_SECRET=(.*)$/m.exec(readFileSync(process.env.JWT_SECRET_FILE, 'utf8'))[1].trim();

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail && !ok ? `  — ${detail}` : ''}`); };

// --- helpers that mirror src/lib/format.ts (kept separate on purpose: the check must not trust the code it checks)
const group = (d) => { d = d.replace(/^0+(?=\d)/, ''); if (d.length <= 3) return d; const l = d.slice(-3); let r = d.slice(0, -3); const p = []; while (r.length > 2) { p.unshift(r.slice(-2)); r = r.slice(0, -2); } if (r) p.unshift(r); return `${p.join(',')},${l}`; };
const money = (t) => { const [i, f = ''] = String(t).split('.'); return `${group(i)}.${f.padEnd(2, '0')}`; };
const sumP = (arr) => { const p = arr.reduce((s, t) => { const [i, f = ''] = String(t).split('.'); return s + BigInt(i) * 100n + BigInt(f.padEnd(2, '0')); }, 0n); return `${p / 100n}.${String(p % 100n).padStart(2, '0')}`; };

async function apiGet(token, path) {
  const r = await fetch(API + path, { headers: { Authorization: `Bearer ${token}` } });
  return { status: r.status, json: await r.json() };
}
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function expiredToken(sub) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: 'HS256', typ: 'JWT' });
  const body = b64({ sub, role: 'owner', iat: now - 7200, exp: now - 3600 });
  const sig = createHmac('sha256', secret).update(`${head}.${body}`).digest('base64url');
  return `${head}.${body}.${sig}`;
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const consoleLines = [];
const secretsSeen = () => consoleLines.filter((l) => /eyJ[A-Za-z0-9_-]{10,}/.test(l) || staff.some((s) => l.includes(s.phone)) || /\b(1234|5678|4321)\b/.test(l));

async function signIn(page, role, pin = PIN[role]) {
  await page.goto(`${APP}/sign-in`);
  await page.getByLabel('Phone number').fill(phoneOf(role));
  await page.getByLabel('PIN').fill(pin);
  await page.locator('form button[type=submit]').click();
}
// Desktop: whole page. Phone: the first screen, as a person sees it (a full-page phone shot puts the fixed tab bar mid-page).
async function shot(page, name) { const w = page.viewportSize().width; await page.screenshot({ path: `${OUT}${name}.png`, fullPage: w > 760 }); }
async function layoutChecks(page, label, width) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`${label}: no sideways scroll`, over <= 0, `overflow ${over}px`);
  if (width <= 400) {
    const small = await page.evaluate(() => [...document.querySelectorAll('.btn, .iconbtn, .tabbar a, .seg button, .field input, .field select, .search, .entry')]
      .filter((e) => e.offsetParent !== null).map((e) => ({ t: (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30), h: Math.round(e.getBoundingClientRect().height) })).filter((x) => x.h < 44));
    check(`${label}: touch targets ≥ 44px`, small.length === 0, JSON.stringify(small));
  }
  const unlabeled = await page.evaluate(() => [...document.querySelectorAll('input, select')].filter((i) => !(i.labels?.length || i.getAttribute('aria-label'))).length);
  check(`${label}: every input has a label`, unlabeled === 0, `${unlabeled} unlabeled`);
  const hiNoLang = await page.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n = 0; while (w.nextNode()) { const t = w.currentNode; if (/[\u0900-\u097F]/.test(t.textContent) && !t.parentElement.closest('[lang="hi"]')) n++; } return n; });
  check(`${label}: Hindi text carries lang="hi"`, hiNoLang === 0, `${hiNoLang} text nodes without lang`);
}
const rowsVisible = (page, width) => page.locator(width <= 760 ? '[data-testid=stock-entries] li' : '[data-testid=stock-table] tbody tr').count();

process.on('unhandledRejection', () => {});
let currentPage = null;
async function diagnose(err) {
  console.log(`ERROR  ${err.message.split('\n')[0]}`);
  if (currentPage) {
    console.log(`  at ${currentPage.url()}`);
    console.log(`  main: ${(await currentPage.locator('body').innerText().catch(() => '')).slice(0, 300).replace(/\d{10}/g, '<phone>').replace(/\s+/g, ' ')}`);
    await currentPage.screenshot({ path: `${OUT}failure.png`, fullPage: true }).catch(() => {});
  }
}
const RUN = Date.now().toString(36).toUpperCase();
let wrongPinDone = false; let dupDone = false;
try {
for (const theme of ['light', 'dark']) {
  for (const width of [1280, 390]) {
    const tag = `${theme}-${width}`;
    const ctx = await browser.newContext({ viewport: { width, height: width > 400 ? 900 : 844 }, colorScheme: theme, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    currentPage = page;
    page.on('console', (m) => consoleLines.push(m.text()));
    page.on('pageerror', (e) => consoleLines.push(`pageerror: ${e.message}`));

    // signed out goes to sign in; the theme follows the system setting
    await page.goto(`${APP}/stock`);
    await page.waitForURL('**/sign-in');
    check(`${tag}: signed-out visit goes to sign in`, page.url().endsWith('/sign-in'));
    check(`${tag}: theme follows system`, (await page.evaluate(() => document.documentElement.dataset.theme)) === theme);
    await shot(page, `${tag}-signin`);
    await layoutChecks(page, `${tag} sign in`, width);

    if (!wrongPinDone) {
      await signIn(page, 'owner', '0000');
      const alert = page.getByRole('alert');
      await alert.waitFor();
      check(`${tag}: wrong PIN shows an error`, /Phone number or PIN is wrong/.test(await alert.textContent()));
      check(`${tag}: wrong PIN stays on sign in`, page.url().endsWith('/sign-in'));
      // Never let a real staff number into a screenshot: swap in the placeholder before taking it.
      await page.getByLabel('Phone number').fill('+91 98765 43210');
      await shot(page, `${tag}-signin-wrong-pin`);
      wrongPinDone = true;
    }

    // ---------- owner
    await signIn(page, 'owner');
    await page.waitForURL((u) => !u.pathname.endsWith('/sign-in'));
    if (new URL(page.url()).pathname === '/stock') check(`${tag}: sign in returns to the page asked for (/stock)`, true);
    await page.goto(`${APP}/`);
    await page.locator('[data-testid=stmt-stock]').waitFor();
    check(`${tag}: owner lands on Position`, (await page.locator('h1').textContent()).startsWith('Position on'));
    const token = await page.evaluate(() => sessionStorage.getItem('bolstock.token'));
    check(`${tag}: token kept in sessionStorage only`, !!token && !(await page.evaluate(() => localStorage.getItem('bolstock.token'))));
    const d = (await apiGet(token, '/metrics/dashboard')).json.data;
    const drafts = (await apiGet(token, '/invoices?status=DRAFT')).json.data;
    const pos = (await apiGet(token, '/purchase-orders?status=OPEN')).json.data;
    const cells = async (id) => page.locator(`[data-testid=${id}] tbody tr`).evaluateAll((rows) => rows.map((r) => [...r.children].map((c) => c.textContent.trim())));
    const s = await cells('stmt-stock'); const m = await cells('stmt-money');
    const want = [
      ['Items on the register', s[0][1], group(String(d.total_skus))],
      ['At or below reorder level', s[1][1], String(d.low_stock_count)],
      ['Expiring within 30 days', s[2][1], String(d.expiring_soon_count)],
      ['Expired', s[3][1], String(d.expired_count)],
      ['Stock value', s[4][2], money(d.total_inventory_value)],
      ['Final invoices count', m[0][1], String(d.final_invoice_count)], ['Final invoices amount', m[0][2], money(d.total_finalized_revenue)],
      ['Draft invoices count', m[1][1], String(d.draft_invoice_count)], ['Draft invoices amount', m[1][2], money(sumP(drafts.map((x) => x.total)))],
      ['Overdue count', m[2][1], String(d.overdue_customer_count)], ['Overdue amount', m[2][2], money(d.overdue_receivables)],
      ['Open POs count', m[3][1], String(d.open_purchase_orders)], ['Open POs amount', m[3][2], money(sumP(pos.map((x) => x.total)))],
    ];
    const bad = want.filter(([, got, exp]) => got !== exp);
    check(`${tag}: Position figures equal the API`, bad.length === 0, JSON.stringify(bad));
    if (tag === 'light-1280') writeFileSync(`${OUT}position-vs-api.json`, JSON.stringify(want.map(([k, got, exp]) => ({ head: k, shown: got, api: exp })), null, 2));
    await shot(page, `${tag}-owner-position`);
    await layoutChecks(page, `${tag} position`, width);

    // reload keeps the session
    await page.reload();
    await page.locator('[data-testid=stmt-stock]').waitFor();
    check(`${tag}: reload keeps the session`, !page.url().endsWith('/sign-in'));

    // stock register and filters
    await page.goto(`${APP}/stock`);
    await page.locator('[data-testid=stock-table]').waitFor({ state: 'attached' });
    const inv = (await apiGet(token, '/inventory')).json.data;
    check(`${tag}: register lists every item`, (await rowsVisible(page, width)) === inv.length, `${await rowsVisible(page, width)} vs ${inv.length}`);
    await shot(page, `${tag}-owner-stock`);
    await layoutChecks(page, `${tag} stock`, width);
    for (const [f, q] of [['low', 'low_stock=true'], ['expiring', 'expiring_soon=true']]) {
      await page.locator(`[data-filter=${f}]`).click();
      await page.waitForURL(`**filter=${f}`);
      await page.waitForFunction((x) => document.querySelector(`[data-filter=${x}]`)?.getAttribute('aria-pressed') === 'true', f);
      const n = (await apiGet(token, `/inventory?${q}`)).json.data.length;
      check(`${tag}: filter ${f} matches API (${n})`, (await rowsVisible(page, width)) === n, `${await rowsVisible(page, width)} vs ${n}`);
      check(`${tag}: filter ${f} is pressed`, (await page.locator(`[data-filter=${f}]`).getAttribute('aria-pressed')) === 'true');
      if (f === 'low') await shot(page, `${tag}-owner-stock-low`);
    }
    await page.locator('[data-filter=all]').click();
    await page.getByRole('searchbox').fill('rice');
    await page.waitForURL('**q=rice');
    await page.waitForTimeout(300);
    const nRice = (await apiGet(token, '/inventory?search=rice')).json.data.length;
    check(`${tag}: search matches API (${nRice})`, (await rowsVisible(page, width)) === nRice, `${await rowsVisible(page, width)} vs ${nRice}`);
    await page.getByRole('searchbox').fill('zzzz-nothing');
    await page.getByText('No items match').waitFor();
    check(`${tag}: empty search shows empty state`, true);

    // item detail
    const first = inv.find((i) => i.sku === 'SKU-102') ?? inv[0];
    await page.goto(`${APP}/stock/${first.sku}`);
    await page.locator('[data-testid=item-qty]').waitFor();
    check(`${tag}: item detail shows the item`, (await page.locator('h1').textContent()) === first.item_name);
    const qtyShown = await page.locator('[data-testid=item-qty] tbody tr').first().locator('td').textContent();
    check(`${tag}: item available equals API`, qtyShown === group(String(first.qty_available)), `${qtyShown}`);
    await shot(page, `${tag}-owner-item`);
    await layoutChecks(page, `${tag} item`, width);
    await page.goto(`${APP}/stock/NO-SUCH-SKU`);
    await page.getByText('No item with SKU NO-SUCH-SKU').waitFor();
    check(`${tag}: unknown SKU shows not found`, true);

    // add item as owner
    await page.goto(`${APP}/stock/new`);
    await page.locator('form').waitFor();
    await page.locator('form button[type=submit]').click();
    await page.locator('.field .err').first().waitFor();
    await page.waitForTimeout(100);
    const errs = await page.locator('.field .err').count();
    check(`${tag}: empty add-item form shows field errors`, errs >= 6, `${errs} errors`);
    check(`${tag}: first invalid field gets focus`, (await page.evaluate(() => document.activeElement?.id)) === 'f-sku');
    await shot(page, `${tag}-owner-additem-errors`);
    await layoutChecks(page, `${tag} add item`, width);
    const sku = `TEST-${RUN}-${theme.toUpperCase()}-${width}`;
    const fill = async (id, v) => page.locator(`#f-${id}`).fill(v);
    await fill('sku', dupDone ? sku : 'SKU-101');
    await fill('item_name', `Test item ${tag}`); await fill('qty_available', '25'); await fill('reorder_level', '5');
    await fill('unit', 'carton'); await fill('rack_location', 'Z-09'); await fill('unit_price', '1250.5');
    await page.locator('form button[type=submit]').click();
    if (!dupDone) {
      await page.getByText('already on the register').waitFor();
      check(`${tag}: duplicate SKU shows the 409 on the SKU field`, (await page.locator('#f-sku').getAttribute('aria-invalid')) === 'true');
      await fill('sku', sku);
      await page.locator('form button[type=submit]').click();
      dupDone = true;
    }
    await page.waitForURL(`**/stock/${sku}`, { timeout: 10000 });
    await page.locator('[data-testid=item-qty]').waitFor();
    const created = (await apiGet(token, `/inventory/${sku}`));
    check(`${tag}: owner can add an item`, created.status === 200 && created.json.data.unit_price === '1250.50', JSON.stringify(created.json.data?.unit_price));

    // theme toggle is remembered
    const toggle = page.locator(width <= 760 ? '.topbar button[aria-pressed]' : '.side button[aria-pressed]');
    await toggle.click();
    const flipped = theme === 'light' ? 'dark' : 'light';
    check(`${tag}: theme toggle switches`, (await page.evaluate(() => document.documentElement.dataset.theme)) === flipped);
    await page.reload(); await page.locator('[data-testid=item-qty]').waitFor();
    check(`${tag}: theme choice remembered`, (await page.evaluate(() => document.documentElement.dataset.theme)) === flipped);
    await page.evaluate(() => localStorage.removeItem('bolstock.theme'));

    // sign out
    await page.locator(width <= 760 ? '.topbar button[aria-label="Sign out"]' : '.side button:has-text("Sign out")').click();
    await page.waitForURL('**/sign-in');
    check(`${tag}: sign out returns to sign in`, (await page.getByRole('status').textContent()).includes('You have signed out'));
    check(`${tag}: sign out clears the token`, !(await page.evaluate(() => sessionStorage.getItem('bolstock.token'))));

    // ---------- floor staff
    await signIn(page, 'floor_staff');
    await page.locator('#h-home').waitFor();
    const navText = await page.locator(width <= 760 ? '.tabbar' : '.side').textContent();
    check(`${tag}: floor staff gets the stock-only home`, navText.includes('Today') && !navText.includes('Position'));
    check(`${tag}: floor staff sees no Add item`, (await page.getByRole('link', { name: /Add item/ }).count()) === 0);
    await shot(page, `${tag}-floor-home`);
    await layoutChecks(page, `${tag} floor home`, width);
    await page.goto(`${APP}/stock/new`);
    await page.getByText('You don’t have access to this').waitFor();
    check(`${tag}: floor staff refused add item`, true);
    await shot(page, `${tag}-floor-noaccess`);
    const floorToken = await page.evaluate(() => sessionStorage.getItem('bolstock.token'));
    const srv = await fetch(`${API}/inventory`, { method: 'POST', headers: { Authorization: `Bearer ${floorToken}`, 'Content-Type': 'application/json' }, body: '{}' });
    check(`${tag}: server also refuses floor staff (403)`, srv.status === 403, String(srv.status));

    // invalid token on reload returns to sign in
    await page.evaluate(() => sessionStorage.setItem('bolstock.token', 'not-a-real-token'));
    await page.goto(`${APP}/stock`);
    await page.waitForURL('**/sign-in');
    check(`${tag}: invalid token returns to sign in`, (await page.getByRole('status').textContent()).includes('Your session ended'));

    // ---------- accountant
    await signIn(page, 'accountant');
    await page.waitForURL((u) => !u.pathname.endsWith('/sign-in'));
    check(`${tag}: after an expired session, sign in returns to the same page`, new URL(page.url()).pathname === '/stock', page.url());
    await page.goto(`${APP}/`);
    await page.locator('[data-testid=stmt-stock]').waitFor();
    await shot(page, `${tag}-accountant-position`);
    check(`${tag}: accountant sees Position`, true);
    check(`${tag}: accountant sees no Add item`, (await page.getByRole('link', { name: /Add item/ }).count()) === 0);
    await page.goto(`${APP}/stock/new`);
    await page.getByText('You don’t have access to this').waitFor();
    check(`${tag}: accountant refused add item`, true);
    await shot(page, `${tag}-accountant-noaccess`);

    // expired token (signed with the throwaway secret, exp in the past) returns to sign in
    const me = (await apiGet(await page.evaluate(() => sessionStorage.getItem('bolstock.token')), '/auth/me')).json.data;
    await page.evaluate((t) => sessionStorage.setItem('bolstock.token', t), expiredToken(me.id));
    await page.goto(`${APP}/`);
    await page.waitForURL('**/sign-in');
    check(`${tag}: expired token returns to sign in`, (await page.getByRole('status').textContent()).includes('Your session ended'));
    await ctx.close();
  }
}

// expired token mid-session: a 401 on a later request ends the session without reload
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await signIn(page, 'owner');
  await page.locator('[data-testid=stmt-stock]').waitFor();
  await page.evaluate(() => sessionStorage.setItem('bolstock.token', 'tampered'));
  await page.locator('.side a[href="/stock"]').click();
  await page.waitForURL('**/sign-in');
  check('mid-session 401 returns to sign in', true);
  await ctx.close();
}

} catch (err) { await diagnose(err); results.push({ name: 'run finished', ok: false, detail: err.message.split('\n')[0] }); }
await browser.close();
const leaks = secretsSeen();
check('console never shows tokens, PINs or staff phones', leaks.length === 0, `${leaks.length} lines`);
const errors = consoleLines.filter((l) => /pageerror|Uncaught|Warning:/.test(l));
check('no page errors or React warnings in console', errors.length === 0, errors.slice(0, 3).join(' | '));
const failed = results.filter((r) => !r.ok);
writeFileSync(`${OUT}results.json`, JSON.stringify({ passed: results.length - failed.length, failed: failed.length, results }, null, 2));
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
