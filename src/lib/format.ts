const wonFormatter = new Intl.NumberFormat('ko-KR')

/** 1485 → "1,485원" */
export function won(value: number): string {
  const rounded = Math.round(value)
  return `${wonFormatter.format(rounded)}원`
}

/** 1485.5 → "1,485.5원" (최저임금처럼 소수점이 의미 있는 값) */
export function wonPrecise(value: number): string {
  const fixed = Number.isInteger(value) ? String(value) : value.toFixed(1)
  const [head, tail] = fixed.split('.')
  return `${wonFormatter.format(Number(head))}${tail ? `.${tail}` : ''}원`
}

/** 10320 → "1만 320원" / 1500000 → "150만원" / 900 → "900원" */
export function wonShort(value: number): string {
  const n = Math.round(value)
  if (n < 10000) return won(n)
  const man = Math.floor(n / 10000)
  const rest = n % 10000
  if (man >= 100000) return `${wonFormatter.format(man)}만원`
  if (rest === 0) return `${wonFormatter.format(man)}만원`
  if (rest < 1000) return `${wonFormatter.format(man)}만 ${rest}원`
  return `${wonFormatter.format(man)}만 ${wonFormatter.format(rest)}원`
}

/** 254341 → "25만 4,341명" */
export function countShort(value: number): string {
  const n = Math.round(value)
  if (n < 10000) return `${wonFormatter.format(n)}명`
  const man = Math.floor(n / 10000)
  const rest = n % 10000
  if (rest === 0) return `${man}만명`
  if (rest < 1000) return `${man}만 ${rest}명`
  return `${man}만 ${wonFormatter.format(rest)}명`
}

export function countFull(value: number): string {
  return `${wonFormatter.format(Math.round(value))}명`
}

/** 2.4567 → "2.5배" */
export function multiple(value: number): string {
  if (!Number.isFinite(value)) return '—'
  if (value >= 10) return `${Math.round(value)}배`
  return `${value.toFixed(1)}배`
}

export function bowls(value: number): string {
  if (!Number.isFinite(value)) return '—'
  if (value >= 10) return `${Math.round(value)}그릇`
  return `${value.toFixed(1)}그릇`
}

/** 1998 → "1998년" */
export function yearLabel(value: number): string {
  return `${value}년`
}

/** 받침 유무에 따라 조사를 고른다. */
export function josa(word: string, withBatchim: string, withoutBatchim: string): string {
  const last = word.trim().slice(-1)
  const code = last.charCodeAt(0)
  if (code < 0xac00 || code > 0xd7a3) return withoutBatchim
  const hasBatchim = (code - 0xac00) % 28 !== 0
  return hasBatchim ? withBatchim : withoutBatchim
}

export function nameWith(word: string, particle: '이/가' | '은/는' | '을/를' | '으로/로'): string {
  switch (particle) {
    case '이/가':
      return `${word}${josa(word, '이', '가')}`
    case '은/는':
      return `${word}${josa(word, '은', '는')}`
    case '을/를':
      return `${word}${josa(word, '을', '를')}`
    case '으로/로':
      return `${word}${josa(word, '', '로')}`
  }
}

/** "3년 전" 같은 거리 표현 */
export function yearsAgo(value: number): string {
  const n = Math.abs(value)
  if (n === 0) return '그해'
  return `${n}년`
}
