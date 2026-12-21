# CHANGELOG — esstone.co.kr (scandi/)

## 2026-12-21 · 채널 안내 페이지 `/link` — 명함 QR 이 가리키는 고정 주소

- **kevin 요청**: 네이버 블로그 · 인스타그램 · 홈페이지 · 카카오톡 등 회사를 알리는 채널을 QR 로 명함에 넣는다. QR 을 만든 뒤에도 링크를 계속 넣고 뺄 수 있어야 한다 → 세 가지 방식(우리 홈페이지 안 페이지 / 링크 모음 서비스 / QR 사이트의 수정 가능한 QR) 중 **우리 홈페이지 안 페이지(A안)** 선택.
- **구조**: QR 에는 `https://esstone.co.kr/link` 한 주소만 들어간다. 링크를 넣고 빼는 일은 이 페이지를 고치는 것으로 끝나고, QR 과 명함은 그대로다. **`/link` 주소(폴더 `scandi/link/`)는 명함에 인쇄되므로 바꾸거나 지우면 안 된다.**
- **새 파일 `scandi/link/index.html`**: 혼자 서는 페이지(공통 헤더 · 푸터 · 연말 팝업 · 상담 위젯 없음, CSS 는 페이지 안에). 위에 헤더와 같은 로고 + LX Z:IN 공식대리점 표기(B Type 원본 그대로, 쇼룸 모바일과 같은 46px), 한 줄 소개, 아래에 목록(위 검은 줄 + 회색 구분선 — 스토어 표와 같은 틀). 색은 검정 · 회색뿐, 글꼴은 Pretendard 하나(로고만 Cormorant · Noto Serif KR "은성" 두 글자).
- **지금 들어 있는 링크**: 홈페이지 · 네이버 블로그(`blog.naver.com/esstones`) · 카카오톡 상담(채널 1:1 채팅) · 전화(031-544-7272) · 오시는 길(네이버 지도, contact 와 같은 주소). 전화 · 오시는 길은 요청에 없었지만 명함에서 들어온 사람이 바로 쓰는 것이라 넣었다 — kevin 이 빼라고 하면 `<li>` 한 덩어리만 지우면 된다.
- **인스타그램**: 아직 계정이 없어 목록 안에 주석으로 넣어 두었다. 계정을 열면 주석을 풀고 아이디 두 군데만 바꾼다.
- 넣고 빼는 법: `<ul class="lk-list">` 안의 `<li>…</li>` 한 덩어리가 링크 하나다(파일 맨 위 주석에도 적어 둠).
- 검색에는 안 나오게 `noindex, follow`, sitemap 에도 넣지 않았다. `_headers` 에 `/link` · `/link/` 를 캐시 없음으로 적었다 — 고치면 바로 반영된다.
- **QR 원본 `docs/link-qr/`**(배포되지 않는 폴더): `eunsung-link-qr.pdf`(인쇄용 · 먹 1도) · `.svg` · `.png`(2220px) + 만드는 스크립트 `make-qr.py`. 버전 3(29×29) · 오류 복원 Q(약 25%) · 둘레 여백 4칸.
- 확인: 320 · 360 · 390 · 430 · 1440 폭에서 가로 넘침 · JS 오류 · 없는 파일 없음. QR 은 PDF · SVG · PNG 를 각각 다시 읽어 `https://esstone.co.kr/link` 가 나오는 것, 명함 크기로 줄이고 흐리게 한 것도 읽히는 것을 확인.
- **kevin 확인이 필요한 것**: ① 네이버 블로그 주소는 프로젝트 기록의 값이다(이 작업 환경에서는 네이버가 열리지 않는다) — 휴대폰에서 한 번 눌러 볼 것. ② 본인쇄 전에 실제 크기로 뽑아 아이폰 · 갤럭시로 찍어 볼 것(QR 2cm 이상, 둘레 여백 유지, 밝은 바탕에 검정).

## 2026-12-17 · 갤러리 — 제목 아래 설명 문구 삭제

- **kevin 요청**: 갤러리 제목 아래 문구("은성 직영 공장에서 가공하고 직접 시공한 현장입니다. 사례를 누르면 사용한 컬러와 시공 범위를 볼 수 있습니다.")가 별로다 → 대안 몇 개를 봤고 "아예 빼자".
- `scripts/build-portfolio.js`: 목록 템플릿의 `.pfx-head` 에서 `<p>` 한 줄 삭제(제목 "갤러리"만 남는다), EN 사전의 그 두 문장 항목도 삭제 → 다시 빌드. 바뀐 생성물은 `portfolio.html` · `js/i18n-portfolio.js` 뿐이고 상세 57개는 그대로다.
- `portfolio.css` 는 손대지 않았다(`.pfx-head p` 규칙은 쓰는 곳 없이 남아 있음) — `ASSET_V` 변동 없음. 검색·공유용 설명(meta description · og)은 그대로 둔다.
- 확인: PC 1440 · 모바일 390 에서 제목 → 필터 줄 간격 그대로(36px · 22px), 가로 넘침 · JS 오류 없음, EN 제목 "Gallery".

## 2026-12-17 · 카카오톡 상담 링크 — 쇼룸 · 색상 상세도 채널로 (오픈채팅 주소 전부 제거)

- **kevin 요청**: "오픈채팅 싹 없애고 다 채널로. 쇼룸 · 색상 상세 오픈채팅도 채널로 바꿔 줘." (보호 파일 2개 수정 허락)
- **보호 파일 `product-detail.html`**: "카카오톡 상담" 버튼 주소 → `https://pf.kakao.com/_ZVyxmX/chat`. 스크립트 참조 `inquiry-widget.js` → `?v=20261217`(처음 붙임), `mobile-nav.js?v=20261215` → `20261217`. 그 밖에는 손대지 않았다.
- **보호 파일 `showroom.html`**: 본문에 카톡 주소는 없다. 스크립트 참조 두 줄만 위와 같이 `?v=20261217` — 예전 방문자에게 옛 위젯(오픈채팅)이 남지 않게.
- 저장소 루트의 옛 시안 `eunseong_redesign.html`(배포 안 됨)에 남아 있던 오픈채팅 주소 11곳도 채널 주소로 바꿨다. 이제 코드 어디에도 `open.kakao.com` 이 없다(이 CHANGELOG 와 MEMORY.md 의 기록 제외).
- 채널 채팅 가능 시간: kevin 요청으로 파트너센터에서 평일 09:00~18:00 → **평일 08:30~18:00** 으로 바꿨다(요일은 그대로 월~금).
- 오픈채팅방 자체는 kevin 이 그대로 둔다(예전 방문자 · 이미 대화 중인 고객용).

## 2026-12-17 · 카카오톡 상담 링크 — 오픈채팅 → 카카오톡 채널 1:1 채팅

- **kevin 요청**: 카카오톡 채널(LX하우시스 은성 포세린)을 개설했으니 카톡을 연결해 달라.
- 주소: `https://open.kakao.com/o/sS7BnYyc`(오픈채팅) → `https://pf.kakao.com/_ZVyxmX/chat`(채널 1:1 채팅). 채널 홈은 `https://pf.kakao.com/_ZVyxmX`. 채널 공개 · 검색 허용 · 1:1 채팅(09:00~18:00)은 파트너센터에서 켜져 있는 것을 확인만 했다(설정 변경 없음).
- 바꾼 곳: `assets/js/inquiry-widget.js`(플로팅 버튼 · 모바일 하단 바) · `assets/js/mobile-nav.js` · `assets/js/holiday-popup.js` · `index.html`(문의 섹션 · 푸터) · `contact.html` · `store.html` · `store-gorilla-grip.html` · `scripts/build-portfolio.js`(→ 다시 빌드: `portfolio.html` + 상세 57개).
- 캐시: `inquiry-widget.js` 참조에 처음으로 `?v=20261217` 을 붙였다(그동안 버전 없이 불러와서 재방문자는 옛 주소가 남는다). `mobile-nav.js` · `holiday-popup.js` 도 `?v=20261217`. 대상: about · bmc · bmc/products · contact · facility · index · privacy · store 2개 · `build-portfolio.js` 템플릿.
- **남은 것(보호 파일 — 같은 날 위 항목에서 처리함)**: `product-detail.html` 의 "카카오톡 상담" 버튼 1곳은 아직 오픈채팅 주소다. `showroom.html` · `product-detail.html` 은 스크립트 `?v=` 도 그대로라, 예전에 방문한 사람은 이 두 페이지에서 옛 주소(오픈채팅)가 나올 수 있다. 오픈채팅방을 닫기 전에 이 둘부터 바꿀 것.

## 2026-12-16 · 스토어 — 강압 변압기 "필요" → "포함"

- **kevin 요청**: 변압기도 같이 준다. 전원 칸의 "강압 변압기 필요"를 없애 달라.
- `store.html`: 전원 "110–120V (강압 변압기 포함)", 구성에 강압 변압기 추가.
- `store-gorilla-grip.html`: 오른쪽 구매 정보의 전원 · 사양 표의 전원(작은 글씨 "국내 220V용 강압 변압기 포함", 1kVA 권장 문구 삭제) · 구성품 표에 "강압 변압기 1대" 줄 추가, "구성품에 들어 있지 않습니다" 안내 삭제 · 구매 전 확인의 전원 · 사용 순서 2번 · FAQ("국내 220V에서 쓸 수 있나요?" → 쓸 수 있다, 변압기 함께 제공).
- 남겨 둔 것: "220V 콘센트에 본체를 바로 꽂으면 펌프 모터가 손상되니 변압기를 거쳐 연결" 주의 문구(구매 전 확인 · FAQ). 변압기 용량은 확인된 값이 없어 적지 않았다.
- store.css 는 그대로라 `?v=` 변동 없음. 확인: 10개 폭에서 가로 넘침·JS 오류 없음.

## 2026-12-16 · 스토어 전면 개편 — 쇼핑몰 상품 페이지 틀 · 금색·남색 제거 · 가격 "문의" · 재고 삭제

- **kevin 요청**: "스토어가 너무 AI 같다 · 글씨체 바꾸기 · 금색 쓰지 말 것 · 파란색+흰 바탕도 AI 같다 · 실제 스토어 페이지처럼 자연스럽게 · 재고 수량 없애고 가격은 문의 · 내용 자세하게 · 전체 다 바꾸기".
- **디자인(`assets/css/store.css` 새로 씀, 접두사 `.st-*` → `.stx-*`)**: 일반 쇼핑몰 상품 페이지 틀. 색은 검정·회색뿐(잉크 #1c1c1c · 표 머리칸 #f6f6f6), 예외는 카카오톡 단추의 카카오 노랑 하나. 글꼴은 Pretendard 하나(Cormorant · Noto Serif 는 헤더·푸터 로고에만). 없앤 것: 남색 히어로 · 금색 영문 소제목(STORE · 스토어 류) · 세리프 제목 · 01~04 번호 카드 · 그림자 카드 · 스크롤 등장 애니메이션(reveal.js 참조도 뺌) · 영문 감성 문구(Visit the showroom.) · 어두운 푸터(홈·갤러리와 같은 밝은 푸터로).
- **`store.html`(목록)**: 위치 표시 → 제목 → 상품 한 줄(사진 · 브랜드 · 이름 · 설명 · 요약 4줄 · 가격 문의 · 상품 보기/구매 문의) → 구매 안내 표. 상품이 늘면 `<li class="stx-item">` 을 이어 붙이면 된다.
- **`store-gorilla-grip.html`(상세)**: 왼쪽 사진(큰 사진 1 + 작은 사진 4, 누르면 크게 보기) + 오른쪽 구매 정보(이름 · 가격 문의 · 구매 문의/카카오톡/전화 · 요약 6줄 — 스크롤해도 따라온다) → 탭(상품 설명 · 사양·구성품 · 사용 방법 · 배송·결제 · 자주 묻는 질문 · 구매 문의, 헤더 아래에 붙고 보고 있는 구간이 켜진다) → 본문.
  - 본문은 대부분 표(위 검은 줄 + 회색 머리칸): 부품별 역할(사진에 번호 1~6, 표와 짝) · 이전 모델과 비교 · 쓰는 작업 · 구매 전 확인 · 사양 13줄 · 구성품 · 사용 순서 7단계 · 케이스 라벨 주의사항 5(사진과 나란히) · 사용 후 관리 · 배송·결제 · FAQ 8 · 구매 문의 폼.
  - 폼은 예전과 같은 함수(`/.netlify/functions/contact`, inquiry_type "구매 문의 · Gorilla Grip 2.1 진공 심세터")로 보낸다. 입력칸 id 는 `stx…` 로 바뀜.
- **가격·재고 삭제**: 3,500,000원 → "가격 문의"(본문 · meta description · og · `product:price` 메타 · 검색창 색인). "재고 3대 · 소량 한정" 삭제(본문 · 사진 alt · 수량 선택은 1대/2대/3대 이상으로). JSON-LD 의 Product · Offer · ItemList 는 뺐다 — 가격 없는 Offer 는 검색 콘솔에 오류로 잡힌다. 가격을 다시 표시하게 되면 되살릴 것.
- **사진**: 예전 쇼룸 촬영본에서 다시 잘랐다(보정 없음). 갤러리용 정사각 `images/store/gg21-kit · gg21-pump · gg21-clamp · gg21-case-label.webp` + 작은 사진 `-t.webp`, 본문용 `gg21-case-closed.webp`. `/images/*` 가 1년 캐시라 새 이름. 케이스 3개가 쌓인 사진(`gorilla-grip-04-boxes.webp`)과 `gorilla-grip-card.webp` 는 이제 쓰는 곳이 없다(파일은 남겨 둠).
- **팝업·문의 위젯**: 두 페이지 모두 연말 팝업이 작은 탭으로 시작한다(갤러리 상세의 QUIET_POPUP 과 같은 방식 — 큰 카드가 가격·구매 단추를 덮었다). 상세의 `id="inquiry"` 는 뺐다 — 플로팅 "견적 문의"와 팝업 "무료 실측 신청하기"가 장비 구매 폼으로 내려가던 것을 contact.html 로 가게.
- **`assets/js/search-overlay.js`**: 스토어 두 항목 설명에서 가격·"미국 직수입" 문구를 뺐다. 참조를 `?v=20261216` 으로 — about · bmc · bmc/products · contact · facility · index · privacy · store 2개 · `build-portfolio.js` 템플릿(다시 빌드, 갤러리 58개 파일은 이 한 줄만 바뀜). **보호 파일 showroom.html · product-detail.html 은 손대지 않아 `?v=20261215` 그대로** — 어제 이후 다녀간 브라우저는 그 두 페이지의 검색창에서 옛 설명(가격 포함)이 보일 수 있다.
- `sitemap.xml`: 스토어 두 주소 lastmod → 2026-12-16.
- 확인(로컬 서버 + 헤드리스 크롬, 1920 · 1440 · 1366 · 1280 · 1024 · 768 · 430 · 390 · 360 · 320): 가로 넘침 없음 · JS 오류 없음 · 없는 파일 없음. 작은 사진 → 큰 사진 → 크게 보기(화살표·Esc) · 탭 이동과 켜짐 표시 · FAQ 펼침 · 폼 빈칸 검사와 전송 흐름(가짜 응답) 확인.
- **kevin 확인이 필요한 것**: ① 사용 순서 7단계와 "사용 후 관리"는 케이스 라벨 + 일반적인 이음 작업 순서로 쓴 것 — 실제 쓰는 분(실장님) 확인. ② 교환·반품·품질보증(A/S) 기준은 정해진 내용이 없어 넣지 않았다. ③ EN 전환 시 스토어 본문은 한국어 그대로다(예전에도 그랬다).

## 2026-12-15 · 갤러리 `yangpyeong-kitchen-bath`(양평 카모플라쥬) — ChatGPT 보정본 → 실제 사진

- **kevin 요청**: 지금 올라간 사진은 ChatGPT 로 보정한 것인데 소비자가 전화로 "유광이냐"고 물었다. 살짝만 보정한 실제 사진 느낌으로 가야 한다 → kevin 이 보낸 원본 3장으로 교체.
- 사진: `05.jpg`(아일랜드 정면 — 대표, 예전 01 자리) · `04.jpg`(싱크대 쪽 상판, 예전 02 자리) · `06.jpg`(세면대, 세로 · pos 50% 62%). 긴 변 1600px 로만 줄이고 EXIF 를 뺐다 — **색·밝기 보정은 하지 않았다**. 카드용 `-card.webp` 도 새로. `/images/*` 가 1년 캐시라 새 이름을 썼고, 예전 01~03(보정본)은 지웠다.
- `data/cases.json` 의 photos 만 바꾸고 다시 빌드(목록 카드 · 상세 · `case-refs.json` → 색상 상세 WM105 의 "이 컬러로 시공한 공간" 첫 사진도 바뀜). 제목·설명·컬러는 그대로.
- **앞으로**: 갤러리 사진은 ChatGPT 로 다시 그린 보정본을 쓰지 않는다(표면 광택·질감이 실제와 달라 보인다). 실제 사진 + 가벼운 보정까지만. 다른 사례에도 같은 식의 보정본(1448×1086 크기 파일이 대체로 그렇다)이 남아 있다 — kevin 이 원본을 주면 바꾼다.
- 참고(미수정): 12월 팝업 사진 `images/promo/holiday-kitchen-2026.jpg` 도 이 주방의 보정본이다.

## 2026-12-15 · 쇼룸을 소재별 페이지로 분리 — "소재 컬렉션" · 탭 · 금색 SHOWROOM 제거

- **kevin 요청**: "소재 컬렉션 자체를 없애고, 포세린에 들어가면 엔지니어드 스톤·인조대리석·BMC 로는 못 들어가게 — 각각 분리", "금색 SHOWROOM · 쇼룸 은 별로 — 없애거나 다른 걸".
- **보호 파일 `showroom.html`(kevin 요청)**: 파일·주소는 그대로(`showroom.html?cat=PORCELAIN|VIATERA|HIMACS|BMC`)인데 화면은 소재마다 따로다.
  - 큰 제목 "소재 컬렉션" → 그 소재 이름(포세린 / 엔지니어드 스톤 / 인조대리석 / BMC), 설명도 소재별 한 줄(`PAGE_HEAD`). 공통 문구 "포세린부터 BMC까지…전 소재"는 삭제.
  - 금색 영문 소제목 "SHOWROOM · 쇼룸" 삭제(대신 넣은 것 없음).
  - **카테고리 탭(`#cat-tabs`) 삭제** — 페이지 안에서 다른 소재로 가는 길이 없다. 소재는 주소의 `?cat=` 으로만 정해지고 이동은 상단 메뉴로만. `tabs` 로직 · `.ctab` CSS 도 제거.
  - `state.cat` 을 주소에서 바로 읽는다(`initialCat()`) — 예전엔 PORCELAIN 으로 그렸다가 데이터가 온 뒤 바꿨는데, 이제 제목이 소재 이름이라 깜빡이면 안 되고 EN 사전도 첫 한국어를 기억한다.
  - 브라우저 탭 제목도 소재별("포세린 | 은성 EUNSUNG"). 검색용 정적 `<title>` · meta · JSON-LD("은성 소재 컬렉션")는 그대로.
  - LX Z:IN 표기는 그대로(BMC 에서만 감춤). 폰 360px 이하에서는 로고 38px(긴 제목 "엔지니어드 스톤"과 한 줄에 넣으려고).
- **보호 파일 `product-detail.html`**: 위치 표시 "홈 › 쇼룸 › 소재 › 제품"에서 "쇼룸" 단계 삭제(그 링크가 늘 포세린으로 가서 다른 소재 제품에서 포세린으로 넘어갔다). 제품 없음 화면의 "쇼룸으로 돌아가기" → "홈으로 돌아가기".
- `js/i18n-en.js`: 소재별 설명 4줄 EN 추가.
- 확인(로컬 서버 + 헤드리스 크롬, 1920 · 390 · 320): 4개 소재 + cat 없는 주소(포세린)에서 제목이 처음부터 맞게 뜨고 바뀌지 않음, 탭·SHOWROOM·"소재 컬렉션" 없음, 가로 스크롤 없음, JS 오류 없음.
- 남은 것(미수정): 푸터의 "쇼룸" 링크(포세린 페이지로 감), 검색용 설명의 "전 소재 컬렉션" 문구, `site.css` · `mobile-pages.css` 의 `.ctab` 규칙(쓰는 곳 없음).

## 2026-12-15 · 상단 메뉴를 전 페이지 똑같이 · 쇼룸 필터 정리

- **kevin 요청**: ① 홈에 들어가면 상단 메뉴에 "문의"가 안 뜬다 · 갤러리에 들어가면 상단이 움직인다 ② 소재 컬렉션의 "총 N개의 상품" 빼기 ③ 필터의 "색상 · 스타일"을 영어로, 스타일 옆 개수 빼기, 색을 진하게.
- **원인(①)**: 헤더가 페이지마다 세 가지였다. 홈·갤러리(목록+상세 57)는 메뉴 8개(문의 없음) + 오른쪽 "견적 문의" 알약 버튼 + 높이 77px + Pretendard(자간 -.005em). 나머지는 메뉴 9개(문의 있음) + 버튼 없음 + 높이 73px + `'Manrope'`만 지정(한글은 PC 기본 글꼴로 대체, 자간 .02em), contact·privacy 는 Pretendard + .02em. 실제 사이트 1440px 에서 메뉴 시작이 359 / 364 / 376px 로 달랐다 → 페이지를 옮길 때마다 메뉴가 움직이고 글꼴도 바뀌어 보였다.
- **고친 것(①)**: 전 페이지 헤더를 하나로 — 메뉴 9개(…갤러리 · 스토어 · 문의), "견적 문의" 알약 버튼 제거(`index.html` · `build-portfolio.js`), 메뉴 글꼴은 전부 Pretendard + 자간 -.005em(옛 10개 페이지의 `.nav-mid a` 규칙), Pretendard 를 mobile-nav.js 가 나중에 붙이던 8개 페이지는 `<head>` 에서 바로 읽게 함. 갤러리의 현재 메뉴 표시는 색만 남기고 굵기(600)는 뺌(`portfolio.css`, `ASSET_V` 20261215c). 갤러리 상세의 "문의"는 예전 알약처럼 그 사례명이 문의 내용에 미리 채워지는 주소 그대로.
- 확인: 로컬 13개 페이지에서 메뉴 9개 · 시작 618px · 끝 1310px · 헤더 높이 73px 로 전부 같음(1920px). `.hd-quote` CSS 는 지우지 않았다(버튼을 되살릴 때 쓰려고).
- **쇼룸(보호 파일 `showroom.html`, kevin 요청)**: "총 N개의 상품" 삭제(정렬 선택만 오른쪽) · 필터 라벨 색상 → COLOR, 스타일 → STYLE(모바일 필터도) · 스타일 옆 개수 삭제 · 글씨 진하게(라벨 #8a93a1 → #1c2733, 스타일 이름 #1c2733). 스타일 이름이 유독 작고 흐렸던 건 프레임워크가 `{{ s.label }}` 을 `<span class="sc-interp">` 로 감싸는데 개수용 `.style-pill span`(10.5px · #a7afbb) 규칙이 이름에 먹었기 때문 — 그 규칙을 지웠다(이제 12.5px). 선택된 스타일은 금색 대신 진한 색 + 굵게 + 밑줄. 모바일 필터 목록의 검은 밑줄(버튼 기본 테두리)도 정리.
- **보호 파일 `product-detail.html`**: 헤더 메뉴 글꼴 규칙 1줄 + Pretendard `<link>` 만(헤더 통일에 필요).
- 미수정: 모바일 필터·1024px 에서 색상 칩이 세로로 쌓이는 것(`.swatch-wrap` 이 inline-grid 로 잡힘).

## 2026-12-15 · 메뉴 "시공사례" → "갤러리"

- **kevin 요청**: 시공사례라고 써 있는 곳을 갤러리로.
- 바꾼 것(화면에 보이는 메뉴·이름): 전 페이지 헤더 메뉴 · 모바일 메뉴(`mobile-nav.js`) · 푸터 링크 · 검색창 바로가기(`search-overlay.js`) · 목록 페이지 큰 제목(h1) · 상세 페이지의 위치 표시와 "갤러리 목록으로" · 홈·시공 과정의 "갤러리 보기" 버튼. EN 은 Gallery / View gallery / Back to gallery(`js/i18n-en.js` 에 키 추가, 옛 키는 남김).
- **그대로 둔 것**: 검색에 걸리는 글 — `<title>` · og:title · JSON-LD 의 "시공사례"(예: "… 포세린 시공사례 — 은성 EUNSUNG"). 사람들이 "시공사례"로 검색하기 때문. 그리고 문장 속 낱말("이 컬러 시공사례 8건 모두 보기", "○○ 시공사례만 보고 있습니다"). 주소(`/portfolio`)도 그대로.
- **보호 파일 `showroom.html` · `product-detail.html`** 도 메뉴 글자 2곳씩 바꿨다(요청한 변경 그 자체). 같이 두 파일의 `mobile-nav.js` · `search-overlay.js` 참조에 `?v=20261215` 를 붙였다 — `/assets/*` 가 1년 캐시라 안 붙이면 예전 방문자의 모바일 메뉴·검색창에는 옛 이름이 남는다(예전 미결 #4 가 이걸로 정리됨. site.css 의 옛 `.mnav-*` 규칙은 아직 지우지 않았다).
- 다른 페이지도 `mobile-nav.js?v=20261117 → 20261215`, `search-overlay.js` 에 `?v=20261215`. `build-portfolio.js` 템플릿도 같이 고치고 다시 빌드(목록 1 · 상세 57).
- 확인(로컬 서버 + 헤드리스 크롬): 13개 페이지 헤더·푸터 · 모바일 메뉴 · EN 모드(Gallery) · JS 오류 없음.

## 2026-12-15 · 대표화면 히어로 — LX 공식대리점 표기(A Type 제목 위 · B Type 아래 띠)

- **kevin 결정**: 시안 3가지(A 제목 위 / B 오른쪽 위 / C 하단 띠) 중 **제목 위 자리에 A Type(LX하우시스 공식대리점), 하단 띠 자리에 B Type(LX Z:IN 공식대리점)**, 모바일은 **오른쪽 위**에 A Type. (LX 마케팅팀 요청 "메인에 LX하우시스 공식대리점을 크게" · kevin "흰 판 덧대지 말고 자연스럽게")
- **(같은 날 3차 — 지금 상태)** kevin: "흰 바탕(판)은 빼라 · 크기가 어색하다 · 원본 그대로 아니어도 되니 글씨체와 색만 유지 · 키워서 'LX 대리점이구나' 알아보게". → `images/lx-hausys-official-distributor-dark.svg` · `images/lx-zin-official-distributor-dark.svg`: 가이드의 글자 모양·배치 그대로, **빨강(심볼 #A92C2D · Z:IN #D31E26)은 원래 색**, 회갈색(#736664) 글자만 흰색(회갈색은 영상 위에서 안 보인다 — 직접 올려 확인). 판·테두리·그림자 없음. 크기: PC 제목 위 112px(1439px 이하 92px) · 띠 58 / 50 / 42px · 태블릿 64px · 폰 50px. 2차 때 쓴 `lx-hausys-official-distributor.svg`(원본 색)는 지웠다.
- **(같은 날 2차)** 처음엔 흰색 버전으로 올렸는데 kevin 이 "흰색 말고 가이드 그대로 쓰라"고 해서 **원본 색 그대로**로 바꿨다: 새 파일 `images/lx-hausys-official-distributor.svg`(A Type), B Type 은 쇼룸과 같은 `images/lx-zin-official-distributor.svg`. 원래 색(브라운 #736664)은 영상 위에 바로 올리면 거의 안 보여서(직접 확인) **로고 둘레에만 흰 바탕**(img padding, 모서리 3px, 그림자·테두리 없음)을 뒀다. 흰색 SVG 두 개는 지웠다. 도형·색·비율·간격은 손대지 말 것.
- `index.html` 히어로: 제목 위 작은 글씨 "LX하우시스 공식 파트너 · 포천 직영공장"을 A Type 로고로 교체(`.hh-eyebrow.hh-lxa`, 흰 바탕 포함 높이 88px · 1439px 이하 76px) → **"포천 직영공장" 문구는 히어로에서 빠졌다.** 태블릿·폰(≤1023px)은 제목 위 대신 헤더 아래 오른쪽(`.hh-lxa-m`, 56px · 폰 42px). 아래 띠에는 재생 버튼 왼쪽에 B Type(`.hh-band-lx`, 54 · 46 · 40px), ≤1023px 에서는 자리가 없어 감춘다.
- 1200~1319px 에서 띠 설명이 잘리지 않게 띠 간격(24 → 16px) · 설명 글씨(12.5 → 12px) · 로고(40px)를 조금 줄였다.
- 확인(로컬 서버 + 헤드리스 크롬, 1920 · 1440 · 1366 · 1280 · 1024 · 768 · 390 · 320): 제목·버튼과 안 겹침, 띠 설명 안 잘림(1200~1340 측정), 가로 스크롤 없음, JS 오류 없음.
- 알아둘 것: ① kevin 은 12-11 에 "흰 판을 덧대지 말고"라고 했었다 — 원본 색을 쓰려면 흰 바탕이 필요해 넣었고, kevin 에게 알렸다. ② 12월 팝업이 펼쳐져 있으면 PC 오른쪽 아래의 B Type 을 가린다(닫으면 보임, 12/31 까지). ③ 쇼룸은 B Type(색 버전) 그대로. ④ meta description · 홈 배너 · 푸터는 여전히 "공식 파트너".

## 2026-12-15 · 시공사례 `gangnam-elba` — 화이트 스톤 → 엘바 화이트, 가장 비슷한 컬러 프리미엄 트래버티노

- **kevin 요청**: "화이트 스톤 일자 주방"의 자재는 현대 칸스톤 엘바 화이트다. 이름을 엘바 화이트로, 가장 비슷한 컬러는 라임스톤 화이트(ST110) 대신 프리미엄 트래버티노(ST112)로.
- `data/cases.json` `gangnam-elba`: tone 화이트 스톤 → **엘바 화이트**(EN Elba White) · color ST110 → **ST112**(`exact:false` 그대로 — "가장 비슷한 컬러") · similar ST112·ST088·WM084 → ST105·ST088·WM084(라임스톤 화이트는 이 사례에서 뺌, 셋째 자리는 다른 프리미엄 트래버티노 사례와 같은 트레버티노 세토소) · material 포세린 12T → **엔지니어드 스톤**(칸스톤은 포세린이 아니다. 두께는 모름 — kevin 확인 대기). 브랜드 이름(현대 칸스톤)은 싣지 않았다. 주소(`/portfolio/gangnam-elba`)는 그대로.
- `node scandi/scripts/build-portfolio.js` 로 portfolio.html · portfolio/gangnam-elba.html · js/i18n-portfolio.js 다시 생성.
- 참고: 다른 비-LX 사례 2건(`uijeongbu-counter` 블랙 베인 마블 · `gangdong` 소프트 화이트)은 여전히 제품명 없이 일반 이름이다 — 이 건만 kevin 이 제품명을 지정했다.

## 2026-12-15 · 쇼룸 — "LX Z:IN 공식대리점"(B Type) 크게 표기

- **kevin 요청**: 쇼룸(소재 컬렉션)의 포세린·엔지니어드 스톤·인조대리석은 전부 LX 제품이니, LX BI 가이드 11.1 "공식대리점 표기"의 **B Type**(LX Z:IN 로고 + 공식대리점)을 사람들이 알아볼 크기로. PC 는 시안 A(제목 오른쪽), 모바일은 1안(제목 옆 작게) 선택. BMC 탭에서는 사라져야 한다.
- 새 파일 `scandi/images/lx-zin-official-distributor.svg` — kevin 이 보낸 가이드 원본(.ai)에서 B Type 도형만 그대로 떼어낸 것. **색(#736664 · #D31E26) · 비율 · 로고와 글자 간격을 손대지 말 것.**
- **보호 파일 `showroom.html` 수정(kevin 확인 받음)**: 제목 줄의 `lx-hausys-logo.png`(높이 26px)를 위 SVG 로 교체하고 `.lxhead` / `.lxmark` 스타일 추가. 높이 — 폰 46px(제목 옆) · 641px~ 64px · 1024px~ 112px(제목+설명 높이에 맞춰 오른쪽, absolute). 제목 줄은 `flex-wrap` 을 빼 폰에서도 한 줄.
- BMC 탭에서 감추는 건 기존 `showLx`(cat !== 'BMC') 그대로 — 로직 무변경.
- 확인(로컬 서버 + 헤드리스 크롬): 1920 · 1440 · 1024 · 768 · 390 · 320 폭에서 제목·설명과 안 겹침, 가로 스크롤 없음, 탭 전환 시 BMC 에서만 사라지고 돌아오면 다시 뜸, `?cat=BMC` 직접 진입 시 없음, EN 모드(390) 정상, JS 오류 없음.
- 미정: 푸터·홈 배너·alt 등 다른 곳은 여전히 "LX하우시스 공식 파트너" — "공식대리점"과 표현이 두 가지. kevin 결정 대기. product-detail.html · about · index 의 LX하우시스 로고는 그대로.
- 발견(미수정): 1024px 폭에서 필터 줄의 색상 칩이 세로로 쌓인다(이번 변경과 무관).

## 2026-12-15 · 시공사례 목록 — 컬러 필터에 "전체"

- **kevin 요청**: 컬러 줄에도 "전체"를(PC · 모바일 모두). 아트월 + 다크처럼 결과가 0건일 때, 고른 컬러를 한 번 더 눌러야만 풀리는 걸 알기 어려웠다.
- `build-portfolio.js`: 컬러 줄 맨 앞에 `전체`(`data-tone=""`, 컬러를 고르지 않은 상태에서 굵게). 공간 줄의 "전체"와 같은 자리에 맞춰 선다. `portfolio.js` · `portfolio.css` 는 무변경(버튼의 `data-tone` 값만 보는 구조라 그대로 동작) → `ASSET_V` 그대로, 바뀐 생성물은 `portfolio.html` 하나.
- 고른 컬러를 다시 누르면 풀리는 동작 · 주소(`?tone=`) · "필터 초기화" · EN("All")은 그대로.
- 확인(헤드리스 크롬, 1440 · 390 · 360): 처음 상태 · 다크 → 전체 · 아트월 + 다크(0건) → 컬러 전체(2건) · 주소로 진입 · 모바일 줄 가로 넘기기 · JS 오류 없음.

## 2026-12-15 · 모바일 점검 — 옆으로 밀리던 페이지 4가지 수정

- **kevin 요청**: 오늘 올린 것들이 모바일에서도 문제없는지, 고칠 게 없는지. 폰 폭(360 · 390 · 430, 일부 320)으로 시공사례 목록 · 상세 57개 · 색상 상세 · 주요 페이지 16개를 한국어/영어 둘 다 돌려 "페이지가 화면보다 넓어지는 곳"을 찾았다. 페이지가 넓어지면 좌우로 흔들리고, 화면 아래에 고정된 상담 바가 밀려 잘린다.
- **① 시공사례 상세 — 사진 4장인 사례(`guui` · `bundang`)**: 작은 사진 줄(72px × 4 + "사진 1 / 4")이 화면보다 넓어 390px 폰에서 16px, 360px 폰에서 46px 넘쳤다. 오늘 사진 4장 사례가 처음 생기며 드러난 것. `portfolio.css` 의 `.pfx-thumb` 를 `flex:0 1 112px`(폰 72px)로 바꿔 사진 수에 맞게 줄어들게 했다 — 4장이면 폰에서 55~62px. 3장 이하는 모양 그대로.
- **② 영어 모드 — 푸터 주소**: 푸터 사업자 정보는 항목마다 줄바꿈을 막아 두는데(`.ft-info > span{white-space:nowrap}`), 영문 주소는 70자가 넘는 한 줄이라 390px 화면에서 페이지 폭이 498px 이 됐다(푸터가 있는 모든 페이지). 예전에 "영어 모드 모바일 헤더 가로 스크롤"로 적어 둔 문제의 실제 원인. `js/i18n.js` 가 `html[lang="en"]` 일 때 주소 줄바꿈을 푸는 스타일을 넣는다 — site.css 는 버전 없이 1년 캐시라 거기를 고치면 재방문자에게 안 닿는다.
- **③ 영어 모드 — 회사소개 주소**: 같은 원인(`.nowrap` 으로 묶은 주소, 폭 590px). 폰 폭 + 영문일 때 `.nowrap` 을 푼다(같은 곳).
- **④ BMC 제품 카탈로그 탭 줄**: 탭 줄의 바깥 여백(6vw)이 감싸는 section 여백(5vw)보다 커서 4px 넘쳤다(한국어에서도). `bmc.css` 5vw 로, `bmc/products.html` 의 참조에 `?v=20261215`.
- **누르는 자리**: 폰에서 "이전 사례 · 다음 사례"(높이 20px), "크게 보기"(32px)는 보이는 모양은 그대로 두고 누를 수 있는 범위만 넓혔다(`::after`). 오늘 넣은 "전체 보기"(목록 컬러 필터) · "모두 보기"(색상 상세)는 44px 로.
- `ASSET_V` 20261215 → **20261215b**(portfolio.css 수정 — 오전 배포분이 이미 캐시됐을 수 있다). 목록 · 상세 57개 다시 빌드. 보호 파일은 `product-detail.html` 의 `.refmore` 여백 한 줄만(오늘 넣은 링크).
- 확인(헤드리스 크롬 모바일 에뮬레이션): 위 페이지 전부 넘침 0 · 상세 하단 바 온전히 보임 · 갤러리 넘기기 / 작은 사진 / 크게 보기 열고 닫기 · 컬러 필터 · 글자 잘림 없음 · 사진 깨짐 없음 · JS 오류 없음.
- 남은 것(미수정): 쇼룸은 320px(아주 작은 구형 폰)에서 35px 넘친다 — 360px 이상은 정상, 보호 파일이라 두었다. 목록에서 연말 팝업을 접으면 남는 "실측 방문 무료" 알약 버튼이 카드 제목을 조금 가린다(팝업 종료 12-31). 실제 휴대폰으로는 확인하지 못했다.

## 2026-12-15 · 색상 상세 — 그 컬러로 실제 시공한 현장 사진이 나오게

- **kevin 요청**: 색상에 들어가면 나오는 "은성이 시공한 공간"이 어느 색상이든 같은 사진 3장이었다. 우리가 그 컬러로 시공한 현장이 있으면 그 사진이 나오게. 몇 개를 보여줄지는 물어봐서 **"3개 + 모두 보기 링크"** 로 정했다(아이보리 콘크리트 8곳 · 트라몬토 4곳 — 전부 넣으면 색상마다 길이가 들쭉날쭉하고 견적 버튼에서 멀어진다).
- **보호 파일 `product-detail.html` 수정(kevin 확인 받음)** — "은성이 시공한 공간" 영역과 그 값만: ① 그 컬러를 쓴 사례가 있으면 제목이 "이 컬러로 시공한 공간", 사진은 그 현장(앞 3곳), 캡션은 `지역 · 형태` ② 사진 카드가 링크가 됐다 — 실제 현장은 그 시공사례 상세로, 공통 사진은 시공사례 목록으로 ③ 3곳보다 많으면 아래에 "이 컬러 시공사례 N건 모두 보기" → `portfolio.html?color=<코드>` ④ 사례가 없는 컬러는 예전 공통 사진 3장 그대로. 다른 영역 · JSON-LD 는 무변경.
- 신규 `data/case-refs.json`(생성물) — `build-portfolio.js` 가 `cases.json` 의 '사용 컬러'(`exact:true`) 사례에서 컬러별 앞 3건 + 전체 건수를 뽑는다. 지금 11개 컬러(CC101 8건 · ST107 4건 · ST105 · ST112 · ST109 · ST110 · WM105 각 3건 · WM101 · ST104 각 2건 · CM104 · HB505 각 1건). '비슷한 컬러' 사례는 싣지 않는다. `catalog-data.js` 에 `getCaseRefs()` 추가(카탈로그와 따로 받아 실패해도 제품 정보는 뜬다).
- **시공사례 목록에 `?color=<코드>` 필터**: 그 컬러를 쓴 사례만 남기고 필터 아래 한 줄("○○ 시공사례만 보고 있습니다 · 전체 보기")이 뜬다. 공간 · 컬러 톤 필터와 같이 쓸 수 있고, 없는 코드는 무시한다. 카드에 `data-color`(사용 컬러 사례만). `portfolio.css` · `portfolio.js` 를 고쳐 `ASSET_V` 20261117 → **20261215**(목록 · 상세 57개 다시 빌드).
- **EN**: 캡션 영문은 `case-refs.json` 의 `labelEn` 을 `i18n-products.js` 가 사전에 합친다. 제목 · "모두 보기"는 `i18n-en.js`.
- **고친 버그(예전부터)**: 쇼룸 · 색상 상세에서 페이지를 연 뒤 EN 을 누르면 제품명만 바뀌고 메뉴 · 버튼은 한국어로 남았다 — `i18n-products.js` 가 사전 본체보다 먼저 `window.I18N_EN = {}` 를 만들어 본체(`i18n-en.js`)를 못 받게 하고 있었다. 본체가 대입되는 순간에 합치도록 바꿨다(i18n-portfolio.js 와 같은 방식).
- 확인(로컬 서버 + 헤드리스 크롬, 1440 · 390 폭): 사례 있는 컬러(CC101 · ST107 · CM104 · HB505) · 없는 컬러(ST086 · RO789 · 하이막스) · 링크 주소 · 사진 로드 · "모두 보기" → 목록 8건 · 전체 보기 · 공간 필터와 같이 쓰기 · 없는 코드 · 쇼룸 정상 · EN(늦게 누른 경우 / EN 으로 들어온 경우) · JS 오류 없음.

## 2026-12-15 · 시공사례 28건 추가 (총 57건) — 7~12월 현장 사진 묶음

- **kevin 요청**: `시공사례.zip`(현장 폴더 36개 · 사진 68장)을 기존 양식대로 올리고, 겹치는 건 알려 달라. 폴더 이름 = `날짜 지역 컬러(메모)`.
- **새 사례 28건**(`data/cases.json` → 다시 빌드, 상세 29 → 57개). 폴더 이름의 컬러가 LX 제품 데이터와 맞는 25건은 "사용 컬러"(`exact:true`): 아이보리 콘크리트 8 · 트레버티노 세토소 3 · 프리미엄 트래버티노 3 · 트라몬토 3 · 엘리먼트 크림 3 · 칼라카타 비앙코 2 · 라임스톤 화이트 1 · 다이아몬드 블랙 1 · **비아테라 안데스 빌리지 1**(`guui`, 첫 비아테라 사례).
- **LX 목록에 없는 자재 3건**은 kevin 확인 뒤 브랜드 이름 없이 "비슷한 컬러"(`exact:false`)로: `uijeongbu-counter`(폴더 '캘리그래피블랙(우영코리아)' → 블랙 베인 마블, 가장 비슷한 컬러 비아테라 젬마 골드 RO789) · `gangdong`('아틀란틱그레이(현대이스톤)' → 소프트 화이트, 엔지니어드 스톤 20T, 하오스 웨딩 MO241) · `gangnam-elba`('엘바화이트(지역미상)' → 화이트 스톤, 라임스톤 화이트 ST110. 지역은 kevin 이 "강남으로" 지정).
- **겹친 현장 8곳** — 새로 만들지 않았다. 이미 올라가 있던 6곳(용산 · 양평 베이지 바살트 · 인천 서구 · 인천 전시장 · 공릉동 · 양평 민트 주방)은 zip 의 사진이 기존 사진의 보정 전 원본이라 기존 사진을 그대로 뒀다(용산은 같은 파일, 공릉동만 각도가 달라 1장 추가). 분당 · 춘천은 예전 임시 사례와 같은 현장이라 기존 사례에 사진을 더하고 컬러를 고쳤다.
- **기존 사례 4건 보완**: `yangpyeong-kitchen-bath` 크림 마블(WM083 비슷한 컬러) → **카모플라쥬 WM105 사용 컬러**(오래 미결이던 건 — 이번 폴더 이름으로 확인) · `bundang` 크림 마블 → 카모플라쥬, 사진 1 → 4장, 설명·시공 범위 수정(벽은 타일이라 '백스플래시' 뺌) · `chuncheon` 칼라카타 화이트 → 카모플라쥬, 사진 1 → 3장 · `gongneung` 사진 1 → 2장.
- **순서**: 맨 앞 6건은 사진이 좋은 현장(서초 트레버티노 세토소 · 양평 카모플라쥬 · 방배 다이아몬드 블랙 · 파주 트라몬토 · 구의 안데스 빌리지 · 고산 칼라카타 비앙코), 그 뒤는 최신순(12월 → 7월), 날짜 없는 예전 21건은 원래 순서 그대로 뒤에.
- kevin 결정: 테이블 상판 현장(`seocho-table`)은 필터를 새로 만들지 않고 **주방**으로 분류 · '1120중구'는 서울 중구.
- **사진**: 59장 추가(`NN.jpg` 긴 변 1600 이하 · EXIF 제거 + `NN-card.webp`). 잘라서 올린 것 4장 — `gosan/02`(창밖 사람·트럭), `incheon-counter/01`(매장 살림), `gangnam/01`(옆 테이블·상자), `pocheon/01`(멀티탭·수건). 컬러 칩 `_sw/` 에 HB505 · RO789 · MO241 추가.
- `scripts/build-portfolio.js`: 상세 페이지 제목의 '포세린 시공사례'를 소재에 맞게(`kindOf` — '비아테라 시공사례', '엔지니어드 스톤 시공사례'), EN 사전에 '비아테라 20T' · '엔지니어드 스톤 20T' 추가. `ASSET_V` 는 그대로(css · js 무변경).
- 확인(로컬 서버 + 헤드리스 크롬, 1440 · 390 폭): 목록 57건 · 카드 사진 57장 전부 로드 · 공간/컬러 필터 · 상세 57개 200 · 갤러리 넘기기 · 견적 문의 주소 · 컬러 → 제품 페이지(비아테라 코드 포함) · EN 표기 · JS 오류 없음. **보호 파일 무변경.**
- 알아둘 것(kevin 확인 필요): `uijeongbu-counter` · `gangnam-elba` 의 소재는 폴더에 두께·종류가 없어 '포세린 12T'로 적었다 · `guui` 는 폴더 이름대로 전부 비아테라 안데스 빌리지로 적었다(아일랜드 전면 무늬가 진해 보여 확인) · `yangpyeong-kitchen-bath` 의 보정 사진은 실제 카모플라쥬보다 따뜻한 색으로 보인다.

## 2026-12-15 · 쇼룸 포세린 — 실제 취급 13종에 BEST 배지

- **kevin 요청**: 쇼룸 포세린은 23개인데 실제 취급하는 건 13종(LX Z:IN × EUNSUNG 포세린 컬렉션 13종). 나머지를 없애지 말고 13종을 BEST 로 눈에 띄게. 시안 A(카드 배지) / B(섹션 분리) / C(필터 버튼) 중 **A 선택**.
- `data/products-terracanto.json`: 13종에 `"best": true` 추가 — WM101 · WM105 · CM104 · CC101 · CC102 · ST105 · ST107 · ST104 · ST110 · ST112 · ST111 · ST109 · ST108. 순서·다른 값은 그대로. **BEST 를 바꾸려면 이 값만 넣고 빼면 된다.**
- `catalog-data.js`: `mapRealItems` 가 `best` 를 그대로 넘긴다(다른 소재 파일에 `"best": true` 를 넣어도 같은 배지가 뜬다).
- **보호 파일 `showroom.html` 수정(kevin 확인 받음)** — 세 군데: ① `.pbest` 배지 스타일(사진 왼쪽 위, 잉크색 #1c2733 바탕 + 흰 글씨, 금색 안 씀. `data-on="1"` 일 때만 보여 로드 전 자리표시 카드에는 안 뜬다) ② 카드 템플릿에 `<span class="pbest">BEST</span>` 한 줄 ③ 추천순은 best 를 앞에(안정 정렬 — 그 안에서는 데이터 파일 순서 그대로). 이름순은 그대로 가나다순이고 배지만 붙는다.
- 결과: 추천순 1페이지(20개)에 13종이 먼저, 그 뒤 7종 + 2페이지 3종. 첫 두 항목(WM101 · WM105)이 그대로라 `<head>` preload 는 무변경. JSON-LD · `build-seo.js` · product-detail.html 무변경(데이터 순서를 안 바꿨다 — `mapRealItems` 가 순서로 규격을 번갈아 매기므로 순서를 바꾸면 제품별 규격 표기가 달라진다).
- 확인(로컬 서버 + 헤드리스 크롬, 1440 · 1920 · 390 폭): 배지 13개 · 순서 · 2페이지 · 이름순 · 스타일 필터(콘크리트 3개 중 2개 BEST) · 다른 소재 탭 배지 0개 · 다크 슬랩(다이아몬드 블랙) 위 가독성 · hover · JS 오류 없음.
- 알아둘 것(미수정): ST108 화이트 히말라야의 쇼룸 사진이 13종 컬렉션 시트의 견본(흰 바탕 마블)과 달라 보인다(갈색·회색 입자). kevin 확인 필요. 나머지 10종이 "주문하면 가능"인지 "사실상 안 함"인지는 답을 못 받았다 — 상단 문구 "은성이 직접 보유하고 가공하는 전 소재"와 맞는지 함께 볼 것.

## 2026-12-14 · 구글 서치 콘솔 등록 — 로고·사이트 이름이 구글에 뜨게

- **kevin 요청**: 네이버 검색에는 로고가 뜨는데 구글에는 안 뜬다. 확인해 보니 파비콘 설정은 정상(12-11 추가)이고, 구글 서치 콘솔에 사이트가 등록돼 있지 않아 "다시 읽어 가라"는 요청을 넣을 수 없는 상태였다(네이버는 인증 태그가 이미 있었다).
- `index.html` `<head>`: `google-site-verification` 메타 태그 추가(네이버 인증 태그 바로 아래). 서치 콘솔 속성 `https://esstone.co.kr/`(URL 접두어, kevin 구글 계정)의 소유 확인용 — **지우면 확인이 풀린다.**
- `scripts/build-seo.js`: 홈페이지에만 `WebSite` 노드 추가(이름 `EUNSUNG 은성`, og:site_name 과 같은 값) — 구글 결과에 도메인 대신 사이트 이름이 뜨게. 다시 빌드했고 보호 파일 showroom.html · product-detail.html 은 되돌려 무변경.
- `sitemap.xml`: 홈페이지 lastmod 2026-08-13 → 2026-12-14.
- 이 커밋 배포 뒤 서치 콘솔에서 소유 확인 → 사이트맵 제출 → 홈페이지 색인 생성 요청 순서로 진행. 구글 반영은 요청 뒤에도 며칠~몇 주.

## 2026-12-11 · 파비콘 추가 — 검색 결과·브라우저 탭 로고

- **kevin 요청**: 구글 검색 결과에 다른 회사처럼 로고가 뜨게. 지금까지 파비콘이 아예 없어 지구본으로 보였다. kevin 이 보낸 로고(LX Z:IN + EUNSUNG)로 적용.
- 신규(사이트 루트 `scandi/`): `favicon.ico`(16·32·48) · `favicon-96.png` · `favicon-192.png` · `apple-touch-icon.png`(180). 보내준 이미지에서 LX Z:IN · 구분선 · EUNSUNG 부분만 잘라 흰 정사각형 가운데(폭 84%)에 놓았다 — 구글은 동그랗게 잘라 보여주므로 네 귀퉁이는 비워 뒀다.
- `<head>` 의 viewport 바로 아래에 link 4줄: 손으로 쓴 페이지 10개(index · about · bmc · bmc/products · contact · facility · privacy · store · store-gorilla-grip · admin) + `scripts/build-portfolio.js` 템플릿(다시 빌드 → portfolio.html · 상세 29개). 주소는 `/favicon…` 절대 경로(하위 폴더 페이지 공통).
- **보호 파일 showroom.html · product-detail.html 은 무변경** — link 가 없어도 브라우저가 `/favicon.ico` 를 스스로 찾아 탭에 표시한다. `/work/`(은성 워크)는 자기 아이콘 그대로.
- 루트 파일이라 immutable 캐시 대상이 아니다 — 로고를 바꿀 땐 같은 이름으로 덮어쓰면 된다.
- 알아둘 것: 검색 결과에서는 18px 안팎으로 줄어 글자는 읽히지 않고 회색·빨강 띠로 보인다(kevin 에게 미리보기로 알림). 구글 반영은 홈페이지를 다시 읽어간 뒤.
- 확인(로컬 서버 + 헤드리스 크롬): 아이콘 4개 200, index · 시공사례 상세 · bmc/products 의 link 주소 정상, 생성물은 4줄 추가 외 변화 없음.

## 2026-11-30 · 연말 팝업 11월 → 12월

- **kevin 요청**: 12월로 바꾸기, 제목 "올해 실측은 은성이 선물할게요"가 AI 같다 → "은성이 준비한 12월 크리스마스 선물!"(무료·0원은 옆 태그에 이미 있어 제목에서 뺌), 본문 쉼표 빼고 끝에 🎄❤️, "원거리 지역 출장비" 안내 줄 삭제
- `assets/js/holiday-popup.js`: 12월 한정 · 12월 31일까지 · 태그/작은 탭 `~ 12.31`, `CONFIG.END_AT` = 2027-01-01 00:00 KST (그대로 뒀으면 12월 1일 0시에 팝업이 꺼졌다)
- 참조 `?v=20261110b` → `?v=20261130` (assets 는 1년 캐시). 손으로 쓴 페이지 9개는 직접, 시공사례 목록·상세는 `build-portfolio.js` 의 참조를 고치고 다시 빌드. 보호 파일 2개는 이 팝업을 싣지 않아 무변경

## 2026-11-17 · 시공사례 전면 개편 — 정적 목록 + 사례별 상세 페이지 (밝은 톤)

- **kevin 요청**: "깔끔해 보이면서도 정리가 안 된 느낌", 표기를 컬러 + 용도 + 지역으로, 상세는 "확대하기" 말고 완전히 분리, 사용한 컬러를 사진과 함께 올리고 바로 그 컬러로 들어가게. 시안으로 고른 것 — 표기 "두 줄 + 컬러 칩", 목록 시안, 상세 **B-1 갤러리형**(독립 페이지 · 대표사진 한 장 + 작은 사진). 팝업 창(A)과 모자이크(B-2)는 탈락.
- **구조가 바뀌었다 — x-dc(React) 를 걷어내고 정적 생성으로.** `data/cases.json`(사례 한 건 = 한 묶음, 위에서부터 목록 순서) → `node scandi/scripts/build-portfolio.js` → `portfolio.html`(목록) + `portfolio/<id>.html` 23개(상세, 주소 `/portfolio/<id>`) + `js/i18n-portfolio.js`(EN 사전) + `sitemap.xml` 의 PORTFOLIO-CASES 구간. **이 네 가지는 생성물이라 직접 고치지 않는다.** 예전엔 초기 HTML 에 템플릿 문법만 있어 사례가 검색에 안 잡혔고 `#case/..` 주소는 공유 미리보기가 전부 같았다 — 이제 사례마다 title · description · og:image(대표사진) · JSON-LD(BreadcrumbList + CreativeWork)가 있다.
- **표기**: 제목 = `tone` + `use`(예: 아이보리 화이트 라운지 카운터), 아랫줄 = 지역 | 소재, 왼쪽에 컬러 칩. 분류는 한글로 — 공간(주방 14 · 욕실 4 · 아트월 2 · 상업 공간 3) + 컬러 톤(화이트 · 베이지·크림 · 그레이 · 다크) 필터. 고른 값은 주소(`?space=&tone=`)에 남는다. 사진이 깔끔한 사례를 앞에, 보양 필름·박스가 보이는 사례를 뒤에 뒀다.
- **상세(B-1)**: 왼쪽 대표사진 틀(4:3 고정, 가로 스크롤 스냅 — 손가락으로 넘김) + 작은 사진 줄 + "크게 보기"(전체 화면, 키보드 ←/→/ESC), 오른쪽에 제목 · 설명 · **컬러 카드**(견본 사진 + 제품명 + 코드 → `product-detail.html?code=`) · 소재/시공 범위/지역 표 · "이 컬러로 견적 문의" · 카카오톡. 아래 "비슷한 컬러" 4종 → "비슷한 톤의 다른 사례" 3건. 사진이 1장이면 작은 사진 줄만 빠진다.
- **컬러는 지금 전부 추정이다.** `color.code` 는 사진을 보고 고른 LX 포세린(kevin 선택 "다")이라 `exact:false` → "비슷한 컬러 / 가장 비슷한 컬러"로 표시된다. 실제 사용 컬러가 확인되면 코드를 맞추고 `exact:true` 로 바꾸면 "사용 컬러"로 바뀐다. **지역도 예전 값 그대로**(kevin 이 나중에 고칠 예정) — 판교 사진은 `images/cases/yeouido` 와 같은 주방, 동탄은 `seolleung` 과 같은 회의실, 운정 2번째 사진은 `misa` 폴더다.
- **견적 연결**: "이 컬러로 견적 문의"는 `contact.html?case=<제목 · 지역 · 컬러명 코드>` — contact.html 의 기존 prefillFromCase 가 문의 내용에 채운다(contact.html 무변경). 상세에서는 헤더 "견적 문의" · 플로팅 "견적 문의" · 모바일 하단 바도 같은 주소를 쓴다: `portfolio.js` 가 inquiry-widget.js 가 만든 `#esCtabar` 의 전화 버튼을 "이 컬러로 견적 문의"로 바꾸고 카카오톡을 앞에 둔다(바 크기·층위는 그대로).
- **신규** `assets/css/portfolio.css` · `assets/js/portfolio.js`(참조 `?v=20261117` — 고치면 build-portfolio.js 의 `ASSET_V` 를 올리고 다시 빌드). 클래스 접두사 `.pfx`(site.css 에 남은 옛 `.pf-*` 와 안 겹침). 헤더·푸터는 index.html 밝은 톤과 같은 마크업, 헤더만 `position:sticky`. 글꼴 Pretendard 1종, 금색 · 영문 소제목 · 세리프 제목 제거.
- **상세는 `<base href="/">`** — 한 단계 아래 폴더인데 공통 스크립트(상담 버튼 · 모바일 메뉴 · 검색)가 `contact.html` 같은 상대 주소를 쓰기 때문. 그래서 상세 안에서는 `#..` 만 적은 링크를 쓰면 안 된다(홈으로 간다).
- **사진**: 카드·작은 사진용 축소본 `images/cases/<id>/<이름>-card.webp`(37장, 합계 1.3MB)와 컬러 칩 `images/cases/_sw/<코드>.webp`(120px, 23장)를 추가. 둘 다 "있으면 쓰고 없으면 원본" — 새 사진을 넣고 축소본을 안 만들어도 페이지는 정상이다(이 머신엔 python 이 없으므로 축소본은 원격 세션에서 만들었다). 세로·파노라마 사진은 `photos[].pos` 로 4:3 틀에서 보일 위치를 잡는다.
- **연말 팝업과의 충돌 처리(상세만)**: holiday-popup.js 카드(오른쪽 아래 380px)가 상세의 컬러·문의 영역을 통째로 덮어서, 상세에서는 작은 탭으로 시작하게 했다(인라인 스크립트가 `esh_minimized` 를 잠깐 켰다가 load 뒤에 끈다 — 다른 페이지에서는 평소대로 뜬다). 작은 탭과 플로팅 버튼 라벨도 ≤1700px 에서는 아이콘 크기로 줄였다(portfolio.css). 되돌리려면 build-portfolio.js 의 `quietPopup: true` 한 줄과 portfolio.css 의 `.pfx-case .esh-mini` 블록을 지우면 된다. holiday-popup.js 자체는 무변경.
- **EN**: `js/i18n-portfolio.js` 가 사전 본체(i18n-en.js, EN 을 고를 때만 받음)가 `window.I18N_EN` 에 대입되는 순간 끼어들어 사례 제목·설명·라벨을 합친다(본체에 있는 키는 안 건드림). 사례 영문은 cases.json 의 `en`.
- **옛 주소**: `portfolio#case/<id>` 로 들어오면 `portfolio/<id>.html` 로 보낸다(id 는 예전과 같다). canonical 은 목록 `/portfolio.html` 그대로, 상세는 `/portfolio/<id>`. sitemap 에 사례 23건 추가.
- 무변경: contact.html · index.html · site.css · inquiry-widget.js · holiday-popup.js · mobile-nav.js · search-overlay.js · **보호 파일 showroom.html · product-detail.html**. `scripts/build-seo.js` 는 portfolio.html 의 SEO-JSONLD 구간을 계속 관리한다(build-portfolio.js 가 그 구간을 그대로 옮겨 싣는다). ⚠ build-seo.js 를 돌리면 보호 파일 2개의 JSON-LD 도 다시 써진다 — 이번에 확인차 돌렸다가 두 파일은 `git checkout` 으로 되돌렸다.
- 남은 것(미수정): `js/i18n-en.js` 의 옛 시공사례 키(사례 제목 23개 등)와 `site.css` 의 옛 `.pf-*` 모바일 규칙, 루트의 `scandi/portfolio.js`(옛 11건 목록, 어디서도 안 씀), index.html 로직의 PORTFOLIO 배열(템플릿에서 안 씀)은 죽은 코드로 남아 있다. `assets/js/search-overlay.js` 색인에는 사례가 없다(immutable 캐시 + 보호 파일 참조 때문에 손대지 않음). 769~1400px 폭에서는 플로팅 아이콘이 본문 오른쪽 끝을 10~30px 겹친다(전 페이지 공통 동작).
- 확인(로컬 서버 + 헤드리스 크롬): 1440 · 1920 · 1024 · 390 폭, 필터(공간·톤·주소 진입·빈 결과·초기화), 옛 해시 이동, 카드 → 상세, 작은 사진·화살표(끝에서 처음으로)·크게 보기·ESC, 문의 폼 미리 채움, 컬러 카드 → 제품 페이지, 모바일 하단 바 교체, 모바일 메뉴, KO/EN 전환, 가로 넘침 없음, JS 오류 없음. 외부 CDN(Pretendard · Google Fonts)은 원격 세션에서 막혀 있어 같은 글꼴을 로컬에 깔고 봤다 — **실제 기기 확인 필요**.

## 2026-11-17 · 모바일 메뉴 v3 — 2단 배열 (글꼴·크기 하나로, 금색 제거)

- **`assets/js/mobile-nav.js` 다시 그림** (kevin 요청: "글씨체·크기 하나로, AI 티 안 나게, 금색 배열 빼고" → 시안 A/B/C 중 C 선택). 왼쪽 단 메뉴(회사소개·시공 과정·시공사례·스토어·문의) / 오른쪽 단 소재(포세린·엔지니어드 스톤·인조대리석·BMC), 아래 미스트 박스에 대표전화·휴대전화·카카오톡 상담, 맨 아래 검색·로그인·KO/EN.
- 글꼴 Pretendard 1종 · 글자 크기 17px 1종(로고 워드마크만 Cormorant 유지). 위계는 굵기와 회색으로만. 색은 잉크 #16202A · 미스트 #F0F5F8, 레이크 블루 #2C6E96 은 "현재 페이지" 표시에만. 금색 · 01~05 번호 · MENU/MATERIALS/CONSULTATION 영문 소제목 · 순차 등장 애니메이션 · 알약 버튼 제거.
- **스타일을 JS 가 직접 주입**(`<style id="esMnavCss">`, 클래스 접두사 `.mnv`). /assets/* 1년 immutable 캐시 때문에 JS 와 site.css 세대가 섞여도 깨지지 않게 한 파일로 묶었다. Pretendard 는 페이지에 없으면 같은 jsDelivr 주소를 스크립트가 붙인다.
- 참조를 `mobile-nav.js?v=20261117` 로 — about · bmc · bmc/products · contact · facility · index · portfolio · privacy · store · store-gorilla-grip. **보호 파일 showroom.html · product-detail.html 은 손대지 않음** → 이 두 페이지는 `?v=` 가 없어, 예전에 방문한 브라우저는 캐시가 풀릴 때까지 옛 메뉴(v2)가 보인다(처음 방문자는 새 메뉴). 그래서 `mobile.css`/`site.css` 의 옛 `.mnav-*` 규칙은 **일부러 남겨 뒀다** — 두 보호 파일의 참조에 `?v=` 를 붙인 뒤에 지울 것.
- `js/i18n-en.js`: '메뉴' → Menu, '대표전화' → Office, '휴대전화' → Mobile.
- 확인: 320 · 360 · 390 · 768 폭, KO/EN, 버거 열기·닫기·ESC, 검색/로그인 연결, 링크 이동, 현재 페이지 표시(showroom ?cat= 포함).
- 참고(미수정): EN 모드에서 모바일 헤더(.nav-right)가 화면 폭을 넘겨 가로 스크롤이 생기는 것이 테스트 중 보였다 — 메뉴와 무관하게 이전 코드에서도 동일. 실제 기기에서 확인 필요.

## 2026-11-10 · 연말 프로모션 팝업 (실측 방문 무료 · 11/30 자동 종료)

- **`assets/js/holiday-popup.js` 신규** — 마크업·CSS·가랜드 SVG를 스스로 주입하는 단일 스크립트(x-dc 밖, body 끝). 데스크톱은 오른쪽 아래 380px 카드(접속 3초 후), 모바일(≤768)은 하단 시트 + 어두운 배경(스크롤 30% 또는 6초 후). 닫기/X/ESC/배경 → 작은 알약 탭으로 줄어듦(sessionStorage `esh_minimized`, 같은 방문 동안 유지), "오늘 하루 보지 않기" → 24시간 숨김(localStorage `esh_hide_until`). `CONFIG.END_AT` = 2026-12-01 00:00 KST 부터 아무것도 띄우지 않는다. 동작 줄이기 설정이면 눈·전구 애니메이션 없음.
- 디자인: Cloud Dancer #F0EEE9 바탕 + 체리 레드 #A11A2E, Pretendard(jsDelivr) · Instrument Serif · Geist Mono(Google Fonts, 스크립트가 직접 로드). 사진은 은성 시공 현장 `images/promo/holiday-kitchen-2026.jpg`(1140×600, 86KB).
- "무료 실측 신청하기"는 inquiry-widget.js 와 같은 규칙 — 페이지에 `#inquiry` 가 있으면 그리로 스크롤, 없으면 contact.html. 카카오톡은 같은 오픈채팅 주소.
- 층위: 플로팅 상담 버튼(.iw-root)과 같은 z-index 9999 에 DOM 뒤라 위에 그려지고, 검색(10001)·로그인(10000) 모달보다는 아래. 작은 탭은 데스크톱에선 상담 버튼 묶음 위, 모바일에선 하단 CTA 바 위에 놓인다. 창 높이가 카드보다 낮으면 카드를 비율대로 축소.
- 삽입 페이지: index · about · bmc · bmc/products · contact · facility · portfolio · store · store-gorilla-grip (inquiry-widget.js 바로 뒤, `?v=20261110`). privacy · admin 제외, **보호 파일 showroom.html · product-detail.html 은 손대지 않음**.
- 같은 날 수정: 데스크톱·모바일 모두 접속 즉시 표시(DESKTOP_DELAY·MOBILE_DELAY 0), 캐시 키 `?v=20261110b`.
- 12월 이후 정리: 스크립트는 날짜가 지나면 스스로 멈추므로 급하지 않음. 지울 땐 위 9개 페이지의 script 태그와 파일 2개만 빼면 된다.

## 2026-11-03 · 메인 페이지 밝은 톤 리디자인 (시안 C-1) + 메인 문의 폼 실제 접수 연결

- **히어로**: 스크롤 확장 연출(200vh 래퍼 + sticky, 스크롤 진행도 → 영상 크기)을 걷어내고, 첫 화면을 꽉 채운 영상이 autoplay muted loop 로 그냥 재생되게 바꿨다. 영상 위에 바로 카피(eyebrow · Noto Serif KR 300 헤드라인 · 흰 테두리 "견적 문의하기" + 밑줄 "시공사례 보기"), 아래 반투명 유리 띠에 소재 4종 링크, 띠 오른쪽에 일시정지 버튼(aria-pressed). 동작 줄이기 설정이면 정지 화면으로 시작. 화면 밖에서는 영상이 쉰다.
- **영상 재인코딩** `assets/video/hero-bright-{desktop,mobile}.mp4` + `hero-bright-poster{,-mobile}.jpg` 신규 — 원본 `hero-scroll.mp4`(무변경)에서 위아래 검은 띠를 잘라내고(1920×860, 모바일은 가운데 608×860 → 720×1018) 감마·채도·색균형으로 밝게. 데스크톱 3.9MB · 모바일 1.8MB. 예전 `hero-scroll-{desktop,mobile}.mp4` · `hero-poster*.jpg` 는 메인에서 더 이상 쓰지 않는다(파일은 남겨둠).
- **헤더(메인 전용)**: 히어로 위에서는 투명 + 흰 글씨, 내려가면 흰 반투명. `home.js` 가 `<html>` 에 `hd-over` 를 켜고 끈다. 데스크톱 nav 의 "문의" 대신 오른쪽 끝에 "견적 문의" 필 버튼(#inquiry, ≤640 숨김). nav hover 골드 제거.
- **톤**: 흰 배경 + 잉크 #16202A · 레이크 블루 #2C6E96 · 미스트 #F0F5F8(샘플북 v2 토큰). 메인 본문 산세리프는 contact.html 과 같은 Pretendard(jsDelivr), Noto Serif KR 은 300 웨이트 추가. 소재 배너는 사진을 어둡게 덮지 않고 그림자·골드 제거, 소재별 "컬러 보기" 링크 추가. 스토리 영상 라벨/헤드라인 정리 + "시공 과정 보기" 링크. 플로팅 견적 버튼 · 모바일 하단 CTA 바 색을 메인에서만 잉크/카카오 옐로로.
- **문의 섹션 · 푸터를 x-dc 밖으로** 옮기고 밝은 톤으로 다시 그림. support.js 가 `#dc-root` 를 height:100% 로 고정하므로 메인에서는 `height:auto` 로 풀었다.
- **버그 수정 — 메인 문의 폼이 실제로 접수되지 않던 문제**: 예전 폼 버튼은 x-dc 로직에 없는 `sendInquiry` 를 가리켜 아무 일도 하지 않았다. 이제 contact.html 과 같은 `/.netlify/functions/contact` 로 같은 형식(name·phone·inquiry_type·message·consent·website 허니팟)을 보낸다. 개인정보 동의 체크 + "더 보기" 추가, 문의 유형은 contact.html 과 같은 5종, 공백·점으로 적은 전화번호는 하이픈으로 맞춰 보낸다.
- `js/i18n-en.js` 에 새 카피 EN 키. JSON-LD · 공통 CSS(site.css) · 다른 페이지는 무변경.
- **캐시 핫픽스**: `/assets/*` 가 `_headers` 에서 1년 immutable 이라, 예전에 방문한 브라우저가 옛 `home.js` 를 계속 써서 새 히어로 영상이 시작되지 않았다(data-src 를 src 로 올리는 코드가 옛 파일엔 없음). index.html 에서 `assets/js/home.js?v=20261103` 으로 참조해 캐시 키를 바꿨다. **앞으로 /assets/ 아래 JS·CSS 를 고치면 참조하는 쪽의 ?v= 를 올릴 것.**

## 2026-10-26 · 스토어 신설 (/store) + Gorilla Grip 2.1 상품 페이지 + 헤더 "스토어" 메뉴

- **`store.html` 신규** — 스토어 인트로(네이비 #0b1626 히어로, 골드 eyebrow) · "판매 중" 대표 상품 블록(이미지 + 정보, 가격 3,500,000원 부가세 포함, 재고 3대) · 구매 절차 4단계 · 카카오톡 입고 알림 띠 · 쇼룸 방문 CTA. contact.html 과 같은 일반 HTML(x-dc/React 없음).
- **`store-gorilla-grip.html` 신규** — Monument Toolworks Parallign Gorilla Grip 2.1 Camless(GG2-20000-13) 상품 상세. 갤러리(썸네일 5 · 라이트박스 · 키보드/스와이프) + sticky 구매 박스(110V 변압기 안내) · 선택 이유 3 · 사양표/구성품 · 사용 전 확인(케이스 라벨 5항목 번역)/적용 현장 · 구매 문의 폼 · FAQ 6. 폼은 `/.netlify/functions/contact` 로 보내며 `inquiry_type` = "구매 문의 · Gorilla Grip 2.1 진공 심세터", 본문에 수량·수령 방법을 앞세운다(서버 50자 제한 안). 플로팅 위젯 "견적 문의" 가 잡는 `#inquiry` 앵커를 폼 섹션에 둠. Product JSON-LD(가격·재고 포함)는 build-seo.js 대상이 아니라 수기 관리.
- **`assets/css/store.css`**, **`images/store/`**(쇼룸 촬영 원본을 크롭·WebP 변환 6장 + OG 1200×630) 신규.
- **공통 헤더**: 데스크톱 nav 와 구형 모바일 패널에 "스토어"(시공사례 뒤) — about · bmc · bmc/products · contact · facility · index · portfolio · privacy. `assets/js/mobile-nav.js` PRIMARY 에도 추가. 메뉴가 9개가 되어 **버거 브레이크포인트를 1080 → 1279** 로 올렸다(사이트의 터치 기준 ≤1279 와 통일; 기존에도 1081~1200 구간에서 nav 가 로고·아이콘과 겹치고 있었음). gap 32 → 28px(≤1400 은 22px). `mobile.css`(→ site.css 재빌드) · `mobile-nav.js` 의 1080 도 1279 로. **보호 파일 showroom.html · product-detail.html 은 손대지 않음** → 이 두 페이지 헤더에는 아직 "스토어" 가 없다.
- 푸터 COMPANY 에 Store 링크, `search-overlay.js` 페이지 색인에 스토어/상품, `i18n-en.js` '스토어': 'Store', `sitemap.xml` 에 /store · /store-gorilla-grip.

## 2026-09-08 · 개인정보처리방침 페이지(/privacy) 신설 + 문의 폼 "더 보기" 링크

- **`privacy.html` 신규**: contact.html 의 head(메타·폰트·site.css·공통 스크립트)·헤더·푸터를 그대로 가져오고, 히어로(골드 eyebrow "PRIVACY POLICY" · 제목 · 한 줄 설명 · 시행일 2026-09-08)와 본문(최대 780px 단일 컬럼, `h2` 조항 제목은 Noto Serif KR, 표는 헤어라인 보더 · 모바일 가로 스크롤). 배경은 크림 #F5F1E8. `/privacy` 는 Netlify Pretty URL 로 동작(_redirects 불필요).
- **본문 [분기] 반영**: 폼 데이터가 Netlify Function → Supabase 저장 + Resend 이메일 + 카카오톡 알림으로 흐르므로 제4조 위탁 표를 Supabase, Inc. · Resend, Inc. · 카카오(주)(국내) · Netlify, Inc. 로 구성(Web3Forms 제외). 일반 회원가입·구글/카카오 소셜 로그인이 있어 제1조 목적 · 제2조 표에 회원 행 추가, "회원가입을 받지 않으며" 문구 대신 14세 미만 문구만. 트래킹 스크립트 없음 → 제8조 쿠키 미사용 + 로그인 유지용 localStorage 안내 한 문장. 보호책임자 이언기(대표), 연락처 010-5430-2580 / ceramices@naver.com.
- **contact.html**: 동의 라벨 오른쪽에 "더 보기"(`/privacy`, 새 탭, `<label>` 밖이라 체크 토글 안 됨). 골드 밑줄 12.5px.
- **공통 푸터**: 카피라이트 옆에 "개인정보처리방침" 링크 — about · bmc · bmc/products · contact · facility · index · portfolio · privacy. 카피라이트 텍스트 노드는 그대로 두어 i18n 키 유지. 보호 파일(showroom · product-detail)은 제외.
- `sitemap.xml` 에 privacy.html 추가, `js/i18n-en.js` 에 '더 보기' · '개인정보처리방침' 키.


## 2026-09-08 · 문의 페이지 안내 정보 · 동의 문구 · 플로팅 위젯 상시 노출

- **contact.html 상담 안내**: TEL 은 010-5430-2580 하나만(tel: 링크 포함), E-MAIL ceramices@naver.com, HOURS 구분자 `~` 로 통일하고 "(휴게)" 삭제. 제목·메타·하단 감사 문구·푸터의 031-544-7272 는 요청 범위 밖이라 그대로.
- **이메일 교체**: eunsung8585@naver.com → ceramices@naver.com — about · bmc · bmc/products · facility · index · portfolio · contact 의 JSON-LD·푸터, `js/i18n-en.js`, `scripts/build-seo.js`(BIZ.email). 보호 파일 showroom.html · product-detail.html 은 그대로 남아 있음(수정 금지).
- **동의 체크박스**: 라벨 "개인정보 수집 및 이용에 동의합니다"(필수 * 유지), 설명 문구와 `.ct-agree-sub` 규칙 삭제, 체크박스를 라벨과 세로 중앙 정렬.
- **플로팅 위젯**(`assets/js/inquiry-widget.js` · `assets/css/inquiry-widget.css` → `site.css` 재빌드): 채팅 아이콘 메인 버튼 · X 닫기 · is-open 토글 · 바깥 클릭/Esc 닫기 · 세션 1회 안내 말풍선을 제거. 카카오톡 상담 · 전화 문의 · 견적 문의 3개는 기존 펼친 상태의 디자인·순서·위치·링크 그대로 항상 표시. ≤768 은 기존처럼 하단 CTA 바가 대신하므로 모바일 간격 변경 없음.
- **package.json**: 루트의 `"type": "module"` 제거 — scandi/scripts 의 CommonJS 빌드 스크립트(build-css · build-seo)가 깨졌었다. Functions 는 .mjs 라 영향 없음.


## 2026-09-08 · 문의 폼 자체 처리 + /admin 문의 관리

**무엇**: `contact.html` 의 Web3Forms 전송을 자체 Netlify Function 으로 교체. 폼 제출 → `/.netlify/functions/contact` → ① Supabase `inquiries` 저장 → ② Resend 이메일(NOTIFY_EMAILS) → ③ 카카오톡 "나에게 보내기". 세 단계는 독립적으로 try/catch — 하나라도 성공하면 접수 완료, DB 실패 시 알림 상단에 "⚠️ DB 저장 실패" 표기. `/admin`(admin.html) 에서 Google 로그인 후 목록·상태(신규/진행중/완료)·메모·삭제. RLS 로 `admin_users` 에 등록된 이메일만 접근.

**파일**
- 저장소 루트: `netlify.toml`(publish=scandi, functions=netlify/functions, esbuild, `/admin → /admin.html`), `package.json`(@supabase/supabase-js, @netlify/functions), `netlify/functions/{contact,kakao-auth,kakao-refresh,keepalive,cleanup}.mjs` + `lib/{supabase,kakao}.mjs`, `supabase/migrations/001_inquiries.sql`, `docs/INQUIRY_SETUP.md`(배포 후 순서·환경변수 표·트러블슈팅).
- scandi/: `contact.html`(Web3Forms 제거, JSON fetch, `website` 허니팟, 실패 문구 변경), `admin.html` 신규(noindex, 크림/네이비/골드, 모바일은 카드 + 하단 시트), `robots.txt`·`_headers` 에 /admin 차단, `js/i18n-en.js` 실패 문구 EN.
- 스케줄: `kakao-refresh` 매주 월 00:00 UTC(refresh_token 60일 만료 방지), `keepalive` 매일(Supabase Free 7일 정지 방지), `cleanup` 매월 1일(3년 지난 문의 삭제).

**배포 후 할 일**: `docs/INQUIRY_SETUP.md` 1~5단계 (SQL 실행 → kakao-auth 1회 → /admin 로그인 → 테스트 문의). Supabase Auth Redirect URLs 에 `https://esstone.co.kr/admin` 필요.

**검증**(netlify dev, 더미 env): contact 405/400(형식·연락처·동의)/허니팟 200/전부 실패 500 + detail, kakao-auth 403·302·state 403, `/admin` rewrite 200, contact.html 에 web3forms/botcheck 잔재 0. admin.html 은 Supabase 목 데이터로 목록·상세·상태 세그먼트 렌더 확인, 콘솔 에러 0. hero-scroll.mp4 · showroom.html · product-detail.html 무변경.


## 2026-09-04 · 헤더 유틸리티 내비 리디자인 (검색 · KO/EN · 계정 · 버거)

**v2 (같은 날)**: v1 의 골드 헤어라인 · 넓은 자간 대문자 · 78% 아이콘이 구식이라는 피드백 → 밝고 선명한 방향으로 재설계. 아이콘 20px · 1.75 스트로크 · 네이비 100%, hover 에만 12px 라운드 틴트. KO/EN 은 흰색 필이 미끄러지는 세그먼트 토글(트랙 rgba(14,36,64,.06), 데스크톱 30px / 모바일 32px, `<html lang>` 으로 위치). 버거는 2줄. 드로어의 검색/로그인은 틴트 필, 닫기는 베어 + hover 틴트. 포커스 링은 블루 #2f6fed. 골드는 유틸에서 쓰지 않는다. 마크업 구조·로직은 v1 과 동일.

**왜**: 원형 보더 아이콘 + 세로 구분선 조합이 템플릿처럼 보였다. 소재/석재(Cosentino · Caesarstone · Neolith · Laminam · LX Hausys), 럭셔리 가구(Minotti · Poliform · B&B Italia · Cassina), 미니멀(Aesop · Vitra) 11개 사이트의 실제 HTML/CSS 를 조사한 공통 패턴 — 보더 없는 베어 글리프(12~24px, 얇은 스트로크) · 구분선 없이 간격(20~32px)만으로 분리 · 두 글자 대문자 언어 코드(파이프/슬래시/깃발 없음) · 유틸 텍스트는 GNB 보다 작고 가볍게 · hover 는 색/불투명도 변화 — 를 은성 시스템으로 옮겼다.

**무엇**
- 신규 `assets/css/header-utils.css` (site.css 번들 마지막에 추가, `scripts/build-css.js`). 각 페이지 helmet `<style>` 의 단일 클래스 규칙을 `.nav-right …` 특이성으로 덮는다 — 9개 페이지 helmet CSS 는 건드리지 않았다.
- 아이콘: 44×44 투명 버튼(상하 -5px 마진으로 헤더 높이 유지) 안에 19px · stroke 1.5 글리프, 불투명도 .78 → hover 1. 버거는 21px, 원형 보더 제거.
- 언어: `KO  EN` Manrope 500 · 11px · 자간 .18em · 대문자, 파이프 제거. 활성 언어 아래 1px 골드 헤어라인(#bf8e5a, `<html lang>` 값으로 CSS 만으로 그림 — i18n.js 가 쓰는 속성), 비활성은 .45(i18n 의 inline .5 유지).
- 마크업(9개 페이지 `.nav-right` 블록만): `<span class="nav-ic">` → `<button type="button" class="nav-ic" aria-label="검색|로그인">`, `<b>KO</b>` 안에 `<button class="lang-btn" lang aria-label>` — Enter 로 생긴 click 의 target 이 button 이라 i18n 의 `closest('.lang b')` 위임이 그대로 잡힌다. SVG 는 `aria-hidden focusable="false"`. 검색/로그인/언어 로직(search-overlay.js · login-modal.js · i18n.js)은 무변경.
- 포커스: `:focus-visible` 에 1.5px 골드 아웃라인(안쪽 -4px). 터치 타겟은 ≤1279 에서 전부 44×44 (mobile.css 기존 규칙 + 버튼이 상자를 꽉 채움).
- 로그인 상태 칩(`.lm-account-btn`): 알약 보더 → 아이콘 + 이름 + 캐럿의 베어 텍스트(대문자 11px).
- 모바일 드로어(`mobile.css` · `mobile-nav.js` 마크업 문자열): 닫기 버튼 원형 보더 제거, 검색/로그인 알약 → 아이콘+텍스트, KO/EN 은 헤더와 같은 대문자 코드 + 골드 헤어라인(구분선 제거).

**검증**(puppeteer, 1440 / 390): 검색 오버레이 · 로그인 모달 · KO/EN 클릭 · Enter 키 전환 · 드로어 안 검색/언어 모두 동작, 콘솔 에러 0. 헤더 높이 73px 동일. showroom.html · product-detail.html 은 `.nav-right` 4개 요소 외 무변경(hero-scroll.mp4 무관).

## 2026-09-03 · 성능 · 버그 · 모바일 정비

### 1. BMC 메뉴 링크
- showroom.html, product-detail.html 의 상단 메뉴 · 구형 모바일 패널 · 푸터 → `bmc.html`
- 전 페이지 공통 드로어(`assets/js/mobile-nav.js`)와 검색 오버레이(`assets/js/search-overlay.js`)의 BMC 항목도 `bmc.html`
- bmc.html 본문의 "전체 컬러 보기 →" / 컬러 카드는 의도대로 `showroom.html?cat=BMC` 유지

### 2. 미디어
**영상** (`assets/video/`, 원본 hero-scroll.mp4 · story-montage.mp4 는 그대로 둠)

| 파일 | 규격 | 크기 |
|---|---|---|
| hero-scroll.mp4 (원본, 이제 미참조) | 1920×1080 · 18.8Mbps · 음성 트랙 포함 | 22.7MB |
| hero-scroll-desktop.mp4 | 1920×1080 · CRF 28 · 무음 · faststart | 2.5MB |
| hero-scroll-mobile.mp4 | 720×1280 세로 중앙 크롭 · CRF 30 | 0.98MB |
| story-montage.mp4 (원본, 미참조) | 1920×1080 | 13.4MB |
| story-montage-desktop.mp4 | 1920×1080 · CRF 33 | 3.8MB |
| story-montage-mobile.mp4 | 1280×720 · CRF 32 | 2.1MB |
| hero-poster-mobile.jpg / story-poster.jpg | 세로 포스터 · 스토리 포스터 (신규) | 46KB / 30KB |

- 히어로: `<source media="(min-width:1024px)">` / `(max-width:1023px)` 분기, `preload="metadata"`, 포스터는 뷰포트에 맞는 한 장만 지정하고 `<head>` 에서 preload. 소스는 `data-src` 로 두었다가 첫 콘텐츠 페인트 뒤에 붙인다(포스터·CSS 와 대역폭 경쟁 방지).
- 스토리 몽타주: `preload="none"` + `autoplay` 속성 제거, IntersectionObserver 가 반 화면 앞에서 load(), 20% 보일 때 play(). 포스터도 그때 붙인다.
- index 의 Google 지도 iframe `loading="lazy"`.

**이미지** (긴 변 1600px · WebP q80 · 원본 파일은 디스크에 그대로 남아 있음 — 삭제는 확인 후)

| 대상 | 전 | 후 |
|---|---|---|
| images/facility/*.png 5장 | 34.4MB | 0.55MB |
| assets/about-factory-sunset · showroom-hero · island-quartzite · lobby-cream · about-factory-interior · about-warehouse-agv · marble-gold/white/dark · porcelain · viatera · himacs | 12.4MB | 0.9MB |
| images/cases/{yeoju/01-03, namyangju/01, seongsu/02-03} | 2.1MB | 0.9MB |
| showroom.js 제품 이미지 22개 (minha8206.github.io 외부 호스트, 최대 17MB) → `images/showroom/<코드>.webp` 17장 | 55MB | 1.4MB |

- 첫 화면 밖 배경 이미지는 `data-bg` + `assets/js/lazy-bg.js`(IntersectionObserver, 반 화면 앞) 로 지연 로드: index 소재 배너 4장, facility 공정 사진 2~10번. `<img>` 는 width/height 명시 + `decoding="async"`, 기존 `loading="lazy"` 유지.
- `scandi/_headers`: `/assets/*` `/images/*` `/vendor/*` → 1년 immutable, HTML → `max-age=0, must-revalidate`.

### 3. 코드
- **폰트**: Cormorant Garamond · Manrope 는 Google 의 latin 가변 woff2 를 `assets/fonts/` 에 자체 호스팅(동일 파일·동일 unicode-range → 글꼴 모양 동일) 하고 `<link rel=preload>`. Google 은 UA 마다 파일 URL 이 달라 외부 URL preload 는 빗나갔다. Noto Serif KR 은 Google CSS 를 첫 페인트 뒤에 JS 로 주입(display=swap). 요청하던 weight 는 전부 실제 사용 중이라(Manrope 300 ×2, Cormorant 500 italic ×1 포함) 줄이지 않았다.
- **contact.html Pretendard**: 이 페이지 전용 산세리프로 실제 사용 중(`--ct-sans`) → 제거하지 않고 비차단 로드로 변경.
- **React**: unpkg 대신 `vendor/react*.production.min.js` (SRI 로 원본 동일 확인) 를 `defer` 로 support.js 앞에 둠. support.js 도 `defer` (기존엔 head 동기 스크립트).
- **CSS 번들**: 공통 CSS 10개 → `assets/css/site.css` (`node scripts/build-css.js` 로 생성. **개별 css 를 고치면 반드시 재빌드**). 렌더 차단 요청 10 → 1. 페이지별 인라인 nav CSS 는 showroom/product-detail/contact 가 같은 선택자를 다른 값으로 덮고 있어 분리하면 모습이 바뀌므로 그대로 둠.
- **JS**: `js/i18n-en.js`(60KB) 는 EN 이 저장돼 있거나 토글할 때만 로드. login-modal 의 Supabase 세션 복구(54KB CDN)는 `load` 이후로 지연. index 인라인 스크립트 3개 → `assets/js/home.js`.
- **LCP 발견**: bmc 히어로 배경, facility 첫 공정 사진, showroom 첫 두 상품 이미지 `<link rel=preload>`.
- **showroom CLS 0.60 → 0.05**: 카탈로그 로딩 중 빈 그리드 때문에 푸터가 올라왔다 밀리던 것 → 로딩 상태(`:not(:has(.pgrid))`)에서만 래퍼 `min-height:100vh`.

### 4. 모바일 히어로
- `assets/js/home.js`: 데스크톱(≥1024) 은 기존 스크롤 확장 코드 그대로(재시도 로직 포함). 모바일(≤1023) 은 별도 경로 — 100svh 풀스크린, `autoplay muted loop playsinline` 무한 재생, 스크롤 진행도·rAF·currentTime 조작 없음. 재생 거부 시 포스터 유지 + 첫 터치 때 1회 재시도. 같은 포스터를 `.vhero-media` 배경으로도 깔아 둠.
- CSS: 데스크톱 구조 규칙은 `@media (min-width:1024px)`, 모바일은 별도 블록. `mobile-pages.css` 의 `!important` 덮어쓰기 블록 제거. EUNSUNG 타이틀·카피 유지, 하단 "SCROLL" 유도 1개(CTA 바 위).

### 5. 모바일 점검 (headless Chrome, 375/390/430 × 8페이지)
자동 점검 항목: 가로 스크롤 · 뷰포트 밖 요소 · 터치 영역 <44px · overflow 로 잘린 텍스트 · 한글 keep-all 누락 · `<img>` 비율 왜곡 · 고정 헤더가 첫 콘텐츠를 가리는지.
- 가로 스크롤: 없음(전 페이지 scrollWidth = 뷰포트). contact 의 `.ct-hp` 는 의도된 허니팟(오프스크린) → 제외.
- 텍스트 잘림 / keep-all 누락: 없음(typography.css 가 전역 keep-all).
- 고정 헤더 가림: 없음(index 는 영상이 헤더 뒤로 지나가는 의도된 구조).
- **수정**
  - about: LX 로고 `<img>` 가 164×30 박스에 늘려 그려짐(6.17:1 → 5.47:1) → `object-fit:contain`
  - bmc: "전체 컬러 보기 →" 97×26, "제품 카탈로그 전체 보기 →" 149×26 → `::after` 로 44px 터치 영역
  - product-detail: 브레드크럼 홈/쇼룸/카테고리 12~35px 폭 → padding/음수 margin 으로 터치 폭 확장
  - 드로어 KO/EN 토글 40px 폭 → 44px
  - index 모바일 히어로: 스크롤 유도가 하단 CTA 바(58px) 에 가려짐 → 바 위로 이동
- **드로어**(`assets/css/mobile.css` `.mnav-*`): 한글은 Noto Serif KR 400 으로 통일(상단 메뉴 500 → 400, 검색/로그인/카카오 버튼 500 → 400), 위계는 크기(상단 24~30px / 소재 17px)로만. 리듬 — 섹션 간격 36px, 유틸 줄과 상담 블록 위에 같은 하이라인 + 24px, 아이브로우/캡션 아래 12px, 자간 .3em 통일. 번호 컬럼(22px + 14px) 과 하위 메뉴 들여쓰기(36px) 정렬 유지.

### Lighthouse (모바일 · 로컬 정적 서버 · 시뮬레이션 스로틀링 · 1회 측정)

| 페이지 | Performance 전 → 후 | LCP 전 → 후 | 비고 |
|---|---|---|---|
| index | 84 → **80** | 4.1s → 5.0s | LCP 요소가 포스터(영상) → `EUNSUNG` 텍스트로 바뀜. 실측(unthrottled) LCP 는 ~0.3s |
| showroom | 41 → **63~68** | 8.8s → 8.3s | CLS 0.60 → 0.05. 총 전송량 1.9MB → 1.8MB |
| bmc | 74 → **82** | 5.0s → 4.5s | |
| facility | 69 → **78** | 10.1s → 5.2s | 총 전송량 36MB → 1.3MB |

**목표(80 / LCP 2.5s) 미달 원인과 한계**
- 이 사이트는 `support.js`(x-dc 런타임)가 페이지를 다시 fetch 하고 React 로 전체를 클라이언트에서 다시 그린다. `<x-dc>` 안의 모든 콘텐츠(헤더 포함)는 그 마운트 이후에야 보인다. Lighthouse 의 LCP 시뮬레이션은 LCP 이전에 시작된 모든 요청(React 140KB + 런타임 59KB + HTML 재요청 + 페이지 스크립트)을 비관적 그래프에 넣기 때문에, 이 구조를 바꾸지 않는 한 모바일 LCP 2.5s 는 닿지 않는다.
- index: Chrome 은 뷰포트를 꽉 채우는 이미지를 배경으로 보고 LCP 후보에서 제외한다(96svh 로 줄이면 후보가 됨 — 실험으로 확인). 그래서 모바일 풀스크린 히어로에서는 포스터가 아닌 타이틀 텍스트가 LCP 가 되고, 텍스트 LCP 는 위의 비관적 그래프에 그대로 묶인다. 실제 사용자 측정(CrUX) 관점에서는 텍스트가 0.3s 에 그려지므로 유리한 변화다.
- showroom: 166KB HTML 재요청 → 카탈로그 JSON 4개(두 번 요청됨: i18n-products.js 와 catalog-data.js 가 각각) → 그리드 렌더 순서라 LCP 이미지가 늦게 시작한다. 3D/필터 로직은 건드리지 않았다.
- Lighthouse 는 1회 측정이라 ±5점 흔들린다(showroom 63~68).

### 확인 필요 / 후속
- Netlify publish 디렉터리가 `scandi/` 인지 확인 — `_headers` 는 그 기준으로 동작한다. 저장소 루트 `_redirects` 는 구 사이트용이다.
- 변환된 원본(PNG/JPG 23개 + 비참조 mp4 2개, 약 100MB) 삭제 여부.
- `favicon.ico` 가 없어 전 페이지 404 1건 — 파비콘 준비되면 추가.
