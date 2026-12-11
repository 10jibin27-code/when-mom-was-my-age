import { useEffect, useRef } from 'react'
import { ADSENSE_CLIENT, AD_SLOT_DEFAULT, adsEnabled, pushAd } from '../lib/ads'

interface Props {
  slot?: string
  format?: 'auto' | 'rectangle'
  className?: string
}

export default function AdSlot({ slot = AD_SLOT_DEFAULT, format = 'auto', className = '' }: Props) {
  const ref = useRef<HTMLModElement | null>(null)
  const hasSlot = adsEnabled() && slot.length > 0

  useEffect(() => {
    if (!hasSlot || !ref.current) return
    if (ref.current.dataset.adsbygoogleStatus) return
    pushAd()
  }, [hasSlot])

  /*
   * 슬롯 ID가 아직 없으면 광고 영역을 아예 그리지 않는다.
   * (개발용 안내 문구·빈 점선 박스가 방문자에게 노출되지 않게 한다)
   * AD_SLOT_DEFAULT 에 슬롯 ID를 넣으면 아래 <ins> 경로로 실제 광고가 붙는다.
   */
  if (!hasSlot) return null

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
