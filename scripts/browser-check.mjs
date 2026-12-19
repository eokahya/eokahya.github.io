// Browser acceptance checks against the production build (dist/), in Chromium and WebKit.
// Usage: npm run build && npm run check:browser   (ENGINES=chromium to limit, SHOTS=0 to skip screenshots)
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { startStaticServer } from './static-server.mjs';

const server = await startStaticServer('dist');
const base = server.url;
const out = 'artifacts/browser';
await mkdir(out, { recursive: true });
const engines = (process.env.ENGINES ?? 'chromium,webkit').split(',');
const shots = process.env.SHOTS !== '0';
const results = [];
const record = (engine, name, ok, detail = '') => {
  results.push({ engine, name, status: ok === null ? 'NOT RUN' : ok ? 'PASS' : 'FAIL', detail });
  const mark = ok === null ? 'NOT RUN' : ok ? 'PASS' : 'FAIL';
  console.log(`${mark.padEnd(7)} [${engine}] ${name}${detail ? ` — ${detail}` : ''}`);
};

const pages = [
  '/projects/conformal-scalar/', '/tr/projeler/konformal-skaler/',
  '/projects/split-or-enrich/', '/tr/projeler/bolmek-mi-zenginlestirmek-mi/',
  '/projects/gpt2-year-swap/', '/tr/projeler/gpt2-yil-degisimi/',
  '/projects/rotation-experts/', '/tr/projeler/donus-uzmanlari/',
  '/projects/one-loop-gravity/', '/tr/projeler/tek-ilmekli-kutlecekim/',
  '/', '/research/', '/projects/', '/projects/gravitational-backreaction/', '/publications/', '/teaching/', '/teaching/myz-310e/', '/teaching/myz-310e/2026-fall/', '/teaching/myz-310e/2026-fall/syllabus/', '/outreach/', '/about/', '/contact/',
  '/tr/', '/tr/arastirma/', '/tr/projeler/', '/tr/projeler/kutlecekimsel-geri-tepki/', '/tr/yayinlar/', '/tr/ogretim/', '/tr/bilim-iletisimi/', '/tr/hakkinda/', '/tr/iletisim/',
];
const langFor = (path) => (path.startsWith('/tr/') ? 'tr' : 'en');
const widths = [375, 768, 1440];
const quiet = (text) => /favicon|ERR_ABORTED|Journey scene disabled|Atlas scene disabled/.test(text);

async function contextFor(browser, { width = 1440, height = 900, theme = 'dark', reduced = false, js = true, mobile = false, presetTheme = true } = {}) {
  const context = await browser.newContext({
    viewport: { width, height }, deviceScaleFactor: 1, javaScriptEnabled: js,
    reducedMotion: reduced ? 'reduce' : 'no-preference', colorScheme: theme, hasTouch: mobile, isMobile: mobile && browser.browserType().name() === 'chromium',
  });
  if (presetTheme) await context.addInitScript((t) => { try { if (!sessionStorage.getItem('preset')) { localStorage.setItem('theme', t); sessionStorage.setItem('preset', '1'); } } catch {} }, theme);
  return context;
}

async function scrollToAct(page, id) {
  await page.evaluate((x) => { const el = document.getElementById(x); const r = el.getBoundingClientRect(); window.scrollTo(0, scrollY + r.top + r.height / 2 - innerHeight / 2); }, id);
  await page.waitForTimeout(900);
}

for (const name of engines) {
  const type = name === 'webkit' ? webkit : chromium;
  // Real GPU on macOS; elsewhere (e.g. CI) the browser's default — scene checks report NOT RUN without WebGL.
  const browser = await type.launch(name === 'chromium' && process.platform === 'darwin' ? { args: ['--use-angle=metal', '--ignore-gpu-blocklist'] } : {});

  // 1 — every page, every width, both themes: status, console, overflow, headings
  for (const theme of ['dark', 'light']) {
    for (const width of widths) {
      const context = await contextFor(browser, { width, height: width < 760 ? 812 : 900, theme, mobile: width < 760 });
      const page = await context.newPage();
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error' && !quiet(m.text())) errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(e.message));
      for (const path of pages) {
        errors.length = 0;
        const response = await page.goto(base + path, { waitUntil: 'networkidle' });
        await page.waitForTimeout(250);
        const info = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          h1: document.querySelectorAll('h1').length,
          title: document.title,
          lang: document.documentElement.lang,
          emptyLinks: Array.from(document.querySelectorAll('a')).filter((a) => !(a.textContent ?? '').trim() && !a.getAttribute('aria-label')).length,
        }));
        const ok = response?.status() === 200 && info.overflow <= 0 && info.h1 === 1 && info.title.length > 10 && info.lang === langFor(path) && info.emptyLinks === 0 && errors.length === 0;
        record(name, `${path} @${width} ${theme}`, ok, ok ? '' : JSON.stringify({ status: response?.status(), ...info, errors: errors.slice(0, 2) }));
        if (shots && ((width === 1440 && theme === 'dark') || (width === 375 && theme === 'light'))) {
          await page.screenshot({ path: `${out}/${name}-${width}-${theme}-${path.replace(/\//g, '_') || 'home'}.png` });
        }
      }
      await context.close();
    }
  }

  // 2 — accessibility (axe-core): Chromium, both themes, desktop and mobile
  if (name === 'chromium') {
    for (const theme of ['dark', 'light']) {
      for (const width of [1440, 375]) {
        const context = await contextFor(browser, { width, height: width < 760 ? 812 : 900, theme, reduced: true });
        const page = await context.newPage();
        for (const path of pages) {
          await page.goto(base + path, { waitUntil: 'networkidle' });
          await page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible')));
          const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
          const serious = axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''));
          record(name, `axe ${path} @${width} ${theme}`, serious.length === 0, serious.map((v) => `${v.id}(${v.nodes.length})`).join(', '));
        }
        await context.close();
      }
    }
  } else record(name, 'axe-core scan', null, 'run in Chromium only');

  // 3 — the journey: real scene transformation, pause, rail, schematic controls
  {
    const context = await contextFor(browser, {});
    const page = await context.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    const ready = await page.waitForFunction(() => document.documentElement.classList.contains('webgl-ready') || document.documentElement.classList.contains('no-webgl'), null, { timeout: 15000 }).then(() => page.evaluate(() => document.documentElement.classList.contains('webgl-ready')));
    record(name, 'home: WebGL scene initialised', ready === true ? true : null, ready ? '' : 'no WebGL in this headless engine — static plates shown instead');
    if (ready) {
      const stages = [];
      for (const id of ['spacetime', 'fields', 'learning', 'mechanisms', 'outreach']) { await scrollToAct(page, id); stages.push(await page.locator('[data-journey]').getAttribute('data-stage')); }
      record(name, 'home: scrolling morphs through all five stages', stages.join() === '0,1,2,3,4', stages.join());
      await scrollToAct(page, 'spacetime');
      const canvas = page.locator('#journey-canvas');
      const a = await canvas.screenshot(), b = (await page.waitForTimeout(700), await canvas.screenshot());
      record(name, 'home: scene animates when motion is allowed', !a.equals(b));
      await page.click('#motion-toggle');
      const pressed = await page.getAttribute('#motion-toggle', 'aria-pressed');
      await page.waitForTimeout(400);
      const c = await canvas.screenshot(), d = (await page.waitForTimeout(700), await canvas.screenshot());
      record(name, 'home: Pause animation freezes the scene', pressed === 'true' && c.equals(d), `aria-pressed=${pressed}`);
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForFunction(() => document.documentElement.classList.contains('webgl-ready'));
      record(name, 'home: pause preference persists after reload', (await page.getAttribute('#motion-toggle', 'aria-pressed')) === 'true');
      await page.click('#motion-toggle');
      await scrollToAct(page, 'mechanisms');
      await page.click('[data-scene-action="circuit"]');
      await page.click('[data-scene-action="ablate"]');
      const status = (await page.textContent('#scene-status')) ?? '';
      const circuitPressed = await page.getAttribute('[data-scene-action="circuit"]', 'aria-pressed');
      const ablatePressed = await page.getAttribute('[data-scene-action="ablate"]', 'aria-pressed');
      record(name, 'home: circuit and ablation controls are announced', circuitPressed === 'true' && ablatePressed === 'true' && /schematic/i.test(status), status.slice(0, 60));
      if (shots) { await page.waitForTimeout(1500); await page.screenshot({ path: `${out}/${name}-home-ablated.png` }); }
      const rail = await page.locator('[data-rail-link][aria-current="step"]').textContent();
      record(name, 'home: chapter rail follows the scroll position', /IV/.test(rail ?? ''), rail ?? '');
    }
    await context.close();
  }

  // 4 — reduced motion: no autonomous movement, but the act in view still determines the plate
  {
    const context = await contextFor(browser, { reduced: true });
    const page = await context.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    const ready = await page.waitForFunction(() => document.documentElement.classList.contains('webgl-ready') || document.documentElement.classList.contains('no-webgl'), null, { timeout: 15000 }).then(() => page.evaluate(() => document.documentElement.classList.contains('webgl-ready')));
    if (ready) {
      await page.waitForTimeout(600);
      const canvas = page.locator('#journey-canvas');
      const a = await canvas.screenshot(), b = (await page.waitForTimeout(800), await canvas.screenshot());
      record(name, 'reduced motion: the scene is static', a.equals(b));
      await scrollToAct(page, 'learning');
      record(name, 'reduced motion: scrolling still switches to the matching static plate', (await page.locator('[data-journey]').getAttribute('data-stage')) === '2');
    } else record(name, 'reduced motion checks', null, 'no WebGL in this engine');
    await context.close();
  }

  // Project II: use both index links and walk from the light cone to the mass choice.
  {
    const context = await contextFor(browser, { reduced: true });
    const page = await context.newPage();
    for (const [atlas, path] of [['/projects/', '/projects/conformal-scalar/'], ['/tr/projeler/', '/tr/projeler/konformal-skaler/']]) {
      await page.goto(base + atlas);
      await page.click('.atlas-index a[href="#conformal-scalar-audit"]');
      await page.click('#conformal-scalar-audit .project__actions a.project__repo');
      await page.waitForURL(base + path);
      await page.locator('#scale').press('End');
      await page.locator('#distance').press('End');
      for (let i = 0; i < 4; i++) await page.locator('#forward').press('Enter');
      await page.locator('#expansion').press('End');
      await page.locator('[name=mass]').last().check();
      record(name, path + ' scale, ray, proof, late-time factor and mass choice',
        (await page.locator('[data-reading]').first().innerText()).startsWith('2')
        && (await page.locator('#journey-length').innerText()).startsWith('64')
        && await page.locator('[data-step]').last().isVisible()
        && (await page.locator('[data-value]').last().innerText()).endsWith('1875')
        && await page.locator('[data-mass]').last().isVisible());
    }
    await context.close();
  }

  // Projects IV and V: follow the published links and check changes of scale and metric.
  {
    const context = await contextFor(browser, { reduced: true });
    const page = await context.newPage();
    for (const [atlas, iv, v] of [
      ['/projects/', '/projects/split-or-enrich/', '/projects/gpt2-year-swap/'],
      ['/tr/projeler/', '/tr/projeler/bolmek-mi-zenginlestirmek-mi/', '/tr/projeler/gpt2-yil-degisimi/'],
    ]) {
      await page.goto(base + atlas);
      await page.click('.atlas-index a[href="#split-or-enrich"]');
      await page.click('#split-or-enrich .project__actions a.project__repo');
      await page.waitForURL(base + iv);
      await page.locator('[name=count]').last().check();
      await page.locator('#variance').press('End');
      await page.locator('[name=correct]').last().check();
      await page.locator('[name=zoom]').last().check();
      await page.click('#perfect');
      record(name, iv + ' allocation, adjustment and ideal choice',
        await page.locator('#layout').inputValue() === '8'
        && (await page.locator('[data-gap]').innerText()).replace(',', '.') === '0.85'
        && await page.locator('[data-ideal]').isVisible()
        && await page.locator('[data-row]:visible').count() === 3);
      await page.click('.cg-source a.button');
      await page.waitForURL(base + atlas + '#split-or-enrich');
      await page.click('.atlas-index a[href="#gpt2-spectral-audit"]');
      await page.click('#gpt2-spectral-audit .project__actions a.project__repo');
      await page.waitForURL(base + v);
      await page.locator('[name=year]').last().check();
      await page.locator('[data-step="1"]').press('Enter');
      await page.locator('[name=metric]').last().check();
      record(name, v + ' later years, pair and response error',
        await page.locator('.yr-possible').count() === 62
        && await page.locator('#pair').inputValue() === '2'
        && (await page.locator('.yr-delta:visible').innerText()).replace(',', '.') === '+0.0268');
    }
    await context.close();
  }

  // Project III: enter from both atlases, rotate, reroute, and compare one run.
  {
    const context = await contextFor(browser, { reduced: true });
    const page = await context.newPage();
    for (const [atlas, guide] of [['/projects/', '/projects/rotation-experts/'], ['/tr/projeler/', '/tr/projeler/donus-uzmanlari/']]) {
      await page.goto(base + atlas);
      await page.click('.atlas-index a[href="#moe-rotation-pilot"]');
      await page.click('#moe-rotation-pilot .project__actions a.project__repo');
      await page.waitForURL(base + guide);
      await page.locator('[data-rotate]').press('Enter');
      await page.locator('[name=method]').last().check();
      const matches = await page.locator('[data-method="1"] [data-lane="1"].is-target').isVisible();
      await page.click('[data-map="2"]');
      const diagonal = await page.locator('.rt-winning span:visible').innerText();
      await page.click('[data-pick="1"]');
      await page.locator('[name=seed]').last().check();
      const gaps = await page.locator('.rt-gaps [data-run="3"]').innerText();
      record(name, guide + ' routing, individual experts and seed 43', matches && diagonal.includes('C') && gaps.includes('64'), gaps);
    }
    await context.close();
  }

  // Project I: enter through the atlas, switch findings and restore the cancelling pair.
  {
    const context = await contextFor(browser, { reduced: true });
    const page = await context.newPage();
    for (const [atlas, guide] of [['/projects/', '/projects/one-loop-gravity/'], ['/tr/projeler/', '/tr/projeler/tek-ilmekli-kutlecekim/']]) {
      await page.goto(base + atlas);
      await page.click('.atlas-index a[href="#quantum-gravity-audit"]');
      await page.click('#quantum-gravity-audit .project__actions a.project__repo');
      await page.waitForURL(base + guide);
      await page.locator('.ol-options input').last().check();
      const shortcut = await page.locator('#finding-3').isVisible();
      await page.locator('#row11').check();
      const total = await page.locator('.ol-sum output strong:visible').innerText();
      record(name, guide + ' comparison and sum', shortcut && total.endsWith('= 0'), total);
    }
    await context.close();
  }

  // 5 — JavaScript disabled: all core content readable, static plates shown, navigation visible
  {
    const context = await contextFor(browser, { js: false, width: 375, height: 812 });
    const page = await context.newPage();
    await page.goto(base + '/', { waitUntil: 'load' });
    const info = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      acts: Array.from(document.querySelectorAll('.act__content')).filter((el) => getComputedStyle(el).opacity === '1' && el.getBoundingClientRect().height > 50).length,
      plates: Array.from(document.querySelectorAll('.act__plate')).filter((el) => getComputedStyle(el).display !== 'none' && getComputedStyle(el).backgroundImage.includes('plates/')).length,
      nav: Array.from(document.querySelectorAll('.site-nav a')).filter((a) => a.getBoundingClientRect().width > 0).length,
    }));
    record(name, 'no-JS: home content, plates and navigation', info.h1?.includes('Kahya') && info.acts === 5 && info.plates === 5 && info.nav === 7, JSON.stringify(info));
    await page.goto(base + '/tr/', { waitUntil: 'load' });
    const trActs = await page.evaluate(() => Array.from(document.querySelectorAll('.act__content')).filter((el) => getComputedStyle(el).opacity === '1' && el.getBoundingClientRect().height > 50).length);
    record(name, 'no-JS: Turkish home content is readable', trActs === 5, `${trActs}`);
    await page.goto(base + '/publications/', { waitUntil: 'load' });
    const pubs = await page.locator('.pub:visible').count();
    record(name, 'no-JS: every publication is listed', pubs === 42, `${pubs}`);
    await page.goto(base + '/projects/conformal-scalar/');
    record(name, 'no-JS: Project II derivation and both mass choices', await page.locator('[data-step]:visible').count() === 5
      && await page.locator('[data-mass]:visible').count() === 2);
    await page.goto(base + '/projects/split-or-enrich/');
    record(name, 'no-JS: Project IV paired comparisons', await page.locator('.iv-all tbody tr').count() === 24
      && await page.locator('[data-explain]').isVisible());
    await page.goto(base + '/projects/gpt2-year-swap/');
    record(name, 'no-JS: Project V predictions and responses', await page.locator('.yr-reading:visible').count() === 2
      && await page.locator('[data-t]:visible').count() === 3);
    await page.goto(base + '/projects/rotation-experts/');
    record(name, 'no-JS: Project III diagrams and results', (await page.locator('[data-method]:visible').count()) === 2
      && (await page.locator('.rt-series b:visible').count()) === 3 && await page.locator('#lesson').isVisible());
    await page.goto(base + '/projects/one-loop-gravity/');
    record(name, 'no-JS: Project I comparisons and sum', (await page.locator('.ol-finding:visible').count()) === 4
      && (await page.locator('.ol-sum output strong:visible').innerText()).endsWith('= 0'));
    await page.goto(base + '/teaching/myz-310e/', { waitUntil: 'load' });
    record(name, 'no-JS: course page shows schedule and notes', (await page.locator('.schedule__week').count()) === 15 && (await page.locator('.notes__row').count()) === 14);
    await context.close();
  }

  // 6 — theme toggle, mobile menu, keyboard
  {
    const context = await contextFor(browser, { width: 375, height: 812, mobile: true, presetTheme: false });
    const page = await context.newPage();
    await page.goto(base + '/research/', { waitUntil: 'networkidle' });
    await page.click('[data-theme-toggle]');
    const theme = await page.evaluate(() => document.documentElement.dataset.theme);
    await page.reload({ waitUntil: 'networkidle' });
    const persisted = await page.evaluate(() => document.documentElement.dataset.theme);
    record(name, 'theme toggle switches and persists', theme === 'light' && persisted === 'light', `${theme}/${persisted}`);
    await page.click('[data-menu-toggle]');
    const expanded = await page.getAttribute('[data-menu-toggle]', 'aria-expanded');
    const focusInNav = await page.evaluate(() => document.activeElement?.closest('#site-nav') !== null);
    await page.keyboard.press('Escape');
    const closed = await page.getAttribute('[data-menu-toggle]', 'aria-expanded');
    const focusBack = await page.evaluate(() => document.activeElement?.hasAttribute('data-menu-toggle'));
    record(name, 'mobile menu: opens, focuses a link, closes on Escape', expanded === 'true' && focusInNav && closed === 'false' && focusBack, JSON.stringify({ expanded, focusInNav, closed, focusBack }));
    await context.close();

    const desktop = await contextFor(browser, {});
    const p2 = await desktop.newPage();
    await p2.goto(base + '/teaching/myz-310e/', { waitUntil: 'networkidle' });
    await p2.keyboard.press(name === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
    const first = await p2.evaluate(() => document.activeElement?.className ?? '');
    await p2.keyboard.press('Enter');
    await p2.waitForTimeout(200);
    const target = await p2.evaluate(() => document.activeElement?.id ?? location.hash);
    record(name, 'keyboard: skip link is first and moves focus to main', /skip-link/.test(first) && /main/.test(target), `${first} → ${target}`);
    await desktop.close();
  }

  // 7 — course rules: one source for page, summary, table and PDF; teaching pages stay calm
  {
    const context = await contextFor(browser, {});
    const page = await context.newPage();
    await page.goto(base + '/teaching/myz-310e/2026-fall/', { waitUntil: 'networkidle' });
    const rows = await page.$$eval('[data-assessment] .table-wrap tbody tr, [data-assessment] .table-wrap tfoot tr', (trs) => trs.map((tr) => tr.querySelector('.num')?.textContent?.trim()));
    const text = await page.locator('main').innerText();
    record(name, 'course: assessment table is 30 + 15 + 15 + 40 = 100', rows.join() === '30,15,15,40,100', rows.join());
    record(name, 'course: eligibility rule stated with 12/30 AND both presentations', /12\/30/.test(text) && /AND complete both project presentations/.test(text) && /not to the overall course grade/.test(text));
    const noteLinks = await page.$$eval('a[href*="/notes/"]', (anchors) => anchors.map((a) => a.getAttribute('href') ?? ''));
    const noteWeeks = await page.$$eval('.notes__row.has-notes .notes__week', (cells) => cells.map((cell) => cell.textContent?.trim()));
    record(name, 'course: lecture notes for weeks 1-6 only, open + download per PDF', (await page.locator('.notes__empty').count()) === 8 && noteLinks.length === 30 && new Set(noteLinks).size === 15 && noteWeeks.join() === 'Week 1,Week 2,Week 3,Week 4,Week 5,Week 6', `${noteLinks.length} links; ${noteWeeks.join()}`);
    const noteBodies = await Promise.all([...new Set(noteLinks)].map(async (href) => {
      const response = await page.request.get(new URL(href, base + '/').href);
      return response.status() === 200 && (response.headers()['content-type'] ?? '').includes('pdf') && (await response.body()).subarray(0, 5).toString() === '%PDF-';
    }));
    record(name, 'course: every lecture-note link serves a real PDF', noteBodies.length === 15 && noteBodies.every(Boolean), noteBodies.join());
    record(name, 'course: no animated scene on teaching pages', (await page.locator('canvas').count()) === 0);
    const pdf = await page.request.get(base + '/teaching/myz-310e/2026-fall/myz-310e-syllabus.pdf');
    record(name, 'course: syllabus PDF is served', pdf.status() === 200 && (pdf.headers()['content-type'] ?? '').includes('pdf') && (await pdf.body()).subarray(0, 5).toString() === '%PDF-');
    const alias = await page.goto(base + '/teaching/myz-310e/', { waitUntil: 'networkidle' });
    const canonical = await page.getAttribute('link[rel="canonical"]', 'href');
    record(name, 'course: current-course alias points to the permanent term page', alias?.status() === 200 && canonical === 'https://eokahya.github.io/teaching/myz-310e/2026-fall/', canonical ?? '');
    const missing = await page.goto(base + '/not-a-page/', { waitUntil: 'networkidle' });
    record(name, '404 page for unknown routes', missing?.status() === 404 && /event horizon/.test(await page.locator('h1').innerText()));
    const missingTr = await page.goto(base + '/tr/olmayan-sayfa/', { waitUntil: 'networkidle' });
    const trInfo = await page.evaluate(() => ({ h1: document.querySelector('h1')?.textContent ?? '', lang: document.documentElement.lang, first: document.querySelector('[data-lost]')?.getAttribute('data-lost') }));
    record(name, '404 page answers in Turkish under /tr/', missingTr?.status() === 404 && /olay ufkunu/.test(trInfo.h1) && trInfo.lang === 'tr' && trInfo.first === 'tr', JSON.stringify(trInfo));
    await context.close();
  }

  // 8 — language: the switch leads to the same page in the other language, on desktop and in the mobile menu
  {
    const context = await contextFor(browser, {});
    const page = await context.newPage();
    await page.goto(base + '/about/', { waitUntil: 'networkidle' });
    await page.click('.lang-switch');
    await page.waitForURL('**/tr/hakkinda/');
    const tr = await page.evaluate(() => ({ lang: document.documentElement.lang, nav: document.querySelector('.site-nav a[aria-current="page"]')?.textContent, cv: document.querySelector('.page-hero .button')?.getAttribute('href') }));
    record(name, 'language switch: About → Hakkında in Turkish', tr.lang === 'tr' && tr.nav === 'Hakkında' && tr.cv === '/cv/Emre-Onur-Kahya-Ozgecmis-TR.pdf', JSON.stringify(tr));
    await page.click('.lang-switch');
    await page.waitForURL('**/about/');
    record(name, 'language switch: back to English', (await page.evaluate(() => document.documentElement.lang)) === 'en');
    for (const cv of ['/cv/Emre-Onur-Kahya-CV-EN.pdf', '/cv/Emre-Onur-Kahya-Ozgecmis-TR.pdf']) {
      const response = await page.request.get(base + cv);
      record(name, `CV served: ${cv}`, response.status() === 200 && (response.headers()['content-type'] ?? '').includes('pdf') && (await response.body()).subarray(0, 5).toString() === '%PDF-');
    }
    await page.goto(base + '/tr/', { waitUntil: 'networkidle' });
    const ready = await page.waitForFunction(() => document.documentElement.classList.contains('webgl-ready') || document.documentElement.classList.contains('no-webgl'), null, { timeout: 15000 }).then(() => page.evaluate(() => document.documentElement.classList.contains('webgl-ready')));
    if (ready) {
      await scrollToAct(page, 'mechanisms');
      await page.click('[data-scene-action="circuit"]');
      const status = (await page.textContent('#scene-status')) ?? '';
      const pause = (await page.textContent('#motion-toggle')) ?? '';
      record(name, 'Turkish home: scene controls announce in Turkish', /Şematik/.test(status) && /Animasyon/.test(pause), `${status.slice(0, 40)} | ${pause.trim()}`);
    } else record(name, 'Turkish home: scene controls', null, 'no WebGL in this headless engine');
    await context.close();

    const mobile = await contextFor(browser, { width: 375, height: 812, mobile: true });
    const phone = await mobile.newPage();
    await phone.goto(base + '/tr/yayinlar/', { waitUntil: 'networkidle' });
    await phone.click('[data-menu-toggle]');
    await phone.click('.site-nav__lang a');
    await phone.waitForURL('**/publications/');
    record(name, 'mobile menu: language link leads to the English page', (await phone.evaluate(() => document.documentElement.lang)) === 'en');
    await mobile.close();
  }

  // 9 — outreach: other channels are listed, and Instagram links inside clip cards are reachable
  {
    const context = await contextFor(browser, {});
    const page = await context.newPage();
    await page.goto(base + '/tr/bilim-iletisimi/', { waitUntil: 'networkidle' });
    const info = await page.evaluate(() => {
      const links = [...document.querySelectorAll('.video__also a')];
      document.documentElement.style.scrollBehavior = 'auto';
      const reachable = links.filter((a) => { a.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = a.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('a') === a; }).length;
      return { other: document.querySelectorAll('.other-grid .video').length, instagram: links.length, reachable };
    });
    record(name, 'outreach: other channels listed, Instagram links clickable', info.other === 43 && info.instagram === 4 && info.reachable === 4, JSON.stringify(info));
    await context.close();
  }
  await browser.close();
}

await server.close();
const summary = { pass: results.filter((r) => r.status === 'PASS').length, fail: results.filter((r) => r.status === 'FAIL').length, notRun: results.filter((r) => r.status === 'NOT RUN').length };
await writeFile(`${out}/results.json`, JSON.stringify({ summary, results }, null, 2));
console.log(`\nBrowser checks: ${summary.pass} PASS, ${summary.fail} FAIL, ${summary.notRun} NOT RUN`);
if (summary.fail) process.exitCode = 1;
