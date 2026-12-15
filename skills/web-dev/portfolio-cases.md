# 시공사례 고치기 · 추가하기

**언제 사용**: 시공사례의 제목·지역·컬러·설명·사진을 바꾸거나, 사례를 새로 넣거나 뺄 때
**마지막 개선**: 2026-12-15
**성공 횟수**: 3

## 절차

1. `scandi/data/cases.json` 만 고친다. 사례 한 건이 `{ }` 한 묶음이고, 위에서부터 목록에 나오는 순서다.
   - `tone` + `use` = 제목 (예: `아이보리 화이트` + `라운지 카운터`)
   - `region` 지역 · `scope` 시공 범위 · `desc` 한두 문장 · `material` 소재
   - `space`: `kitchen` 주방 | `bath` 욕실 | `wall` 아트월 | `commercial` 상업 공간
   - `toneGroup`: `white` | `beige` | `gray` | `dark` (목록의 컬러 필터)
   - `color.code`: LX 제품 코드(`data/products-*.json` 의 `code`). **실제 사용한 컬러로 확인되면 `exact` 를 `true` 로** → 화면 표기가 "비슷한 컬러"에서 "사용 컬러"로 바뀐다
   - `similar`: 함께 보여줄 비슷한 컬러 코드 최대 3개
   - `photos`: 첫 장이 대표사진. 세로·파노라마 사진은 `pos`(예: `"50% 60%"`)로 4:3 틀에서 보일 위치를 잡는다
   - `en`: EN 모드 표기
2. 새 사진은 `scandi/images/cases/<id>/01.jpg` 식으로 넣는다(긴 변 1600px 안팎). `/images/*` 는 1년 캐시라 **같은 이름으로 덮어쓰지 말고 새 이름**으로.
3. `node scandi/scripts/build-portfolio.js` 실행. 값이 틀리면(없는 코드·없는 사진·id 중복) 무엇을 고칠지 알려 주고 멈춘다.
4. 로컬에서 확인 — 상세 주소가 `/portfolio/<id>` 라 확장자 없는 주소를 `.html` 로 찾아 주는 서버가 필요하다([local-preview.md](local-preview.md) 의 서버에 "파일이 없으면 `.html` 을 붙여 다시 찾기" 한 줄을 더한다). 루트는 `scandi/`.
5. 커밋 + push (Netlify 자동 배포). 생성물(`portfolio.html` · `portfolio/*.html` · `js/i18n-portfolio.js` · `sitemap.xml`)도 같이 커밋한다 — Netlify 에는 빌드 명령이 없다.

## 주의사항

- `portfolio.html` · `portfolio/*.html` · `js/i18n-portfolio.js` 는 생성물이다. 직접 고치면 다음 빌드에 지워진다. 화면 문구·구조는 `scripts/build-portfolio.js`, 모양은 `assets/css/portfolio.css`, 동작은 `assets/js/portfolio.js`.
- `portfolio.css` · `portfolio.js` 를 고쳤으면 build-portfolio.js 의 `ASSET_V` 를 올리고 다시 빌드한다(`/assets/*` 1년 immutable 캐시).
- 카드용 축소 사진(`<이름>-card.webp`, 800×600 을 덮는 크기)과 컬러 칩(`images/cases/_sw/<코드>.webp`, 120px)은 있으면 쓰고 없으면 원본을 쓴다. 이 머신엔 python 이 없어 축소본을 못 만든다 — 안 만들어도 정상 동작하고, 만들려면 원격 세션(PIL)에서.
- 새 사진이 구글 드라이브에 있으면(원격 세션): Drive 커넥터로 폴더를 찾아 `download_file_content` → 받은 파일이 `/tmp/claude-tool-results/…` 에 저장된다 → PIL 로 `NN.jpg`(긴 변 1600 이하, EXIF 제거) + `NN-card.webp`(800×600 을 덮는 크기) 를 만든다. 파일 크기가 바이트까지 같은 사진은 중복이니 한 번만 받는다.
- 폴더 이름의 컬러와 사진이 눈에 띄게 다르면 `exact:true` 로 올리지 말 것 — 가장 가까운 컬러를 `exact:false` 로 두고 kevin 에게 확인한다(견본과 사진이 어긋나면 "관리 안 된" 인상).
- 화면 확인: `/portfolio` 는 폴더와 이름이 겹치니 로컬 서버에서는 `/portfolio.html` 로 연다.
- 상세 페이지는 `<base href="/">` 다. 템플릿에 `href="#..."` 만 적으면 홈으로 간다.
- `scripts/build-seo.js` 는 돌릴 필요 없다(build-portfolio.js 가 portfolio.html 의 SEO-JSONLD 구간을 그대로 옮겨 싣는다). 돌리면 보호 파일 showroom.html · product-detail.html 까지 다시 써지니 그 둘은 `git checkout --` 으로 되돌린다.
- 포세린 말고 비아테라·하이막스 사례를 넣을 때: `color.code` 에 그 제품 코드를 쓰면 브랜드 표기(LX 비아테라 / LX 하이막스)와 제품 링크가 따라온다. `material` 은 `비아테라 20T` · `엔지니어드 스톤 20T` 가 EN 사전에 들어 있다(다른 문구를 쓰면 `build-portfolio.js` 의 `put('포세린 12T', …)` 옆에 한 줄). 상세 페이지 제목의 "○○ 시공사례"는 `material` 에서 두께를 뺀 말로 자동으로 바뀐다(`kindOf`).
- 빌드는 `data/case-refs.json` 도 만든다(커밋에 같이 넣는다) — 색상 상세 페이지의 "이 컬러로 시공한 공간"이 읽는 파일로, `exact:true` 사례만 컬러별 앞 3건이 실린다. 사례를 넣거나 순서를 바꾸면 색상 페이지에 보이는 현장도 따라 바뀐다. 목록의 `portfolio.html?color=<코드>` 는 그 컬러를 쓴 사례만 보여 준다.
- 사진이 zip 으로 오면(원격 세션): `unzip` 은 한글 폴더 이름을 `#Uc2dc…` 로 깨뜨린다 — python `zipfile` 로 이름을 `cp437 → utf-8`(안 되면 cp949)로 다시 읽어서 푼다.
- **올리기 전에 겹침부터 본다.** 새 폴더를 이미 올라간 사례의 사진과 눈으로 대조한다(지역·컬러가 같은 사례부터). kevin 이 보낸 묶음에는 이미 올린 현장의 보정 전 원본이 섞여 온다 — 보정본과 원본은 해시로 안 잡힌다. 같은 현장이면 새 사례를 만들지 말고 기존 사례에 사진을 더하고, 보정본이 있으면 원본으로 바꾸지 않는다. 겹친 것은 kevin 에게 알려 준다.
- 폴더 이름의 컬러가 `data/products-*.json` 에 없으면(다른 회사 자재) 올릴지부터 kevin 에게 묻는다. 올리면 제목은 설명형 톤 이름, `exact:false`, 가장 비슷한 LX 컬러 — 브랜드·거래처 이름은 적지 않는다.
- 같은 한국어 표기(`tone` · `use` · `region`)에는 같은 영문을 쓴다 — EN 사전은 먼저 나온 것만 쓴다. 지금 쓰는 말: 일자 주방 Single-wall Kitchen · ㄱ자 주방 L-shaped Kitchen · ㄷ자 주방 U-shaped Kitchen · 아일랜드 주방 Island Kitchen · 대면형 주방 Peninsula Kitchen · 주방 상판 Kitchen Worktop · 상판 교체 Worktop Replacement · 매장 카운터 Shop Counter.
- 사진에 사람·차량, 살림살이가 크게 걸리면 그 부분을 잘라서 올린다(원본 비율이 4:3 에서 멀어지면 `pos` 로 보일 자리를 잡는다). 대표사진은 4:3 틀에서 어떻게 잘리는지 미리 그려 보고 정한다.

## 결과 예시

2026-11-17 개편 때 사례 23건을 이 방식으로 옮겼다. 제목 한 줄 수정 → 빌드 1초 → 목록 카드 · 상세 제목 · 브라우저 탭 제목 · 공유 미리보기 · 문의 폼에 실리는 사례명 · EN 사전이 한 번에 바뀐다.

2026-11-26 드라이브 폴더 7개(사진 14장, 중복 3장) → 사례 6건 추가. 사진 받기부터 빌드·화면 확인·push 까지 한 세션.

2026-12-15 zip 폴더 36개(사진 68장) → 새 사례 28건 + 기존 4건 보완(총 57건). 8곳이 이미 올라간 현장과 겹쳤다(6곳은 보정 전 원본, 2곳은 예전 임시 사례와 같은 현장).
