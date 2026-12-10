# 은성 워크 (사내 소통 앱) · 서버 쪽 자료

화면은 `scandi/work/` 에 있고 `https://esstone.co.kr/work/` 로 나간다. 빌드 단계가 없다. `index.html`(틀·CSS), `app.js`(동작), `config.js`(서버 주소), `seed.js`(초기 자료)를 바로 고치면 된다.

| 파일 | 내용 |
|---|---|
| `schema.sql` | Supabase 프로젝트 `eunsung-work`(wfdebytmhpvhdutaczwg)에 적용한 표·함수·저장소. 여러 번 실행해도 안전 |
| `functions/work/index.ts` | 서버 함수 `work`. 사진·도면 올릴 자리 발급(sign), 알림 서명 키(vapid), 웹 푸시 발송(notify). JWT 검사 끔(접속코드로 직접 확인) |
| `gen_seed.py` | 홈페이지 제품·시공 사례 자료로 `scandi/work/seed.js` 와 사진 폴더(c, p, t, b)를 다시 만드는 스크립트 (Python + Pillow) |

## 알아 둘 것
- 홈페이지가 쓰는 Supabase 프로젝트(EUNSUNG)와는 **다른 프로젝트**다. 서로 건드리지 않는다.
- 접속코드는 저장소 어디에도 적지 않는다. DB에는 sha256 값만 있다(`app.config` 의 `code_hash`).
  바꾸려면: `update app.config set value = encode(sha256(convert_to('새코드','UTF8')),'hex') where key = 'code_hash';`
- `seed.js` 는 서버가 비어 있는 첫날 한 번만 올라간다(`meta/seed` 문서가 생기면 다시 안 올림). 그 뒤로 컬러·사례를 바꾸려면 앱 안에서 고치거나 `app.docs` 를 직접 고친다.
- 자료 구조: `app.docs(kind, id, data)` 한 표. kind = staff, color, book, event, term, project, log(현장 기록), notice, ack(공지 확인), req(요청·건의), meta. 새 종류는 소문자 이름이면 서버 함수를 고치지 않고 쓸 수 있다.
- 재고·가격(2026-12-10): 새 종류를 만들지 않고 **컬러 문서(color)에 칸을 더해서** 둔다. 서버(표·함수)는 그대로다.
  - 재고: `stock`(남은 장수, 숫자. 칸이 없으면 '안 적음'), `stockNote`(메모), `stockBy`·`stockAt`(마지막으로 고친 사람·때), `sl_<id>`(고친 기록 `{by, at, d, n}`. 최근 10개만 남기고 오래된 것은 지운다)
  - 가격: `cost`(원자재 값), `priceRetail`(소비자), `priceTrade`(업자), `priceHigh`(비싸게 팔 때), `priceLow`(싸게 팔 때), `priceMin`(최소), `priceUnit`(기준: 장당·m당·㎡당, 없으면 장당), `priceNote`, `priceBy`·`priceAt`. 모두 원 단위 숫자이고 계산은 하지 않는다(적어 둔 값을 보여 주기만 한다).
  - 가격은 접속코드를 가진 직원 모두가 본다(kevin 결정). 저장소에는 가격을 적지 않는다. 서버에만 들어간다.
- 조직도(2026-12-10): 따로 저장하는 자료가 없다. 직원 문서(staff)의 `team`·`role` 로 그린다. `role`(화면 이름 '직급·직책')에 대표·이사 같은 말이 있으면 맨 위 줄, 나머지는 팀 묶음 안에서 직급 순서. 직급 순서는 `app.js` 의 `RANKS`, 팀 이름은 `TEAMS` 를 고치면 된다.
- 요청·건의(req): 답글은 문서 안에 `r_<id>` 칸으로 하나씩 둔다(동시에 달아도 서로 안 지워짐). 새 요청 알림은 직원 정보에서 '요청·건의 담당'을 켠 사람에게 간다(아무도 없으면 전체).
- 기기는 30초마다 `work_pull` 로 바뀐 것만 받고, 고친 칸만 `work_save` 로 올린다.
- `sw.js` 의 캐시 이름(`ew-v1`)을 올리면 기기에 담아 둔 옛 사진·글꼴을 비운다.

## 시연용 임의 자료 (2026-12-03)
- 이사님 시연용으로 임의 직원 20명, 현장 15곳(진행 중 10 · 완료 5), 공지 5건, 일정 3건을 넣었다. id가 모두 `demo-` 로 시작한다. 원본은 `scandi/work/demo/demo.json`, 도면 그림은 `scandi/work/demo/dwg-*.svg`.
- 지울 때 (실제 직원 초대 전에):
  `update app.docs set deleted = true, data = '{}'::jsonb, updated_at = clock_timestamp() where not deleted and (id like 'demo-%' or id like '%.demo-%');`
  그다음 `scandi/work/demo/` 폴더를 지워도 된다.
