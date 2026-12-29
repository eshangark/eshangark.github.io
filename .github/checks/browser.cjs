// CI only. The deployed portfolio has no npm dependencies.
const assert = require('node:assert/strict');
const engine = require('playwright')[process.argv[2]];
const baseURL = 'http://127.0.0.1:4173';
(async () => {
  const browser = await engine.launch();
  try {
    const errors = [];
    async function openPage(path) {
      const page = await browser.newPage({baseURL, reducedMotion:'reduce'});
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if(r.status() >= 400) errors.push(r.url()); });
      page.setDefaultTimeout(8000);
      await page.goto(path, {timeout:45000});
      return page;
    }
    let page = await openPage('/');
    for (const width of [320,390,521,768,1440]) {
      await page.setViewportSize({width,height:820});
      // The landscape updates its full-width layers in a ResizeObserver.
      await page.waitForFunction(w => {
        const root = document.documentElement;
        return innerWidth === w && root.style.getPropertyValue('--scene-width') === root.clientWidth+'px';
      }, width);
      for (const theme of ['snow','dark']) {
        await page.locator('[data-theme-choice="'+theme+'"]').click();
        for (const section of ['projects','experience','education','resume','contact','about']) {
          await page.locator('.navigation a[href="#'+section+'"]').press('Enter');
          await page.locator('#'+section).waitFor({state:'visible'});
          const overflow = await page.evaluate(() => {
            const total = document.documentElement.scrollWidth;
            if (total <= innerWidth + 1) return null;
            const edges = [...document.querySelectorAll('body *')]
              .map(el => [el.localName, el.id, el.getAttribute('class'), Math.round(el.getBoundingClientRect().right)])
              .filter(row => row[3] > innerWidth + 1).slice(0, 12);
            return {total, edges};
          });
          assert(!overflow, theme+' '+section+' overflow at '+width+' '+JSON.stringify(overflow));
        }
      }
    }
    await page.locator('.header-links a[href="#projects"]').press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'projects');
    await page.goBack();
    await page.locator('#about').waitFor({state:'visible'});
    await page.goForward();
    await page.locator('#projects').waitFor({state:'visible'});
    await page.close();
    page = await openPage('/campsite/');
    await page.locator('#tent').press('Enter');
    await page.locator('.chess').click();
    const square = page.locator('#squares button[tabindex="0"]');
    assert.equal(await square.count(),1);
    await square.focus();
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.evaluate(()=>Array.from(document.querySelectorAll('#squares button')).indexOf(document.activeElement)%8),1);
    await page.close();
    // A scaled iframe must not force its WebKit container to desktop width.
    page = await browser.newPage({baseURL, viewport:{width:390,height:844},
      hasTouch:true, reducedMotion:'reduce'});
    await page.goto('/campsite/');
    await page.locator('#tent').tap();
    const laptop = page.frameLocator('.screen iframe');
    await laptop.locator('#name').waitFor();
    async function checkScreen() {
      await page.waitForFunction(() => {
        const screen = document.querySelector('.screen').getBoundingClientRect();
        const frame = document.querySelector('.screen iframe').getBoundingClientRect();
        return screen.width > 0 && screen.left >= 0 && screen.right <= innerWidth &&
          Math.abs(screen.height - screen.width * .625) < 1 &&
          Math.abs(frame.width - screen.width) < 1 && Math.abs(frame.height - screen.height) < 1;
      }, null, {timeout:5000});
    }
    await checkScreen();
    await page.locator('.computer').tap();
    await checkScreen();
    const originalName = await laptop.locator('#name').elementHandle();
    for (const [width,height] of [[390,710],[844,390],[390,844]]) {
      await page.setViewportSize({width,height});
      await checkScreen();
    }
    await page.locator('.zoom .back').tap();
    await checkScreen();
    await page.locator('.computer').tap();
    await checkScreen();
    assert(await originalName.evaluate(node => node.isConnected));
    await page.close();
    page = await openPage('/map/#journal');
    await page.locator('#journal').waitFor({state:'visible'});
    await page.close();
    page = await openPage('/summit/');
    await page.locator('#scope').click();
    await page.keyboard.press('Escape');
    await page.locator('#scope').waitFor({state:'visible'});
    const staticPage = await browser.newPage({baseURL, javaScriptEnabled:false});
    await staticPage.goto('/#projects');
    assert.equal(await staticPage.locator('.panel:visible').count(),6);
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
