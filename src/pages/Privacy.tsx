import { Link } from 'react-router-dom'

export default function Privacy() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[24px] font-black tracking-tight">개인정보 처리방침</h1>
        <p className="mt-2 text-[12px] font-bold text-[color:var(--color-mute)]">시행일 2026년 12월 9일</p>
      </header>

      <section className="space-y-3 text-[13px] leading-relaxed text-[color:var(--color-soft)]">
        <p>
          엄마가 내 나이였을 때(이하 ‘서비스’)는 이용자의 출생연도를 서버로 전송하거나 저장하지 않습니다. 서비스에는
          회원가입, 로그인, 데이터베이스가 없습니다.
        </p>
        <h2 className="pt-2 text-[15px] font-black text-[color:var(--color-ink)]">1. 처리하는 정보</h2>
        <p>
          이용자가 입력한 출생연도와 호칭은 이용자의 브라우저 안에서만 계산에 쓰입니다. ‘링크 복사’나 ‘공유하기’를 누르면
          출생연도가 주소(URL) 뒤에 붙은 링크가 만들어지며, 그 링크를 상대에게 보내기 전까지는 어디에도 기록되지 않습니다.
          서비스는 브라우저 저장소(쿠키·localStorage)에 입력값을 남기지 않습니다.
        </p>
        <h2 className="pt-2 text-[15px] font-black text-[color:var(--color-ink)]">2. 광고와 통계</h2>
        <p>
          서비스는 운영 비용을 위해 Google AdSense 광고를 게재할 수 있습니다. 이 경우 Google과 광고 사업자가 쿠키를 사용해
          광고를 표시할 수 있으며, 이는 Google의 정책을 따릅니다. 이용자는{' '}
          <a
            href="https://myadcenter.google.com/"
            target="_blank"
            rel="noreferrer noopener"
            className="font-bold underline underline-offset-2"
          >
            Google 광고 설정
          </a>
          에서 맞춤 광고를 끌 수 있습니다.
        </p>
        <h2 className="pt-2 text-[15px] font-black text-[color:var(--color-ink)]">3. 제3자 제공</h2>
        <p>
          서비스는 이용자의 입력값을 제3자에게 판매하거나 제공하지 않습니다. 카드 이미지를 공유할 때 이미지가 전달되는
          대상은 이용자가 직접 고른 앱과 사람입니다.
        </p>
        <h2 className="pt-2 text-[15px] font-black text-[color:var(--color-ink)]">4. 문의</h2>
        <p>
          개인정보와 관련한 문의는 운영 채널(트렌드토픽허브)을 통해 받습니다. 방침이 바뀌면 이 페이지에 시행일과 함께
          게시합니다.
        </p>
      </section>

      <div className="flex gap-2">
        <Link to="/terms" className="btn-ghost h-11 flex-1 text-[13px]">
          이용 안내
        </Link>
        <Link to="/" className="btn-primary h-11 flex-1 text-[13px]">
          홈으로
        </Link>
      </div>
    </div>
  )
}
