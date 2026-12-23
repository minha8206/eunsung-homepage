# /link 의 세라믹 하우스 — 원본과 만드는 법

`scandi/link/house/` 에 있는 파일(house.bin · sky.webp · sun.webp · lamp.webp · poster-*.webp)을 만드는 스크립트다.
화면을 그리는 코드는 `scandi/link/house/house.js`, 조작판과 문구는 `scandi/link/index.html` 의 `<section class="house">` — 카메라 자리 · 처음 색 · 이름만 고칠 때는 이 폴더를 건드릴 필요가 없다.

집 모양, 가구, 조명 위치를 바꿀 때만 다시 돌린다(실제 치수, 단위 m, 블렌더 좌표: x 오른쪽 · y 안쪽 · z 위).

```
pip install bpy numpy pillow scipy opencv-python OpenEXR fonttools brotli
# cg.ttf: scandi/assets/fonts/cormorant-garamond-latin.woff2 를 굵기 600 으로 고정해 ttf 로 바꾼 것(로비 글자)
mkdir -p out bake tx
python sky_make.py                                   # 하늘 사진 두 장 → 해 방향에 맞춰 돌리고 웹용 · 빛 계산용으로 저장
python islands.py 32 && python islands_pack.py       # 바다 건너 섬 띠 그림
python veg_leaf.py … && python veg_pack.py           # 스캔한 나무 · 관목 · 풀 → garden.bin
python tex_make.py                                   # 천 · 가죽 · 잔디 · 자갈 · 물결 타일
python overlap.py                                    # 같은 자리에 겹친 면 찾기(까맣게 깨져 보이는 원인) — 가구를 고치면 꼭 돌린다
python build_house.py living,kitchen 24 sm           # 미리보기 렌더(out/). 자리 이름은 build_house.py 의 VIEW, 뒤에 night 를 붙이면 저녁
python bake_house.py 4096 20 bake                    # 빛 계산 세 장(코어 2개에서 약 1시간 반). 시험은 1024 16 bakeq(약 4분)
python denoise_house.py bake
gcc -O3 -march=native -ffast-math -shared -fPIC -o seam.so seam.c -lm && python seam.py bake   # 얇은 면에 옆 칸 어둠이 섞이지 않게 경계 정리
python pack_house.py bake                            # scandi/link/house/ 로 내보내기 → index.html 의 ?v= 숫자 올리기
```

**가져다 쓴 자료(모두 CC0 — 상업용 자유, 출처 표기 의무 없음).** 원본은 용량이 커서 저장소에 넣지 않았다. Poly Haven · ambientCG 에서 같은 이름으로 받을 수 있다(2026-12-23 에는 GitHub `zuujis-cc0` 의 미러에서 받음).
- 하늘: Poly Haven `kloofendal_48d_partly_cloudy_puresky`(낮) · `industrial_sunset_puresky`(저녁) 4K HDR
- 식물: Poly Haven `tree_small_02` · `searsia_lucida` · `grass_medium_01`
- 천과 가죽(결만 사용): Poly Haven `curly_teddy_natural` · `rough_linen` · `leather_white`
- 잔디 · 자갈: ambientCG `Grass001` · `Gravel006`

- 방 다섯: 거실(L, 층고 6.4) · 주방(K) · 침실(B) · 욕실(W) · 로비(H). 모두 바닥 높이가 같고 걸어서 이어진다. 바깥(X)은 테라스 · 수영장 · 마당.
- 빛은 넷: 하늘빛(sky) · 튕긴 햇빛(sun) · 실내 조명(lamp, 밝기만 담고 전구빛 색은 화면에서 곱한다)은 미리 계산, 직사광 · 그림자 · 반사는 house.js 가 계산한다. 저녁은 하늘 · 해를 내리고 조명을 올리는 것뿐이라 따로 굽지 않는다.
- 색을 바꿀 수 있는 자리는 house.js 의 `PARTS`. 재질 이름(build_house.py 의 `STONE` 키)이 같으면 한꺼번에 바뀐다. 자리를 늘리려면 모델에서 재질 이름을 따로 주고 `PARTS` 에 한 줄 넣는다.
- `ROOMS` 의 `at`(PC) · `tall`(세로 폰)은 방 단추를 눌렀을 때 서는 자리 [x, z, 방향, 위아래], `pan` · `panT` 는 가만히 둘 때 천천히 움직이는 두 끝.
- 걸을 수 있는 자리는 pack_house.py 가 가구 모양을 보고 스스로 만든다(`nav`). 가구를 옮겨도 따로 고칠 것이 없다.
- 바깥 풍경: 하늘은 실제 사진, 바다는 house.js 의 `sea()`(해수면은 바닥보다 36.5m 아래), 섬은 미리 계산한 띠 그림, 나무 자리는 `TREES`, 관목과 풀 자리는 그 아래에서 씨앗값으로 뿌린다.
- 천 · 가죽은 빛 지도 대신 꼭짓점에 빛을 싣고(얼룩이 안 생긴다) 짜임 사진을 세 방향에서 덧입힌다(`WV`).
- 가는 모서리(계단 끝, 난간)에 점이 찍히면 셰이더의 `centroid` 를 지우지 않았는지 먼저 본다.
- 빛 지도는 폰 2048, PC 4096(`-4k.webp`) 두 벌.
- 돌 무늬는 실제 크기(원장 3200 × 1600). 거실 벽과 로비 뒷벽은 원장을 마주 붙인 북매치다.
- 3D 화면(canvas)은 석재 홀과 **하나를 나눠 쓴다**(폰 메모리 때문). index.html 의 `share()` 가 더 많이 보이는 쪽에 넘겨준다.
