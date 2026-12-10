const { chromium } = require('/workspace/.tools/pw/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const CHROME =
  '/workspace/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'
const LIB_PATH = [
  '/workspace/.local/chromelibs/usr/lib/x86_64-linux-gnu',
  '/workspace/.local/chromelibs/lib/x86_64-linux-gnu',
  '/workspace/.local/lib',
  '/workspace/.tools/chromium/sysroot_extract/usr/lib/x86_64-linux-gnu',
  '/workspace/.tools/chromium/sysroot_extract/lib/x86_64-linux-gnu',
]
  .filter((p) => fs.existsSync(p))
  .join(':')

;(async () => {
  const browser = await chromium.launch({
    executablePath: CHROME,
    env: { ...process.env, LD_LIBRARY_PATH: LIB_PATH },
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=ko-KR', '--force-color-profile=srgb', '--font-render-hinting=none'],
  })
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await page.goto('file://' + path.resolve(__dirname, 'og.html'), { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)
  const out = path.resolve(__dirname, '../public/og-cover.png')
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1200, height: 630 } })
  await browser.close()
  console.log('og-cover.png', fs.statSync(out).size)
})()
