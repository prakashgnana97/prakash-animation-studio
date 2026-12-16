'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const baseURL = process.env.BASE_URL;
const mime = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.css': 'text/css', '.js': 'text/javascript' };
const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const file = pathname === '/' ? path.join(root, 'index.html') : path.resolve(root, '.' + pathname);
    if (!file.startsWith(root + path.sep)) {
      res.writeHead(403).end('Forbidden'); return;
    }
    const data = await fs.readFile(file === root + path.sep ? path.join(root, 'index.html') : file);
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(data);
  } catch {
    res.writeHead(404).end('Not found');
  }
});

(async () => {
  let browser;
  const errors = [];
  try {
    if (!baseURL) {
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(4173, '127.0.0.1', resolve);
      });
    }
    browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
    const page = await browser.newPage({ acceptDownloads: true });
    page.on('pageerror', error => errors.push('pageerror: ' + error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push('console: ' + message.text()); });
    page.on('requestfailed', request => errors.push('requestfailed: ' + request.url() + ' ' + request.failure()?.errorText));

    await page.goto(baseURL || 'http://127.0.0.1:4173/', { waitUntil: 'load' });
    assert.match(await page.title(), /Prakash Animation Studio/);
    assert.equal(await page.locator('#emotions button').count(), 31, 'all 31 expression buttons should render');
    const pixelCount = await page.locator('#stage').evaluate(canvas => {
      const ctx = canvas.getContext('2d');
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let count = 0;
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 0) count++;
      return count;
    });
    assert.ok(pixelCount > 1000, 'character should draw visible pixels on the canvas');

    await page.locator('#emotions').getByRole('button', { name: 'Happy', exact: true }).click();
    assert.equal(await page.locator('#emotions button.active').textContent(), 'Happy');
    await page.locator('#caption').fill('Browser smoke test');
    await page.locator('#background').selectOption('green');
    await page.locator('#motion').selectOption('walk');
    await page.locator('#size').evaluate(el => { el.value = '110'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    assert.equal(await page.locator('#sizeOut').textContent(), '110%');
    await page.locator('#format').selectOption('portrait');
    assert.deepEqual(await page.locator('#stage').evaluate(c => [c.width, c.height]), [720, 1280]);
    await page.locator('#format').selectOption('square');
    assert.deepEqual(await page.locator('#stage').evaluate(c => [c.width, c.height]), [900, 900]);
    await page.locator('#format').selectOption('landscape');
    assert.deepEqual(await page.locator('#stage').evaluate(c => [c.width, c.height]), [1280, 720]);

    await page.locator('#sceneName').fill('Opening');
    await page.locator('#sceneDuration').evaluate(el => { el.value = '1'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.locator('#addScene').click();
    assert.equal(await page.locator('#sceneTabs button').count(), 2, 'add scene should append a scene');
    await page.locator('#sceneName').fill('Closing');
    await page.locator('#caption').fill('The end');
    await page.locator('#emotions').getByRole('button', { name: 'Sad', exact: true }).click();
    await page.locator('#sceneTabs button', { hasText: 'Opening' }).click();
    assert.equal(await page.locator('#sceneName').inputValue(), 'Opening');
    await page.locator('#sceneTabs button', { hasText: 'Closing' }).click();
    assert.equal(await page.locator('#caption').inputValue(), 'The end');
    assert.equal(await page.locator('#emotions button.active').textContent(), 'Sad');
    await page.locator('#duplicateScene').click();
    assert.equal(await page.locator('#sceneTabs button').count(), 3, 'duplicate should create a third scene');
    assert.equal(await page.locator('#sceneName').inputValue(), 'Closing copy');
    await page.locator('#deleteScene').click();
    assert.equal(await page.locator('#sceneTabs button').count(), 2, 'deleting the selected duplicate should leave two scenes');

    const projectDownloadPromise = page.waitForEvent('download');
    await page.locator('#saveProject').click();
    const projectDownload = await projectDownloadPromise;
    const projectPath = path.join('/tmp', projectDownload.suggestedFilename());
    await projectDownload.saveAs(projectPath);
    const projectBuffer = await fs.readFile(projectPath);
    const parsedProject = JSON.parse(projectBuffer.toString('utf8'));
    assert.equal(parsedProject.format, 'prakash-animation-project');
    assert.equal(parsedProject.scenes.length, 2);
    await page.locator('#loadProject').setInputFiles({
      name: 'smoke-test-project.json',
      mimeType: 'application/json',
      buffer: projectBuffer
    });
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('Project loaded successfully'));
    assert.equal(await page.locator('#sceneTabs button').count(), 2);

    const pngDownloadPromise = page.waitForEvent('download');
    await page.locator('#png').click();
    const pngDownload = await pngDownloadPromise;
    const pngPath = path.join('/tmp', pngDownload.suggestedFilename());
    await pngDownload.saveAs(pngPath);
    assert.ok((await fs.stat(pngPath)).size > 1000, 'PNG export should produce a non-empty file');

    const webmPromise = page.waitForEvent('download', { timeout: 20000 });
    await page.locator('#record').click();
    const webm = await webmPromise;
    const webmPath = path.join('/tmp', webm.suggestedFilename());
    await webm.saveAs(webmPath);
    assert.ok((await fs.stat(webmPath)).size > 1000, 'WebM recording should produce a non-empty file');

    const storyboardPromise = page.waitForEvent('download', { timeout: 20000 });
    await page.locator('#recordStoryboard').click();
    const storyboard = await storyboardPromise;
    const storyboardPath = path.join('/tmp', storyboard.suggestedFilename());
    await storyboard.saveAs(storyboardPath);
    assert.ok((await fs.stat(storyboardPath)).size > 1000, 'storyboard recording should produce a non-empty WebM');

    await page.locator('#deleteScene').click();
    assert.equal(await page.locator('#sceneTabs button').count(), 1, 'delete should keep a valid active scene');
    await page.locator('#deleteScene').click();
    assert.equal(await page.locator('#sceneTabs button').count(), 1, 'the last scene must not be deletable');

    await page.keyboard.press('Space');
    assert.equal(await page.locator('#status').textContent(), 'Paused.');
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#status').textContent(), 'Playing.');
    
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(100);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(overflow, false, 'mobile layout should not overflow horizontally');

    assert.deepEqual(errors, [], 'browser should not emit page errors, console errors or failed requests');
    console.log('PASS: initial render, 31 emotions, motion/settings, aspect ratios, storyboard CRUD, project import/export, PNG export, WebM export, full-storyboard WebM, keyboard controls, mobile layout, and no browser runtime errors.');
  } catch (error) {
    console.error('BROWSER TEST FAILURE:', error);
    if (errors.length) console.error('BROWSER ERRORS:', errors);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    if (server.listening) await new Promise(resolve => server.close(resolve));
  }
})();
