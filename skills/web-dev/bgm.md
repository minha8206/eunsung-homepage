# 메인 배경음악 (bgm.js)

**언제 사용**: 메인 페이지 배경음악을 끄거나, 음원·볼륨을 바꾸거나, 오른쪽 아래에 새 고정 요소를 넣을 때
**마지막 개선**: 2026-12-09
**성공 횟수**: 1

## 절차

1. 구조: `scandi/assets/js/bgm.js` 하나가 버튼·CSS·재생을 다 한다. `scandi/index.html` 의 script 한 줄로만 연결된다(메인 전용).
2. **끄기**: index.html 의 `<script src="assets/js/bgm.js?v=…">` 한 줄 삭제.
3. **볼륨·페이드**: bgm.js 맨 위 `CONFIG`(VOLUME 0.15, FADE_IN 3초). 고치면 index.html 의 `?v=` 를 올린다(/assets/ 는 1년 캐시).
4. **음원 교체**: 새 mp3 를 **새 이름**으로 `scandi/assets/audio/` 에 올리고 `CONFIG.SRC` 를 바꾼 뒤 `?v=` 를 올린다. `CREDITS.txt` 에 출처·라이선스를 적는다. 끝에 2~3초 여백이 있는 파일이 반복될 때 자연스럽다. 음량은 −16 LUFS 근처로 맞춘다(15% 로 틀기 때문에 너무 작게 마스터링하면 안 들린다).
5. **지금 음원을 다시 만들기**: `docs/bgm/render_prelude.py`(악보 + 연주 설정) → wav → ffmpeg 로 −16 LUFS, mp3 128k. 피아노 샘플은 GitHub `sfzinstruments/SalamanderGrandPiano` 의 `Samples/*.flac`(C2~A5, v3~v10 층만 있으면 됨)을 받아 `pianolib.py` 의 경로에 둔다.
6. 확인: 로컬 서버(Range 요청을 받는 서버)로 띄우고 헤드리스 크롬에서 버튼 위치·겹침, 첫 클릭 뒤 `audio.volume` 이 0.15 까지 오르는지 본다.

## 주의사항

- 브라우저는 소리 나는 자동 재생을 막는다 — 대부분의 방문자에게는 첫 클릭·터치에서 음악이 시작된다. 버그가 아니다.
- iOS 는 `audio.volume` 을 못 바꾼다. bgm.js 는 그때 Web Audio GainNode 로 15% 를 만든다. 이 경로를 고치면 실제 아이폰에서 확인할 것.
- 버튼(.esb, z 8999)은 `.iw-root` · `.esh-mini` · `.es-ctabar` · `.hh-band` 를 재서 자리를 잡는다. 오른쪽 아래에 새 고정 요소가 생기면 `place()` 에 추가한다.
- 피아노 샘플은 CC BY 3.0 — 상업 이용은 되지만 출처 표기(CREDITS.txt)를 지우면 안 된다.
- 원격 세션에서는 소리를 들어볼 수 없다. 음원을 바꾸면 kevin 에게 파일을 보내 직접 들어보게 한다.

## 결과 예시

2026-12-09 바흐 C장조 전주곡(BWV 846)을 직접 렌더해 2분 44초 mp3 로 올림. PC·모바일 7개 폭에서 겹침 없음.
