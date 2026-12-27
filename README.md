# ReplyLab (리플라이랩) — B2B AI DM 자동화 소개 사이트

인스타 DM·카톡·쇼핑몰 CS를 3초 만에 자동화하는 B2B 스튜디오 **리플라이랩(ReplyLab)** 의 소개·구축 사례·요금제·무료 진단 신청서를 담은 정적 웹사이트입니다.

- 라이브 URL: <https://shifox8.github.io/replylab-b2b/>
- 저장소: <https://github.com/SHIFox8/replylab-b2b>
- 구성: 순수 HTML / CSS / JavaScript (빌드 도구 없음) · Pretendard 가변 폰트(jsDelivr CDN)

---

## 1. 파일 구조

```
replylab-b2b/
├── index.html   # 전체 페이지 마크업 (헤더 · 히어로 DM 시뮬레이터 · 7개 섹션 · 푸터 · 요약 모달)
├── style.css    # 디자인 토큰 · 컴포넌트 · 반응형(≤1080 / ≤960 / ≤820 / ≤640 / ≤380)
├── app.js       # 설정 상수(BRAND, SHEET_WEBHOOK_URL) · 인터랙션 전부
├── og.png       # 소셜 공유 미리보기 이미지 (1200×630)
└── README.md
```

## 2. 한 줄 설정 (app.js 상단)

```js
/* Google Apps Script 웹앱(/exec) URL. 비워 두면 요약 카드 + 복사 + mailto 모드로 동작 */
const SHEET_WEBHOOK_URL = "";

/* 임시 브랜드명 — 바꾸면 로고·푸터·메일 제목·요약 카드에 전부 반영 */
const BRAND = {
  name: "ReplyLab",
  nameKo: "리플라이랩",
  email: "seednovel86@gmail.com",
};

/* 데모 시뮬레이터 자동응답까지 걸리는 시간(ms). 기본 1800ms (3초 이내) */
const SIM_REPLY_DELAY = 1800;
```

- **브랜드명 변경**: `BRAND.name` / `BRAND.nameKo` / `BRAND.email` 만 바꾸면 `[data-brand]`, `[data-brand-ko]`, `[data-email-text]`, `[data-email-link]` 요소가 자동으로 갱신됩니다. 로고 아이콘·파비콘은 파란 라운드 사각형 + 말풍선 SVG입니다.
- **공개 개인정보 없음**: 실명·개인 휴대폰 번호·집 주소는 코드·마크업 어디에도 없습니다. 문의 수신은 `seednovel86@gmail.com` 하나로만 연결됩니다.

## 3. 페이지 구성

| # | 섹션 | ID | 내용 |
|---|------|----|------|
| — | 헤더 | `#siteHeader` | 로고 · 메뉴(해결하는 문제 / 작동 방식 / 구축 사례 / 요금제) · `무료 진단 문의` CTA · 모바일 햄버거 메뉴 |
| — | 히어로 | `#top`, `#simulator` | 카피 2종 + CTA 2개 + **인터랙티브 인스타 DM 시뮬레이터** |
| 01 | 문제 → 해결 | `#problem` | Before(수동 응대) vs After(ReplyLab) 5개 항목 비교 |
| 02 | 작동 방식 | `#how-it-works` | 4단계 프로세스 + INPUT → ENGINE → OUTPUT 흐름도 |
| 03 | 지원 채널 · 범위 | `#channels` | Instagram DM / 댓글 자동 DM / 카카오톡 채널 / 구글 시트·주문 폼 (4카드) |
| 04 | 구축 사례 | `#cases` | Case 01 FitIt(@fitit.ai.kr) · Case 02 당근·소상공인 주문 자동화 (가상 실적 0건) |
| 05 | 요금제 | `#pricing` | Starter 89만 원 / Growth 189만 원(추천) / Custom 300만 원~ + 보안 신뢰 배지 |
| 06 | FAQ | `#faq` | 아코디언 5문항 (Meta 공식 API · 구축 기간 · 개인정보 · 유지보수 · 휴업/계약) |
| 07 | 무료 진단 · 견적 문의 | `#contact` | 이메일 복사 + 4단계 진행 안내 + 신청서 폼 + 인라인 요약 카드 |
| — | 푸터 | `footer` | ReplyLab (리플라이랩) · seednovel86@gmail.com · © 2026 |

### 인터랙티브 DM 시뮬레이터

- 하단 버튼 4개(`사이즈 문의` / `가격/링크` / `교환·반품` / `입금 확인`)를 누르면
  ① 고객 말풍선 추가 → ② `작성 중…` 점 3개 타이핑 인디케이터 → ③ **1.8초 뒤** 자동응답 말풍선 + 카드(사이즈표 / 최저가 비교 / 교환 절차 / 주문·입금 확인 + 구글 시트 기록)가 뜹니다.
- 타이핑 중에는 버튼이 잠기고, `대화 초기화`로 첫 상태로 돌아갑니다.
- 모든 시나리오 데이터는 `app.js` 의 `SIM_SCENARIOS` 객체 한 곳에서 수정할 수 있습니다.
- 히어로의 `작동 예시 보기` 버튼은 시뮬레이터로 스크롤하며 강조 링(pulse) 후 첫 질문 버튼에 포커스를 줍니다.

### 견적 문의 폼 동작

1. **검증**: 회사·브랜드명, 담당자 이메일/연락처(이메일 또는 전화 형식), 업종, 월 평균 문의 건수, 희망 채널 1개 이상 — 5개 필수. 실패 시 필드 아래 인라인 오류 + `aria-invalid` + 첫 오류로 스크롤/포커스.
2. **`SHEET_WEBHOOK_URL` 이 비어 있을 때(기본값)**
   - 요약 카드 모달이 열립니다: 입력값 전체 + 작성 일시
   - `메일 앱으로 보내기` → `mailto:seednovel86@gmail.com?subject=...&body=...` (제목·본문에 요약 자동 채움)
   - `내용 복사` → 클립보드 복사 + "복사됨 ✓" 피드백 (실패 시 `execCommand` 폴백)
   - 모달을 닫아도 폼 아래에 같은 요약 카드가 남아 다시 복사/메일 전송 가능, `내용 수정하기`로 폼으로 복귀
3. **`SHEET_WEBHOOK_URL` 이 설정돼 있을 때**
   - 같은 payload를 `fetch(URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })` 로 전송
   - 성공 시 모달 문구가 "신청서가 전송됐어요"로 바뀌고, 실패 시에도 요약 카드 + 복사 + mailto 로 끝까지 접수 가능 (먹통 없음)

#### payload 예시

```json
{
  "company": "데일리룩 스튜디오",
  "contact": "owner@dailylook.kr",
  "industry": "의류·패션",
  "channels": ["Instagram DM", "인스타 댓글 자동 DM"],
  "volume": "100~500건",
  "plan": "Growth (그로스)",
  "message": "야간 DM 응대가 가장 급합니다.",
  "submittedAt": "2026-12-27T11:58:00.000Z",
  "source": "https://shifox8.github.io/replylab-b2b/",
  "form": "replylab-b2b"
}
```

## 4. Google Sheets 자동 접수 연결하기 (선택)

1. 새 Google 스프레드시트를 만들고 시트 이름을 `진단신청`으로 바꿉니다.
2. `확장 프로그램 → Apps Script`에 아래 코드를 붙여넣고 시트 ID를 채웁니다.

```js
const SHEET_ID = '여기에_스프레드시트_ID';
const SHEET_NAME = '진단신청';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
    sheet.appendRow([
      new Date(),
      d.company || '',
      d.contact || '',
      d.industry || '',
      (d.channels || []).join(', '),
      d.volume || '',
      d.plan || '',
      d.message || '',
      d.source || '',
    ]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
```

3. `배포 → 새 배포 → 웹앱` · 실행 계정 `나` · 액세스 권한 `모든 사용자` → 배포 후 나오는 `/exec` URL을 복사합니다.
4. `app.js` 최상단의 `SHEET_WEBHOOK_URL` 에 그 URL을 붙이고 커밋·푸시하면 끝입니다.
   (첫 행에 `접수일시 | 회사·브랜드명 | 담당자 연락처 | 업종 | 희망 채널 | 월 문의 건수 | 관심 플랜 | 궁금한 점 | 유입 URL` 헤더를 넣어 두면 보기 편합니다.)

> 참고: 브라우저 `no-cors` 요청 특성상 응답 본문은 읽지 않으며, 전송 요청이 정상 발송되면 성공 상태로 표시합니다. 실패(네트워크 오류) 시에도 요약 카드·복사·메일 전송이 그대로 제공됩니다.

## 5. 디자인 시스템

사용자가 싫어하는 "네온 보라/파랑 범벅 · 번쩍이는 그라데이션 · 싸구려 AI 티"를 배제한 **토스 비즈니스 / 리니어 / 클린 에디토리얼 B2B** 스타일입니다.

| 토큰 | 값 | 용도 |
|------|----|------|
| `--bg` / `--bg-soft` | `#FFFFFF` / `#F7F8FA` | 기본 배경 / 교차 섹션 배경 |
| `--bg-tint` | `#F2F6FE` | 신뢰 배지 등 은은한 강조면 |
| `--ink` / `--ink-2` / `--ink-3` | `#111318` / `#4E5968` / `#6B7684` | 제목 / 본문 / 보조 텍스트 |
| `--line` / `--line-strong` | `#E5E8EB` / `#D1D6DB` | 1px 보더 |
| `--brand` / `--brand-soft` / `--brand-line` | `#1D4ED8` / `#EBF1FE` / `#C7D7FC` | 딥 코발트 단색 포인트 |
| `--ok` / `--ok-soft` | `#0E8A5C` / `#E8F6EF` | 입금 확인 등 성공 상태 |
| 폰트 | `Pretendard Variable` (jsDelivr CDN) | 제목 700~800 · 자간 -0.03~-0.05em · `word-break: keep-all` |
| 라운드 | 카드 16~26px · 버튼 10~14px · pill 999px | |

- 버튼: 기본 액션 `#111318` 블랙, 전환 액션(폼 제출·추천 요금제) 딥 코발트, 보조 화이트 + 1px 보더.
- 아이콘: 전부 인라인 SVG (1.7px 스트로크) — 이모지·아이콘 폰트 미사용.
- 모션: 등장 페이드업(IntersectionObserver) · 호버 리프트 · `prefers-reduced-motion` 시 전부 해제.
- 접근성: 시맨틱 랜드마크, 스킵 링크, `aria-expanded`/`aria-controls`/`inert` 아코디언, 모달 `role="dialog"` + `aria-modal` + 포커스 트랩 + ESC 닫기, `aria-live` 대화 로그, 폼 라벨/`aria-invalid`/`aria-describedby`, `:focus-visible` 링.
- 반응형: 1440px 데스크톱 ↔ 390px 모바일 가로 스크롤 0. 모바일에서는 모달이 바텀시트로 열립니다.

## 6. 로컬 미리보기 · 배포

```bash
# 로컬 미리보기 (정적 서버)
cd replylab-b2b
python3 -m http.server 8765
# → http://127.0.0.1:8765/

# GitHub Pages 재배포 (main 브랜치 루트를 그대로 배포)
git add -A && git commit -m "..." && git push origin main
```

GitHub Pages 설정(최초 1회):

```bash
gh api -X POST repos/SHIFox8/replylab-b2b/pages -f source[branch]=main -f source[path]=/
# 또는 이미 있으면: gh api -X PUT repos/SHIFox8/replylab-b2b/pages -f source[branch]=main -f source[path]=/
```

## 7. 검수 결과 (Playwright, 2026-12-27)

데스크톱 **1440×900** · 모바일 **390×844** 두 뷰포트에서 실제 브라우저로 검증 (172/172 통과):

- HTTP 200, 콘솔 에러 0, 페이지 에러 0, 실패 요청 0, Pretendard 폰트 로드 확인
- 가로 스크롤 0 (`scrollWidth == innerWidth`: 데스크톱 1440, 모바일 390) — 인터랙션 후에도 동일
- 7개 섹션 + 헤더/푸터/모달 존재, 히어로 카피 일치, 실명·휴대폰·주소 미노출
- DM 시뮬레이터 4개 시나리오: 타이핑 인디케이터 표시 → 버튼 잠금 → 1.8초 뒤 자동응답 + 카드 렌더 → 버튼 복구 → `대화 초기화` 동작
- FAQ: 초기 닫힘 → 클릭 열림 → 다른 항목 클릭 시 자동 닫힘 → 재클릭 닫힘
- 요금제 CTA 클릭 → 폼 `관심 플랜` 자동 선택 + 문의 섹션으로 스크롤
- 폼: 빈 제출 시 필수 5개 오류 표시·제출 차단, 잘못된 연락처 거부, 입력 시 오류 해제 → 정상 제출 시 요약 모달 열림(8개 행) → `mailto` 제목·본문 생성 → 클립보드 복사 피드백 → ESC 닫기 → 인라인 요약 유지 → `내용 수정하기`
- 모바일: 햄버거 메뉴 열기/링크 클릭 시 닫기/ESC 닫기
- 스크린샷: `attachments/2026-12-27/replylab-desktop.png` (1440×8814) · `attachments/2026-12-27/replylab-mobile.png` (780×29440, DPR 2)

## 8. 개인정보 · 정직성 원칙

- 공개 사이트에 **실명·개인 휴대폰 번호·집 주소를 기재하지 않았습니다.** 연락처는 `seednovel86@gmail.com` 뿐입니다.
- **거짓 실적 · 가짜 고객사 · 가짜 후기 0건**: 사례 2건은 모두 실제로 구축한 내부 프로젝트(FitIt 인스타 DM 자동응답 프로토타입, 당근·소상공인 구글 시트 주문 폼 프로토타입)이며, 외부 고객사가 아님을 본문·각주에 명시했습니다.
- 시뮬레이터 카드의 상품·가격·주문번호는 모두 "데모" 라벨이 붙은 예시 데이터입니다.
- FAQ·보안 배지의 "정보보호 전공 기반 최소 권한 · 개인정보 마스킹 설계"는 실제 운영 원칙을 기재한 것입니다.
