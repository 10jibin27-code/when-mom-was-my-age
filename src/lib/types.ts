export type RelationKey = 'mom' | 'dad' | 'grandma' | 'grandpa' | 'other'

export interface RelationMeta {
  key: RelationKey
  label: string
  emoji: string
  /** 기본 출생연도를 내 출생연도에서 이만큼 앞당겨 제안한다(사용자가 바꿀 수 있음). */
  defaultGap: number | null
  /** 부모·조부모처럼 '나를 돌본 사람'으로 문장을 만든다. */
  isGuardian: boolean
}

export interface YearRecord {
  year: number
  cpi: number | null
  cpiBasis: 'none' | 'annual' | 'month'
  minWage: number | null
  minWageNote: string | null
  busFare: number | null
  busFareBasis: '현금' | '교통카드'
  jajangmyeon: number | null
  jajangmyeonSource: string | null
  births: number | null
  birthsProvisional: boolean
  event: string | null
}

export interface YearSource {
  key: string
  label: string
  org: string
  note: string
}

export interface YearBook {
  meta: {
    version: string
    builtFor: string
    builtAt: string
    range: [number, number]
    currentYear: number
    cpiBase: string
    cpiCurrent: { year: number; value: number; label: string }
    sources: YearSource[]
  }
  years: YearRecord[]
}

export interface OverlayInput {
  meBirth: number
  targetBirth: number
  relation: RelationKey
  targetName?: string
}

export type OverlayMode = 'target' | 'same' | 'reverse'

export interface StatItem {
  key: 'cpi' | 'jajang' | 'bus' | 'minWage' | 'births'
  label: string
  value: string
  sub?: string
  source: string
}

export interface CompareRow {
  key: 'jajang' | 'bus' | 'minWage' | 'births'
  label: string
  then: string
  now: string
  /** now ÷ then. 1보다 크면 그때보다 오른 것. */
  ratio: number
  /** 화면에 그대로 쓰는 한 줄 ("3.1배 올랐어" / "2.5배 더 태어났어") */
  note: string
  /** 값이 오르면 warm(비싸짐), 줄면 cool(줄어듦) 쪽 색을 쓴다. */
  direction: 'up' | 'down' | 'flat'
}

export interface Overlay {
  ok: true
  input: OverlayInput
  mode: OverlayMode
  year: number
  currentYear: number
  myAgeNow: number
  targetAgeNow: number
  myAgeThen: number
  targetAgeThen: number
  targetLabel: string
  yearsApart: number
  /** 결과 화면·카드의 1행 훅 */
  hook: string
  /** 훅을 받쳐 주는 두 번째 줄 */
  hookSecond: string
  /** 카드 하단에 넣는 감정 한 줄 */
  footnote: string
  stats: StatItem[]
  compare: CompareRow[]
  insights: string[]
  record: YearRecord
  event: string | null
  /** 기념일·시즌에 맞춘 한 줄 */
  seasonLine: string
}

export interface OverlayError {
  ok: false
  reason: 'bad-input' | 'no-data' | 'future'
  message: string
}

export type OverlayResult = Overlay | OverlayError
