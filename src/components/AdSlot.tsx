import { useEffect, useRef } from 'react'
import { ADSENSE_CLIENT, AD_SLOT_DEFAULT, adsEnabled, pushAd } from '../lib/ads'

interface Props {
  slot?: string
  format?: 'auto' | 'rectangle'
  className?: string
}

export default function AdSlot({ slot = AD_SLOT_DEFAULT, format = 'auto', className = '' }: Props) {
  const ref = useRef<HTMLModElement | null>(null)
  const enabled = adsEnabled()
  const hasSlot = enabled && slot.length > 0

  useEffect(() => {
    if (!hasSlot || !ref.current) return
    if (ref.current.dataset.adsbygoogleStatus) return
    pushAd()
  }, [hasSlot])

  if (!hasSlot) {
    return (
      <div
        className={`flex min-h-[92px] items-center justify-center rounded-2xl border border-dashed border-[color:var(--color-line)] bg-white/40 px-4 py-4 text-center ${className}`}
        aria-hidden="true"
      >
        <span className="text-[11px] font-bold tracking-wide text-[color:var(--color-mute)]">
          {enabled ? '광고 영역 (슬롯 ID 연결 대기)' : '광고 영역 · mom.trendtopichub.com 에서 표시됩니다'}
        </span>
      </div>
    )
  }

  return (
    <div className={className}>
      <ins
        ref={ref}
        className="adsbygoogle block"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  )
}
