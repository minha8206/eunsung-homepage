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
- 손으로 둘러보기: hall.js 의 `VIEWS` 가 단추별 자리(전체 · 상판 · 싱크볼 · 쿡탑 · 뒤쪽, `tall` 은 세로 화면용), `FENCE` 는 카메라가 벽 · 나무 · 세워 둔 원장을 뚫지 않게 하는 울타리다. 가구 위치를 옮기면 둘 다 고친다.
- 둘러볼 때는 조명을 상판에 모으고 주변을 조금 어둡게 한다(`uFocus` · `uLamp`). 돌이 밝으면 빛을 자동으로 줄여(`uStoneK`) 무늬가 하얗게 날아가지 않게 한다. 상판 반사는 일부러 흐리게 눌러 두었다(무광에 가깝게 — 유광으로 오해받지 않게).
