# /link 의 세라믹 하우스 — 원본과 만드는 법

`scandi/link/house/` 에 있는 파일(house.bin · sky.webp · sun.webp · lamp.webp · poster-*.webp)을 만드는 스크립트다.
화면을 그리는 코드는 `scandi/link/house/house.js`, 조작판과 문구는 `scandi/link/index.html` 의 `<section class="house">` — 카메라 자리 · 처음 색 · 이름만 고칠 때는 이 폴더를 건드릴 필요가 없다.

집 모양, 가구, 조명 위치를 바꿀 때만 다시 돌린다(실제 치수, 단위 m, 블렌더 좌표: x 오른쪽 · y 안쪽 · z 위).

```
pip install bpy numpy pillow fonttools brotli
python ../tree.py                                    # 올리브나무(석재 홀과 같이 쓴다) → ../tree.npz
# cg.ttf: scandi/assets/fonts/cormorant-garamond-latin.woff2 를 굵기 600 으로 고정해 ttf 로 바꾼 것(로비 글자)
mkdir -p out bake
python build_house.py living,kitchen 24 sm           # 미리보기 렌더(out/). 자리 이름은 build_house.py 의 VIEW, 뒤에 night 를 붙이면 저녁
python bake_house.py 2048 64 bake                    # 빛 계산 세 장(코어 2개에서 약 1시간 반). 시험은 1024 24 bake1k(약 6분)
python denoise_house.py bake
python pack_house.py bake                            # scandi/link/house/ 로 내보내기 → index.html 의 ?v= 숫자 올리기
```

- 방 다섯: 거실(L, 층고 6.4) · 주방(K) · 침실(B) · 욕실(W) · 로비(H). 모두 바닥 높이가 같고 걸어서 이어진다. 바깥(X)은 테라스 · 수영장 · 마당.
- 빛은 넷: 하늘빛(sky) · 튕긴 햇빛(sun) · 실내 조명(lamp, 밝기만 담고 전구빛 색은 화면에서 곱한다)은 미리 계산, 직사광 · 그림자 · 반사는 house.js 가 계산한다. 저녁은 하늘 · 해를 내리고 조명을 올리는 것뿐이라 따로 굽지 않는다.
- 색을 바꿀 수 있는 자리는 house.js 의 `PARTS`. 재질 이름(build_house.py 의 `STONE` 키)이 같으면 한꺼번에 바뀐다. 자리를 늘리려면 모델에서 재질 이름을 따로 주고 `PARTS` 에 한 줄 넣는다.
- `ROOMS` 의 `at`(PC) · `tall`(세로 폰)은 방 단추를 눌렀을 때 서는 자리 [x, z, 방향, 위아래], `pan` · `panT` 는 가만히 둘 때 천천히 움직이는 두 끝.
- 걸을 수 있는 자리는 pack_house.py 가 가구 모양을 보고 스스로 만든다(`nav`). 가구를 옮겨도 따로 고칠 것이 없다.
- 돌 무늬는 실제 크기(원장 3200 × 1600). 거실 벽과 로비 뒷벽은 원장을 마주 붙인 북매치다.
- 3D 화면(canvas)은 석재 홀과 **하나를 나눠 쓴다**(폰 메모리 때문). index.html 의 `share()` 가 더 많이 보이는 쪽에 넘겨준다.
