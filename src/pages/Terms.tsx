import { Link } from 'react-router-dom'

export default function Terms() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[24px] font-black tracking-tight">이용 안내</h1>
        <p className="mt-2 text-[12px] font-bold text-[color:var(--color-mute)]">시행일 2026년 12월 9일</p>
      </header>

      <section className="space-y-3 text-[13px] leading-relaxed text-[color:var(--color-soft)]">
        <h2 className="text-[15px] font-black text-[color:var(--color-ink)]">서비스 내용</h2>
        <p>
          엄마가 내 나이였을 때는 출생연도를 바탕으로 ‘상대가 내 나이였던 해’를 계산해 생애단계 문장과 그해의 공개 통계를
          보여 주는 무료 웹 도구입니다. 모든 계산은 브라우저에서 이루어지며, 결과 카드 이미지 저장과 공유를 제공합니다.
        </p>
        <h2 className="pt-2 text-[15px] font-black text-[color:var(--color-ink)]">숫자의 성격</h2>
        <p>
          표시되는 값은 국가데이터처, 최저임금위원회, 서울시, 한국물가정보, 한국소비자원 등 공개 자료를 정리한 것입니다.
          짜장면·버스 요금은 조사 기관의 평균값이고, 물가 환산은 소비자물가지수 총지수 기준입니다. 따라서 실제 가격, 개별
          품목의 물가, 지역별 차이와 다를 수 있으며, 과거 사실에 대한 참고 자료로만 사용해 주세요.
        </p>
        <h2 className="pt-2 text-[15px] font-black text-[color:var(--color-ink)]">유료 기능</h2>
        <p>
          현재 유료 결제 기능은 없습니다. ‘3대 액자’는 준비 중인 기능으로 안내만 표시되며, 어떤 금액도 청구되지 않습니다.
        </p>
        <h2 className="pt-2 text-[15px] font-black text-[color:var(--color-ink)]">책임의 한계</h2>
        <p>
          서비스는 있는 그대로 제공됩니다. 공개 통계의 정정, 조사 기관의 기준 변경, 브라우저 환경에 따라 값이나 카드
          이미지가 달라질 수 있으며, 이를 이유로 발생한 손해에 대해 운영자는 책임지지 않습니다.
        </p>
        <h2 className="pt-2 text-[15px] font-black text-[color:var(--color-ink)]">저작권</h2>
        <p>
          서비스가 만든 결과 카드는 개인적 용도로 자유롭게 저장·공유할 수 있습니다. 통계 원자료의 권리는 각 작성 기관에
          있습니다.
        </p>
      </section>

      <div className="flex gap-2">
        <Link to="/privacy" className="btn-ghost h-11 flex-1 text-[13px]">
          개인정보 처리방침
        </Link>
        <Link to="/" className="btn-primary h-11 flex-1 text-[13px]">
          홈으로
        </Link>
      </div>
    </div>
  )
}
