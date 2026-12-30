# /link 의 The Lake House(집) — 원본과 만드는 법

`scandi/link/house/` 에 있는 파일(house.bin · sky.webp · sun.webp · lamp.webp · poster-*.webp)을 만드는 스크립트다.
화면을 그리는 코드는 `scandi/link/house/house.js`, 조작판과 문구는 `scandi/link/index.html` 의 `<section class="house">` — 카메라 자리 · 처음 색 · 이름만 고칠 때는 이 폴더를 건드릴 필요가 없다.

집 모양, 가구, 조명 위치를 바꿀 때만 다시 돌린다(실제 치수, 단위 m, 블렌더 좌표: x 오른쪽 · y 안쪽 · z 위).

```
pip install bpy numpy pillow scipy opencv-python OpenEXR fonttools brotli
# cg.ttf: scandi/assets/fonts/cormorant-garamond-latin.woff2 를 굵기 600 으로 고정해 ttf 로 바꾼 것(로비 글자)
mkdir -p out bake tx
python sky_make.py                                   # 하늘 사진 두 장 → 해 방향에 맞춰 돌리고 웹용 · 빛 계산용으로 저장
python strip.py && python clean.py                    # 호숫가 360° 사진에서 지평선 띠를 떼고 기둥 · 둑길을 지운다
python sr.py && python up.py in.png out.png           # 그 띠를 4배로 키운다(Real-ESRGAN)
python vista_make.py                                 # 창밖 풍경 띠 → vista-day · vista-eve(.webp 폰, -8k.webp PC)
python veg_leaf.py … && python veg_pack.py           # 스캔한 나무 · 관목 · 풀 → garden.bin
python garden_slim.py                                # 쓰는 것만 남기고, 석재 홀에 심을 같은 나무를 hall/tree.bin 으로
node shade.js r2 … && python shade_make.py r2        # 맨 아래 초인종 판의 벽에 드리우는 나무 그림자 → hall/shade.webp (자세한 값은 shade_make.py 첫머리)
python tex_make.py                                   # 천 · 가죽 · 잔디 · 자갈 · 물결 타일
python overlap.py                                    # 같은 자리에 겹친 면 찾기(까맣게 깨져 보이는 원인) — 가구를 고치면 꼭 돌린다
python build_house.py living,kitchen 24 sm           # 미리보기 렌더(out/). 자리 이름은 build_house.py 의 VIEW, 뒤에 night 를 붙이면 저녁
python bake_house.py 4096 20 bake                    # 빛 계산 세 장(코어 2개에서 약 1시간 반). 시험은 1024 16 bakeq(약 4분)
python denoise_house.py bake
gcc -O3 -march=native -ffast-math -shared -fPIC -o seam.so seam.c -lm && python seam.py bake   # 얇은 면에 옆 칸 어둠이 섞이지 않게 경계 정리
python pack_house.py bake                            # scandi/link/house/ 로 내보내기 → index.html 의 ?v= 숫자 올리기
```

침실과 욕실 사이 문턱의 바닥은 2026-12-30 에 house.bin 에 직접 덧댔다(전에는 비어서 하늘이 보였다). build_house.py 에도 같은 내용을 고쳐 두었으니 다시 구우면 저절로 들어간다.

**가져다 쓴 자료(모두 CC0 — 상업용 자유, 출처 표기 의무 없음).** 원본은 용량이 커서 저장소에 넣지 않았다. Poly Haven · ambientCG 에서 같은 이름으로 받을 수 있다(2026-12-23 에는 GitHub `zuujis-cc0` 의 미러에서 받음).
- 하늘: Poly Haven `kloofendal_48d_partly_cloudy_puresky`(낮) · `industrial_sunset_puresky`(저녁) 4K HDR
- 창밖 호수와 산: Poly Haven `small_harbour_morning`(낮) · `small_harbour_sunset`(저녁) — 같은 자리에서 찍은 360° 사진. 확대에는 Real-ESRGAN(BSD-3) 을 썼다
- 글씨체: Marcellus(영문 큰 제목) · Tenor Sans(초인종 판) · 마루 부리(한글 제목) — 모두 SIL OFL, 라이선스 글은 `scandi/link/hall/font/OFL-*.txt`. **한글 제목 문구를 바꾸면 `docs/link-hall/title_font.py` 를 돌려야 한다**(쓴 글자만 담은 파일이라 새 글자가 빠진다)
- 식물: Poly Haven `tree_small_02` · `searsia_lucida` · `grass_medium_01`
- 천과 가죽(결만 사용): Poly Haven `curly_teddy_natural` · `rough_linen` · `leather_white`
- 잔디 · 자갈: ambientCG `Grass001` · `Gravel006`

- 방 다섯: 거실(L, 층고 6.4) · 주방(K) · 침실(B) · 욕실(W) · 로비(H), 그리고 테라스(T). 모두 바닥 높이가 같고 걸어서 이어진다. 바깥(X)은 테라스 · 수영장 · 마당.
- 빛은 넷: 하늘빛(sky) · 튕긴 햇빛(sun) · 실내 조명(lamp, 밝기만 담고 전구빛 색은 화면에서 곱한다)은 미리 계산, 직사광 · 그림자 · 반사는 house.js 가 계산한다. 저녁은 하늘 · 해를 내리고 조명을 올리는 것뿐이라 따로 굽지 않는다.
- 색을 바꿀 수 있는 자리는 house.js 의 `PARTS`. 재질 이름(build_house.py 의 `STONE` 키)이 같으면 한꺼번에 바뀐다. 자리를 늘리려면 모델에서 재질 이름을 따로 주고 `PARTS` 에 한 줄 넣는다.
- `ROOMS` 의 `at`(PC) · `tall`(세로 폰)은 방 단추를 눌렀을 때 서는 자리 [x, z, 방향, 위아래], `pan` · `panT` 는 가만히 둘 때 천천히 움직이는 두 끝.
- 걸을 수 있는 자리는 pack_house.py 가 가구 모양을 보고 스스로 만든다(`nav`). 가구를 옮겨도 따로 고칠 것이 없다. 유리문이 열린 자리는 `OPEN` — 거실 두 곳 · 주방 · 침실에서 테라스로 걸어 나간다.
- 걷기: 누르고 있는 동안 계속 걷는 `stride()`(벽에 닿으면 미끄러진다)와 바닥 · 방 단추를 눌렀을 때의 `go()`. 6.5m 보다 먼 방은 벽 사이를 훑지 않고 화면을 겹쳐 넘긴다(`onCut`).
- **어느 방을 그릴지는 문으로 정한다**(house.js 의 `DOORS` · `seeing()`): 지금 보는 각도를 문마다 좁혀 가며, 그 틈으로 보이는 방만 그린다. 옆방만 그리던 때는 문 너머의 문이 호수로 보였다. 벽이나 문을 옮기면 `DOORS` 의 줄 [방, 방, x1, z1, x2, z2] 을 같이 고친다(끝의 1 은 한쪽에서만 보이는 창). 고친 뒤에는 `api.all = true` 로 그린 그림과 견줘 본다.
- 바닥에 비치는 그림(`uPlanar`)의 알파에는 비친 것의 높이가 들어 있다. 바닥에 닿은 곳은 또렷하고 위로 갈수록 번지게 한다. 이것을 빼면 번짐이 벽 밑동을 넘어가 바깥 하늘빛이 푸른 줄로 샌다(2026-12-30 에 고침).
- 둘러보기 빠르기는 `spin()` — 아일랜드 360° 돌려 보기(`hall.js` 의 `drag`)와 같은 값이다. 한쪽을 바꾸면 같이 바꾼다. 놓으면 밀던 빠르기만큼 더 돌아간다(`release`).
- 끊김을 막는 것 넷 — 고칠 때 지우지 말 것: ① 화질 조절 `tune()` 은 `draw()` **앞에서**(뒤에서 하면 한 프레임이 빈다) ② 반사 지도는 한 프레임에 한 면씩 `envStep()` ③ 시작할 때 모든 방을 미리 올려 둔다 ④ 먼 이동은 겹쳐 넘기기.
- `tune()` 은 느린 기기에서 화질을 한 단계씩 낮추지만, 낮춰도 그대로면 되돌린다(절전 모드는 초당 30장으로 묶는 것이라 낮춰 봐야 흐려지기만 한다). `hall.js` 에도 같은 것이 있으니 고칠 때 같이 고친다.
- 바깥 풍경: 하늘도, 호수와 산도 **실제로 찍은 360° 사진**이다(house.js 의 `vista()`, 물 부분만 잔잔하게 흔든다). 나무 자리는 `TREES`, 풀 자리는 그 아래에서 씨앗값으로 뿌린다. 산 · 물 · 나무를 코드로 그리지 말 것(kevin 이 두 번 지적).
- 천 · 가죽은 빛 지도 대신 꼭짓점에 빛을 싣고(얼룩이 안 생긴다) 짜임 사진을 세 방향에서 덧입힌다(`WV`).
- 가는 모서리(계단 끝, 난간)에 점이 찍히면 셰이더의 `centroid` 를 지우지 않았는지 먼저 본다.
- 빛 지도는 폰 2048, PC 4096(`-4k.webp`) 두 벌.
- 돌 무늬는 실제 크기(원장 3200 × 1600). 거실 벽과 로비 뒷벽은 원장을 마주 붙인 북매치다.
- 불러오는 동안 보이는 사진(`hall/poster-*` · `house/poster-*`)은 3D 가 시작되는 카메라 자리에서 찍은 것이다. 시작 자리 · 나무 · 풍경을 바꾸면 `poster.js` 로 다시 찍어 바꾼다(자리가 다르면 바뀌는 순간 두 겹으로 보인다).
- 화면은 `hall.js` 가 `alpha: false` 로 **직접 만든 context** 를 쓴다. three 에 맡기면 투명한 화면이 만들어져 잎 가장자리로 페이지의 흰 바탕이 비친다.
- 3D 화면(canvas)은 석재 홀과 **하나를 나눠 쓴다**(폰 메모리 때문). index.html 의 `share()` 가 더 많이 보이는 쪽에 넘겨준다.

## 맨 아래 연락처: 초인종 판(`hall/bell.js`)

- 판의 글자 · 벨 · 홈 자리는 모두 `index.html` 의 `<section id="contact">` 에서 읽는다. **채널을 넣고 빼려면 `<li>` 한 줄만 고치면** 판 높이와 벨이 따라 바뀐다. `[data-ink]` 새길 글자, `[data-bell="…"]` 벨(그림 이름은 bell.js 의 `ICON`), `[data-cut]` 가로 홈. 벨은 12개까지.
- 금속은 사진이 아니라 셰이더다. 결이 가로라 비친 빛이 세로 띠로 번지고(`env`), 벨 뚜껑은 돌려 깎은 결이라 빛이 부채꼴로 모인다. 마우스 · 폰 기울기(`uLook`)를 따라 움직인다.
- 숫자는 Tenor Sans 로 쓴다. Marcellus 숫자는 높낮이가 들쭉날쭉하고 0 이 알파벳 O 처럼 생겨서 지저분해 보였다(kevin 지적).
- PC 에서 전화 벨을 누르면 번호를 복사한다(`data-copy`) — 엉뚱한 앱을 고르라는 창이 뜨지 않게. 폰에서는 그대로 전화 화면이 열린다.
- "Save contact" 는 `scandi/link/eunsung.vcf`. 번호나 주소가 바뀌면 이 파일도 같이 고친다.
