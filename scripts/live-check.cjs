const { chromium } = require('/workspace/.tools/pw/node_modules/playwright-core')
const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')

const PORT = 4191
const BASE = (process.env.LIVE_BASE || `http://127.0.0.1:${PORT}`).replace(/\/$/, '')
const OUT = path.resolve(__dirname, '../screenshots-live')
fs.mkdirSync(OUT, { recursive: true })

const NODE_BIN = '/workspace/.tools/node-v22.14.0-linux-x64/bin'
const CHROME =
  '/workspace/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'
const LIB_PATH = [
  '/workspace/.local/chromelibs/usr/lib/x86_64-linux-gnu',
  '/workspace/.local/chromelibs/lib/x86_64-linux-gnu',
  '/workspace/.local/lib',
  '/workspace/.tools/chromium/sysroot_extract/usr/lib/x86_64-linux-gnu',
  '/workspace/.tools/chromium/sysroot_extract/lib/x86_64-linux-gnu',
].join(':')

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function pngSize(file) {
  const buf = fs.readFileSync(file)
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

async function waitForServer(url, timeout = 40000) {
  const started = Date.now()
  while (Date.now() - started < timeout) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      /* retry */
    }
    await sleep(350)
  }
  throw new Error('preview server did not start')
}

async function overflowInfo(page) {
  return page.evaluate(() => {
    const doc = document.documentElement
    const width = window.innerWidth
    const offenders = []
    document.querySelectorAll('body *').forEach((el) => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0 && rect.right > width + 1) {
        offenders.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.className || '').toString().slice(0, 60),
          right: Math.round(rect.right),
        })
      }
    })
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: width,
      overflowPx: Math.max(0, doc.scrollWidth - width),
      offenders: offenders.slice(0, 5),
    }
  })
}


async function dismissAdOverlay(page) {
  // 실서비스에는 애드센스 자동광고(adintent 등)가 끼어들 수 있어 카드 조작 전에 닫는다.
  for (let i = 0; i < 3; i += 1) {
    const closeBtn = page.locator('text=/^Close$/').first()
    if (await closeBtn.isVisible().catch(() => false)) {
      await closeBtn.click({ timeout: 3000 }).catch(() => {})
      await page.waitForTimeout(300)
      continue
    }
    const adFrame = page.locator('iframe[src*="googleads"], iframe[id*="aswift"]').first()
    if (await adFrame.isVisible().catch(() => false)) {
      await page.keyboard.press('Escape').catch(() => {})
      await page.waitForTimeout(300)
      continue
    }
    break
  }
}

async function downloadStory(page, label, tag) {
  await dismissAdOverlay(page)
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    page.getByRole('button', { name: '9:16 카드 저장' }).click(),
  ])
  const target = path.join(OUT, `${label}-${tag}-${download.suggestedFilename()}`)
  await download.saveAs(target)
  return { file: target, size: fs.statSync(target).size, png: pngSize(target) }
}

async function runFlow({ label, viewport, isMobile, report }) {
  const browser = report.browser
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    locale: 'ko-KR',
    isMobile,
    hasTouch: isMobile,
    acceptDownloads: true,
  })
  const page = await context.newPage()
  page.setDefaultTimeout(20000)
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 220))
  })
  page.on('pageerror', (err) => errors.push('PAGEERROR ' + err.message.slice(0, 220)))

  const flow = {}

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  await page.screenshot({ path: path.join(OUT, `${label}-01-home.png`), fullPage: false })
  await page.screenshot({ path: path.join(OUT, `${label}-01b-home-full.png`), fullPage: true })
  flow.homeOverflow = await overflowInfo(page)
  flow.homePreviewCard = await page.evaluate(() => {
    const img = document.getElementById('home-card-preview')
    return img ? { src: (img.getAttribute('src') || '').slice(0, 22), natural: img.naturalWidth } : null
  })

  // 입력 → 결과
  const meInput = page.locator('#me-birth')
  await meInput.fill('1995')
  await page.waitForTimeout(120)
  await page.locator('#target-birth').fill('1968')
  await page.waitForTimeout(120)
  flow.previewText = (await page.locator('text=미리보기').first().locator('..').innerText()).replace(/\n/g, ' | ')

  await page.getByRole('button', { name: '겹쳐보기' }).click()
  await page.waitForURL(/\/result\?/, { timeout: 15000 })
  await page.waitForTimeout(900)
  flow.resultUrl = page.url()
  flow.hook = await page
    .locator('main section')
    .first()
    .innerText()
    .then((t) => t.split('\n').slice(0, 5).join(' | '))
  await page.screenshot({ path: path.join(OUT, `${label}-02-result-top.png`), fullPage: false })
  await page.screenshot({ path: path.join(OUT, `${label}-02b-result-full.png`), fullPage: true })
  flow.resultOverflow = await overflowInfo(page)

  await dismissAdOverlay(page)
  // 카드 스튜디오
  await dismissAdOverlay(page)
  await page.locator('text=카드로 저장하기').scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  await page.screenshot({ path: path.join(OUT, `${label}-03-card-studio.png`), fullPage: false })
  flow.cardPreviewLoaded = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')]
    const card = imgs.find((img) => (img.src || '').startsWith('data:image/png'))
    return card ? { natural: `${card.naturalWidth}x${card.naturalHeight}` } : null
  })

  // 9:16 PNG 다운로드
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    page.getByRole('button', { name: '9:16 카드 저장' }).click(),
  ])
  const downloadName = download.suggestedFilename()
  const savedPath = path.join(OUT, `${label}-card-${downloadName}`)
  await download.saveAs(savedPath)
  flow.download = { name: downloadName, size: fs.statSync(savedPath).size, savedPath }
  flow.downloadPng = pngSize(savedPath)

  // 1:1 전환 후 다운로드
  await page.getByRole('button', { name: '1:1', exact: true }).click()
  await page.waitForTimeout(400)
  const [download2] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    page.getByRole('button', { name: '1:1 카드 저장' }).click(),
  ])
  const savedPath2 = path.join(OUT, `${label}-card-${download2.suggestedFilename()}`)
  await download2.saveAs(savedPath2)
  flow.downloadSquare = { name: download2.suggestedFilename(), size: fs.statSync(savedPath2).size }
  flow.downloadSquarePng = pngSize(savedPath2)
  await page.screenshot({ path: path.join(OUT, `${label}-04-card-1x1.png`), fullPage: false })

  // 공유 링크로 재진입 (같은 값 재계산)
  await page.goto(`${BASE}/result?me=1995&rel=mom&tb=1968`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  flow.shareReentryHook = await page.locator('section').nth(1).innerText().then((t) => t.split('\n').slice(1, 3).join(' | '))

  // 다른 가족으로 (할머니)
  await page.getByRole('link', { name: /할머니/ }).first().click()
  await page.waitForTimeout(700)
  flow.grandmaUrl = page.url()
  flow.grandmaHook = await page.locator('main section').first().innerText().then((t) => t.split('\n').slice(0, 5).join(' | '))
  await page.screenshot({ path: path.join(OUT, `${label}-05-grandma.png`), fullPage: false })
  await dismissAdOverlay(page)
  await page.locator('text=카드로 저장하기').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  flow.grandmaCard = await downloadStory(page, label, 'grandma')
  flow.grandmaOverflow = await overflowInfo(page)

  // 어린 상대(동생) 케이스
  await page.goto(`${BASE}/result?me=1995&rel=other&tb=1998&n=%EB%8F%99%EC%83%9D`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  flow.youngerHook = await page.locator('main section').first().innerText().then((t) => t.split('\n').slice(0, 5).join(' | '))
  await page.screenshot({ path: path.join(OUT, `${label}-06-younger.png`), fullPage: false })
  await dismissAdOverlay(page)
  await page.locator('text=카드로 저장하기').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  flow.youngerCard = await downloadStory(page, label, 'younger')

  // 자료 없는 경우
  await page.goto(`${BASE}/result?me=2020&rel=grandma&tb=1940`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  flow.noData = await page.locator('main').innerText().then((t) => t.slice(0, 90).replace(/\n/g, ' | '))
  await page.screenshot({ path: path.join(OUT, `${label}-07-nodata.png`), fullPage: false })

  // 데이터 페이지
  await page.goto(`${BASE}/about`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  await page.screenshot({ path: path.join(OUT, `${label}-08-about.png`), fullPage: false })
  flow.aboutOverflow = await overflowInfo(page)

  flow.consoleErrors = errors
  await context.close()
  return flow
}

;(async () => {
  const server = { kill() {} }

  const report = { browser: null, flows: {}, checks: {} }
  try {
    report.browser = await chromium.launch({
      executablePath: CHROME,
      env: { ...process.env, LD_LIBRARY_PATH: LIB_PATH },
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=ko-KR', '--force-color-profile=srgb', '--hide-scrollbars'],
    })

    report.flows.desktop = await runFlow({
      label: 'desktop',
      viewport: { width: 1280, height: 800 },
      isMobile: false,
      report,
    })
    report.flows.mobile = await runFlow({
      label: 'mobile',
      viewport: { width: 390, height: 844 },
      isMobile: true,
      report,
    })

    const allErrors = [
      ...report.flows.desktop.consoleErrors.map((e) => `desktop: ${e}`),
      ...report.flows.mobile.consoleErrors.map((e) => `mobile: ${e}`),
    ]
    report.checks = {
      consoleErrors: allErrors,
      consoleErrorCount: allErrors.length,
      mobileOverflow: report.flows.mobile.resultOverflow,
      desktopOverflow: report.flows.desktop.resultOverflow,
      storyCard: report.flows.desktop.downloadPng,
      squareCard: report.flows.desktop.downloadSquarePng,
    }
  } catch (error) {
    report.error = String(error && error.stack ? error.stack : error)
  } finally {
    if (report.browser) await report.browser.close()
    server.kill('SIGTERM')
  }

  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
})()
