# 엄마가 내 나이였을 때 (when-mom-was-my-age)

> 그해 생애단계 × 한국 공식통계 1940–2026
> React 19 + TypeScript + Vite + Tailwind v4 · 서버·DB·유료 API 0원 (모든 계산·카드 생성이 브라우저 안에서)

라이브: `https://mom.trendtopichub.com` (2026-12-10 배포 · Vercel `when-mom-was-my-age` · GitHub `10jibin27-code/when-mom-was-my-age`)

## 무엇을 하나

출생연도 두 개(나 · 엄마)만 넣으면

1. **생애단계 문장**: “엄마는 내 나이 31살이던 1999년, 이미 4살인 나를 키우고 있었대”
2. **그해 숫자**: 1만 원의 오늘 가치(CPI 환산) · 짜장면 한 그릇 · 서울 시내버스 · 최저임금 시급 · 전국 출생아 수
3. **그때 → 지금**: 같은 항목의 배수 비교 + 구매력 한 줄(최저임금 한 시간 = 짜장면 몇 그릇)
4. **9:16(1080×1920) · 1:1(1080×1080) 결과 카드 PNG** 다운로드, Web Share API 공유, 입력값이 담긴 공유 링크
5. **가족 확장**: “다른 가족으로 겹쳐보기”(아빠·할머니·할아버지·직접 입력)

## 계산 규칙 (`src/lib/engine.ts`)

```
myAge       = 올해 − 내 출생연도                (만 나이)
targetAge   = 올해 − 상대 출생연도
그해        = 상대 출생연도 + myAge              ← 상대가 내 나이였던 해
myAgeThen   = 그해 − 내 출생연도
```

- **상대가 나보다 많음**: 위 그대로. `myAgeThen`이 0이면 “그해에 나를 낳았대”, 음수면 “태어나기 N년 전이었대”.
- **동갑**: 겹칠 ‘그때’가 없으므로 둘 다 태어난 해를 보여 준다.
- **상대가 나보다 어림**: `그해 = 내 출생연도 + targetAge`로 뒤집어 “내가 그 나이였던 해”를 보여 준다.
  상대가 그때 태어나지도 않았으면 그렇게 말한다.
- 1940~1964년처럼 값이 비어 있는 해는 억지로 만들지 않고 **‘자료 없음’**으로 안내한다.

## 데이터 (`src/data/years.json`, `scripts/build-years.mjs`)

| 계열 | 범위 | 출처 |
|---|---|---|
| 소비자물가지수(2020=100) | 1965~2025 연평균, 2026 = 11월(120.4) | 국가데이터처 소비자물가조사 (KOSIS DT_1J22001 / ECOS 901Y009) |
| 최저임금 시급 | 1988~2026 | 최저임금위원회 「연도별 최저임금 결정현황」 |
| 서울 시내버스 | 1965~2026 (2000~ 교통카드 기준) | 서울연구원 「지표로 본 서울 변천」 · 버스운송사업조합 · 서울시 물가정보 |
| 짜장면 한 그릇 | 1970~2023 한국물가정보 / 2024~2026 한국소비자원 참가격(서울) | 각 기관 |
| 출생아 수 | 1970~2025 (2025 잠정) | 국가데이터처 인구동향조사 (KOSIS DT_1B8000F) |
| 대표 사건 | 1940~2026 | 공개 연혁 한 줄 요약 |

`npm run data:build` 로 `years.json`을 다시 만든다. 원자료가 바뀌면 이 스크립트의 앵커만 고치면 된다.

## 검증

```bash
npm install
npm run test      # vitest 44개 (계산·문장·데이터 무결성·공유 링크·파일명)
npm run build     # tsc -b && vite build
npm run preview -- --port 4191
node scripts/visual-check.cjs   # 실제 브라우저 플로우 + PNG 검수
```

`scripts/visual-check.cjs`는 데스크톱 1280×800과 모바일 390×844에서
랜딩 → 출생연도 입력 → 결과 → 9:16·1:1 PNG 다운로드 → 공유 링크 재진입 → 할머니/동생/자료 없음 케이스까지 실행하고,
콘솔 에러·가로 오버플로·PNG 크기를 `screenshots/report.json`에 남긴다.

> 실행 환경: 번들 node(`.tools/node-v22.14.0-linux-x64/bin`)와 chromium headless shell. 시스템 라이브러리는
> `LD_LIBRARY_PATH`에 `.tools/chromium/sysroot_extract/usr/lib/x86_64-linux-gnu` 를 넣어 해결한다.

## 광고·SEO

- AdSense(`ca-pub-2988340683154911`)는 **실서비스 도메인(`*.trendtopichub.com`)에서만** 동적으로 로드한다.
  로컬·미리보기에서는 광고 요청을 보내지 않는다(콘솔 오류·허위 노출 방지).
- 슬롯 ID는 `src/lib/ads.ts`의 `AD_SLOT_DEFAULT`에 넣는다. 비어 있으면 광고 요청도, 광고 영역 표시도 하지 않는다(개발용 안내 문구·빈 점선 박스가 방문자에게 노출되지 않도록 2026-12-11에 플레이스홀더를 제거).
- `index.html`: OG/Twitter/JSON-LD(WebApplication + FAQPage), `public/`: `robots.txt`·`sitemap.xml`·`ads.txt`·`og-cover.png`.
- `vercel.json`: SPA rewrite + 폰트 캐시 헤더.

## 990원 「3대 액자」

무료 MVP에는 결제를 붙이지 않았다. 결과 화면 하단에 **‘준비 중 · 결제 기능 없음’**을 명시한 미리보기만 두고,
결제 버튼은 비활성 상태로 안내만 한다(허위 결제 유도 없음).

## 배포 시 남은 일(사용자 승인 후)

1. 가비아에 `mom` CNAME → Vercel
2. Vercel 프로젝트 연결(`npm run build`, `dist`)
3. 서치콘솔·빙·다음 등록, `sitemap.xml` 제출
4. 애드센스 슬롯 ID를 `AdSlot`에 연결
