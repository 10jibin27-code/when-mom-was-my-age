import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AdSlot from '../components/AdSlot'
import { buildOverlay, defaultBirth, RELATIONS } from '../lib/engine'
import { CURRENT_YEAR, LAST_YEAR } from '../lib/years'
import { renderCardCanvas } from '../lib/card'
import type { RelationKey } from '../lib/types'

const QUICK_YEARS = [1985, 1990, 1995, 2000]

function clampYear(value: number): number {
  if (!Number.isFinite(value)) return 1995
  return Math.min(LAST_YEAR, Math.max(1900, Math.round(value)))
}


/** 연도를 한 글자씩 입력할 수 있게 문자열 상태로 다루고, 4자리가 되면 반영한다. */
function YearInput({
  id,
  value,
  onChange,
  label,
}: {
  id: string
  value: number
  onChange: (value: number) => void
  label: string
}) {
  const [text, setText] = useState(String(value))

  useEffect(() => {
    setText(String(value))
  }, [value])

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      aria-label={label}
      value={text}
      onChange={(event) => {
        const raw = event.target.value.replace(/[^0-9]/g, '').slice(0, 4)
        setText(raw)
        if (raw.length === 4) {
          const next = Number(raw)
          if (next >= 1900 && next <= LAST_YEAR) onChange(next)
        }
      }}
      onBlur={() => setText(String(value))}
      className="h-12 w-full rounded-2xl border border-[color:var(--color-line)] bg-white/80 pr-12 text-center text-[22px] font-black tabular-nums outline-none focus:border-[color:var(--color-coral)] focus:ring-2 focus:ring-[color:var(--color-coral)]/15"
    />
  )
}

export default function Home() {
  const navigate = useNavigate()
  const [meBirth, setMeBirth] = useState(1995)
  const [relation, setRelation] = useState<RelationKey>('mom')
  const [targetBirth, setTargetBirth] = useState<number>(1995 - 27)
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = '엄마가 내 나이였을 때 — 그해 생애단계와 물가를 겹쳐보기'
  }, [])

  const preview = useMemo(
    () => buildOverlay({ meBirth, targetBirth, relation, targetName: name }),
    [meBirth, targetBirth, relation, name],
  )

  useEffect(() => {
    // 홈 미리보기 카드(1:1)를 실제로 그려서 보여 준다.
    if (!preview.ok) return
    let cancelled = false
    try {
      const canvas = renderCardCanvas(preview, 'square')
      const holder = document.getElementById('home-card-preview')
      if (!cancelled && holder) holder.setAttribute('src', canvas.toDataURL('image/png'))
    } catch {
      /* 미리보기 실패는 무시 */
    }
    return () => {
      cancelled = true
    }
  }, [preview])

  function changeRelation(next: RelationKey) {
    setRelation(next)
    setError(null)
    const nextDefault = defaultBirth(next, meBirth)
    if (nextDefault) setTargetBirth(nextDefault)
  }

  function changeMe(next: number) {
    const value = clampYear(next)
    const previousDefault = defaultBirth(relation, meBirth)
    setMeBirth(value)
    setError(null)
    if (relation !== 'other' && targetBirth === previousDefault) {
      const nextDefault = defaultBirth(relation, value)
      if (nextDefault) setTargetBirth(nextDefault)
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const result = buildOverlay({ meBirth, targetBirth, relation, targetName: name })
    if (!result.ok) {
      setError(result.message)
      return
    }
    const params = new URLSearchParams({ me: String(meBirth), rel: relation, tb: String(targetBirth) })
    if (relation === 'other' && name.trim()) params.set('n', name.trim().slice(0, 12))
    navigate(`/result?${params.toString()}`)
  }

  const targetLabel = RELATIONS.find((item) => item.key === relation)?.label ?? '엄마'
  const myAge = CURRENT_YEAR - meBirth

  return (
    <div className="space-y-12">
      <section className="rise">
        <p className="inline-flex items-center gap-2 rounded-full border border-[color:var(--color-line)] bg-white/70 px-3 py-1.5 text-[11px] font-bold tracking-wide text-[color:var(--color-mute)]">
          생애단계 × 한국 공식통계 1940–2026
        </p>
        <h1 className="mt-5 text-[30px] font-black leading-[1.24] tracking-[-0.03em] sm:text-[42px]">
          엄마가 내 나이였을 때,
          <br />
          <span className="text-[color:var(--color-coral)]">엄마는 뭐 하고 있었을까?</span>
        </h1>
        <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-[color:var(--color-soft)] sm:text-[15px]">
          출생연도 두 개만 넣으면 <b className="font-bold text-[color:var(--color-ink)]">엄마가 지금 내 나이였던 해</b>를
          찾아, 그때 내가 몇 살이었는지와 그해의 물가·버스요금·짜장면 값·출생아 수까지 한 장으로 겹쳐 보여 줘요.
        </p>
      </section>

      <form onSubmit={submit} className="rise card-paper rounded-[26px] p-5 sm:p-7" style={{ animationDelay: '60ms' }}>
        <div className="space-y-6">
          <div>
            <div className="flex items-end justify-between gap-3">
              <label htmlFor="me-birth" className="text-[13px] font-black tracking-wide text-[color:var(--color-soft)]">
                내 출생연도
              </label>
              <span className="text-[12px] font-bold text-[color:var(--color-mute)]">
                {myAge >= 0 ? `${CURRENT_YEAR}년 기준 만 ${myAge}살` : '연도를 확인해 주세요'}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                aria-label="1년 앞으로"
                onClick={() => changeMe(meBirth - 1)}
                className="btn-ghost h-12 w-12 shrink-0 text-xl"
              >
                −
              </button>
              <div className="relative flex-1">
                <YearInput id="me-birth" label="내 출생연도" value={meBirth} onChange={changeMe} />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[13px] font-bold text-[color:var(--color-mute)]">
                  년생
                </span>
              </div>
              <button
                type="button"
                aria-label="1년 뒤로"
                onClick={() => changeMe(meBirth + 1)}
                className="btn-ghost h-12 w-12 shrink-0 text-xl"
              >
                +
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_YEARS.map((year) => (
                <button key={year} type="button" className="chip tabular-nums" onClick={() => changeMe(year)}>
                  {year}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-[color:var(--color-line)]" />

          <div>
            <span className="text-[13px] font-black tracking-wide text-[color:var(--color-soft)]">
              누구와 겹쳐볼까요?
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {RELATIONS.map((item) => {
                const active = relation === item.key
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => changeRelation(item.key)}
                    className={`flex flex-col items-center gap-1 rounded-2xl border px-2 py-3 text-[12px] font-bold transition ${
                      active
                        ? 'border-[color:var(--color-coral)] bg-[color:var(--color-coral)]/8 text-[color:var(--color-coral)]'
                        : 'border-[color:var(--color-line)] bg-white/60 text-[color:var(--color-soft)] hover:border-[color:var(--color-coral)]/40'
                    }`}
                  >
                    <span aria-hidden="true" className="text-[18px] leading-none">
                      {item.emoji}
                    </span>
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <div className="flex items-end justify-between gap-3">
              <label
                htmlFor="target-birth"
                className="text-[13px] font-black tracking-wide text-[color:var(--color-soft)]"
              >
                {targetLabel} 출생연도
              </label>
              <span className="text-[12px] font-bold text-[color:var(--color-mute)]">
                {targetBirth <= LAST_YEAR ? `${CURRENT_YEAR}년 기준 만 ${CURRENT_YEAR - targetBirth}살` : ''}
              </span>
            </div>
            {relation === 'other' && (
              <input
                type="text"
                value={name}
                maxLength={12}
                onChange={(event) => setName(event.target.value)}
                placeholder="이름 또는 호칭 (선택) · 예: 형, 외할머니"
                className="mt-2 h-11 w-full rounded-2xl border border-[color:var(--color-line)] bg-white/80 px-4 text-[14px] font-bold outline-none focus:border-[color:var(--color-coral)]"
              />
            )}
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                aria-label="1년 앞으로"
                onClick={() => setTargetBirth((value) => clampYear(value - 1))}
                className="btn-ghost h-12 w-12 shrink-0 text-xl"
              >
                −
              </button>
              <div className="relative flex-1">
                <YearInput
                  id="target-birth"
                  label={`${targetLabel} 출생연도`}
                  value={targetBirth}
                  onChange={(value) => setTargetBirth(clampYear(value))}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[13px] font-bold text-[color:var(--color-mute)]">
                  년생
                </span>
              </div>
              <button
                type="button"
                aria-label="1년 뒤로"
                onClick={() => setTargetBirth((value) => clampYear(value + 1))}
                className="btn-ghost h-12 w-12 shrink-0 text-xl"
              >
                +
              </button>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-[color:var(--color-mute)]">
              대략적인 기본값을 채워 뒀어요. 실제 출생연도로 바꿔 주세요.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-2xl border border-[color:var(--color-coral)]/30 bg-[color:var(--color-coral)]/7 px-4 py-3 text-[13px] font-bold text-[color:var(--color-coral)]"
            >
              {error}
            </p>
          )}

          <div className="rounded-2xl bg-[color:var(--color-paper-3)]/45 px-4 py-3">
            <p className="text-[11px] font-bold tracking-wide text-[color:var(--color-mute)]">미리보기</p>
            <p className="mt-1 text-[14px] font-black leading-snug text-[color:var(--color-ink)]">
              {preview.ok ? (
                <>
                  {preview.year}년 · {preview.targetLabel} {preview.myAgeNow}살 · 나는{' '}
                  {preview.myAgeThen > 0
                    ? `${preview.myAgeThen}살`
                    : preview.myAgeThen === 0
                      ? '태어난 해'
                      : `태어나기 ${-preview.myAgeThen}년 전`}
                </>
              ) : (
                <span className="text-[color:var(--color-coral)]">출생연도를 다시 확인해 주세요</span>
              )}
            </p>
          </div>

          <button type="submit" className="btn-primary h-14 w-full text-[16px]">
            겹쳐보기
            <span aria-hidden="true">→</span>
          </button>
          <p className="text-center text-[11.5px] text-[color:var(--color-mute)]">
            무료 · 설치 없음 · 입력값은 서버에 저장하지 않아요
          </p>
        </div>
      </form>

      <AdSlot />

      <section className="rise grid gap-6 sm:grid-cols-[1.1fr_1fr] sm:items-center" style={{ animationDelay: '120ms' }}>
        <div>
          <p className="text-[11px] font-black tracking-[0.12em] text-[color:var(--color-coral)]">이런 한 장이 나와요</p>
          <h2 className="mt-2 text-[22px] font-black leading-snug tracking-tight">
            “엄마는 내 나이였던 1999년,
            <br />
            이미 4살인 나를 키우고 있었대”
          </h2>
          <p className="mt-3 text-[13.5px] leading-relaxed text-[color:var(--color-soft)]">
            계산이 끝나면 그해의 <b>1만 원 가치</b>, <b>짜장면 한 그릇</b>, <b>서울 버스요금</b>,{' '}
            <b>최저임금</b>, <b>출생아 수</b>가 함께 나옵니다. 값마다 출처가 붙어 있어요.
          </p>
          <Link
            to="/result?me=1995&rel=mom&tb=1968"
            className="mt-4 inline-flex items-center gap-2 text-[13px] font-black text-[color:var(--color-coral)] underline decoration-[color:var(--color-coral)]/35 decoration-2 underline-offset-4"
          >
            이 예시로 먼저 보기
            <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="relative mx-auto w-full max-w-[280px]">
          <div className="tape -left-2 -top-3 -rotate-3" aria-hidden="true" />
          <div className="overflow-hidden rounded-[14px] border border-[color:var(--color-line)] bg-white shadow-[0_20px_40px_-24px_rgba(43,33,25,0.5)]">
            <img
              id="home-card-preview"
              alt="결과 카드 미리보기 — 1995년생과 1968년생 엄마를 겹친 예시"
              className="block aspect-square w-full object-cover"
              width={1080}
              height={1080}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-[19px] font-black tracking-tight">숫자는 어디서 왔나요</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { t: '소비자물가지수', d: '국가데이터처 · 1965~2025년 연평균, 2026년은 11월 지수' },
            { t: '최저임금', d: '최저임금위원회 「연도별 최저임금 결정현황」 1988~2026' },
            { t: '서울 시내버스 요금', d: '서울연구원·버스운송사업조합·서울시 물가정보 1965~2026' },
            { t: '짜장면 · 출생아 수', d: '한국물가정보·한국소비자원 / 국가데이터처 인구동향조사' },
          ].map((item) => (
            <div key={item.t} className="rounded-2xl border border-[color:var(--color-line)] bg-white/55 p-4">
              <p className="text-[13px] font-black">{item.t}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[color:var(--color-mute)]">{item.d}</p>
            </div>
          ))}
        </div>
        <Link to="/about" className="inline-flex text-[12.5px] font-bold text-[color:var(--color-soft)] underline underline-offset-4">
          연도별 표와 출처 전부 보기
        </Link>
      </section>

      <section id="faq" className="space-y-3">
        <h2 className="text-[19px] font-black tracking-tight">자주 묻는 질문</h2>
        {[
          {
            q: '엄마가 나보다 어리거나 동갑이면요?',
            a: '동갑이면 둘 다 태어난 해를, 상대가 어리면 내가 그 나이였던 해를 대신 겹쳐서 보여 줘요. 계산이 안 되는 조합은 억지로 문장을 만들지 않습니다.',
          },
          {
            q: '출생연도를 입력하면 어디에 저장되나요?',
            a: '아무 데도 저장하지 않아요. 서버가 없고 모든 계산은 이 브라우저 안에서 끝납니다. 공유 링크를 만들면 주소에 출생연도가 붙지만, 그 링크를 보내기 전까지는 남지 않아요.',
          },
          {
            q: '990원 3대 액자는 살 수 있나요?',
            a: '아직 준비 중이에요. 지금은 결제 기능이 없고 무료 카드 저장·공유만 됩니다. 결제를 받지 않으니 안심하세요.',
          },
        ].map((item) => (
          <details key={item.q} className="group rounded-2xl border border-[color:var(--color-line)] bg-white/55 p-4">
            <summary className="cursor-pointer list-none text-[13.5px] font-black marker:hidden">
              <span className="mr-2 text-[color:var(--color-coral)]">Q</span>
              {item.q}
            </summary>
            <p className="mt-2 pl-6 text-[12.5px] leading-relaxed text-[color:var(--color-soft)]">{item.a}</p>
          </details>
        ))}
      </section>

      <AdSlot className="pt-2" />
    </div>
  )
}
