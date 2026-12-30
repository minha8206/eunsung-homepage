# /link 의 3D 석재 홀 — 원본과 만드는 법

`scandi/link/hall/` 에 있는 파일(space.bin · tree.bin · sky.webp · sun.webp · gobo.webp · noise.webp · 돌 사진)을 만드는 스크립트다.
화면을 그리는 코드는 `scandi/link/hall/hall.js`, 페이지는 `scandi/link/index.html` — 카메라 · 문구 · 색감만 고칠 때는 이 폴더를 건드릴 필요가 없다.

공간의 모양, 재료의 위치, 창의 크기, 해의 방향을 바꿀 때만 다시 돌린다(실제 치수, 단위 m).

```
pip install bpy numpy scipy pillow     # bpy = 블렌더(5.3 에서 확인). GPU 없이 CPU 로 돈다
mkdir -p bake out
python tree.py                          # 빛 계산에만 쓰는 나무(그림자 자리) → tree.npz. 화면의 나무는 house/garden_slim.py 가 내보내는 스캔 나무다
python build.py pbt                     # 미리보기 렌더(out/) — p 폰 첫 화면, b 아일랜드 뒤쪽, t 위에서
python bake.py 2048 64                  # 빛 계산: 하늘빛 + 햇빛 반사(코어 2개에서 약 50분). 시험은 1024 48
python denoise.py                       # 알갱이 지우기
python clean.py bake                    # 부재가 겹쳐 검게 구워진 가장자리 메우기
python pack.py bake                     # scandi/link/hall/ 로 내보내기 → index.html 의 hall.js?v= 숫자 올리기
```

- 빛은 셋으로 나눠 쓴다: 하늘빛(sky.webp) · 벽과 바닥에 튕긴 햇빛(sun.webp)은 미리 계산, 직접 내리쬐는 해와 그림자는 hall.js 가 매 순간 계산(그래서 햇빛이 움직인다).
- 뒷벽은 카모플라쥬(WM105) 사진을 좌우로 맞댄 북매치. 결은 연출을 위해 실제보다 3배 크게 붙였다. 줄눈은 1600 × 3200.
- hall.js 의 `KEYS` 가 카메라 자리다. tall(긴 폰) · short(주소창 때문에 짧은 폰) · wide(PC) 를 화면 비율에 따라 섞는다.
- 아일랜드는 상판 · 앞판 · 양옆판이 **한 덩어리**다(블렌더 boolean UNION + 모서리 2.2mm). 따로 만들어 붙이면 맞닿는 틈이 검게 구워져서 밝은 색을 입혔을 때 까만 줄이 생긴다(2026-12-22 kevin 지적) — 다시 나누지 말 것.
- 손으로 둘러보기(주방을 아직 받지 못했을 때): hall.js 의 `VIEWS` 가 단추별 자리(전체 · 상판 · 싱크볼 · 쿡탑 · 뒤쪽, `tall` 은 세로 화면용), `FENCE` 는 카메라가 벽 · 나무 · 세워 둔 원장을 뚫지 않게 하는 울타리다. 가구 위치를 옮기면 둘 다 고친다.
- 둘러볼 때는 조명을 상판에 모으고 주변을 조금 어둡게 한다(`uFocus` · `uLamp`). 돌이 밝으면 빛을 자동으로 줄여(`uStoneK`) 무늬가 하얗게 날아가지 않게 한다. 상판 반사는 일부러 흐리게 눌러 두었다(무광에 가깝게 — 유광으로 오해받지 않게).

## 360° 돌려 보기의 주방(studio)

"360° 돌려 보기"를 누르면 **아일랜드는 그 자리에 있고 둘레만 석재 홀에서 주방으로 겹쳐 바뀐다**(2026-12-30 kevin: 기둥이 휑하고 천장이 어울리지 않는다, 아일랜드 색 입혀 보기가 메인이다).
스크롤 장면은 석재 홀 그대로다. 홀에 세워 둔 큰 원장은 360° 에는 일부러 넣지 않았다 — 색을 고를 때 옆에 다른 무늬가 서 있으면 아일랜드 색이 헷갈린다.

```
ln -s ../../scandi/link/hall/OAK.webp oak.png   # 집 스크립트가 찾는 나무 사진
python studio.py a,b,d,g 24            # 미리보기 렌더(out/). 자리 이름은 VIEW: a 기본 · z 멀리 · b 뒤쪽 · d 왼쪽 · e 오른쪽 · g 앞 왼쪽
python bake_studio.py 1536 52 bakes    # 빛 계산 두 장(코어 2개에서 약 9분). 먼저 거칠게 구워 가구끼리 파묻힌 면을 지운다. 시험은 512 3
python denoise.py bakes
python pack_studio.py bakes            # studio.bin · studio-sky.webp · studio-sun.webp → index.html 의 ?v= 숫자 올리기
node tone.js                           # 돌 색이 실제 자재 사진과 맞는지 재기(아래)
```

- `studio.py` — `ribbon()` 아일랜드 위 나무 천장이 뒷벽 붙박이장으로 이어지는 띠, `side()` 슬랩이 있던 벽의 조명 선반과 낮은 원목 장, `lounge()` 창가 소파. 아일랜드는 `build.py` 의 `island()` 를 그대로 쓴다.
- `pack_studio.py` 는 studio 파일만 쓴다. **`pack.py` 를 그냥 돌리면 `tree.bin`(지금은 스캔한 나무)이 옛 나무로 덮인다.**
- `studio_fix.py` 는 상판 두께 · 싱크볼 테두리처럼 빛 지도에서 폭이 몇 칸뿐인 면과 그릇을 매끈하게 다시 칠한다. 어떤 면의 빛 자리(U1)를 옮길 때는 반드시 `split()` 으로 꼭짓점을 떼어 낸 다음에(옆 면과 나눠 쓰는 점을 옮기면 반짝이는 점이 생긴다).
- hall.js: `RA` 가 홀, `RB` 가 주방. 넘어갈 때만 둘 다 그려 겹친다(`draw()` 의 `overRT`). 주방은 첫 화면에 싣지 않고, 아래로 내려가기 시작하거나 6초쯤 머물면 뒤에서 조금씩 받는다(`studio()`). 받지 못하면 홀에서 그대로 돌아간다.
- 카메라: `VIEWS2`(자리) · `FENCE2`(벽 안쪽) · `ROOF2`(나무 천장 아래) · `FAR2`(가장 먼 거리). 벽에 닿은 뒤로는 화각이 넓어진다(`widen()`).
- **돌 색은 실제 자재 사진에 맞춰 두었다.** 아일랜드에 닿는 빛만 흰빛으로 고르고(`uTone` · `uCalm`) 상판에 비치는 하늘의 파란 기를 뺀다. 2026-12-30 잰 값: 7색 평균 차이가 Lab 으로 밝기 약 -3, 색 ±1 안쪽. 창 · 조명 · 노출을 바꾸면 `tone.js` 로 다시 잴 것.
- 창밖은 집과 같은 호수 사진(`../house/vista-day` · `sky-day` · `waves`)을 함께 쓴다. 배와 선착장이 창에 걸리지 않게 25° 돌렸다.
