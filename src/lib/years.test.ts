import { describe, expect, it } from 'vitest'
import { book, recordOf, latestWith, FIRST_YEAR, LAST_YEAR, CURRENT_YEAR, CPI_NOW } from './years'

const years = book.years

describe('연도 DB 구조', () => {
  it('1940~2026년이 빠짐없이 들어 있다', () => {
    expect(years).toHaveLength(LAST_YEAR - FIRST_YEAR + 1)
    for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) {
      expect(recordOf(year)?.year).toBe(year)
    }
  })

  it('연도가 오름차순이고 중복이 없다', () => {
    const list = years.map((item) => item.year)
    expect([...list].sort((a, b) => a - b)).toEqual(list)
    expect(new Set(list).size).toBe(list.length)
  })

  it('모든 해에 출처가 붙은 값이 최소 하나는 있거나, 사건이 있다', () => {
    for (const record of years) {
      const hasNumber =
        record.cpi !== null ||
        record.minWage !== null ||
        record.busFare !== null ||
        record.jajangmyeon !== null ||
        record.births !== null
      expect(hasNumber || record.event, `${record.year}년`).toBeTruthy()
    }
  })

  it('출처 메타데이터에 6개 계열이 모두 설명돼 있다', () => {
    expect(book.meta.sources.map((item) => item.key)).toEqual([
      'cpi',
      'minWage',
      'busFare',
      'jajangmyeon',
      'births',
      'event',
    ])
    for (const source of book.meta.sources) {
      expect(source.org.length).toBeGreaterThan(0)
      expect(source.note.length).toBeGreaterThan(10)
    }
  })
})

describe('소비자물가지수', () => {
  it('1965년부터 있고 2020년이 100이다', () => {
    expect(recordOf(1964)!.cpi).toBeNull()
    expect(recordOf(1965)!.cpi).toBe(2.61)
    expect(recordOf(2020)!.cpi).toBe(100)
  })

  it('해마다 오르기만 한다', () => {
    let prev = 0
    for (let year = 1965; year <= 2026; year++) {
      const cpi = recordOf(year)!.cpi
      expect(cpi).not.toBeNull()
      expect(cpi!).toBeGreaterThan(prev)
      prev = cpi!
    }
  })

  it('현재 물가 지수는 2026년 11월 값이다', () => {
    expect(CPI_NOW).toBe(120.4)
    expect(recordOf(CURRENT_YEAR)!.cpiBasis).toBe('month')
    expect(book.meta.cpiCurrent.label).toContain('2026년 11월')
  })
})

describe('최저임금', () => {
  it('제도가 시작된 1988년부터 있다', () => {
    expect(recordOf(1987)!.minWage).toBeNull()
    expect(recordOf(1988)!.minWage).toBe(462.5)
    expect(recordOf(1988)!.minWageNote).toContain('487.5')
  })

  it('오르기만 하고 2026년은 10,320원이다', () => {
    let prev = 0
    for (let year = 1988; year <= 2026; year++) {
      const wage = recordOf(year)!.minWage
      expect(wage).not.toBeNull()
      expect(wage!).toBeGreaterThanOrEqual(prev)
      prev = wage!
    }
    expect(recordOf(2026)!.minWage).toBe(10320)
  })
})

describe('서울 시내버스 요금', () => {
  it('1965년 원 단위 통일부터 기록된다', () => {
    expect(recordOf(1964)!.busFare).toBeNull()
    expect(recordOf(1965)!.busFare).toBe(8)
  })

  it('내려간 해가 없고 2026년은 1,500원이다', () => {
    let prev = 0
    for (let year = 1965; year <= 2026; year++) {
      const fare = recordOf(year)!.busFare
      expect(fare).not.toBeNull()
      expect(fare!).toBeGreaterThanOrEqual(prev)
      prev = fare!
    }
    expect(recordOf(2026)!.busFare).toBe(1500)
  })

  it('2000년부터는 교통카드 기준으로 표기한다', () => {
    expect(recordOf(1999)!.busFareBasis).toBe('현금')
    expect(recordOf(2000)!.busFareBasis).toBe('교통카드')
    expect(recordOf(2000)!.busFare).toBe(550)
  })
})

describe('짜장면 가격', () => {
  it('1970년 100원에서 시작해 조사값이 조금 내린 해 말고는 계속 올랐다', () => {
    expect(recordOf(1970)!.jajangmyeon).toBe(100)
    let prev = 0
    for (let year = 1970; year <= 2026; year++) {
      const price = recordOf(year)!.jajangmyeon
      if (price === null) continue
      // 1983년(529→528원)처럼 반올림·조사 차이로 1원 내린 해가 있다.
      expect(price!).toBeGreaterThanOrEqual(prev * 0.99)
      prev = price!
    }
  })

  it('2024년부터는 조사 기관이 한국소비자원으로 바뀐다', () => {
    expect(recordOf(2023)!.jajangmyeonSource).toBe('한국물가정보')
    expect(recordOf(2024)!.jajangmyeonSource).toBe('한국소비자원')
    expect(recordOf(2026)!.jajangmyeon).toBe(7716)
  })
})

describe('출생아 수', () => {
  it('1970년부터 있고 2025년까지 채워져 있다', () => {
    expect(recordOf(1969)!.births).toBeNull()
    expect(recordOf(1971)!.births).toBe(1024773)
    expect(recordOf(2025)!.births).toBe(254341)
    expect(recordOf(2025)!.birthsProvisional).toBe(true)
    expect(recordOf(2026)!.births).toBeNull()
  })

  it('값이 상식적인 범위 안에 있다', () => {
    for (const record of years) {
      if (record.births === null) continue
      expect(record.births).toBeGreaterThan(200000)
      expect(record.births).toBeLessThan(1100000)
    }
  })

  it('가장 최근 발표값을 찾을 수 있다', () => {
    expect(latestWith('births')).toEqual({ year: 2025, value: 254341 })
    expect(latestWith('minWage')).toEqual({ year: 2026, value: 10320 })
  })
})
