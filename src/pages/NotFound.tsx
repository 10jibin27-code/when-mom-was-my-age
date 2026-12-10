import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="card-paper rounded-[26px] p-8 text-center">
      <p className="text-[40px]">🌷</p>
      <h1 className="mt-2 text-[20px] font-black">페이지를 찾을 수 없어요</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-[color:var(--color-soft)]">
        주소가 바뀌었거나 잘못 입력된 것 같아요. 처음부터 다시 겹쳐볼 수 있어요.
      </p>
      <Link to="/" className="btn-primary mt-6 h-12 w-full text-[14px]">
        내 나이로 겹쳐보기
      </Link>
    </div>
  )
}
