import raw from '../data/years.json'
import type { YearBook, YearRecord } from './types'

export const book = raw as unknown as YearBook

export const CURRENT_YEAR = book.meta.currentYear
export const FIRST_YEAR = book.meta.range[0]
export const LAST_YEAR = book.meta.range[1]
export const CPI_NOW = book.meta.cpiCurrent.value
export const CPI_NOW_LABEL = book.meta.cpiCurrent.label

const index = new Map<number, YearRecord>()
for (const record of book.years) index.set(record.year, record)

export function recordOf(year: number): YearRecord | null {
  return index.get(year) ?? null
}

/** 2026년(최신) 값이 없을 때를 대비해 '가장 최근에 발표된' 값을 찾는다. */
export function latestWith(field: 'births' | 'jajangmyeon' | 'busFare' | 'minWage'): {
  year: number
  value: number
} | null {
  for (let year = LAST_YEAR; year >= FIRST_YEAR; year--) {
    const record = index.get(year)
    if (!record) continue
    const value = record[field]
    if (typeof value === 'number') return { year, value }
  }
  return null
}

export function sourceOf(key: string) {
  return book.meta.sources.find((item) => item.key === key) ?? null
}
