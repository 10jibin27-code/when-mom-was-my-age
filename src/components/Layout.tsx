import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

export function BrandMark({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={`grid place-items-center rounded-full bg-[color:var(--color-coral)] text-[color:#fff6ea] ${
          size === 'lg' ? 'h-9 w-9 text-lg' : 'h-7 w-7 text-sm'
        }`}
      >
        🌷
      </span>
      <span className={`font-black tracking-tight ${size === 'lg' ? 'text-[19px]' : 'text-[15px]'}`}>
        엄마가 내 나이였을 때
      </span>
    </span>
  )
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh paper-grid">
      <header className="sticky top-0 z-40 border-b border-[color:var(--color-line)] bg-[color:var(--color-paper)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="min-w-0" aria-label="홈으로">
            <BrandMark />
          </Link>
          <nav className="flex shrink-0 items-center gap-1 text-[13px] font-bold text-[color:var(--color-soft)]">
            <Link to="/about" className="rounded-full px-3 py-2 hover:bg-white/70">
              데이터
            </Link>
            <Link
              to="/about#faq"
              className="hidden rounded-full px-3 py-2 hover:bg-white/70 sm:inline-block"
            >
              자주 묻는 질문
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">{children}</main>

      <footer className="border-t border-[color:var(--color-line)] bg-[color:var(--color-paper-2)]/70">
        <div className="mx-auto max-w-3xl px-4 py-8 text-[12px] leading-relaxed text-[color:var(--color-mute)] sm:px-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-bold text-[color:var(--color-soft)]">
            <Link to="/about" className="hover:text-[color:var(--color-coral)]">
              데이터와 출처
            </Link>
            <Link to="/privacy" className="hover:text-[color:var(--color-coral)]">
              개인정보 처리방침
            </Link>
            <Link to="/terms" className="hover:text-[color:var(--color-coral)]">
              이용 안내
            </Link>
          </div>
          <p className="mt-3">
            숫자는 소비자물가지수·최저임금위원회·서울시·국가데이터처 등 공개 자료를 바탕으로 합니다. 짜장면·버스 값은
            조사 기관의 평균이라 동네와 가게에 따라 다를 수 있어요.
          </p>
          <p className="mt-2">
            입력한 출생연도는 서버로 보내지 않습니다. 모든 계산은 이 브라우저 안에서 끝납니다.
          </p>
          <p className="mt-2">© 2026 트렌드토픽허브 · mom.trendtopichub.com</p>
        </div>
      </footer>
    </div>
  )
}
