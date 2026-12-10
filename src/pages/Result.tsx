import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AdSlot from '../components/AdSlot'
import { buildOverlay, defaultBirth, RELATIONS } from '../lib/engine'
import { CPI_NOW, CURRENT_YEAR } from '../lib/years'
import { won } from '../lib/format'
import { cardFileName, renderCardCanvas, saveCard, shareCard } from '../lib/card'
import { buildShareUrl, copyText, parseShareParams } from '../lib/share'
import type { CardRatio } from '../lib/card'
import type { Overlay } from '../lib/types'

function Toast({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[color:var(--color-ink)] px-5 py-3 text-[13px] font-bold text-[color:var(--color-paper)] shadow-xl"
    >
      {message}
    </div>
  )
}

function Hook({ overlay }: { overlay: Overlay }) {
  return (
    <section className="card-paper relative overflow-hidden rounded-[26px] px-5 py-7 sm:px-8 sm:py-9">
      <div className="tape -right-4 -top-2 rotate-2" aria-hidden="true" />
      <div className="flex items-start justify-between gap-4">
        <p className="text-[11px] font-black tracking-[0.14em] text-[color:var(--color-mute)]">
          {overlay.mode === 'same' ? '동갑인 우리가 태어난 해' : overlay.mode === 'reverse' ? '내가 그 나이였던 해' : '겹쳐본 그해'}
        </p>
        <span
          className="shrink-0 rounded-xl border-2 border-dashed border-[color:var(--color-coral)]/55 px-2.5 py-1 text-[13px] font-black tabular-nums text-[color:var(--color-coral)]"
          aria-label={`${overlay.year}년`}
        >
          {overlay.year}
        </span>
      </div>

      <p className="mt-4 break-keep text-[22px] font-black leading-[1.42] tracking-[-0.02em] sm:text-[27px]">
        {overlay.hook}
      </p>
      <p className="mt-4 text-[12.5px] font-bold text-[color:var(--color-mute)]">{overlay.hookSecond}</p>
    </section>
  )
}

function StatGrid({ overlay }: { overlay: Overlay }) {
  return (
    <section>
      <div className="flex items-end justify-between">
        <h2 className="text-[17px] font-black tracking-tight">그해의 숫자</h2>
        <span className="text-[11.5px] font-bold text-[color:var(--color-mute)]">
          값마다 출처를 함께 표기했어요
        </span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {overlay.stats.map((stat, index) => (
          <div
            key={stat.key}
            className={`rounded-2xl border p-4 ${
              index === 0
                ? 'col-span-2 border-[color:var(--color-coral)]/30 bg-[color:var(--color-coral)]/7'
                : 'border-[color:var(--color-line)] bg-white/62'
            }`}
          >
            <p className="text-[11.5px] font-bold text-[color:var(--color-mute)]">{stat.label}</p>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p
                className={`mt-1 font-black tabular-nums tracking-tight ${
                  index === 0 ? 'text-[27px] text-[color:var(--color-coral)]' : 'text-[19px]'
                }`}
              >
                {stat.value}
              </p>
              {index === 0 && overlay.record.cpi && (
                <p className="mt-1 text-[11.5px] font-bold tabular-nums text-[color:var(--color-mute)]">
                  거꾸로 지금 1만 원은 그때 {won((10000 * overlay.record.cpi) / CPI_NOW)}
                </p>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              {stat.sub && <span className="text-[10.5px] text-[color:var(--color-mute)]">{stat.sub}</span>}
              <span className="rounded-full bg-[color:var(--color-paper-3)]/60 px-1.5 py-0.5 text-[9.5px] font-bold text-[color:var(--color-mute)]">
                {stat.source}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function CompareList({ overlay }: { overlay: Overlay }) {
  if (overlay.compare.length === 0) return null
  return (
    <section>
      <h2 className="text-[17px] font-black tracking-tight">
        그때 → 지금 <span className="text-[12px] font-bold text-[color:var(--color-mute)]">({CURRENT_YEAR}년 기준)</span>
      </h2>
      <div className="mt-3 overflow-hidden rounded-2xl border border-[color:var(--color-line)] bg-white/62">
        {overlay.compare.map((row, index) => (
          <div
            key={row.key}
            className={`px-4 py-3.5 ${index > 0 ? 'border-t border-[color:var(--color-line)]' : ''}`}
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[12.5px] font-bold text-[color:var(--color-soft)]">{row.label}</span>
              <span className="text-[11px] font-black text-[color:var(--color-mute)]">{row.note}</span>
            </div>
            <div className="mt-1 flex items-center gap-2 tabular-nums">
              <span className="text-[15px] font-black">{row.then}</span>
              <span aria-hidden="true" className="text-[12px] text-[color:var(--color-mute)]">
                →
              </span>
              <span
                className={`text-[15px] font-black ${
                  row.direction === 'up'
                    ? 'text-[color:var(--color-coral)]'
                    : row.direction === 'down'
                      ? 'text-[color:var(--color-sky)]'
                      : 'text-[color:var(--color-ink)]'
                }`}
              >
                {row.now}
              </span>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 px-1 text-[10.5px] leading-relaxed text-[color:var(--color-mute)]">
        지금 값은 {CURRENT_YEAR}년 기준이고, 출생아 수는 가장 최근 발표된 2025년 값입니다.
      </p>
    </section>
  )
}

function Insights({ overlay }: { overlay: Overlay }) {
  if (overlay.insights.length === 0) return null
  return (
    <section className="rounded-2xl border border-[color:var(--color-green)]/22 bg-[color:var(--color-green)]/6 p-4">
      <h2 className="text-[12px] font-black tracking-wide text-[color:var(--color-green)]">구매력으로 보면</h2>
      <ul className="mt-2 space-y-1.5">
        {overlay.insights.map((line) => (
          <li key={line} className="flex gap-2 text-[13px] font-bold leading-relaxed text-[color:var(--color-ink)]">
            <span aria-hidden="true" className="text-[color:var(--color-green)]">
              ·
            </span>
            <span>{line}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function EventQuote({ overlay }: { overlay: Overlay }) {
  if (!overlay.event) return null
  return (
    <section className="relative rounded-2xl border-l-[3px] border-[color:var(--color-coral)] bg-white/55 px-4 py-3.5">
      <p className="text-[10.5px] font-black tracking-wide text-[color:var(--color-mute)]">
        {overlay.year}년, 이런 일이 있었어 · 공개 연혁
      </p>
      <p className="mt-1 text-[14px] font-bold leading-snug">{overlay.event}</p>
    </section>
  )
}

function CardStudio({ overlay }: { overlay: Overlay }) {
  const [ratio, setRatio] = useState<CardRatio>('story')
  const [sources, setSources] = useState<Record<CardRatio, string>>({ story: '', square: '' })
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const next: Record<CardRatio, string> = { story: '', square: '' }
    try {
      next.story = renderCardCanvas(overlay, 'story').toDataURL('image/png')
      next.square = renderCardCanvas(overlay, 'square').toDataURL('image/png')
    } catch {
      /* 캔버스를 못 쓰는 환경은 버튼만 남긴다 */
    }
    if (!cancelled) setSources(next)
    return () => {
      cancelled = true
    }
  }, [overlay])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const shareUrl = buildShareUrl(overlay)

  async function handleSave(target: CardRatio) {
    setBusy(true)
    try {
      await saveCard(overlay, target)
      setToast('카드 PNG를 저장했어요')
    } catch {
      setToast('저장에 실패했어요. 다시 시도해 주세요')
    } finally {
      setBusy(false)
    }
  }

  async function handleShare() {
    setBusy(true)
    try {
      const result = await shareCard(overlay, 'story', shareUrl)
      if (result === 'shared') setToast('공유 창을 열었어요')
      else if (result === 'downloaded') setToast('공유를 지원하지 않아 PNG로 저장했어요')
    } catch {
      setToast('공유에 실패했어요')
    } finally {
      setBusy(false)
    }
  }

  async function handleCopy() {
    const ok = await copyText(`${overlay.hook}\n${shareUrl}`)
    setToast(ok ? '링크와 문구를 복사했어요' : '복사가 안 됐어요. 주소창의 링크를 복사해 주세요')
  }

  return (
    <section className="card-paper rounded-[26px] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-black tracking-tight">카드로 저장하기</h2>
        <div className="flex rounded-full border border-[color:var(--color-line)] bg-white/70 p-0.5 text-[11.5px] font-black">
          <button
            type="button"
            onClick={() => setRatio('story')}
            aria-pressed={ratio === 'story'}
            className={`rounded-full px-3 py-1.5 ${
              ratio === 'story' ? 'bg-[color:var(--color-ink)] text-[color:var(--color-paper)]' : 'text-[color:var(--color-soft)]'
            }`}
          >
            9:16
          </button>
          <button
            type="button"
            onClick={() => setRatio('square')}
            aria-pressed={ratio === 'square'}
            className={`rounded-full px-3 py-1.5 ${
              ratio === 'square'
                ? 'bg-[color:var(--color-ink)] text-[color:var(--color-paper)]'
                : 'text-[color:var(--color-soft)]'
            }`}
          >
            1:1
          </button>
        </div>
      </div>

      <div className="mt-4 flex justify-center">
        <div
          className={`overflow-hidden rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-paper-3)] shadow-[0_18px_40px_-26px_rgba(43,33,25,0.6)] ${
            ratio === 'story' ? 'w-[238px] sm:w-[258px]' : 'w-[300px] sm:w-[330px]'
          }`}
        >
          {sources[ratio] ? (
            <img src={sources[ratio]} alt={`${overlay.year}년 결과 카드 ${ratio}`} className="block w-full" />
          ) : (
            <div className={`grid place-items-center text-[11px] font-bold text-[color:var(--color-mute)] ${ratio === 'story' ? 'aspect-[9/16]' : 'aspect-square'}`}>
              카드 준비 중
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => handleSave(ratio)}
          className="btn-primary h-12 text-[13.5px] disabled:opacity-60"
        >
          {ratio === 'story' ? '9:16' : '1:1'} 카드 저장
        </button>
        <button type="button" disabled={busy} onClick={handleShare} className="btn-ghost h-12 text-[13.5px]">
          공유하기
        </button>
        <button type="button" onClick={handleCopy} className="btn-ghost col-span-2 h-11 text-[12.5px]">
          링크 복사 · 같은 값으로 다시 열기
        </button>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-[color:var(--color-mute)]">
        저장한 카드는 카카오톡·문자·인스타그램에 바로 붙여 넣을 수 있어요. 파일명은 {cardFileName(overlay, ratio)} 입니다.
      </p>

      {toast && <Toast message={toast} />}
    </section>
  )
}

function FrameTeaser() {
  return (
    <section className="rounded-[26px] border border-dashed border-[color:var(--color-coral)]/35 bg-[color:var(--color-paper-3)]/35 p-5">
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-[color:var(--color-coral)]/12 px-2 py-0.5 text-[10px] font-black text-[color:var(--color-coral)]">
          준비 중
        </span>
        <p className="text-[10.5px] font-bold text-[color:var(--color-mute)]">결제 기능 없음</p>
      </div>
      <h2 className="mt-2 text-[16px] font-black">3대 액자 · 할머니·엄마·나를 같은 나이에 나란히</h2>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-[color:var(--color-soft)]">
        세 사람이 각자 같은 나이였던 해를 한 액자에 담는 기능을 만들고 있어요. 사진을 넣고 990원에 주문하는 형태를
        생각 중이지만, 지금은 <b className="font-bold">미리보기만</b> 있고 결제는 받지 않습니다.
      </p>
      <button
        type="button"
        disabled
        className="mt-3 h-10 w-full rounded-xl border border-[color:var(--color-line)] bg-white/60 text-[12px] font-black text-[color:var(--color-mute)]"
      >
        출시 알림은 준비 중이에요
      </button>
    </section>
  )
}

export default function Result() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const input = useMemo(() => parseShareParams(params), [params])
  const overlay = useMemo(() => (input ? buildOverlay(input) : null), [input])

  useEffect(() => {
    if (overlay?.ok) {
      document.title = `${overlay.year}년 · ${overlay.targetLabel} ${overlay.myAgeNow}살 — 엄마가 내 나이였을 때`
    }
  }, [overlay])

  if (!input) {
    return (
      <div className="card-paper rounded-[26px] p-6 text-center">
        <p className="text-[15px] font-black">겹쳐볼 출생연도가 없어요</p>
        <p className="mt-2 text-[13px] text-[color:var(--color-soft)]">
          내 출생연도와 가족의 출생연도를 넣으면 바로 계산해 드려요.
        </p>
        <button type="button" onClick={() => navigate('/')} className="btn-primary mt-5 h-12 w-full text-[14px]">
          출생연도 넣으러 가기
        </button>
      </div>
    )
  }

  if (!overlay || !overlay.ok) {
    return (
      <div className="space-y-4">
        <div className="card-paper rounded-[26px] p-6">
          <p className="text-[15px] font-black text-[color:var(--color-coral)]">이 조합은 계산할 수 없어요</p>
          <p className="mt-2 text-[13px] leading-relaxed text-[color:var(--color-soft)]">
            {overlay ? overlay.message : '출생연도를 다시 확인해 주세요.'}
          </p>
          <button type="button" onClick={() => navigate('/')} className="btn-primary mt-5 h-12 w-full text-[14px]">
            출생연도 다시 넣기
          </button>
        </div>
      </div>
    )
  }

  const others = RELATIONS.filter((item) => item.key !== overlay.input.relation).map((item) => {
    const birth = defaultBirth(item.key, overlay.input.meBirth) ?? overlay.input.targetBirth
    return { ...item, birth }
  })

  return (
    <div className="space-y-5 pb-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-black text-[color:var(--color-soft)] hover:text-[color:var(--color-coral)]"
        >
          <span aria-hidden="true">←</span> 출생연도 바꾸기
        </button>
        <span className="text-[11px] font-bold text-[color:var(--color-mute)]">
          {overlay.seasonLine}
        </span>
      </div>

      <Hook overlay={overlay} />
      <StatGrid overlay={overlay} />
      <CompareList overlay={overlay} />
      <Insights overlay={overlay} />
      <EventQuote overlay={overlay} />
      <CardStudio overlay={overlay} />

      <section className="rounded-2xl border border-[color:var(--color-line)] bg-white/55 p-4">
        <h2 className="text-[13px] font-black">다른 가족으로 겹쳐보기</h2>
        <p className="mt-1 text-[11.5px] text-[color:var(--color-mute)]">
          내 출생연도는 그대로 두고 상대만 바꿔요. 출생연도는 바꿀 수 있어요.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {others.map((item) => (
            <Link
              key={item.key}
              to={`/result?me=${overlay.input.meBirth}&rel=${item.key}&tb=${item.birth}`}
              className="chip"
            >
              <span aria-hidden="true" className="mr-1">
                {item.emoji}
              </span>
              {item.label}
            </Link>
          ))}
        </div>
      </section>

      <FrameTeaser />
      <AdSlot />

      <p className="px-1 text-[11px] leading-relaxed text-[color:var(--color-mute)]">
        {overlay.year}년 값은 공개 통계 기반입니다. 짜장면·버스 요금은 조사 기관 평균이라 동네마다 다르고, 물가 환산은
        소비자물가지수 총지수 기준이라 집값·등록금 같은 개별 품목과는 차이가 날 수 있어요.{' '}
        <Link to="/about" className="font-bold underline underline-offset-2">
          출처 전체 보기
        </Link>
      </p>
    </div>
  )
}
