# CLAUDE.md

이 문서는 Claude Code(터미널)와 클라우드 스레드가 이 저장소에서 작업할 때 따르는 규칙입니다.

> 공개 저장소다. 비밀값·내부 계정·수익 정보·비공개 저장소 이름을 커밋하지 않는다.

## 0. 프로젝트
- 이름: 엄마가 내 나이였을 때 (`when-mom-was-my-age`)
- 한 줄 소개: 출생연도 두 개(나·엄마)로 그해 생애단계 문장과 한국 공식통계(물가·짜장면·버스·최저임금·출생아)를 겹쳐 보는 웹앱
- 형태: 웹앱 (정적 프론트엔드, 서버·DB·유료 API 0원)
- 도메인: `https://mom.trendtopichub.com/`
- 스택: React 19 + TypeScript 5.9 + Vite 7 + Tailwind CSS 4 + react-router-dom 7 + vitest 3
- 배포: Vercel (`vercel.json`: SPA rewrite + 폰트 캐시 헤더)

## 1. 명령 (이것만 쓴다)
```bash
npm ci
npm run dev           # vite (127.0.0.1)
npm run build         # tsc -b && vite build
npm run preview -- --port 4191
npm test              # vitest run (계산·문장·데이터 무결성·공유 링크·파일명)
npm run data:build    # scripts/build-years.mjs → src/data/years.json
node scripts/visual-check.cjs   # 실브라우저 플로우 + PNG 검수 (preview 서버 필요)
```
- 커밋 전 필수: `npm run build` → `npm test`. 하나라도 실패하면 **커밋하지 않는다**.
- `scripts/visual-check.cjs`는 데스크톱 1280×800 · 모바일 390×844에서 랜딩→입력→결과→9:16·1:1 PNG 다운로드→공유 링크 재진입→가족 확장 케이스까지 돌린다.
- 배포: main 푸시 → Vercel 자동 배포.

## 2. 승인 경계 (위반 시 작업 중단)
스스로 해도 되는 것: 파일 읽기, 코드 수정, 로컬 빌드·테스트, 브랜치 생성, 커밋.
**먼저 물어야 하는 것**:
1. `main` 머지·푸시, 태그 푸시, `git push --force`
2. Vercel 프로덕션 배포·도메인/CNAME/DNS 변경
3. 결제 기능 추가(990원 「3대 액자」는 현재 비활성 미리보기만 있다), 유료 API·구독 코드
4. 파일 삭제, `ads.txt`·`robots.txt`·`sitemap.xml`·`vercel.json` 수정
5. 비밀키·토큰이 필요한 단계
- 비밀값은 절대 커밋하지 않는다. `dist/`·`node_modules/` 커밋 금지.

## 3. 작업 절차
1. 관련 파일을 먼저 읽고 현재 동작을 한 줄로 요약한다.
2. 계획을 **3줄 이내**로 먼저 쓰고(무엇을·왜·영향 범위), 그다음 코드를 고친다.
3. 변경은 **최소 diff**. 요청 밖 리팩터링·포맷팅·의존성 업그레이드를 섞지 않는다.
4. 빌드·테스트를 실제로 돌리고 출력을 그대로 붙인다. 못 돌렸으면 "못 돌림"이라고 쓴다.
5. 1커밋 = 1목적. 메시지는 `feat|fix|chore|refactor|docs(scope): 한국어 요약`.

## 4. 코드 규칙
- TypeScript `strict`. `any`·`@ts-ignore` 금지(불가피하면 `unknown` + 타입 가드).
- 계산은 `src/lib/engine.ts`의 순수 함수. 컴포넌트에 계산식을 넣지 않는다.
- 생애단계 문장·포맷은 `src/lib/format.ts`, 공유 링크·카드 문구는 `src/lib/share.ts`·`card.ts`.
- 스타일은 Tailwind 4 유틸만. 인라인 `style`·임의 색상값 남발 금지. 다크 배경 기본.
- 문구는 한국어, 버튼은 동사형("겹쳐보기"). 모바일 360px에서 가로 스크롤 0, 터치 타깃 44px 이상.
- 결과 카드 PNG(9:16 1080×1920, 1:1 1080×1080)는 `document.fonts.ready` 뒤 Canvas로 렌더한다.

## 5. 데이터 규칙 (`src/data/years.json` · `scripts/build-years.mjs`)
- 원자료 출처(CPI·최저임금·버스·짜장면·출생아·대표 사건)는 `README.md` 표와 함께 관리한다. 새 출처를 넣으면 README도 같은 커밋에서 고친다.
- `years.json`은 손으로 고치지 않는다. `npm run data:build`로만 만든다.
- 값이 비어 있는 해(예: 1940~1964)는 억지로 채우지 않고 "자료 없음"으로 안내한다.
- `years.json`를 바꾼 뒤에는 `npm test`(데이터 무결성 테스트)를 반드시 돌린다.

## 6. AdSense·개인정보 (필수)
- `public/ads.txt`(pub-2988340683154911)를 지우거나 도메인을 바꾸지 않는다.
- AdSense 로더는 실서비스 도메인(`*.trendtopichub.com`)에서만 동적으로 로드한다(프리뷰 가드). 로컬·미리보기에서는 광고 요청 자체가 없어야 한다.
- 슬롯 ID는 `src/lib/ads.ts`의 `AD_SLOT_DEFAULT` 한 곳에서만 읽는다. 비어 있으면 광고 요청도, 광고 영역 표시도 하지 않는다(개발용 안내 문구·빈 점선 박스 금지).
- 개인정보처리방침은 `/privacy` 라우트(`src/pages/Privacy.tsx`), 약관은 `/terms`(`src/pages/Terms.tsx`). 푸터 링크를 유지한다.
- 문구에 확정 수익·보장 표현 금지. 계산 결과에는 "추정·참고용" 안내를 붙인다.

## 7. 지표·바이럴 규칙
- 첫 화면에서 30초 안에 결과 1개를 보여준다. 회원가입을 결과 앞에 두지 않는다.
- 핵심 루프: 결과 카드 저장 → 공유 링크 재진입 → 가족 확장.
- 이벤트 이름은 `snake_case`로 고정.

## 8. 배포·검증 점검 (푸시 후)
| # | 항목 | 확인 |
|---|---|---|
| 1 | 빌드 | `tsc -b && vite build` 통과, 경고 0 |
| 2 | 테스트 | `vitest run` 전부 통과 |
| 3 | 도메인 | `https://mom.trendtopichub.com/` HTTP 200, 콘솔 에러 0 |
| 4 | 광고·방침 | `/ads.txt` 200, `/privacy` 라우트 정상 |
| 5 | 공유 | OG 미리보기 이미지·제목 정상, 공유 링크 재진입 시 같은 결과 |
| 6 | 모바일 | 390×844 가로 스크롤 0, 카드 PNG 저장 성공 |

## 9. 커밋·PR
```bash
npm run build && npm test
git add -A && git commit -m "fix(engine): 변경 요약"
git push origin <branch>
```
- PR 본문: ①무엇을 ②왜 ③검증(명령 출력) ④사용자 영향 ⑤롤백 방법.

## 10. 응답 형식
1. 결론 1줄
2. 변경 파일 목록(경로 + 한 줄 설명)
3. 실행한 명령과 결과 요약(실패는 그대로)
4. 다음에 운영자가 할 일(있다면 번호로)
5. 승인이 필요한 항목이 있으면 맨 끝에 `승인 필요: …` 한 줄

## 11. 하지 말 것
- 요청 없는 의존성 추가·메이저 업그레이드
- 승인 없는 프로덕션 배포·결제 연동·광고 슬롯 변경
- 확인 없이 "배포 완료"라고 쓰기
- 사용자 데이터·키를 로그에 출력
- 광고 클릭 유도 문구, 실제 광고 ID로 자체 테스트

---

<!-- 초안 생성 2026-12-20 · documents/coding-setup/CLAUDE_AGENTS_PATCH_PLAN.md · 승인 후 커밋 -->
