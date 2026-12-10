import { Link } from 'react-router-dom'
import { book } from '../lib/years'
import { countShort, won, wonPrecise } from '../lib/format'

const numberCells = (value: number | null, render: (n: number) => string) => (value === null ? '—' : render(value))

export default function About() {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] font-black tracking-[0.14em] text-[color:var(--color-coral)]">데이터와 출처</p>
        <h1 className="mt-2 text-[26px] font-black leading-tight tracking-tight sm:text-[32px]">
          숫자는 공개 통계에서만 가져왔어요
        </h1>
        <p className="mt-3 text-[13.5px] leading-relaxed text-[color:var(--color-soft)]">
          이 앱은 서버도 데이터베이스도 없습니다. 아래 표는 빌드 시점에 만들어진 정적 파일(
          <code className="rounded bg-white/70 px-1 py-0.5 text-[11.5px]">years.json</code>)로 브라우저에서만 읽습니다.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-[18px] font-black">계열별 출처</h2>
        {book.meta.sources.map((source) => (
          <div key={source.key} className="rounded-2xl border border-[color:var(--color-line)] bg-white/58 p-4">
            <p className="text-[13px] font-black">{source.label}</p>
            <p className="mt-0.5 text-[11.5px] font-bold text-[color:var(--color-coral)]">{source.org}</p>
            <p className="mt-2 text-[11.5px] leading-relaxed text-[color:var(--color-soft)]">{source.note}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-[18px] font-black">읽는 법</h2>
        <ul className="space-y-2 text-[12.5px] leading-relaxed text-[color:var(--color-soft)]">
          <li>
            <b className="font-bold text-[color:var(--color-ink)]">‘엄마가 내 나이였던 해’</b>는 상대 출생연도 + 내 만 나이로
            계산합니다. 예를 들어 1968년생 엄마와 1995년생인 내가 2026년에 보면 1968 + 31 = 1999년이에요.
          </li>
          <li>
            <b className="font-bold text-[color:var(--color-ink)]">1만 원의 가치</b>는 그해 소비자물가지수로 나눠 오늘 지수로
            환산한 값입니다. 개별 품목 가격이 아니라 전체 소비 지출의 평균 물가예요.
          </li>
          <li>
            <b className="font-bold text-[color:var(--color-ink)]">구매력 비교</b>는 최저임금 시급을 그해 짜장면·버스 값으로
            나눈 단순 계산입니다. 세금·근로시간 차이는 반영하지 않았어요.
          </li>
          <li>
            <b className="font-bold text-[color:var(--color-ink)]">대표 사건</b>은 통계가 아니라 널리 기록된 사건을 한 줄로
            요약한 것이고, 출처는 ‘공개 연혁’으로 표시합니다.
          </li>
          <li>1940~1964년은 공식 통계가 거의 없어, 그 구간이 계산되면 앱이 솔직하게 ‘자료 없음’으로 안내합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-[18px] font-black">연도별 표 전체</h2>
        <details className="mt-3 rounded-2xl border border-[color:var(--color-line)] bg-white/58 p-4">
          <summary className="cursor-pointer text-[13px] font-black text-[color:var(--color-soft)]">
            {book.meta.range[0]}~{book.meta.range[1]}년 표 펼치기
          </summary>
          <div className="mt-3 max-h-[420px] overflow-auto rounded-xl border border-[color:var(--color-line)]">
            <table className="w-full min-w-[640px] border-collapse text-[11.5px] tabular-nums">
              <thead className="sticky top-0 bg-[color:var(--color-paper-2)] text-[10.5px] font-black text-[color:var(--color-soft)]">
                <tr>
                  <th className="px-2 py-2 text-left">연도</th>
                  <th className="px-2 py-2 text-right">최저임금</th>
                  <th className="px-2 py-2 text-right">버스</th>
                  <th className="px-2 py-2 text-right">짜장면</th>
                  <th className="px-2 py-2 text-right">출생아</th>
                  <th className="px-2 py-2 text-right">물가지수</th>
                </tr>
              </thead>
              <tbody>
                {book.years.map((record) => (
                  <tr key={record.year} className="border-t border-[color:var(--color-line)]">
                    <td className="px-2 py-1.5 text-left font-bold">{record.year}</td>
                    <td className="px-2 py-1.5 text-right">
                      {numberCells(record.minWage, (n) => wonPrecise(n))}
                    </td>
                    <td className="px-2 py-1.5 text-right">{numberCells(record.busFare, (n) => won(n))}</td>
                    <td className="px-2 py-1.5 text-right">{numberCells(record.jajangmyeon, (n) => won(n))}</td>
                    <td className="px-2 py-1.5 text-right">{numberCells(record.births, (n) => countShort(n))}</td>
                    <td className="px-2 py-1.5 text-right">{numberCells(record.cpi, (n) => n.toFixed(2))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[10.5px] text-[color:var(--color-mute)]">
            물가지수는 2020년 = 100. 2026년은 연평균이 아직 없어 11월 지수(120.4)를 씁니다.
          </p>
        </details>
      </section>

      <section id="faq" className="space-y-3">
        <h2 className="text-[18px] font-black">자주 묻는 질문</h2>
        {[
          {
            q: '왜 1940년부터인가요?',
            a: '해방 이후 기록을 담았습니다. 다만 물가·버스·짜장면·출생아 수 같은 계열은 각각 시작 연도가 달라서, 1965년 이전처럼 값이 비어 있는 해는 ‘자료 없음’으로 안내합니다.',
          },
          {
            q: '숫자가 실제 그해 가격과 달라요.',
            a: '짜장면 값은 조사 기관 평균이라 동네와 가게에 따라 다르고, 버스 요금은 서울 기준입니다. 최저임금은 1994~2006년에 9월에 바뀌어 그해 안에서도 금액이 달라집니다.',
          },
          {
            q: '입력한 값이 저장되나요?',
            a: '서버로 보내지 않습니다. 공유 링크를 만들면 주소 뒤에 출생연도가 붙지만, 그 링크를 보내기 전에는 어디에도 남지 않아요. 브라우저 저장소도 쓰지 않습니다.',
          },
          {
            q: '3대 액자는 언제 살 수 있나요?',
            a: '지금은 준비 중이고 결제 기능이 없습니다. 무료 카드 저장·공유만 제공합니다.',
          },
        ].map((item) => (
          <details key={item.q} className="rounded-2xl border border-[color:var(--color-line)] bg-white/58 p-4">
            <summary className="cursor-pointer text-[13px] font-black">
              <span className="mr-2 text-[color:var(--color-coral)]">Q</span>
              {item.q}
            </summary>
            <p className="mt-2 pl-6 text-[12.5px] leading-relaxed text-[color:var(--color-soft)]">{item.a}</p>
          </details>
        ))}
      </section>

      <div className="pt-2">
        <Link to="/" className="btn-primary h-12 w-full text-[14px]">
          내 나이로 겹쳐보기
        </Link>
      </div>
    </div>
  )
}
