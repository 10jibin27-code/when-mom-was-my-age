import type { Overlay, OverlayInput, RelationKey } from './types'
import { RELATIONS } from './engine'

export const SITE_URL = 'https://mom.trendtopichub.com'

export function buildShareUrl(overlay: Overlay, base = SITE_URL): string {
  const params = new URLSearchParams()
  params.set('me', String(overlay.input.meBirth))
  params.set('rel', overlay.input.relation)
  params.set('tb', String(overlay.input.targetBirth))
  if (overlay.input.relation === 'other' && overlay.input.targetName) {
    params.set('n', overlay.input.targetName)
  }
  return `${base.replace(/\/$/, '')}/result?${params.toString()}`
}

export function buildShareText(overlay: Overlay, url: string): string {
  return [
    overlay.hook,
    '',
    `그때 1만 원은 지금 ${overlay.stats.find((s) => s.key === 'cpi')?.value.replace('지금 ', '') ?? '—'}`,
    overlay.record.jajangmyeon ? `짜장면 한 그릇 ${overlay.record.jajangmyeon.toLocaleString('ko-KR')}원` : null,
    '',
    `내 가족으로 겹쳐보기 → ${url}`,
  ]
    .filter((line) => line !== null)
    .join('\n')
}

function isRelation(value: string | null): value is RelationKey {
  return !!value && RELATIONS.some((item) => item.key === value)
}

export function parseShareParams(params: URLSearchParams): OverlayInput | null {
  const me = Number(params.get('me'))
  const tb = Number(params.get('tb'))
  const rel = params.get('rel')
  if (!Number.isInteger(me) || !Number.isInteger(tb) || !isRelation(rel)) return null
  const name = params.get('n')?.trim().slice(0, 12) || undefined
  return { meBirth: me, targetBirth: tb, relation: rel, targetName: name }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      area.remove()
      return ok
    } catch {
      return false
    }
  }
}
