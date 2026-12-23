// Chạy: ONLY=hero,ketnoi,hesinhthai (tùy chọn) PW=playwright-core node seq.js <thư mục ra> <giây> <fps> [msedge]
// Chụp chuyển động website BDX thành chuỗi PNG nền trong suốt (thời gian ảo: CSS animation + SVG SMIL + timer JS).
// node seq.js <thư mục ra> <số giây> <fps> [msedge]
const { chromium } = require(process.env.PW || 'playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'seq', DUR = +(process.argv[3] || 5), FPS = +(process.argv[4] || 30), CH = process.argv[5];
(async () => {
  const b = await chromium.launch(CH ? { channel: CH } : {});
  for (const ONLY of (process.env.ONLY ? process.env.ONLY.split(',') : ['hero', 'ketnoi', 'hesinhthai'])) {
  const p = await b.newPage({ viewport: { width: 600, height: 768 }, deviceScaleFactor: 2 });
  await p.clock.install({ time: new Date('2026-12-23T08:00:00') });
  await p.goto('https://bdx.tkstandardtech.com/', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await p.clock.runFor(100);
  await p.waitForLoadState('networkidle').catch(() => {});
  await p.evaluate(() => document.fonts.ready);
  { const now = await p.evaluate(() => Date.now()); await p.clock.pauseAt(new Date(now + 1500)); }
  await p.addStyleTag({ content: `html,body{background:transparent!important}
    .cap-on body *:not(.cap-t):not(.cap-t *){visibility:hidden!important}
    .cap-on .cap-t{visibility:visible!important}` });
  const regions = await p.evaluate(() => {
    const hp = document.querySelector('.hero-panel');
    const cont = document.querySelector('h1').closest('.site-container') || document.querySelector('h1').parentElement;
    cont.setAttribute('data-r', 'hero');
    const fr = document.querySelectorAll('.pf-card');
    fr[0].querySelector('.flex.flex-1.items-center').setAttribute('data-r', 'ketnoi');
    fr[1].querySelector('[class*="aspect-564"]').setAttribute('data-r', 'hesinhthai');
    const R = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; };
    const h1 = document.querySelector('h1');
    const top = h1.offsetTop; // vị trí không tính transform
    let el = h1, y0 = 0; while (el) { y0 += el.offsetTop; el = el.offsetParent; }
    const btn = [...hp.querySelectorAll('a')].filter(a => /KHÁM PHÁ GIẢI PHÁP/.test(a.innerText))[0];
    let e2 = btn, y1 = 0; while (e2) { y1 += e2.offsetTop; e2 = e2.offsetParent; }
    const k = R(fr[0].querySelector('[data-r="ketnoi"]')), h = R(fr[1].querySelector('[data-r="hesinhthai"]'));
    return {
      hero: { x: 0, y: y0 - 50, w: 600, h: (y1 + btn.offsetHeight + 16) - (y0 - 50) },
      ketnoi: { x: k.x - 4, y: k.y - 4, w: k.w + 8, h: k.h + 8 },
      hesinhthai: { x: h.x - 4, y: h.y - 4, w: h.w + 8, h: h.h + 8 }
    };
  });
  console.log(JSON.stringify(regions));
  // khung thời gian ảo
  await p.evaluate(() => {
    window.__seen = new Map(); window.__t = 0;
    window.__step = (t) => {
      window.__t = t;
      for (const a of document.getAnimations()) {
        if (!window.__seen.has(a) || a.playState === 'running') window.__seen.set(a, t);   // mới hoặc vừa được trang chạy lại
        try {
          const el = (t - window.__seen.get(a)) * 1000, tm = a.effect.getComputedTiming();
          if (isFinite(tm.endTime) && el >= tm.endTime) { if (a.playState !== 'finished') a.finish(); }
          else { a.pause(); a.currentTime = Math.max(0, el); }
        } catch (e) {}
      }
      for (const s of document.querySelectorAll('svg')) { try { s.pauseAnimations(); s.setCurrentTime(t); } catch (e) {} }
    };
  });
  fs.mkdirSync(path.join(OUT, ONLY), { recursive: true });
  fs.writeFileSync(path.join(OUT, ONLY + '.json'), JSON.stringify(regions, null, 1));
  // cuộn từng vùng vào khung để observer kích hoạt hiệu ứng, rồi chụp toàn trang theo clip
  const N = Math.round(DUR * FPS);
  await p.waitForTimeout(300);
  await p.evaluate(({ k, y }) => { scrollTo({ top: Math.max(0, y - 150), behavior: 'instant' }); document.querySelector('[data-r="' + k + '"]').classList.add('cap-t'); document.documentElement.classList.add('cap-on'); }, { k: ONLY, y: regions[ONLY].y });
  const SY = await p.evaluate(() => scrollY); console.log('SY', SY, JSON.stringify(regions[ONLY]));
  for (let i = 0; i < N; i++) {
    const t = i / FPS;
    await p.evaluate(t => window.__step(t), t);
    await p.evaluate(t => window.__step(t), t);
    for (const k of [ONLY]) {
      const r = regions[k];
      await p.screenshot({ path: path.join(OUT, k, k + '_' + String(i).padStart(4, '0') + '.png'), omitBackground: true, clip: { x: r.x, y: r.y - SY, width: r.w, height: r.h } });
    }
    await p.clock.runFor(1000 / FPS);
    if (i % 30 === 0) console.log('frame', i, '/', N);
  }
  await p.close();
  }
  await b.close();
})();
