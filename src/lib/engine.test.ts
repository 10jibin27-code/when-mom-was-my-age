import { describe, expect, it } from 'vitest'
import { buildOverlay, defaultBirth, RELATIONS, relationMeta } from './engine'
import { recordOf, CPI_NOW, CURRENT_YEAR } from './years'
import { josa, nameWith, wonShort, countShort, multiple } from './format'

function ok(result: ReturnType<typeof buildOverlay>) {
  if (!result.ok) throw new Error(`expected ok, got ${result.reason}: ${result.message}`)
  return result
}

describe('생애단계 계산', () => {
  it('엄마가 더 나이 많으면: 엄마가 내 나이였던 해와 그때 내 나이를 구한다', () => {
    const overlay = ok(buildOverlay({ meBirth: 1995, targetBirth: 1968, relation: 'mom' }))
    expect(overlay.mode).toBe('target')
    expect(overlay.myAgeNow).toBe(CURRENT_YEAR - 1995)
    expect(overlay.year).toBe(1968 + overlay.myAgeNow)
    expect(overlay.year).toBe(1999)
    expect(overlay.myAgeThen).toBe(4)
    expect(overlay.targetAgeThen).toBe(overlay.myAgeNow)
    expect(overlay.hook).toContain('엄마는 내 나이 31살이던 1999년')
    expect(overlay.hook).toContain('이미 4살인 나를 키우고 있었대')
  })

  it('아빠도 같은 규칙으로 계산한다', () => {
    const overlay = ok(buildOverlay({ meBirth: 1995, targetBirth: 1965, relation: 'dad' }))
    expect(overlay.year).toBe(1996)
    expect(overlay.myAgeThen).toBe(1)
    expect(overlay.hook).toContain('아빠는')
    expect(overlay.hook).toContain('1살인 나를 키우고 있었대')
  })

  it('내가 태어난 해와 겹치면 "그해에 나를 낳았대"로 처리한다', () => {
    // 엄마가 30살에 나를 낳았고 내가 30살이면, 엄마의 30살은 내 출생연도다.
    const overlay = ok(buildOverlay({ meBirth: 1998, targetBirth: 1970, relation: 'mom' }))
    expect(overlay.year).toBe(1998)
    expect(overlay.myAgeThen).toBe(0)
    expect(overlay.hook).toContain('그해에 나를 낳았대')
  })

  it('할머니가 내 나이였을 때 내가 아직 없으면 태어나기 전으로 처리한다', () => {
    const overlay = ok(buildOverlay({ meBirth: 1995, targetBirth: 1945, relation: 'grandma' }))
    expect(overlay.year).toBe(1945 + 31)
    expect(overlay.myAgeThen).toBe(-19)
    expect(overlay.hook).toContain('태어나기 19년 전이었대')
    expect(overlay.hookSecond).toBe('지금은 할머니 81살, 나는 31살')
  })

  it('동갑이면 태어난 해를 겹쳐 본다', () => {
    const overlay = ok(buildOverlay({ meBirth: 1995, targetBirth: 1995, relation: 'other' }))
    expect(overlay.mode).toBe('same')
    expect(overlay.year).toBe(1995)
    expect(overlay.hook).toContain('동갑')
    expect(overlay.stats.length).toBeGreaterThan(0)
  })

  it('상대가 나보다 어리면 내가 그 나이였던 해로 뒤집어 본다', () => {
    const overlay = ok(buildOverlay({ meBirth: 1995, targetBirth: 1998, relation: 'other', targetName: '동생' }))
    expect(overlay.mode).toBe('reverse')
    expect(overlay.year).toBe(2023)
    expect(overlay.targetAgeThen).toBe(25)
    expect(overlay.hook).toContain('동생은 아직 내 나이가 아니야')
    expect(overlay.hook).toContain('내가 28살이던 2023년')
    expect(overlay.hook).toContain('동생은 그때 25살이었어')
  })

  it('훨씬 어린 상대는 그 해에 태어나지도 않았을 수 있다', () => {
    const overlay = ok(buildOverlay({ meBirth: 1970, targetBirth: 2010, relation: 'other', targetName: '조카' }))
    expect(overlay.year).toBe(1986)
    expect(overlay.targetAgeThen).toBeLessThan(0)
    expect(overlay.hook).toContain('태어나기도 전이었어')
  })
})

describe('입력 검증', () => {
  it('내 나이가 0이면 거절한다', () => {
    const result = buildOverlay({ meBirth: CURRENT_YEAR, targetBirth: 1990, relation: 'mom' })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.reason).toBe('bad-input')
  })

  it('범위를 벗어난 출생연도를 거절한다', () => {
    expect(buildOverlay({ meBirth: 1800, targetBirth: 1900, relation: 'mom' }).ok).toBe(false)
    expect(buildOverlay({ meBirth: 1995, targetBirth: CURRENT_YEAR + 1, relation: 'mom' }).ok).toBe(false)
  })

  it('120살을 넘는 나이를 거절한다', () => {
    const result = buildOverlay({ meBirth: 1950, targetBirth: 1900, relation: 'grandma' })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.reason).toBe('bad-input')
  })

  it('자료가 없는 1940년대 초는 자료 없음으로 안내한다', () => {
    const result = buildOverlay({ meBirth: 2020, targetBirth: 1940, relation: 'grandma' })
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.reason).toBe('no-data')
      expect(result.message).toContain('공식 통계가 거의 없어요')
    }
  })
})

describe('그해 숫자', () => {
  it('물가로 1만 원의 현재 가치를 계산한다', () => {
    const overlay = ok(buildOverlay({ meBirth: 1995, targetBirth: 1968, relation: 'mom' }))
    const record = recordOf(1999)!
    const cpiStat = overlay.stats.find((s) => s.key === 'cpi')!
    const expected = Math.round((10000 * CPI_NOW) / record.cpi!)
    expect(cpiStat.value).toBe(`지금 ${expected.toLocaleString('ko-KR')}원`)
    expect(expected).toBeGreaterThan(15000)
  })

  it('최저임금·버스·짜장면·출생아 수를 그해 값으로 보여 준다', () => {
    const overlay = ok(buildOverlay({ meBirth: 1995, targetBirth: 1968, relation: 'mom' }))
    const map = new Map(overlay.stats.map((s) => [s.key, s.value]))
    expect(map.get('minWage')).toBe('1,525원')
    expect(map.get('bus')).toBe('500원')
    expect(map.get('jajang')).toBe('2,533원')
    expect(map.get('births')).toBe('62만 668명')
  })

  it('그때와 지금을 배수로 비교한다', () => {
    const overlay = ok(buildOverlay({ meBirth: 1995, targetBirth: 1968, relation: 'mom' }))
    const jajang = overlay.compare.find((row) => row.key === 'jajang')!
    expect(jajang.then).toBe('2,533원')
    expect(jajang.now).toBe('7,716원')
    expect(jajang.direction).toBe('up')
    expect(jajang.note).toBe('3.0배 올랐어')

    const births = overlay.compare.find((row) => row.key === 'births')!
    expect(births.direction).toBe('down')
    expect(births.note).toBe('2.4배 더 태어났어')
  })

  it('구매력 인사이트를 만든다 (최저임금 시급 ÷ 짜장면)', () => {
    const overlay = ok(buildOverlay({ meBirth: 1995, targetBirth: 1968, relation: 'mom' }))
    expect(overlay.insights[0]).toBe('그때 최저임금 한 시간이면 짜장면 0.6그릇 — 지금은 1.3그릇.')
    expect(overlay.insights[1]).toContain('버스')
  })

  it('출생아 수 문장에 "명"이 겹치지 않는다', () => {
    const overlay = ok(buildOverlay({ meBirth: 1995, targetBirth: 1968, relation: 'mom' }))
    const line = overlay.insights.find((l) => l.includes('태어났어'))!
    expect(line).toContain('62만 668명이 태어났어')
    expect(line).not.toContain('명명')
  })

  it('그해 대표 사건을 붙인다', () => {
    const overlay = ok(buildOverlay({ meBirth: 1995, targetBirth: 1968, relation: 'mom' }))
    expect(overlay.event).toBe('IMF 구제금융 조기 상환')
  })

  it('최저임금이 없던 1980년대 초는 있는 숫자만 보여 준다', () => {
    const overlay = ok(buildOverlay({ meBirth: 1995, targetBirth: 1952, relation: 'dad' }))
    expect(overlay.year).toBe(1983)
    expect(overlay.stats.some((s) => s.key === 'minWage')).toBe(false)
    expect(overlay.stats.some((s) => s.key === 'bus')).toBe(true)
    expect(overlay.stats.some((s) => s.key === 'births')).toBe(true)
  })
})

describe('관계 기본값과 조사', () => {
  it('관계별 기본 출생연도를 제안한다', () => {
    expect(defaultBirth('mom', 1995)).toBe(1968)
    expect(defaultBirth('dad', 1995)).toBe(1965)
    expect(defaultBirth('grandma', 1995)).toBe(1943)
    expect(defaultBirth('other', 1995)).toBeNull()
  })

  it('받침에 맞춰 조사를 고른다', () => {
    expect(josa('엄마', '이', '가')).toBe('가')
    expect(josa('동생', '이', '가')).toBe('이')
    expect(nameWith('엄마', '은/는')).toBe('엄마는')
    expect(nameWith('동생', '은/는')).toBe('동생은')
    expect(nameWith('할머니', '이/가')).toBe('할머니가')
  })

  it('관계 메타데이터가 5개 다 있다', () => {
    expect(RELATIONS).toHaveLength(5)
    expect(relationMeta('grandpa').label).toBe('할아버지')
  })

  it('금액·인원 표기를 짧게 줄인다', () => {
    expect(wonShort(10320)).toBe('1만 320원')
    expect(wonShort(1500000)).toBe('150만원')
    expect(wonShort(2500)).toBe('2,500원')
    expect(countShort(641594)).toBe('64만 1,594명')
    expect(countShort(254341)).toBe('25만 4,341명')
    expect(multiple(3.086)).toBe('3.1배')
  })
})
