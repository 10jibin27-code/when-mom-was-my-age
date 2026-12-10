import { describe, expect, it } from 'vitest'
import { buildOverlay } from './engine'
import { buildShareText, buildShareUrl, parseShareParams } from './share'
import { cardFileName } from './card'

const overlay = buildOverlay({ meBirth: 1995, targetBirth: 1968, relation: 'mom' })
if (!overlay.ok) throw new Error('fixture failed')

describe('공유 링크', () => {
  it('입력값을 쿼리로 만든다', () => {
    expect(buildShareUrl(overlay)).toBe('https://mom.trendtopichub.com/result?me=1995&rel=mom&tb=1968')
  })

  it('직접 입력 이름은 n 파라미터로 붙인다', () => {
    const custom = buildOverlay({ meBirth: 1995, targetBirth: 1998, relation: 'other', targetName: '동생' })
    if (!custom.ok) throw new Error('fixture failed')
    expect(buildShareUrl(custom)).toContain('n=%EB%8F%99%EC%83%9D')
  })

  it('쿼리를 다시 읽어 같은 입력을 얻는다', () => {
    const url = new URL(buildShareUrl(overlay))
    expect(parseShareParams(url.searchParams)).toEqual({
      meBirth: 1995,
      targetBirth: 1968,
      relation: 'mom',
      targetName: undefined,
    })
  })

  it('잘못된 쿼리는 null을 돌려준다', () => {
    expect(parseShareParams(new URLSearchParams('me=abc&tb=1968&rel=mom'))).toBeNull()
    expect(parseShareParams(new URLSearchParams('me=1995&tb=1968&rel=uncle'))).toBeNull()
    expect(parseShareParams(new URLSearchParams(''))).toBeNull()
  })

  it('공유 문구에 훅과 링크가 들어간다', () => {
    const text = buildShareText(overlay, buildShareUrl(overlay))
    expect(text).toContain('엄마는 내 나이 31살이던 1999년')
    expect(text).toContain('짜장면 한 그릇 2,533원')
    expect(text).toContain('https://mom.trendtopichub.com/result')
  })
})

describe('카드 파일명', () => {
  it('대상·연도·비율이 들어간다', () => {
    expect(cardFileName(overlay, 'story')).toBe('겹쳐보기-엄마-1999-9x16.png')
    expect(cardFileName(overlay, 'square')).toBe('겹쳐보기-엄마-1999-1x1.png')
  })
})
