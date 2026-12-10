export const ADSENSE_CLIENT = 'ca-pub-2988340683154911'

/**
 * 애드센스 슬롯 ID. 사이트 승인 뒤 AdSense 화면에서 슬롯을 만들어 여기에 넣는다.
 * 비어 있으면 광고 요청을 보내지 않고 자리만 비워 둔다(잘못된 슬롯 요청 방지).
 */
export const AD_SLOT_DEFAULT = ''

/** 실제 서비스 도메인에서만 광고를 붙인다(로컬·미리보기에서 광고 요청/콘솔 오류를 만들지 않는다). */
export function adsEnabled(): boolean {
  if (typeof window === 'undefined') return false
  return /(^|\.)trendtopichub\.com$/.test(window.location.hostname)
}

let loading = false

export function loadAdsense(): void {
  if (!adsEnabled() || loading) return
  if (document.querySelector('script[data-adsense]')) return
  loading = true
  const script = document.createElement('script')
  script.async = true
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`
  script.crossOrigin = 'anonymous'
  script.dataset.adsense = 'true'
  document.head.appendChild(script)
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>
  }
}

export function pushAd(): void {
  try {
    window.adsbygoogle = window.adsbygoogle ?? []
    window.adsbygoogle.push({})
  } catch {
    /* 광고 차단·미로딩은 조용히 무시 */
  }
}
