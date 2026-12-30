# MEMORY.md — 에이전트 개인 노트

*환경 사실, 프로젝트 컨벤션, 도구 quirk, 교훈을 기록한다.*
*항목당 1-2줄. 중복 금지. 오래된 항목은 교체.*

---

## 환경

<!-- 예시:
- OS: Windows 11, 작업 폴더: C:\Users\user-pc\Claude\Projects\cowork
- 에이전트 구조: Hermes 폐쇄형 학습 루프 패턴 (2026-06-16 세팅)
-->

- 에이전트 구조: Hermes closed learning loop 패턴으로 초기화 (2026-06-16)
- 작업 폴더: C:\Users\user-pc\Claude\Projects\cowork
- 이 머신엔 python 미설치 (Store 스텁뿐), Node.js는 있음 — 로컬 서버는 node로 (자세한 건 [skills/web-dev/local-preview.md](../skills/web-dev/local-preview.md))
- git 커밋 author identity가 repo에 미설정 상태였음 — `git log`에서 기존 author(`Eunsung <minha8206@gmail.com>`) 확인 후 로컬(`--global` 아님) config로 맞춤

## 프로젝트 컨벤션

<!-- 프로젝트별 규칙, 네이밍, 스타일 -->

- 시공사례는 생성물이다(2026-11 개편) — `scandi/data/cases.json` 만 고치고 `node scandi/scripts/build-portfolio.js`. `portfolio.html` · `portfolio/*.html` · `js/i18n-portfolio.js` · sitemap 의 PORTFOLIO-CASES 구간은 직접 고치지 말 것 (자세한 건 [skills/web-dev/portfolio-cases.md](../skills/web-dev/portfolio-cases.md))
- 갤러리 목록은 제목 "갤러리" 아래에 설명 문구를 두지 않는다(2026-12-17 kevin: "아예 빼자") — 바로 필터 · 사진. 소개 문장을 다시 넣지 말 것
- 색상 상세(product-detail.html)의 "이 컬러로 시공한 공간"은 `data/case-refs.json`(생성물, 직접 고치지 말 것)을 읽는다 — build-portfolio.js 가 cases.json 의 `exact:true` 사례에서 컬러별로 앞 3건 + 전체 건수를 뽑는다. 색상 페이지에 먼저 보일 현장을 바꾸려면 cases.json 순서를 바꾸고 다시 빌드. 3건보다 많으면 "모두 보기" → `portfolio.html?color=<코드>` (2026-12-15)
- 하위 폴더 페이지(`portfolio/<id>.html`)는 `<base href="/">` 를 둔다 — 공통 스크립트가 `contact.html` 같은 상대 주소를 쓴다. 그 안에서는 `#..` 만 적은 링크 금지
- 파비콘은 `scandi/` 루트의 `favicon.ico` · `favicon-96.png` · `favicon-192.png` · `apple-touch-icon.png`(2026-12-11). 새 페이지는 `<head>` viewport 아래에 link 4줄(시공사례는 build-portfolio.js 템플릿에 있음). 로고 교체는 같은 이름으로 덮어쓰기 — 보호 파일 2개는 link 없이 `/favicon.ico` 자동 요청에 맡긴다
- 구글 서치 콘솔: 속성 `https://esstone.co.kr/`(URL 접두어, kevin 구글 계정). 소유 확인은 `index.html` head 의 `google-site-verification` 메타 태그 — 지우면 풀린다. 사이트 이름(WebSite)은 `build-seo.js` 의 `website()` 가 홈에만 넣는다 (2026-12-14)
- **헤더는 전 페이지가 똑같아야 한다**(2026-12-15): 메뉴 9개(…갤러리 · 스토어 · 문의), 오른쪽은 검색 · KO/EN · 로그인만, `.nav-mid a` 는 Pretendard 500 15px · 자간 -.005em · 간격 28px. 헤더 CSS 가 페이지마다 따로 들어 있으니(공용 파일 아님) 메뉴를 고치면 옛 10개 페이지 + index + `build-portfolio.js` 템플릿 + `mobile-nav.js` 를 같이 고치고, 페이지별 메뉴 시작 위치가 같은지 재어 볼 것
- x-dc 는 `{{ 값 }}` 을 `<span class="sc-interp">` 로 감싼다 — `.부모 span{}` 같은 규칙이 본문 글자에 먹는다
- **쇼룸은 소재별 페이지다**(2026-12-15): `showroom.html?cat=` 한 파일이지만 화면에는 탭·"소재 컬렉션"이 없고 소재 이름이 제목이다. 페이지 안에 다른 소재로 가는 링크·탭을 다시 넣지 말 것(kevin: 각각 분리). 금색 영문 소제목(SHOWROOM · 쇼룸 류)도 넣지 않는다
- 쇼룸 BEST 배지는 `data/products-*.json` 의 `"best": true` 로 정한다(2026-12-15, 포세린 실제 취급 13종) — 추천순에서 앞에 온다. 데이터 파일의 **순서는 바꾸지 말 것**: `catalog-data.js` 의 `mapRealItems` 가 순서(i)로 규격을 번갈아 매기고, showroom.html `<head>` preload · JSON-LD 도 순서에 묶여 있다

- **스토어(`store.html` · `store-gorilla-grip.html` · `assets/css/store.css`)는 일반 쇼핑몰 상품 페이지 틀이다**(2026-12-16 개편): 색은 검정·회색뿐(금색 · 남색 · 하늘색 금지, 카카오 노랑만 예외), 글꼴 Pretendard 하나, 정보는 표(위 검은 줄 + 회색 머리칸)로. 가격은 "가격 문의", 재고 수량은 적지 않는다 — JSON-LD 에도 Product · Offer 를 넣지 않는다. 클래스 접두사 `.stx-`. store.css 를 고치면 두 페이지의 `?v=` 를 올릴 것. 상세의 폼에는 `id="inquiry"` 를 두지 않는다(플로팅 "견적 문의" · 팝업 CTA 가 그리로 내려간다). Gorilla Grip 은 강압 변압기를 **함께 준다**(구성품) — "변압기 필요/따로 준비"라고 쓰지 않는다

- 푸터와 문의 페이지에 `/link` QR 이 있다(2026-12-21, PC 화면에서만 — 1024px 이하 숨김). 푸터는 페이지마다 인라인 HTML 이라 고칠 때 직접 수정 9개 + `scripts/build-portfolio.js` 의 `FOOTER` 를 같이 고친다. 보호 파일 2개의 푸터에는 아직 없다
- **`/link`(`scandi/link/index.html`)는 명함 QR 이 가리키는 고정 주소다**(2026-12-21) — 폴더 이름 · 주소를 바꾸거나 지우지 말 것(이미 나간 명함의 QR 이 죽는다). 2026-12-22 부터 걸어 들어가는 석재 홀(3D): 그리는 코드 `link/hall/hall.js`(고치면 index.html 의 `?v=` 올리기), 360° 돌려 보기(돌리기 · 확대/축소 · 상판/싱크볼/쿡탑/뒤쪽 바로 가기) 포함, 공간 모델 · 빛 계산 원본은 `docs/link-hall/`. **360° 는 아일랜드 색 입혀 보기가 메인**(kevin, 2026-12-30) — 누르면 아일랜드는 그대로 있고 둘레만 석재 홀에서 주방(나무 천장 · 호수 통창 · 원목 장)으로 바뀐다. 거기에는 다른 원장이나 무늬 강한 것을 세우지 않는다(색이 헷갈린다). 돌 색은 실제 자재 사진에 맞춰 재 두었으니 빛을 바꾸면 `docs/link-hall/tone.js` 로 다시 잰다. Gallery 글자는 사진을 넘겨도 움직이지 않게 한다. 채널(링크)은 아래 떠 있는 줄 `.dock` 과 맨 아래 `#contact`(현관 초인종 판, 그리는 코드 `hall/bell.js`) 두 군데 — 넣고 뺄 때 같이 고친다. 판은 `<li>` 한 줄이 벨 하나이고 HTML 만 고치면 따라 바뀐다. 연락처 구간에 색상 바꾸기 · 무늬 있는 돌은 넣지 않는다(kevin: 지저분하다, 정돈되게). 연락처 저장 파일은 `link/eunsung.vcf` — 번호가 바뀌면 같이 고친다. **전화는 대표 010-5430-2580 이 메인, 회사 031-544-7272 가 서브**(kevin 결정, 2026-12-30). 갤러리 제목은 영어 "Gallery"(글씨체 Marcellus), 작은 설명 글은 넣지 않고 글자가 사진에 닿지 않게 한다. 첫 화면 글은 **kevin 이 직접 써 준 것**이라 글자 하나도 바꾸지 않는다(2026-12-30): 제목 "Your Space, / EUNSUNG."(Marcellus), 아래 줄 "당신의 공간, 은성으로 완성하다.", 단추 "360° VIRTUAL SHOWROOM"(아일랜드 360°), 카드 "공간에 포세린을 입혀보세요." / "다양한 컬러와 패턴을 직접 적용해 보세요."(The Lake House). 한글 제목(h1 · h2)은 마루 부리인데 쓴 글자만 담은 파일이라 **문구를 바꾸면 `docs/link-hall/title_font.py` 를 돌린다**. 인스타그램은 kevin 이 빼라고 해서 없음. 밝은 톤 · 무광에 가까운 표면이 kevin 결정(어두운 시안은 거절). 공통 헤더 · 팝업 · 상담 위젯은 넣지 않는다. QR 원본은 `docs/link-qr/`
- `/link` 의 집 **The Lake House**(예전 이름 세라믹 하우스, 2026-12-23, `scandi/link/house/`, 원본 `docs/link-hall/house/`): 거실 · 주방 · 침실 · 욕실 · 로비 · 테라스를 직접 걸어 다니며(PC 방향키/WASD, 폰 조이스틱) 색을 바꾼다. 저절로 움직이는 기능은 넣지 않는다(손 조작을 덮어 kevin 이 지적). 3D 화면(canvas)은 위 석재 홀과 **하나를 나눠 쓰므로**(`share()`) 구간을 더할 때 WebGL 화면을 새로 만들지 말 것(폰 메모리). `hall/` · `house/` 는 장기 캐시가 아니지만 데이터가 섞이지 않게 고칠 때마다 `?v=` 를 같이 올린다. 색상 목록은 7색, 화이트 히말라야(ST108)는 넣지 않는다. 이 집은 **스크롤 중간에 두지 않는다**(kevin 결정, 2026-12-30) — 첫 화면 카드(`#peek`), 맨 아래 목록, `/link#house` 주소로만 화면 가득 연다. kevin 의 기준은 **그림이 아니라 실제 사진 같은 느낌** — 바깥 풍경이나 소품을 더할 때 코드로 그리지 말고 실제 촬영 · 스캔 자료(CC0)를 쓴다

- `eunsung-homepage`: 실사진(라이프스타일/쇼룸 등 마케팅용 컷)이 부족함 — 현재 `images/`엔 시공 중(보양필름·박스 그대로) 사진뿐. 새 사진 필요한 요청 오면 kevin에게 확보 방법부터 확인할 것

- 사내 앱 `은성 워크`는 `scandi/work/` (주소 `/work/`), 빌드 없음. 서버는 홈페이지와 **다른** Supabase 프로젝트 `eunsung-work` — 구조는 [work-backend/README.md](../work-backend/README.md). 접속코드는 저장소에 적지 않는다

## 도구 & 워크플로우

- 카카오톡 상담 주소는 카카오톡 채널 1:1 채팅 `https://pf.kakao.com/_ZVyxmX/chat`(2026-12-17, 예전 오픈채팅 `open.kakao.com/o/sS7BnYyc` 에서 교체). 주소가 적힌 곳: `inquiry-widget.js` · `mobile-nav.js` · `holiday-popup.js` 의 `KAKAO_URL`, `build-portfolio.js` 의 `KAKAO_URL`(고친 뒤 다시 빌드), index · contact · store 2개 · product-detail(보호 파일)의 본문 링크. `inquiry-widget.js` 를 고치면 참조의 `?v=` 도 올릴 것(보호 파일 2개 포함 전 페이지에 `?v=` 가 붙어 있다). 오픈채팅방은 kevin 이 닫지 않고 그대로 둔다
- holiday-popup.js 를 고치면 `?v=` 를 올린다 — 손으로 쓴 페이지 9개 + `scripts/build-portfolio.js` 안의 참조(고친 뒤 다시 빌드). 기간은 `CONFIG.END_AT` 도 같이 볼 것 (2026-11-30)
- 오른쪽 아래는 플로팅 상담 버튼(.iw-root, z 9999, 높이 약 162px)·모바일 하단 CTA 바(.es-ctabar, z 9000) 자리 — 새 고정 요소(팝업 등)는 이 둘을 피하거나 같은 z 로 DOM 뒤에 붙일 것 (2026-11 holiday-popup.js)

- 모바일 메뉴(mobile-nav.js v3, 2026-11)는 CSS 를 스스로 주입한다(.mnv). site.css 의 옛 .mnav-* 는 보호 파일 2개(showroom·product-detail, ?v= 못 붙임)의 캐시된 옛 JS 용이라 그 참조를 바꾸기 전엔 지우지 말 것

- `은성 워크` 화면을 서버 없이 확인하기: `scandi/work/` 를 다른 곳에 복사해 `config.js` 를 `window.EUNSUNG_CFG={};` 로 바꾸면 미리보기 모드(그 기기에만 저장, 실제 서버에 안 닿음). `demo/demo.json` 을 `seed.js` 뒤에 이어 붙이면 시연 자료가 보인다 (2026-12-10)
- `은성 워크` 의 창(openSheet)을 `form` 으로 열 때, 그 안에 넣는 단추는 `type="button"` 을 꼭 붙일 것 — 안 붙이면 누를 때 폼이 제출된다. 재고·가격과 조직도는 새 종류 없이 컬러·직원 문서의 칸으로 둔다(서버 변경 없음) (2026-12-10)

<!-- 도구 quirk, 유용한 패턴, 발견된 단축경로 -->

## 교훈 (Lessons Learned)

- `node scripts/build-seo.js` 는 **보호 파일 showroom.html · product-detail.html 의 JSON-LD 도 다시 쓴다** — 다른 페이지 때문에 돌렸으면 두 파일은 `git checkout -- ` 로 되돌릴 것 (2026-11 시공사례 개편)
- 원격(클라우드) 세션은 이 repo 를 GitHub 에서 직접 받아 push 까지 된다(2026-11-17) — device_bash 의 "push 불가"와 다른 경로
- 원격 세션에서 kevin PC 폴더는 못 읽지만 구글 드라이브 커넥터가 붙으면 `직접 수정한거`(현장 사진) 폴더를 바로 받을 수 있다 — 스크린샷만 왔을 땐 드라이브부터 찾아볼 것 (2026-11-26)
- 원격 세션에서는 jsDelivr · Google Fonts 가 막혀 있다 — 화면 확인은 Pretendard 를 npm 으로 받아 로컬 글꼴로 깔고 본다. 연말 팝업(holiday-popup.js)은 오른쪽 아래를 크게 덮으니 새 페이지 첫 화면과 겹치는지 꼭 볼 것

<!-- 실수에서 배운 것, 예상과 달랐던 것 -->

- AskUserQuestion에 60초간 응답 없으면 타임아웃됨 — 이미지 소스 등 진짜 막힌 결정은 최선의 판단(placeholder 등)으로 진행하고 나중에 되돌리기 쉽게 만들어둘 것
- support.js 가 `#dc-root` 를 height:100% 로 고정한다 — x-dc 밖(뒤)에 섹션을 두면 겹치므로 그 페이지에서 `#dc-root{height:auto!important}` 로 풀 것 (2026-11 index.html)
- 모바일 "옆으로 넘침" 점검은 `scrollWidth > innerWidth` 로 하면 안 잡힌다 — 모바일 브라우저는 내용이 넓으면 innerWidth 자체가 늘어난다(390 → 406). **기기 폭과 비교**할 것. 넘치면 하단 고정 바(.es-ctabar)가 아래로 밀려 잘려 보이는 게 신호. EN 모드도 같이 볼 것 — 한국어로는 짧아서 `white-space:nowrap` 으로 묶어 둔 곳(주소 등)이 영문에서 터진다 (2026-12-15)
- 시공사례 사진 수가 늘면 상세의 작은 사진 줄 폭을 볼 것 — 4장에서 폰 화면을 넘쳤다. 지금은 사진 수에 맞게 줄어든다(`.pfx-thumb` flex 0 1) (2026-12-15)
- i18n.js 는 글자 노드가 처음 번역될 때의 한국어를 기억한다 — x-dc 가 같은 자리의 문구를 나중에 다른 한국어로 바꾸면 EN 에서는 옛 번역이 남는다. 바뀔 문구는 로딩 중 값을 빈 문자열로 두고 데이터가 온 뒤 한 번만 넣을 것 (2026-12 product-detail 의 refsTitle)
- EN 사전 본체(`js/i18n-en.js`)는 `window.I18N_EN` 이 비어 있을 때만 내려받는다 — 다른 스크립트가 먼저 `window.I18N_EN = {}` 를 만들면 본체가 안 온다(쇼룸·색상 상세에서 EN 을 눌러도 메뉴가 한국어로 남던 원인, 2026-12-15 i18n-products.js 수정). 사전에 항목을 보탤 땐 i18n-portfolio.js · i18n-products.js 처럼 대입되는 순간에 합칠 것
- x-dc 템플릿 안 버튼의 `onClick="{{ fn }}"` 은 로직 클래스에 fn 이 없어도 조용히 아무 일도 안 한다 — 예전 메인 문의 폼이 이렇게 몇 달간 접수가 안 됐음. 폼은 x-dc 밖 일반 HTML + home.js 로 처리
- 원격 세션의 VM(device_bash)은 이 repo 에 커밋까지는 되지만(삭제 권한 필요: git lock 파일) push 는 GitHub 자격증명이 없어 안 된다 → kevin 이 GitHub Desktop 등에서 Push
- `/assets/*` · `/images/*` · `/vendor/*` 는 `_headers` 에서 1년 immutable 캐시 — 같은 이름으로 고치면 재방문자는 옛 파일을 계속 쓴다. 고친 파일은 참조에 `?v=날짜` 를 붙이거나 새 이름으로 (2026-11 home.js 사고)
