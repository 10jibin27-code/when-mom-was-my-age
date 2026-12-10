import { book, CPI_NOW, CURRENT_YEAR, FIRST_YEAR, latestWith, recordOf } from './years'
import { bowls, countShort, multiple, nameWith, won, wonPrecise } from './format'
import type {
  CompareRow,
  OverlayInput,
  OverlayMode,
  OverlayResult,
  RelationKey,
  RelationMeta,
  StatItem,
  YearRecord,
} from './types'

export const RELATIONS: RelationMeta[] = [
  { key: 'mom', label: '엄마', emoji: '🌷', defaultGap: 27, isGuardian: true },
  { key: 'dad', label: '아빠', emoji: '🧔', defaultGap: 30, isGuardian: true },
  { key: 'grandma', label: '할머니', emoji: '🧶', defaultGap: 52, isGuardian: true },
  { key: 'grandpa', label: '할아버지', emoji: '🎣', defaultGap: 55, isGuardian: true },
  { key: 'other', label: '직접 입력', emoji: '✳️', defaultGap: null, isGuardian: false },
]

export function relationMeta(key: RelationKey): RelationMeta {
  return RELATIONS.find((item) => item.key === key) ?? RELATIONS[0]
}

export function defaultBirth(relation: RelationKey, meBirth: number): number | null {
  const meta = relationMeta(relation)
  if (meta.defaultGap === null) return null
  return meBirth - meta.defaultGap
}

const NOW = {
  jajang: recordOf(CURRENT_YEAR)?.jajangmyeon ?? latestWith('jajangmyeon')?.value ?? null,
  bus: recordOf(CURRENT_YEAR)?.busFare ?? latestWith('busFare')?.value ?? null,
  minWage: recordOf(CURRENT_YEAR)?.minWage ?? latestWith('minWage')?.value ?? null,
  births: latestWith('births'),
}

function statList(record: YearRecord): StatItem[] {
  const stats: StatItem[] = []

  if (record.cpi) {
    const today = Math.round((10000 * CPI_NOW) / record.cpi)
    stats.push({
      key: 'cpi',
      label: '그때 1만 원은',
      value: `지금 ${won(today)}`,
      sub: '물가로 환산한 값',
      source: '국가데이터처',
    })
  }

  if (record.jajangmyeon) {
    stats.push({
      key: 'jajang',
      label: '짜장면 한 그릇',
      value: won(record.jajangmyeon),
      sub: record.jajangmyeonSource === '한국소비자원' ? '서울 1인분 평균' : '전국 조사 평균',
      source: record.jajangmyeonSource ?? '물가 조사',
    })
  }

  if (record.busFare) {
    stats.push({
      key: 'bus',
      label: '서울 시내버스',
      value: won(record.busFare),
      sub: `${record.busFareBasis} 기준 · 일반인`,
      source: '서울시',
    })
  }

  if (record.minWage) {
    stats.push({
      key: 'minWage',
      label: '최저임금 시급',
      value: wonPrecise(record.minWage),
      sub: record.minWageNote ?? '그해 적용분',
      source: '최저임금위원회',
    })
  }

  if (record.births) {
    stats.push({
      key: 'births',
      label: '그해 태어난 아이',
      value: countShort(record.births),
      sub: record.birthsProvisional ? '전국 · 잠정치' : '전국',
      source: '인구동향조사',
    })
  }

  return stats
}

function compareList(record: YearRecord): CompareRow[] {
  const rows: CompareRow[] = []

  const push = (
    key: CompareRow['key'],
    label: string,
    thenValue: number | null,
    nowValue: number | null,
    render: (value: number) => string,
  ) => {
    if (!thenValue || !nowValue) return
    const ratio = nowValue / thenValue
    const direction = ratio > 1.02 ? 'up' : ratio < 0.98 ? 'down' : 'flat'
    rows.push({
      key,
      label,
      then: render(thenValue),
      now: render(nowValue),
      ratio,
      note:
        key === 'births'
          ? `${multiple(thenValue / nowValue)} 더 태어났어`
          : direction === 'flat'
            ? '거의 그대로야'
            : `${multiple(Math.max(ratio, 1 / ratio))} ${direction === 'up' ? '올랐어' : '내렸어'}`,
      direction,
    })
  }

  push('jajang', '짜장면 한 그릇', record.jajangmyeon, NOW.jajang, won)
  push('bus', '버스 한 번', record.busFare, NOW.bus, won)
  push('minWage', '최저임금 시급', record.minWage, NOW.minWage, wonPrecise)
  push('births', '태어난 아이', record.births, NOW.births?.value ?? null, countShort)

  return rows
}

function insightList(record: YearRecord): string[] {
  const lines: string[] = []
  const { jajangmyeon, minWage, busFare, births } = record

  if (jajangmyeon && minWage) {
    const then = minWage / jajangmyeon
    const now = NOW.minWage && NOW.jajang ? NOW.minWage / NOW.jajang : null
    lines.push(
      now
        ? `그때 최저임금 한 시간이면 짜장면 ${bowls(then)} — 지금은 ${bowls(now)}.`
        : `그때 최저임금 한 시간이면 짜장면 ${bowls(then)}이었어.`,
    )
  } else if (jajangmyeon) {
    lines.push(`그때 만 원이면 짜장면 ${Math.floor(10000 / jajangmyeon)}그릇을 먹었어.`)
  }

  if (busFare && minWage) {
    const then = minWage / busFare
    const now = NOW.minWage && NOW.bus ? NOW.minWage / NOW.bus : null
    lines.push(
      now
        ? `최저임금 한 시간으로 버스 ${then.toFixed(1)}번 → 지금 ${now.toFixed(1)}번.`
        : `최저임금 한 시간으로 버스 ${then.toFixed(1)}번을 탔어.`,
    )
  }

  if (births && NOW.births) {
    lines.push(
      `그해에는 ${countShort(births)}명이 태어났어. 지금(${NOW.births.year}년)은 ${countShort(NOW.births.value)}명.`,
    )
  }

  if (lines.length === 0 && record.busFare) {
    lines.push(`그때 버스 한 번은 ${won(record.busFare)}이었어.`)
  }

  return lines.slice(0, 3)
}

function seasonLine(month: number): string {
  if (month === 1 || month === 2) return '설날 가족 단톡방에 카드 한 장'
  if (month === 5) return '어버이날, 말 대신 보내기 좋은 카드'
  if (month >= 3 && month <= 4) return '가족사진 찍기 좋은 계절'
  if (month >= 6 && month <= 8) return '여름휴가, 부모님과 겹쳐보기'
  if (month === 9 || month === 10) return '추석 가족 모임에'
  return '연말, 한 해 마무리 가족 카드'
}

function noDataMessage(year: number): string {
  return `${year}년은 이 앱이 가진 공식 통계가 거의 없어요. 출생연도를 다시 확인해 주세요. (${FIRST_YEAR}년 이후 출생연도부터 볼 수 있어요)`
}

export function buildOverlay(input: OverlayInput, today: Date = new Date()): OverlayResult {
  const meBirth = Math.trunc(input.meBirth)
  const targetBirth = Math.trunc(input.targetBirth)
  const relation = relationMeta(input.relation)
  const customName = (input.targetName ?? '').trim()
  const targetLabel = relation.key === 'other' ? customName || '그 사람' : relation.label

  if (!Number.isFinite(meBirth) || !Number.isFinite(targetBirth)) {
    return { ok: false, reason: 'bad-input', message: '출생연도를 숫자로 입력해 주세요.' }
  }
  if (meBirth < 1900 || meBirth > CURRENT_YEAR) {
    return { ok: false, reason: 'bad-input', message: '내 출생연도를 1900~2026년 사이로 입력해 주세요.' }
  }
  if (targetBirth < 1900 || targetBirth > CURRENT_YEAR) {
    return { ok: false, reason: 'bad-input', message: '상대 출생연도를 1900~2026년 사이로 입력해 주세요.' }
  }

  const myAgeNow = CURRENT_YEAR - meBirth
  const targetAgeNow = CURRENT_YEAR - targetBirth

  if (myAgeNow < 1) {
    return { ok: false, reason: 'bad-input', message: '내 출생연도를 다시 확인해 주세요. 아직 태어난 해가 지나지 않았어요.' }
  }
  if (myAgeNow > 120 || targetAgeNow > 120) {
    return { ok: false, reason: 'bad-input', message: '출생연도를 다시 확인해 주세요. 120살을 넘는 나이는 계산할 수 없어요.' }
  }

  const yearsApart = Math.abs(meBirth - targetBirth)
  const mode: OverlayMode = targetBirth < meBirth ? 'target' : targetBirth === meBirth ? 'same' : 'reverse'
  const year = mode === 'target' ? targetBirth + myAgeNow : mode === 'same' ? meBirth : meBirth + targetAgeNow

  if (year < FIRST_YEAR || year > CURRENT_YEAR) {
    return { ok: false, reason: 'no-data', message: noDataMessage(year) }
  }

  const record = recordOf(year)
  if (!record) {
    return { ok: false, reason: 'no-data', message: noDataMessage(year) }
  }

  const stats = statList(record)
  if (stats.length === 0) {
    return { ok: false, reason: 'no-data', message: noDataMessage(year) }
  }

  const myAgeThen = year - meBirth
  const targetAgeThen = year - targetBirth

  let hook: string
  let hookSecond: string
  let footnote: string

  if (mode === 'target') {
    let context: string
    if (myAgeThen < 0) {
      context = `나는 태어나기 ${-myAgeThen}년 전이었대`
    } else if (myAgeThen === 0) {
      context = relation.key === 'mom' ? '그해에 나를 낳았대' : '그해에 내가 태어났대'
    } else if (relation.key === 'mom' || relation.key === 'dad') {
      context =
        myAgeThen <= 18 ? `이미 ${myAgeThen}살인 나를 키우고 있었대` : `나는 이미 ${myAgeThen}살이었대`
    } else {
      context = `나는 그때 ${myAgeThen}살이었대`
    }

    hook = `${nameWith(targetLabel, '은/는')} 내 나이 ${myAgeNow}살이던 ${year}년, ${context}`
    hookSecond = `지금은 ${targetLabel} ${targetAgeNow}살, 나는 ${myAgeNow}살`
    footnote =
      myAgeThen > 0
        ? `${targetLabel}의 ${myAgeNow}살과 내 ${myAgeThen}살이 겹친 해`
        : myAgeThen === 0
          ? `${targetLabel}의 ${myAgeNow}살, 내가 태어난 해`
          : `${targetLabel}의 ${myAgeNow}살, 나는 아직 없던 해`
  } else if (mode === 'same') {
    hook = `우리는 동갑이라 겹칠 '그때'가 없어. 대신 둘 다 태어난 ${year}년을 같이 봤어.`
    hookSecond = `지금은 둘 다 ${myAgeNow}살`
    footnote = `동갑인 우리가 태어난 ${year}년`
  } else {
    let context: string
    if (targetAgeThen < 0) context = `그때는 ${nameWith(targetLabel, '이/가')} 태어나기도 전이었어`
    else if (targetAgeThen === 0) context = `그해에 ${nameWith(targetLabel, '이/가')} 태어났어`
    else context = `${nameWith(targetLabel, '은/는')} 그때 ${targetAgeThen}살이었어`

    hook = `${nameWith(targetLabel, '은/는')} 아직 내 나이가 아니야(지금 ${targetAgeNow}살). 대신 내가 ${targetAgeNow}살이던 ${year}년, ${context}.`
    hookSecond = `지금은 ${targetLabel} ${targetAgeNow}살, 나는 ${myAgeNow}살`
    footnote = `내가 ${targetAgeNow}살이던 ${year}년의 ${targetLabel}`
  }

  return {
    ok: true,
    input: { ...input, meBirth, targetBirth, targetName: customName || undefined },
    mode,
    year,
    currentYear: CURRENT_YEAR,
    myAgeNow,
    targetAgeNow,
    myAgeThen,
    targetAgeThen,
    targetLabel,
    yearsApart,
    hook,
    hookSecond,
    footnote,
    stats,
    compare: compareList(record),
    insights: insightList(record),
    record,
    event: record.event,
    seasonLine: seasonLine(today.getMonth() + 1),
  }
}

/** 결과 화면에서 '다른 가족으로' 빠르게 바꿀 때 쓰는 기본값 */
export function autoTargetBirth(relation: RelationKey, meBirth: number): number | null {
  return defaultBirth(relation, meBirth)
}

export const DATA_RANGE = book.meta.range
export const CURRENT = CURRENT_YEAR
