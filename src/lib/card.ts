import type { Overlay } from './types'
import { countShort, won } from './format'
import { CPI_NOW_LABEL } from './years'

export type CardRatio = 'story' | 'square'

const W = 1080
const H: Record<CardRatio, number> = { story: 1920, square: 1080 }

const INK = '#2b2119'
const CORAL = '#c2452a'
const GREEN = '#1e5c4a'
const MUTED = '#8a7359'
const PAPER = '#fdf6e9'
const PAPER_2 = '#f6e7cf'

let fontsPromise: Promise<void> | null = null

export function ensureCardFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return Promise.resolve()
  if (fontsPromise) return fontsPromise
  fontsPromise = (async () => {
    const loads = ['400 40px Pretendard', '700 40px Pretendard', '900 40px Pretendard'].map((font) =>
      document.fonts.load(font).catch(() => [] as FontFace[]),
    )
    try {
      await Promise.all(loads)
      await document.fonts.ready
    } catch {
      /* 시스템 폰트로 계속 */
    }
  })()
  return fontsPromise
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** 공백 기준으로 줄바꿈하되, 한 단어가 폭을 넘으면 글자 단위로 자른다. */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  const pushChars = (word: string) => {
    let chunk = ''
    for (const char of word) {
      if (ctx.measureText(chunk + char).width > maxWidth && chunk) {
        lines.push(chunk)
        chunk = char
      } else {
        chunk += char
      }
    }
    return chunk
  }
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width <= maxWidth) {
      line = next
      continue
    }
    if (line) lines.push(line)
    line = ctx.measureText(word).width > maxWidth ? pushChars(word) : word
  }
  if (line) lines.push(line)
  return lines
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  sizes: number[],
  weight = 900,
): { lines: string[]; size: number } {
  for (const size of sizes) {
    ctx.font = `${weight} ${size}px Pretendard`
    const lines = wrapLines(ctx, text, maxWidth)
    if (lines.length <= maxLines) return { lines, size }
  }
  const size = sizes[sizes.length - 1]
  ctx.font = `${weight} ${size}px Pretendard`
  return { lines: wrapLines(ctx, text, maxWidth).slice(0, maxLines), size }
}

function paper(ctx: CanvasRenderingContext2D, ratio: CardRatio) {
  const h = H[ratio]
  const base = ctx.createLinearGradient(0, 0, W * 0.7, h)
  base.addColorStop(0, PAPER)
  base.addColorStop(0.55, '#fbf1e0')
  base.addColorStop(1, PAPER_2)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, W, h)

  const glow = (x: number, y: number, r: number, color: string, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(253,246,233,0)')
    ctx.globalAlpha = alpha
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, h)
    ctx.globalAlpha = 1
  }
  glow(W * 0.95, h * 0.08, W * 0.85, '#f3c9a0', 0.55)
  glow(W * 0.05, h * 0.9, W * 0.8, '#c9dcc4', 0.4)

  // 모눈종이 느낌의 아주 옅은 격자
  ctx.strokeStyle = 'rgba(43,33,25,0.045)'
  ctx.lineWidth = 1.4
  for (let x = 0; x <= W; x += 60) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = 0; y <= h; y += 60) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }
}

function brand(ctx: CanvasRenderingContext2D, y: number) {
  ctx.textAlign = 'left'
  ctx.fillStyle = CORAL
  ctx.font = '900 30px Pretendard'
  ctx.fillText('엄마가 내 나이였을 때', 84, y)
  ctx.textAlign = 'right'
  ctx.fillStyle = 'rgba(138,115,89,0.85)'
  ctx.font = '700 22px Pretendard'
  ctx.fillText('mom.trendtopichub.com', W - 84, y)
  ctx.textAlign = 'left'
}

function statBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  value: string,
  sub: string,
  emphasize = false,
) {
  roundRect(ctx, x, y, w, h, 22)
  ctx.fillStyle = emphasize ? 'rgba(194,69,42,0.09)' : 'rgba(255,255,255,0.62)'
  ctx.fill()
  ctx.strokeStyle = emphasize ? 'rgba(194,69,42,0.32)' : 'rgba(43,33,25,0.12)'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.fillStyle = MUTED
  ctx.font = '700 22px Pretendard'
  ctx.fillText(label, x + 24, y + 40)

  ctx.fillStyle = emphasize ? CORAL : INK
  ctx.font = `900 ${emphasize ? 46 : 38}px Pretendard`
  ctx.fillText(value, x + 24, y + (emphasize ? 96 : 88))

  if (sub) {
    ctx.fillStyle = 'rgba(138,115,89,0.9)'
    ctx.font = '400 18px Pretendard'
    ctx.fillText(sub, x + 24, y + h - 18)
  }
}

export function drawCard(ctx: CanvasRenderingContext2D, overlay: Overlay, ratio: CardRatio) {
  paper(ctx, ratio)
  const cpi = overlay.stats.find((s) => s.key === 'cpi')
  const jajang = overlay.stats.find((s) => s.key === 'jajang')
  const bus = overlay.stats.find((s) => s.key === 'bus')
  const minWage = overlay.stats.find((s) => s.key === 'minWage')
  const births = overlay.stats.find((s) => s.key === 'births')
  const ageLine =
    overlay.mode === 'target'
      ? `${overlay.targetLabel}의 ${overlay.myAgeNow}살`
      : overlay.mode === 'same'
        ? `동갑인 우리의 ${overlay.myAgeNow}살`
        : `내가 ${overlay.targetAgeNow}살이던 해`

  if (ratio === 'story') {
    brand(ctx, 112)

    ctx.fillStyle = MUTED
    ctx.font = '700 30px Pretendard'
    ctx.fillText('그해, 겹쳐본 나이', 84, 220)

    ctx.save()
    ctx.fillStyle = CORAL
    ctx.font = '900 230px Pretendard'
    ctx.fillText(String(overlay.year), 72, 452)
    ctx.restore()

    ctx.fillStyle = GREEN
    ctx.font = '900 44px Pretendard'
    ctx.fillText(ageLine, 88, 520)

    const hook = fitText(ctx, overlay.hook, W - 168, 4, [56, 50, 46, 42])
    ctx.fillStyle = INK
    hook.lines.forEach((line, i) => {
      ctx.font = `900 ${hook.size}px Pretendard`
      ctx.fillText(line, 84, 610 + i * (hook.size * 1.34))
    })

    const hookBottom = 610 + hook.lines.length * (hook.size * 1.34)
    let contentBottom = hookBottom

    // 훅이 짧으면 구매력 한 줄을 여백에 끼워 넣는다(카드가 비어 보이지 않게).
    const purchaseLine = overlay.insights.find((line) => line.includes('짜장면') || line.includes('버스'))
    if (hook.lines.length <= 2 && purchaseLine) {
      const noteY = hookBottom + 58
      ctx.fillStyle = 'rgba(30,92,74,0.55)'
      ctx.fillRect(84, noteY - 24, 4, 56)
      ctx.fillStyle = GREEN
      const note = fitText(ctx, purchaseLine, W - 210, 2, [27, 24], 700)
      note.lines.forEach((line, i) => {
        ctx.font = `700 ${note.size}px Pretendard`
        ctx.fillText(line, 106, noteY + i * (note.size * 1.35))
      })
      contentBottom = noteY + (note.lines.length - 1) * (note.size * 1.35) + 16
    }

    const top = Math.max(contentBottom + 44, 860)

    ctx.strokeStyle = 'rgba(43,33,25,0.16)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(84, top)
    ctx.lineTo(W - 84, top)
    ctx.stroke()

    if (cpi) {
      ctx.fillStyle = MUTED
      ctx.font = '700 26px Pretendard'
      ctx.fillText('그때 1만 원은', 84, top + 58)
      ctx.fillStyle = CORAL
      ctx.font = '900 64px Pretendard'
      ctx.fillText(cpi.value.replace('지금 ', ''), 84, top + 132)
      ctx.fillStyle = 'rgba(138,115,89,0.9)'
      ctx.font = '400 22px Pretendard'
      ctx.fillText('소비자물가지수로 환산한 오늘의 값', 84, top + 170)
    }

    const gridTop = top + 204
    const gridW = (W - 168 - 26) / 2
    const pairs: Array<[string, string, string]> = []
    if (jajang) pairs.push([jajang.label, jajang.value, jajang.sub ?? ''])
    if (bus) pairs.push([bus.label, bus.value, bus.sub ?? ''])
    if (minWage) pairs.push([minWage.label, minWage.value, minWage.sub ?? ''])
    if (births) pairs.push([births.label, births.value, births.sub ?? ''])

    pairs.slice(0, 4).forEach((item, i) => {
      const col = i % 2
      const row = Math.floor(i / 2)
      statBlock(ctx, 84 + col * (gridW + 26), gridTop + row * 182, gridW, 160, item[0], item[1], item[2])
    })

    const rows = Math.ceil(Math.min(pairs.length, 4) / 2)
    const eventTop = gridTop + rows * 182 + 22
    const eventText = overlay.event ?? overlay.insights[0] ?? ''
    const eventLines = fitText(ctx, eventText, W - 224, 2, [34, 30, 27], 700)
    const eventH = 112 + eventLines.lines.length * 36

    ctx.fillStyle = 'rgba(30,92,74,0.09)'
    roundRect(ctx, 84, eventTop, W - 168, eventH, 22)
    ctx.fill()
    ctx.fillStyle = GREEN
    ctx.font = '700 23px Pretendard'
    ctx.fillText(`${overlay.year}년, 이런 일이 있었어`, 112, eventTop + 44)
    ctx.fillStyle = INK
    eventLines.lines.forEach((line, i) => {
      ctx.font = `700 ${eventLines.size}px Pretendard`
      ctx.fillText(line, 112, eventTop + 88 + i * 36)
    })

    // 통계가 적어 카드 아래가 비면 '그때 → 지금' 비교를 채워 넣는다.
    const eventBottom = eventTop + eventH
    const bottom = Math.max(eventBottom + 46, 1688)
    const spare = bottom - 46 - (eventBottom + 26)
    if (spare >= 170 && overlay.compare.length > 0) {
      const boxTop = eventBottom + 26
      const ordered = [...overlay.compare].sort((a, b) => (a.key === 'births' ? 1 : 0) - (b.key === 'births' ? 1 : 0))
      const rowsToDraw = ordered.slice(0, 3)
      ctx.fillStyle = 'rgba(43,33,25,0.055)'
      roundRect(ctx, 84, boxTop, W - 168, spare - 8, 20)
      ctx.fill()
      ctx.fillStyle = MUTED
      ctx.font = '700 22px Pretendard'
      ctx.fillText('그때 → 지금', 112, boxTop + 38)
      rowsToDraw.forEach((row, i) => {
        const y = boxTop + 84 + i * 56
        ctx.fillStyle = 'rgba(43,33,25,0.6)'
        ctx.font = '700 24px Pretendard'
        ctx.fillText(row.label, 112, y)
        ctx.textAlign = 'right'
        ctx.fillStyle = 'rgba(43,33,25,0.88)'
        ctx.font = '900 26px Pretendard'
        ctx.fillText(`${row.then} → ${row.now}`, W - 112, y)
        ctx.fillStyle = CORAL
        ctx.font = '700 19px Pretendard'
        ctx.fillText(row.note, W - 112, y + 24)
        ctx.textAlign = 'left'
      })
    }
    ctx.fillStyle = 'rgba(43,33,25,0.72)'
    ctx.font = '700 29px Pretendard'
    ctx.fillText(overlay.footnote, 84, bottom)

    ctx.fillStyle = MUTED
    ctx.font = '400 25px Pretendard'
    ctx.fillText(overlay.seasonLine, 84, bottom + 40)

    ctx.fillStyle = INK
    ctx.font = '900 38px Pretendard'
    ctx.fillText('내 가족으로 겹쳐보기', 84, bottom + 108)
    ctx.fillStyle = CORAL
    ctx.font = '900 32px Pretendard'
    ctx.fillText('mom.trendtopichub.com', 462, bottom + 108)

    if (bottom + 152 <= 1892) {
      ctx.fillStyle = 'rgba(138,115,89,0.75)'
      ctx.font = '400 20px Pretendard'
      ctx.fillText(`공식 통계 기반 · 서버 저장 없음 · 오늘 기준 ${CPI_NOW_LABEL} 물가`, 84, bottom + 152)
    }
  } else {
    brand(ctx, 96)

    ctx.fillStyle = MUTED
    ctx.font = '700 24px Pretendard'
    ctx.fillText(ageLine, 72, 186)

    ctx.save()
    ctx.fillStyle = CORAL
    ctx.font = '900 168px Pretendard'
    ctx.fillText(String(overlay.year), 60, 340)
    ctx.restore()

    const hook = fitText(ctx, overlay.hook, W - 144, 3, [42, 38, 34])
    ctx.fillStyle = INK
    hook.lines.forEach((line, i) => {
      ctx.font = `900 ${hook.size}px Pretendard`
      ctx.fillText(line, 72, 420 + i * (hook.size * 1.32))
    })

    const hookBottom = 420 + hook.lines.length * (hook.size * 1.32)
    const top = Math.max(hookBottom + 22, 588)

    if (cpi) {
      ctx.fillStyle = MUTED
      ctx.font = '700 21px Pretendard'
      ctx.fillText('그때 1만 원은', 72, top + 6)
      ctx.fillStyle = CORAL
      ctx.font = '900 44px Pretendard'
      ctx.fillText(cpi.value.replace('지금 ', ''), 72, top + 62)
    }

    const cells: Array<[string, string]> = []
    if (jajang) cells.push([jajang.label, jajang.value])
    if (bus) cells.push([bus.label, bus.value])
    if (minWage) cells.push([minWage.label, minWage.value])
    if (births) cells.push([births.label, births.value])

    const cellW = (W - 144 - 18 * 3) / 4
    cells.slice(0, 4).forEach((item, i) => {
      const x = 72 + i * (cellW + 18)
      roundRect(ctx, x, top + 88, cellW, 104, 18)
      ctx.fillStyle = 'rgba(255,255,255,0.6)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(43,33,25,0.12)'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = MUTED
      ctx.font = '700 16px Pretendard'
      ctx.fillText(item[0], x + 16, top + 120)
      ctx.fillStyle = INK
      ctx.font = `900 ${item[1].length > 9 ? 21 : 26}px Pretendard`
      ctx.fillText(item[1], x + 16, top + 162)
    })

    ctx.fillStyle = GREEN
    ctx.font = '700 24px Pretendard'
    const eventText = overlay.event ?? overlay.insights[0] ?? ''
    const eventLines = fitText(ctx, `${overlay.year}년 · ${eventText}`, W - 144, 1, [24, 21], 700)
    ctx.fillText(eventLines.lines[0] ?? '', 72, top + 246)

    if (overlay.insights[0]) {
      const line = fitText(ctx, overlay.insights[0], W - 144, 1, [22, 20], 700)
      ctx.fillStyle = GREEN
      ctx.font = `700 ${line.size}px Pretendard`
      ctx.fillText(line.lines[0] ?? '', 72, top + 282)
    }

    ctx.fillStyle = 'rgba(43,33,25,0.72)'
    ctx.font = '700 24px Pretendard'
    ctx.fillText(overlay.footnote, 72, 940)

    ctx.fillStyle = MUTED
    ctx.font = '400 20px Pretendard'
    ctx.fillText(overlay.seasonLine, 72, 974)

    ctx.fillStyle = CORAL
    ctx.font = '900 26px Pretendard'
    ctx.fillText('mom.trendtopichub.com', 72, 1022)
    ctx.textAlign = 'right'
    ctx.fillStyle = 'rgba(138,115,89,0.8)'
    ctx.font = '400 18px Pretendard'
    ctx.fillText('내 가족으로 겹쳐보기', W - 72, 1022)
    ctx.textAlign = 'left'
  }
}

export function cardFileName(overlay: Overlay, ratio: CardRatio): string {
  const who = overlay.targetLabel.replace(/\s+/g, '')
  return `겹쳐보기-${who}-${overlay.year}-${ratio === 'story' ? '9x16' : '1x1'}.png`
}

export function renderCardCanvas(overlay: Overlay, ratio: CardRatio): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H[ratio]
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas-unavailable')
  drawCard(ctx, overlay, ratio)
  return canvas
}

export async function renderCardBlob(overlay: Overlay, ratio: CardRatio): Promise<Blob> {
  await ensureCardFonts()
  const canvas = renderCardCanvas(overlay, ratio)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((value) => resolve(value), 'image/png'))
  if (!blob) throw new Error('png-encode-failed')
  return blob
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export async function saveCard(overlay: Overlay, ratio: CardRatio): Promise<void> {
  const blob = await renderCardBlob(overlay, ratio)
  downloadBlob(blob, cardFileName(overlay, ratio))
}

export async function shareCard(
  overlay: Overlay,
  ratio: CardRatio,
  shareUrl: string,
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob = await renderCardBlob(overlay, ratio)
  const file = new File([blob], cardFileName(overlay, ratio), { type: 'image/png' })
  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean
    share?: (data?: ShareData) => Promise<void>
  }
  if (nav.canShare?.({ files: [file] }) && nav.share) {
    try {
      await nav.share({
        files: [file],
        title: `${overlay.targetLabel}가 내 나이였을 때`,
        text: `${overlay.hook}\n${shareUrl}`,
      })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
      downloadBlob(blob, cardFileName(overlay, ratio))
      return 'downloaded'
    }
  }
  downloadBlob(blob, cardFileName(overlay, ratio))
  return 'downloaded'
}

/** 결과를 한 줄 요약 (공유 텍스트·복사 버튼용) */
export function summaryLine(overlay: Overlay): string {
  const cpiValue = overlay.stats.find((s) => s.key === 'cpi')
  const jajang = overlay.record.jajangmyeon
  const parts = [`${overlay.year}년 ${overlay.targetLabel} ${overlay.myAgeNow}살`]
  if (cpiValue) parts.push(`1만 원 → ${cpiValue.value.replace('지금 ', '')}`)
  if (jajang) parts.push(`짜장면 ${won(jajang)}`)
  if (overlay.record.births) parts.push(`출생아 ${countShort(overlay.record.births)}`)
  return parts.join(' · ')
}
