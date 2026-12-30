// 은성 링크 페이지 — 석재 홀(실시간 3D)
// 공간의 은은한 빛(하늘빛 · 햇빛이 벽과 바닥에 튕긴 빛)은 블렌더로 미리 계산한 지도(sky.webp · sun.webp)에서 읽고,
// 직접 내리쬐는 해 · 그림자 · 바람에 흔들리는 나무 · 바닥 반사 · 공기 속 빛줄기는 화면을 그릴 때마다 계산한다.
// 360° 로 돌려 볼 때는 아일랜드만 그 자리에 두고 둘레를 주방(studio.bin)으로 바꾼다. 색을 고를 때 옆에 다른 원장이 서 있으면 눈이 헷갈려서, 홀의 원장은 거기에 없다.
// 원본 모델과 계산 스크립트는 저장소 docs/link-hall/ 에 있다. 단위 m, x 오른쪽 · y 위 · z 앞(카메라 쪽).
import * as THREE from '/assets/vendor/three-0.160.0.module.min.js';

const DIR = new URL('./', import.meta.url).href; const VER = new URL(import.meta.url).search;   // hall.js?v= 숫자를 그대로 물려받아, 고친 뒤 옛 데이터가 섞이지 않게
const { clamp, lerp, smoothstep, degToRad } = THREE.MathUtils;
const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);
const sat = (x) => clamp(x, 0, 1);

const GLSL_COMMON = /* glsl */`
precision highp float; precision highp sampler2DShadow;
uniform vec3 uSunDir, uSunE; uniform mat4 uSunM; uniform sampler2DShadow uShadow; uniform sampler2D uGobo; uniform vec4 uGoboP; uniform vec3 uGoboA, uGoboB;
uniform float uTime, uLinear, uSteps, uExposure, uSky, uBounce, uWind, uFocus, uDim, uCalm, uLamp, uLift, uStoneK, uTree; uniform vec2 uRes; uniform vec3 uWB, uTone;
const float PI = 3.14159265;
float sat01(float x){ return clamp(x, 0., 1.); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float sh1(vec3 p){ vec3 c = (uSunM * vec4(p, 1.)).xyz * .5 + .5; if (any(greaterThan(abs(c - .5), vec3(.4995)))) return 0.; return texture(uShadow, vec3(c.xy, c.z)); }
float shadow(vec3 p, float rot){
  vec3 c = (uSunM * vec4(p, 1.)).xyz * .5 + .5; if (any(greaterThan(abs(c - .5), vec3(.4995)))) return 0.;
  float s = 0., a = rot * 6.2832; vec2 px = vec2(1. / float(textureSize(uShadow, 0).x), 1. / float(textureSize(uShadow, 0).y));
  int n = uLinear > .5 ? 3 : 12;
  for (int i = 0; i < n; i++){ float r = sqrt((float(i) + .5) / float(n)) * 3.1; float t = a + float(i) * 2.39996; s += texture(uShadow, vec3(c.xy + vec2(cos(t), sin(t)) * r * px, c.z)); }
  return s / float(n);
}
// 창밖 나무의 잎 그림자: 해 방향으로 비춘 부드러운 그림. 두 겹을 따로 흔들어 바람결이 보이게 한다
float gobo(vec3 p){
  vec2 q = vec2(dot(p, uGoboA), dot(p, uGoboB)) - uGoboP.xy; vec2 u = q / uGoboP.zw + .5; if (any(greaterThan(abs(u - .5), vec2(.5)))) return 1.;
  float w = uWind; vec2 s1 = vec2(sin(uTime * .9 + q.y * 1.7), sin(uTime * .7 + q.x * 2.1)) * .010 * w, s2 = vec2(sin(uTime * 1.3 + q.y * 2.6 + 2.), cos(uTime * 1.1 + q.x * 1.9)) * .014 * w;
  float a = textureLod(uGobo, u + s1, 0.).r, b = textureLod(uGobo, u * .94 + .03 + s2, 1.).r; return mix(1., a * mix(1., b, .55), .82);
}
vec3 agx(vec3 v){
  const mat3 A = mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
  const mat3 B = mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
  v = A * max(v, 1e-6); v = clamp((log2(v) + 12.47393) / 16.5, 0., 1.);
  vec3 x2 = v * v, x4 = x2 * x2; v = 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + .4298 * x2 + .1191 * v - .00232;
  v = pow(max(v, 0.), vec3(1.55)) * 1.09; float l = dot(v, vec3(.2126, .7152, .0722)); v = l + (v - l) * 1.16;
  return B * v;
}
vec4 finish(vec3 c){
  if (uLinear > .5) return vec4(min(c, vec3(24.)), 1.);
  vec2 q = gl_FragCoord.xy / uRes - .5; c *= uExposure * (1. - dot(q, q) * .30) * uWB;
  c = agx(c); return vec4(clamp(c, 0., 1.) + (ign(gl_FragCoord.xy + fract(uTime) * 61.) - .5) / 200., 1.);
}
// 공기: 카메라에서 표면까지 가며 햇빛이 지나는 구간을 모은다(빛줄기), 멀수록 옅은 안개
vec3 air(vec3 c, vec3 p){
  vec3 d = p - cameraPosition; float L = length(d); c = mix(c, vec3(1.25, 1.23, 1.2) * (uSky + uBounce) * .5, 1. - exp(-L * .0028));
  if (uLinear > .5 || uSteps < 1.) return c;
  float M = min(L, 24.), j = ign(gl_FragCoord.xy + fract(uTime * 7.) * 37.), s = 0.; vec3 r = d / L;
  for (float i = 0.; i < uSteps; i++) s += sh1(cameraPosition + r * M * (i + j) / uSteps);
  float g = dot(r, uSunDir); return c + uSunE * (s / uSteps) * M * .00085 * (1. + .9 * g * g);
}`;

const VERT_STATIC = /* glsl */`
in vec2 lm; out vec3 vP, vN; out vec2 vU, vL; out vec4 vR; uniform mat4 uMirror; uniform float uLift, uLiftK, uUs; uniform vec4 uPs;
void main(){ vP = position * uPs.w + uPs.xyz + vec3(0., uLift * uLiftK, 0.); vN = normal; vU = uv * uUs; vL = lm; vR = uMirror * vec4(vP, 1.); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;

const FRAG_STATIC = GLSL_COMMON + /* glsl */`
in vec3 vP, vN; in vec2 vU, vL; in vec4 vR; out vec4 o;
uniform sampler2D uSkyMap, uSunMap, uAlb, uAlb2, uNoise, uPlanar; uniform samplerCube uEnv; uniform vec3 uTint, uTint2, uBoxMin, uBoxMax, uEnvPos;
uniform float uLiftK, uHasTex, uRough, uF0, uJoint, uMirrorY, uMirrorW, uMetal, uEmit, uMixT, uDetail, uBump, uEnvOn, uIsland, uStage, uMirB, uCloth;
const vec3 LA = vec3(-1.23, 2.352, -9.15), LB = vec3(1.23, 2.352, -9.15); const vec3 LC = vec3(1., .86, .68);
// 아일랜드 위 긴 조명이 상판에 떨어뜨리는 빛(점 다섯 개로 나눠 더한다). 상판 아래 바닥은 상판에 가려진다
float lampD(vec3 p, vec3 N){ float s = 0.; for (int i = 0; i < 5; i++){ vec3 q = mix(LA, LB, (float(i) + .5) / 5.); q.y += uLift; vec3 l = q - p; float d2 = dot(l, l); l /= sqrt(d2); float b = 1.;
    if (p.y < 1.2){ float t = (1.22 - p.y) / max(q.y - p.y, .01); vec2 c = abs(mix(p.xz, q.xz, t) - vec2(0., -9.15)) - vec2(1.6, .6); b = smoothstep(-.10, .14, max(c.x, c.y)); }
    s += max(dot(N, l), 0.) * max(l.y, 0.) / d2 * b; } return s / 5.; }
// 같은 조명이 윤기 있는 면에 비치는 긴 빛줄
float lampS(vec3 p, vec3 N, vec3 V, float a){ vec3 R = reflect(-V, N), l0 = LA + vec3(0., uLift, 0.) - p, l1 = LB + vec3(0., uLift, 0.) - p, ld = l1 - l0; float rl = dot(R, ld), t = clamp((dot(R, l0) * rl - dot(l0, ld)) / max(dot(ld, ld) - rl * rl, 1e-4), 0., 1.); vec3 L = l0 + ld * t; float d = length(L); L /= d; if (dot(N, L) <= 0. || L.y <= 0.) return 0.;
  vec3 H = normalize(L + V); float nh = sat01(dot(N, H)), a2 = min(a + .012 / d, 1.); float k = nh * nh * (a2 * a2 - 1.) + 1.; return a * a / (PI * k * k) / max(d * d, .3) * dot(N, L); }
vec3 L2(sampler2D t){ return pow(texture(t, vL).rgb, vec3(2.2)) * 6.; }
void main(){
  vec3 V = cameraPosition - vP; float dist = length(V); V /= dist; vec3 N = normalize(vN); if (dot(N, V) < 0. && uLinear < .5) N = -N;
  vec3 an = abs(N); vec2 pl = an.y > .6 ? vP.xz : an.x > .6 ? vP.zy : vP.xy;
  // 돌 사진
  vec3 alb = uTint;
  if (uHasTex > .5){
    alb = texture(uAlb, vU).rgb * uTint;
    if (uIsland > .5 && uMixT > 0.){ float w = smoothstep(0., .35, uMixT * 2.4 - (vP.x + 1.6) / 3.2 * .8 - (1.25 - vP.y) * .6 - .1 + (texture(uNoise, pl * .35).r - .5) * .5); alb = mix(alb, texture(uAlb2, vU).rgb * uTint2, w); }
  }
  // 잔 무늬: 가까이서 사진이 뭉개져 보이지 않게
  vec3 n1 = texture(uNoise, pl * .47).rgb - .5, n2 = texture(uNoise, pl * 2.9).rgb - .5; float nearK = smoothstep(9., 1., dist);
  alb *= 1. + (n1.b * .10 + n2.b * .16 * nearK) * uDetail;
  // 원장 줄눈 1600 x 3200
  if (uJoint > .5 && uJoint < 1.5){ vec2 m = abs(fract(vU + .5) - .5) * vec2(3.2, 1.6), fw = max(fwidth(vU) * vec2(3.2, 1.6), 1e-5), k = 1. - smoothstep(vec2(.0012), vec2(.0012) + fw * 1.2, m); k *= min(vec2(1.), .0035 / fw); alb *= 1. - .55 * max(k.x, k.y); }
  if (uJoint > 1.5 && uJoint < 2.9){ vec2 q = vec2(pl.x / 1.6, uJoint > 2.2 ? .5 : (vP.y - .3) / 3.2), m = abs(fract(q + .5) - .5) * vec2(1.6, 3.2), fw = max(fwidth(q) * vec2(1.6, 3.2), 1e-5), k = 1. - smoothstep(vec2(.001), vec2(.001) + fw * 1.2, m); k *= min(vec2(1.), .0055 / fw); alb *= 1. - .6 * max(k.x, k.y); }
  // 나무 천장의 루버: 폭 42mm 살과 18mm 틈. 멀어지면 틈의 비율만큼만 어두워지게 면적으로 셈해서 무늬가 어른거리지 않는다
  float gap = 0.; if (uJoint > 2.9){ float s = vP.x / .06, w = max(fwidth(s), 1e-4), a = s - w * .5, b = s + w * .5, id = floor(s), g = .30, cov = ((floor(b) * g + min(fract(b), g)) - (floor(a) * g + min(fract(a), g))) / w, see = sat01(1. - abs(V.x) / max(abs(V.y), .04) * 1.5);
    alb = textureGrad(uAlb, vU + vec2(id * .37, id * .113), dFdx(vU), dFdy(vU)).rgb * uTint * mix(1., .90 + .2 * fract(id * .617), exp(-w * 2.)); alb *= 1. - cov * mix(.52, .90, see); gap = cov; }
  vec3 T = normalize(cross(an.y > .6 ? vec3(0, 0, 1) : vec3(0, 1, 0), N)), Bn = cross(N, T);
  vec3 Ns = normalize(N + (T * (n1.r + n2.r * .5) + Bn * (n1.g + n2.g * .5)) * .045 * uBump);
  vec3 sky = L2(uSkyMap) * uSky, bnc = L2(uSunMap) * uBounce, irr = sky + bnc;
  float ndl = max(dot(N, -uSunDir), 0.), S = 0.;
  if (ndl > 0. ) S = shadow(vP + N * .016, uLinear > .5 ? 0. : ign(gl_FragCoord.xy)) * gobo(vP);
  vec3 dir = uSunE * S, lamp = LC * uLamp * lampD(vP, N); if (uLiftK > .5) lamp = vec3(0.);
  if (uIsland > .5) { irr *= mix(mix(1., .55 + .45 * uStoneK, uFocus), 1.72 - .72 * uStoneK, uCalm); dir *= mix(.75 + .25 * uStoneK, uStoneK, uFocus) * (1. - .45 * uCalm); lamp *= mix(uStoneK, 1.9, uCalm); }
  // (상판 위 그릇 둘레는 조명을 가려 그늘을 준다) 주방은 창가 쪽이 푸르고 나무 천장 아래가 누렇다. 돌의 색을 보는 자리이니 아일랜드에 닿는 빛만 흰빛에 가깝게 고른다(커튼도 조금)
  if (uCalm > 0. && (uIsland > .5 || uCloth > 1.5)) { float w = (uIsland > .5 ? .86 : .6) * uCalm; irr = mix(irr, vec3(dot(irr, vec3(.2126, .7152, .0722))) * uTone, w); lamp = mix(lamp, vec3(dot(lamp, vec3(.2126, .7152, .0722))) * uTone, w * .8); if (uIsland > .5) { alb = max(mix(vec3(dot(alb, vec3(.2126, .7152, .0722))), alb, 1. + .32 * uCalm), 0.); if (N.y > .9 && vP.y > 1.2) lamp *= mix(1., mix(.22, 1., smoothstep(.06, .27, distance(vP.xz, vec2(.02, -8.88)))), uCalm); } } vec3 dif = alb * (irr + dir * ndl + lamp) * (1. - uMetal);
  if (uCloth > 0.) { float g = 1. - max(dot(N, V), 0.); dif += alb * irr * g * g * g * .26; }                              // 천: 비스듬히 볼수록 보송하게 밝다
  if (uCloth > 1.5 && uLinear < .5) { float b = max(dot(N, uSunDir), 0.); if (b > 0.) dif += alb * vec3(1., .95, .86) * uSunE * b * .30 * shadow(vP - uSunDir * .13, ign(gl_FragCoord.xy)); }   // 커튼: 뒤에서 든 햇빛이 비쳐 나온다
  // 반사
  float nv = max(dot(Ns, V), 1e-3); vec3 F0 = mix(vec3(uF0), alb, uMetal), F = F0 + (max(vec3(1. - uRough), F0) - F0) * pow(sat1(1. - nv), 5.); vec3 spec = vec3(0.);
  if (uEnvOn > .5){
    vec3 R = reflect(-V, Ns); R += vec3(1e-5); vec3 a = (uBoxMax - vP) / R, b = (uBoxMin - vP) / R, m = max(a, b); float t = min(min(m.x, m.y), m.z); vec3 Rb = vP + R * t - uEnvPos;
    vec3 e = textureLod(uEnv, Rb, uRough * 7.).rgb; float occ = sat1(dot(irr, vec3(.33)) * 1.6);
    if (uMirrorW > 0. && uLinear < .5 && abs(vP.y - uMirrorY) < .012 && N.y > .9){
      vec2 q = vR.xy / vR.w + Ns.xz * .05; float sp = uMirB > 1.9 ? 1. : .35; vec3 z = vec3(0.); float ws = 0., jj = ign(gl_FragCoord.xy + 17.);
      for (int i = 0; i < 6; i++){ float f = (float(i) + jj) / 6. - .5, w = exp(-f * f * 5.); z += textureLod(uPlanar, q + vec2(f * .006, f * .055) * sp, uMirB + abs(f) * 2.2 * sp).rgb * w; ws += w; }
      e = mix(e, z / ws, uMirrorW); occ = mix(occ, 1., uMirrorW); if (uIsland > .5) F *= .55; else if (uMirB > 1.9) { F = min(F * (1. + 1.1 * uMirrorW), vec3(.6)); dif *= 1. - .22 * uMirrorW; }   // 상판은 무광에 가깝게(번쩍이면 유광으로 오해한다)
    }
    if (uCalm > 0.) { bool top = uIsland > .5 || uMirB < 1.; e = mix(e, vec3(dot(e, vec3(.2126, .7152, .0722))), (top ? .85 : .5) * uCalm); if (top) F *= mix(1., uIsland > .5 ? .52 : .45, uCalm); }   // 주방은 창이 커서 상판에 하늘이 파랗게 비친다. 돌의 색을 보는 자리이니 눌러 둔다
    spec += e * F * occ * (1. - gap);
    vec3 H = normalize(V - uSunDir); float al = uRough * uRough + .01, nh = max(dot(Ns, H), 0.), dd = nh * nh * (al * al - 1.) + 1.; float D = al * al / (PI * dd * dd);
    spec += dir * PI * ndl * D * .25 / max(nv * ndl + .08, .08) * (F0 + (1. - F0) * pow(sat1(1. - dot(V, H)), 5.)) * .6;
  }
  if (uLamp > 0. && uLiftK < .5 && uLinear < .5) spec += LC * uLamp * lampS(vP, Ns, V, uRough * uRough + .012) * F * .55;
  vec3 c = dif + spec + max(uEmit, 0.) * vec3(1., .86, .68); if (uEmit < 0.) c = vec3(6., 5.6, 4.9) * (.96 + n1.b * .2); o = finish(air(c, vP) * (1. - uDim * uFocus * uStage));
}`.replace('vec3 L2(', 'float sat1(float x){ return clamp(x, 0., 1.); }\nvec3 L2(');

// 나무: 실물을 스캔한 것(Poly Haven tree_small_02, CC0). uTree 가 0 으로 가면 카메라 앞에서 비켜 준다
const TREE_WIND = `uniform float uTime, uWind; vec3 sway(vec3 p, float h){ float t = uTime; vec3 w = vec3(sin(t * .8 + p.z * .9 + p.x * .3) + .5 * sin(t * 1.9 + p.x * 1.7), .22 * sin(t * 1.3 + p.x * 1.1), sin(t * .63 + p.x * .8) * .6 + .4 * sin(t * 2.1 + p.y * 1.5)); return p + w * h * h * uWind * .0032; }`;
const VERT_BRANCH = `in vec4 sp, sn; in vec2 su; out vec3 vP, vN; out vec2 vT; uniform vec4 uRoot4; uniform vec2 uRot; uniform float uDepthPass; uniform mat4 uVP; ${TREE_WIND}
void main(){ vec3 q = sp.xyz / 7000.; vec3 p = vec3(q.x * uRot.x + q.z * uRot.y, q.y, q.z * uRot.x - q.x * uRot.y) * uRoot4.w + uRoot4.xyz; p = sway(p, q.y); vP = p; vN = vec3(sn.x * uRot.x + sn.z * uRot.y, sn.y, sn.z * uRot.x - sn.x * uRot.y); vT = su / 4096.; gl_Position = uDepthPass > .5 ? uVP * vec4(p, 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const VERT_LEAF = `in vec2 qd; in vec4 lc, lx, ly; out vec3 vP, vN; out vec2 vT; out float vOcc, vRnd; uniform vec4 uRoot4, uBox[24]; uniform vec2 uRot; uniform float uDepthPass, uTree; uniform mat4 uVP; ${TREE_WIND}
vec3 rot(vec3 q){ return vec3(q.x * uRot.x + q.z * uRot.y, q.y, q.z * uRot.x - q.x * uRot.y); }
void main(){ vec3 c = lc.xyz / 7000.; float id = floor(lc.w / 256.); vOcc = (lc.w - id * 256.) / 255.; vRnd = fract(c.x * 17.3 + c.z * 9.1 + c.y * 5.7); float sz = .14 * 1.34; if (uDepthPass < .5) sz *= smoothstep(vRnd * .5, vRnd * .5 + .5, uTree); vec3 X = lx.xyz * lx.w * sz, Y = ly.xyz * ly.w * sz; vec4 bx = uBox[int(id)];
  vec3 Fn = normalize(cross(lx.xyz, ly.xyz)); float fl = sin(uTime * (2. + vRnd * 2.) + vRnd * 40.) * .10 * uWind; vec3 q = c + X * qd.x + Y * qd.y + Fn * (fl * length(Y) * (qd.y + 1.) + (1. - qd.x * qd.x) * length(X) * -.12); vec3 cw = rot(c) * uRoot4.w + uRoot4.xyz, p = rot(q) * uRoot4.w + uRoot4.xyz; p += sway(cw, c.y) - cw;
  if (uDepthPass < .5) p = mix(cw, p, smoothstep(.35, 1., distance(cameraPosition, cw))); vP = p; vN = normalize(rot(Fn)); vec3 rad = normalize(rot(c - vec3(0., 2.9, .7)) + vec3(0., .15, 0.)); vN = normalize(vN * sign(dot(vN, rad) + 1e-4) * .8 + rad * .75); vT = mix(bx.xy, bx.zw, qd * .5 + .5); gl_Position = uDepthPass > .5 ? uVP * vec4(p, 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const DEPTH_LEAF = 'precision mediump float; in vec2 vT; out vec4 o; uniform sampler2D uLeafA; void main(){ if (texture(uLeafA, vT).r < .45) discard; o = vec4(1.); }';
const FRAG_LEAF = GLSL_COMMON + /* glsl */`
in vec3 vP, vN; in vec2 vT; in float vOcc, vRnd; out vec4 o; uniform sampler2D uLeaf, uLeafA;
void main(){
  float a = texture(uLeafA, vT).r; if (uLinear > .5) { if (a < .45) discard; a = 1.; } else { a = (a - .42) / max(fwidth(a), .02) + .5; if (a < .12) discard; a = clamp(a, 0., 1.); }
  vec3 V = normalize(cameraPosition - vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N; vec3 alb = pow(texture(uLeaf, vT).rgb, vec3(2.2)) * vec3(.62, .55, .33); alb = mix(vec3(dot(alb, vec3(.3, .6, .1))) * vec3(1.05, 1.04, .72), alb, .7) * mix(.78, 1.16, vRnd);
  float S = shadow(vP - uSunDir * .02, ign(gl_FragCoord.xy)), nl = dot(N, -uSunDir), oc = vOcc * vOcc, tr = pow(max(dot(V, uSunDir), 0.), 3.) * .8 + .28;
  vec3 win = vec3(1.9, 2.05, 2.2) * uSky * (.45 + .55 * smoothstep(-1., .9, dot(N, normalize(vec3(-.9, .35, .1))))), fill = vec3(.95, .9, .82) * uBounce;
  vec3 c = alb * (win + fill) * mix(.35, 1., oc) + uSunE * S * mix(.5, 1., vOcc) * (alb * max(nl * .75 + .2, 0.) + alb * vec3(1.15, 1.08, .4) * tr * .5); vec3 H = normalize(V - uSunDir);
  c += (uSunE * S * pow(max(dot(N, H), 0.), 26.) * .05 + win * .022 * oc) * (.5 + pow(1. - max(dot(N, V), 0.), 3.)); o = finish(air(c, vP) * (1. - uDim * uFocus)); o.a = a;
}`;
const FRAG_BRANCH = GLSL_COMMON + /* glsl */`
in vec3 vP, vN; in vec2 vT; out vec4 o; uniform sampler2D uBark;
void main(){
  if (uTree < .999 && ign(gl_FragCoord.xy + 3.) > uTree) discard;
  vec3 N = normalize(vN), alb = pow(texture(uBark, vT).rgb, vec3(2.2)) * 1.2;
  float S = shadow(vP + N * .01, ign(gl_FragCoord.xy)); vec3 amb = vec3(1.5, 1.55, 1.6) * uSky * (.25 + .75 * smoothstep(-.6, 1., dot(N, vec3(-.93, .3, .2)))) + vec3(.7, .64, .56) * uBounce;
  o = finish(air(alb * (amb * .8 + uSunE * S * max(dot(N, -uSunDir), 0.)), vP) * (1. - uDim * uFocus));
}`;
// 창밖: 햇빛을 머금은 정원이 초점 밖으로 번져 보인다
const FRAG_OUT = GLSL_COMMON + /* glsl */`
in vec3 vP; out vec4 o; uniform sampler2D uNoise;
void main(){
  vec2 q = vec2(vP.z + vP.x, vP.y); float h = vP.y; float a = textureLod(uNoise, q * .021 + .17, 2.5).r, b = textureLod(uNoise, q * .047 + .61, 3.).g;
  float m = smoothstep(.40, .66, a * .7 + b * .3 + (3.4 - h) * .030); vec3 sky = mix(vec3(6.6, 6.5, 6.3), vec3(3.6, 4.1, 4.7), smoothstep(2., 15., h)), fol = mix(vec3(1.9, 2.3, 1.25), vec3(4.4, 4.6, 3.2), smoothstep(.34, .68, b));
  vec3 c = mix(sky, fol, m * .74 * smoothstep(10.5, 3., h));
  c = mix(c, vec3(6., 5.6, 4.9), smoothstep(1.6, -.2, h)); o = finish(c * (.35 + .65 * uSky) * (1. - .2 * uFocus));
}`;
// 360° 주방의 바깥: The Lake House 와 같은 호수 · 하늘 사진(창에 배와 선착장이 걸리지 않게 25° 돌렸다). 물 부분만 물결 타일로 조금씩 흔든다
const GLSL_LAKE = GLSL_COMMON + /* glsl */`
uniform sampler2D uSkyD, uVisD, uWaves; uniform float uPix, uOut;
vec3 skyCol(vec3 d){ return pow(textureLod(uSkyD, vec2(atan(d.z, d.x) * .15915494 + .5, 1. - clamp(acos(clamp(d.y, 0., 1.)) / 1.5707963, 0., .9988)), 0.).rgb, vec3(2.2)) * 12.; }
vec3 vista(vec3 d){
  float L = max(length(d.xz), 1e-4), e = atan(d.y / L) * 57.29578; if (e > 13.2) return skyCol(d);
  float u = .37001 + atan(-d.x, d.z) * .15915494, lod = max(0., log2(uPix * float(textureSize(uVisD, 0).x) * .15915494)), g = 0.;
  if (e < -.12){ float w = smoothstep(-.12, -2.6, e), t = 2.2 / max(-d.y, .012); vec2 p = d.xz / L * t * 1.9; vec3 a = textureLod(uWaves, p / 21. + uTime * vec2(.006, .013), log2(max(t * uPix * 60., 1.))).rgb - .5, b = textureLod(uWaves, vec2(p.y, -p.x) / 8.3 + uTime * vec2(-.021, .027), log2(max(t * uPix * 150., 1.))).rgb - .5; u += (a.r + b.g) * .0016 * w; e += (a.g + b.r) * 1.05 * w; g = (a.b + b.b) * w; e = min(e, -.10); }
  if (e < -14.6) e = -29.2 - e; vec2 q = vec2(u, clamp((e + 14.77) / 28.13, .004, .996)), px = 2.1 * float(textureSize(uVisD, 0).x) / 8192. / vec2(textureSize(uVisD, 0)); float a0 = ign(gl_FragCoord.xy) * 6.2832; vec3 c = vec3(0.);
  for (int i = 0; i < 5; i++){ float t = a0 + float(i) * 2.39996; c += pow(textureLod(uVisD, q + vec2(cos(t), sin(t)) * sqrt((float(i) + .5) / 5.) * px, max(lod, .7)).rgb, vec3(2.2)); } c *= 2.4;      // 아주 살짝 초점 밖으로: 아일랜드에 초점을 맞춘 사진처럼
  c *= 1. + g * .42; return mix(c, skyCol(d), smoothstep(9.5, 13., e));
}`;
const FRAG_LAKE = GLSL_LAKE + 'in vec3 vP; out vec4 o; void main(){ vec3 c = vista(normalize(vP - cameraPosition)); if (uLinear < .5){ float l = dot(c, vec3(.2126, .7152, .0722)); c = max(mix(vec3(l), c, .93), 0.); } o = finish(c * uOut); }';
// 테라스 끝에서 호수로 이어지는 얕은 물
const FRAG_POOL = GLSL_LAKE + /* glsl */`
in vec3 vP; out vec4 o;
void main(){ vec3 V = cameraPosition - vP; float L = length(V); V /= L; vec2 p = vP.xz; float lod = log2(max(L * uPix * 90. / max(V.y, .05), 1.)); vec3 a = textureLod(uWaves, p / 7.3 + uTime * vec2(.010, .016), lod).rgb - .5, b = textureLod(uWaves, vec2(p.y, -p.x) / 3.1 + uTime * vec2(-.021, .017), lod + 1.2).rgb - .5; vec2 s = a.rg * .13 + b.rg * .10;
  vec3 N = normalize(vec3(-s.x, 1., -s.y)); float F = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.); vec3 R = reflect(-V, N); R.y = abs(R.y) + .01; float S = 1. - .8 * smoothstep(8.6, 8.9, vP.x); vec3 H = normalize(V - uSunDir);
  vec3 body = vec3(.060, .105, .110) * (uSky * 2.6 + uSunE * S * .30 * (1. + (a.b + b.b) * .9)); o = finish((mix(body, vista(normalize(R)) * uOut, F) + uSunE * S * pow(max(dot(N, H), 0.), 900.) * 14. * (uLinear > .5 ? 0. : 1.))); }`;
const FRAG_PANE = GLSL_COMMON + /* glsl */`
in vec3 vP; out vec4 o; uniform samplerCube uEnv; uniform vec3 uBoxMin, uBoxMax, uEnvPos;
void main(){ vec3 V = normalize(cameraPosition - vP), N = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(N, V) < 0.) N = -N; vec3 R = reflect(-V, N) + 1e-5, a = (uBoxMax - vP) / R, b = (uBoxMin - vP) / R, m = max(a, b); float t = max(min(min(m.x, m.y), m.z), .05), F = .045 + .955 * pow(1. - max(dot(N, V), 0.), 5.); o = vec4(finish(textureLod(uEnv, vP + R * t - uEnvPos, 1.6).rgb).rgb, min(F * .34, .7)); }`;
const VERT_PLAIN = /* glsl */`out vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;

function readPack(buf) {
  const n = new DataView(buf).getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base = 4 + n, T = { f: Float32Array, H: Uint16Array, h: Int16Array, b: Int8Array, B: Uint8Array, I: Uint32Array }, out = {};
  for (const k in meta.b) { const [off, len, t] = meta.b[k]; out[k] = new T[t](buf, base + off, len); }
  return { meta, a: out };
}

// ───────── 카메라 자리. hf 는 가로 화각(도), sy · sx 는 렌즈 시프트(세로선이 기울지 않게 화면만 옮긴다)
const KEYS = {
  tall: [
    { p: [0, 1.5, .9], yaw: 0, pitch: 0, hf: 46, sy: .36, f: 12 },
    { p: [-1.45, 1.6, -.55], yaw: 47, pitch: 0, hf: 37, sy: -.24, f: 6 },
    { p: [2.50, 1.95, -7.22], yaw: -46, pitch: -27, hf: 44, sy: -.20, f: 1.9 },
    { az: 30, el: 17, d: 4.35, hf: 53, sy: -.16, f: 4.5 },
  ],
  // 주소창 때문에 짧아진 폰 화면(가로:세로 0.57 이상). tall 과 섞어 쓴다
  short: [
    { p: [0, 1.5, .9], yaw: 0, pitch: 0, hf: 46, sy: .43, f: 12 },
    { p: [-1.45, 1.6, -.55], yaw: 47, pitch: 0, hf: 42, sy: -.10, f: 6 },
    { p: [2.55, 1.95, -7.12], yaw: -45, pitch: -27, hf: 46, sy: -.34, f: 1.9 },
    { az: 30, el: 17, d: 4.6, hf: 55, sy: -.38, f: 4.8 },
  ],
  wide: [
    { p: [-.15, 1.5, 1.7], yaw: 0, pitch: 0, hf: 74, sy: .36, sx: .11, f: 13 },
    { p: [-2.3, 1.55, .9], yaw: 36, pitch: 0, hf: 60, sy: .06, sx: .10, f: 6 },
    { p: [2.75, 1.95, -6.75], yaw: -44, pitch: -20, hf: 58, sy: .0, sx: .22, f: 2.2 },
    { az: 20, el: 14, d: 5.0, hf: 60, sy: -.02, sx: .30, f: 6 },
  ],
};
const TREE = { s: .74, rot: .9, dx: 0, dz: 0 };
// ───────── 손으로 둘러보기. t 는 바라보는 점, az 는 앞(0) → 오른쪽(90) → 뒤(180), el 은 내려다보는 각도, d 는 거리
const VIEWS = {
  all: { t: [0, .95, -9.15], az: 27, el: 19, d: 4.5, tall: { az: 36, el: 20, d: 4.15 } },
  top: { t: [0, 1.2, -9.15], az: 20, el: 36, d: 3.65, tall: { az: 58, el: 36, d: 2.95 } },
  sink: { t: [.70, 1.2, -9.25], az: 152, el: 36, d: 1.8 },
  hob: { t: [-.76, 1.2, -9.2], az: 206, el: 38, d: 1.75 },
  back: { t: [0, .92, -9.2], az: 163, el: 19, d: 3.75, tall: { az: 146, el: 21, d: 3.5 } },
};
// 주방(360°)에서의 자리: 천장과 창이 같이 보이게 조금 물러나고 조금 낮다
const VIEWS2 = {
  all: { t: [0, 1.25, -9.15], az: 27, el: 9.5, d: 6.1, tall: { az: 33, el: 11, d: 4.4 } },
  top: { t: [0, 1.2, -9.15], az: 20, el: 36, d: 3.5, tall: { az: 58, el: 36, d: 2.95 } },
  sink: { t: [.70, 1.2, -9.25], az: 152, el: 36, d: 1.8 },
  hob: { t: [-.76, 1.2, -9.2], az: 206, el: 38, d: 1.75 },
  back: { t: [0, 1.05, -9.2], az: 163, el: 12, d: 4.3, tall: { az: 146, el: 14, d: 3.8 } },
};
const CENTER = [0, 1.0, -9.15];
// 카메라가 벗어나면 안 되는 울타리(벽 · 석벽 · 세워 둔 원장 · 나무). n·(x, z) <= c
const FENCE = [[1, 0, 3.5], [-1, 0, 3.4], [0, -1, 12.25], [0, 1, -4.1], [.861, .509, -.753], [-.847, -.532, 7.546]];
const FENCE2 = [[1, 0, 5.85], [-1, 0, 5.95], [0, -1, 13.3], [0, 1, -1.75]], ROOF2 = 2.94, FAR2 = 14;     // 주방: 벽 · 통창 바로 안쪽까지, 나무 천장 아래까지

export async function createHall({ canvas, onReady, reduceMotion = false }) {
  // 화면을 불투명하게 직접 만든다: three 는 alpha: false 를 줘도 투명한 화면을 만들어서, 나뭇잎 가장자리로 페이지의 흰 바탕이 비쳤다(잎이 꽃처럼 하얗게 보임)
  const renderer = new THREE.WebGLRenderer({ canvas, context: canvas.getContext('webgl2', { alpha: false, depth: true, stencil: false, antialias: true, powerPreference: 'high-performance' }), antialias: true, alpha: false, powerPreference: 'high-performance' });
  const gl = renderer.getContext();
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) { renderer.dispose(); throw new Error('float'); }
  renderer.autoClear = true; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0xe9e7e3, 1);
  const coarse = matchMedia('(pointer:coarse)').matches;
  const Q = { dpr: Math.min(window.devicePixelRatio || 1, 2), steps: coarse ? 8 : 12, shadow: 2048, planar: coarse ? 512 : 768 };

  // ── 읽기
  // 사진 풀기는 크롬(갤럭시 · PC)에서는 다른 작업줄에 맡긴다: 큰 사진을 올릴 때 화면이 굳지 않게. 올리고 나면 바로 비운다
  const BMP = !!window.createImageBitmap && /Chrome\//.test(navigator.userAgent), tl = new THREE.TextureLoader();
  const pic = (u, seen) => (BMP ? fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.blob(); }).then((b) => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then((im) => { const t = new THREE.Texture(im); t.flipY = false; t.onUpdate = () => { t.onUpdate = null; seen && seen(t); im.close(); }; t.needsUpdate = true; return t; }) : tl.loadAsync(u));
  const tex = (name, o = {}) => pic(DIR + name + VER, o.srgb && ((t) => lum(t))).then((t) => {
    t.colorSpace = o.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = o.wrap || THREE.ClampToEdgeWrapping; t.generateMipmaps = o.mip !== false; t.minFilter = o.mip === false ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; t.anisotropy = o.mip === false ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t;
  });
  const stone = (code, small) => tex((small ? 's/' : '') + code + '.webp', { srgb: true, wrap: THREE.MirroredRepeatWrapping });
  const bin = (n, gz) => fetch(DIR + n + VER).then((r) => { if (!r.ok) throw new Error(n); return gz ? new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : r.arrayBuffer(); }).then(readPack);
  const DISP = ['ST105', 'CC101', 'WM101', 'ST104', 'ST107', 'CM104', 'ST112'];
  const [space, tree, skyMap, sunMap, goboMap, noise, oakT, wm105, cm104, floorT, envT, leafT, leafTA, bark, ...disp] = await Promise.all([bin('space.bin'), bin('tree.bin', true), tex('sky.webp', { mip: false }), tex('sun.webp', { mip: false }), tex('gobo.webp'), tex('noise.webp', { wrap: THREE.RepeatWrapping }), stone('OAK'), stone('WM105'), stone('CM104'), stone('CC102'), stone('ST105'), ...['leaf-t.webp', 'leaf-t-a.webp', 'bark.webp'].map((n) => tex(n, { wrap: THREE.RepeatWrapping })), ...DISP.map((c) => stone(c, true))]);

  // ── 그림자 · 반사 · 주변 반사용 버퍼
  const sunRT = new THREE.WebGLRenderTarget(Q.shadow, Q.shadow, { depthTexture: new THREE.DepthTexture(Q.shadow, Q.shadow, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  Object.assign(sunRT.depthTexture, { compareFunction: THREE.LessEqualCompare, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const planarRT = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const envRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const ENV_POS = new THREE.Vector3(0, 2.3, -5.2), cube = new THREE.CubeCamera(.05, 80, envRT); cube.position.copy(ENV_POS);
  const blackCube = new THREE.WebGLCubeRenderTarget(4), black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;

  const U = {
    uSunDir: { value: new THREE.Vector3() }, uSunE: { value: new THREE.Vector3() }, uSunM: { value: new THREE.Matrix4() }, uShadow: { value: sunRT.depthTexture }, uGobo: { value: goboMap }, uGoboP: { value: new THREE.Vector4(0, 0, 5, 5) }, uGoboA: { value: new THREE.Vector3() }, uGoboB: { value: new THREE.Vector3() },
    uTime: { value: 0 }, uLinear: { value: 0 }, uSteps: { value: Q.steps }, uExposure: { value: .68 }, uSky: { value: 1 }, uBounce: { value: 1 }, uWind: { value: reduceMotion ? 0 : 1 }, uRes: { value: new THREE.Vector2(1, 1) },
    uSkyMap: { value: skyMap }, uSunMap: { value: sunMap }, uNoise: { value: noise }, uPlanar: { value: planarRT.texture }, uEnv: { value: envRT.texture }, uBoxMin: { value: new THREE.Vector3(-4, 0, -12.55) }, uBoxMax: { value: new THREE.Vector3(4, 10.4, 12.8) }, uEnvPos: { value: ENV_POS }, uMirror: { value: new THREE.Matrix4() }, uMirrorY: { value: 0 }, uMirrorW: { value: 1 }, uEnvOn: { value: 0 },
    uRoot: { value: new THREE.Vector3(-2.95, .77, -11.0) }, uFocus: { value: 0 }, uDim: { value: .26 }, uCalm: { value: 0 }, uWB: { value: new THREE.Vector3(.905, 1, 1.125) }, uTone: { value: new THREE.Vector3(1, 1, 1) }, uLamp: { value: 1 }, uLift: { value: 0 }, uTree: { value: 1 }, uStoneK: { value: 1 }, uVP: { value: new THREE.Matrix4() }, uDepthPass: { value: 0 }, uPix: { value: .001 }, uOut: { value: 1 }, uSkyD: { value: black }, uVisD: { value: black }, uWaves: { value: black },
  };
  const scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = true;
  const P = { floor: [floorT, .26, .05, 1, 1], ground: [null, .9, .02, 0, 1, [.5, .48, .43], 0, -1], env: [envT, .62, .035, 1, .8], plaster: [null, .92, .03, 0, .9, [.80, .785, .76]], WM105: [wm105, .34, .045, 2, .5], isl: [cm104, .36, .045, 0, .4, [.5, .5, .5]], oak: [oakT, .5, .04, 0, .35], glass: [null, .07, .05, 0, 0, [.012, .012, .014]], mark: [null, .5, .04, 0, 0, [.40, .40, .41]], lamp: [null, .36, .5, 0, .1, [.17, .125, .085], 1], steel: [null, .34, .5, 0, .1, [.50, .50, .51], .62], bronze: [null, .36, .5, 0, .1, [.17, .125, .085], 1], ceramic: [null, .5, .04, 0, .9, [.76, .735, .69]], soil: [null, 1, .02, 0, 1, [.085, .065, .05]], glow: [null, 1, 0, 0, 0, [1, 1, 1], 0, 5] };
  DISP.forEach((c, i) => { P[c] = [disp[i], c === 'CM104' ? .26 : .42, .045, 0, .5]; });
  const sg = new THREE.BufferGeometry(), sa = space.a;
  sg.setAttribute('position', new THREE.BufferAttribute(sa.p, 3)); sg.setAttribute('normal', new THREE.BufferAttribute(sa.n, 4, true)); sg.setAttribute('uv', new THREE.BufferAttribute(sa.u, 2)); sg.setAttribute('lm', new THREE.BufferAttribute(sa.l, 2, true)); sg.setIndex(new THREE.BufferAttribute(sa.i, 1));
  const mats = {}, list = [], S1 = { uPs: { value: new THREE.Vector4(0, 0, 0, 1) }, uUs: { value: 1 } };
  const skin = (name, [t, r, f0, joint, det, tint, metal, emit], more) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT_STATIC, fragmentShader: FRAG_STATIC, side: THREE.DoubleSide, uniforms: { ...U, ...S1, uAlb: { value: t || black }, uAlb2: { value: t || black }, uHasTex: { value: t ? 1 : 0 }, uTint: { value: new THREE.Vector3(...(tint || [1, 1, 1])) }, uRough: { value: r }, uF0: { value: f0 }, uJoint: { value: joint }, uDetail: { value: det }, uBump: { value: name === 'floor' || name === 'env' || name === 'plaster' ? det : det * .14 }, uMetal: { value: metal || 0 }, uEmit: { value: emit || 0 }, uMixT: { value: 0 }, uTint2: { value: new THREE.Vector3(1, 1, 1) }, uIsland: { value: name === 'isl' ? 1 : 0 }, uLiftK: { value: name === 'lamp' || name === 'glow' ? 1 : 0 }, uStage: { value: /^(isl|oak|glass|mark|steel|bronze|ceramic|lamp|glow)$/.test(name) ? 0 : 1 }, uMirB: { value: name === 'isl' ? 3.3 : name === 'glass' ? .4 : 2.1 }, uCloth: { value: 0 }, ...more } });
  space.meta.g.forEach(([name, start, count], i) => { sg.addGroup(start, count, i); mats[name] = skin(name, P[name]); list.push(mats[name]); });
  const hall = new THREE.Mesh(sg, list); hall.frustumCulled = false; scene.add(hall);
  // 나무
  const ta = tree.a, none = new THREE.BufferAttribute(new Float32Array(3), 3), bg = new THREE.BufferGeometry(); bg.setAttribute('position', none); bg.setAttribute('sp', new THREE.BufferAttribute(ta.tp, 4)); bg.setAttribute('sn', new THREE.BufferAttribute(ta.tn, 4, true)); bg.setAttribute('su', new THREE.BufferAttribute(ta.tu, 2)); bg.setIndex(new THREE.BufferAttribute(ta.ti, 1));
  const lg = new THREE.InstancedBufferGeometry(); lg.setAttribute('position', none); lg.setAttribute('qd', new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2)); lg.setIndex([0, 1, 2, 2, 1, 3]); lg.setAttribute('lc', new THREE.InstancedBufferAttribute(ta.tc, 4)); lg.setAttribute('lx', new THREE.InstancedBufferAttribute(ta.tx, 4, true)); lg.setAttribute('ly', new THREE.InstancedBufferAttribute(ta.ty, 4, true)); lg.instanceCount = tree.meta.n;
  const bx = tree.meta.box.map((q) => new THREE.Vector4(...q)); while (bx.length < 24) bx.push(new THREE.Vector4()); { const r = U.uRoot.value, k = TREE.rot; Object.assign(U, { uRoot4: { value: new THREE.Vector4(r.x + TREE.dx, r.y - .02, r.z + TREE.dz, TREE.s) }, uRot: { value: new THREE.Vector2(Math.cos(k), Math.sin(k)) }, uBox: { value: bx }, uLeaf: { value: leafT }, uLeafA: { value: leafTA }, uBark: { value: bark } }); }
  const sm = (v, f, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: v, fragmentShader: f, side: THREE.DoubleSide, uniforms: U, ...o });
  const trunk = new THREE.Mesh(bg, sm(VERT_BRANCH, FRAG_BRANCH)), leaf = new THREE.Mesh(lg, sm(VERT_LEAF, FRAG_LEAF, { alphaToCoverage: true })); trunk.frustumCulled = leaf.frustumCulled = false; scene.add(trunk, leaf);
  const out = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), sm(VERT_PLAIN, FRAG_OUT)); out.rotation.y = Math.PI / 2; out.position.set(-15, 8, -6); const out2 = out.clone(); out2.rotation.y = 0; out2.position.set(-20, 8, -24); const out3 = out.clone(); out3.rotation.y = Math.PI; out3.position.set(0, 8, 27); scene.add(out, out2, out3);
  // 해가 보는 장면
  const depthFrag = 'precision mediump float; out vec4 o; void main(){ o = vec4(1.); }', dScene = new THREE.Scene(), dU = { ...U, uDepthPass: { value: 1 } }, dm = (v, f = depthFrag) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: v, fragmentShader: f, side: THREE.DoubleSide, uniforms: dU, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2.4, polygonOffsetUnits: 6 });
  const dh = new THREE.Mesh(sg, dm('uniform mat4 uVP; void main(){ gl_Position = uVP * vec4(position, 1.); }')); { const g2 = sg.clone(), skip = space.meta.g.filter(([n]) => n === 'lamp' || n === 'glow' || n === 'mark'), keep = []; sa.i.forEach((v, i) => { if (!skip.some(([, a, c]) => i >= a && i < a + c)) keep.push(v); }); g2.clearGroups(); g2.setIndex(keep); dh.geometry = g2; } const dt = new THREE.Mesh(bg, dm(VERT_BRANCH)), dl = new THREE.Mesh(lg, dm(VERT_LEAF, DEPTH_LEAF)); for (const m of [dh, dt, dl]) { m.frustumCulled = false; dScene.add(m); }
  // 지붕을 한 겹 더 띄워 둔다: 천장과 보가 만나는 모서리로 햇빛이 새지 않게
  const roof = new THREE.Mesh(new THREE.BufferGeometry(), dh.material); { roof.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-4.95, 11.1, 12.8, 4.1, 11.1, 12.8, 4.1, 11.1, -11.9, -4.95, 11.1, -11.9]), 3)); roof.geometry.setIndex([0, 1, 2, 0, 2, 3]); roof.frustumCulled = false; dScene.add(roof); }
  const dummy = new THREE.Camera();

  // ── 해: 방위 · 고도에 맞춰 그림자 상자를 맞춘다
  const corners = (X, Y, Z) => { const o = []; for (const x of X) for (const y of Y) for (const z of Z) o.push(new THREE.Vector3(x, y, z)); return o; }; let CORN = corners([-5, 4.95], [0, 12.2], [-14.5, 5]);
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  function setSun(az, el) {
    const d = U.uSunDir.value.set(Math.cos(el) * Math.cos(az), -Math.sin(el), -Math.cos(el) * Math.sin(az)).normalize(); vA.crossVectors(d, up).normalize(); vB.crossVectors(vA, d).normalize();
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9, c0 = 1e9, c1 = -1e9; for (const p of CORN) { const a = p.dot(vA), b = p.dot(vB), c = p.dot(d); a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); c0 = Math.min(c0, c); c1 = Math.max(c1, c); }
    const sx = 2 / (a1 - a0), sy = 2 / (b1 - b0), sz = 2 / (c1 - c0), M = U.uSunM.value; M.set(vA.x * sx, vA.y * sx, vA.z * sx, -(a0 + a1) / (a1 - a0), vB.x * sy, vB.y * sy, vB.z * sy, -(b0 + b1) / (b1 - b0), d.x * sz, d.y * sz, d.z * sz, -(c0 + c1) / (c1 - c0), 0, 0, 0, 1); U.uVP.value.copy(M);
    U.uGoboA.value.copy(vA); U.uGoboB.value.copy(vB);
  }
  const SUN_AZ = Math.atan2(.45, .80), SUN_EL = Math.asin(.75 / Math.hypot(.80, .45, .75)); setSun(SUN_AZ, SUN_EL);
  { const c = new THREE.Vector3(-1.25, 5.3, -12.55); U.uGoboP.value.set(c.dot(U.uGoboA.value) + 1.1, c.dot(U.uGoboB.value) - .9, 5, 5); }

  // ── 카메라
  const cam = new THREE.PerspectiveCamera(40, 1, .03, 80), vcam = new THREE.PerspectiveCamera(); let W = 1, H = 1, aspect = 1;
  const S = { t: 0, goal: 0, lx: 0, ly: 0, gx: 0, gy: 0, t0: null, intro: reduceMotion ? 1 : 0, mix: 0, mixTo: 0, visible: true, yo: 0, yoG: 0, po: 0, poG: 0, oa: 0, oaG: 0, oe: 0, oeG: 0, exAz: 4 };
  // 둘러보기 상태. e: 0 이면 스크롤 동선, 1 이면 손으로 둘러보는 중. *G 는 목표값
  const R = { mix: 0 }, V = (n) => { const v = (RB ? VIEWS2 : VIEWS)[n]; return aspect < 1 && v.tall ? { t: v.t, ...v.tall } : v; }, v0 = VIEWS.all, O = { on: false, leaving: false, e: 0, az: v0.az, el: v0.el, d: v0.d, azG: v0.az, elG: v0.el, dG: v0.d, base: v0.d, t: [...v0.t], tG: [...v0.t], k: 3, view: 'all', touched: 0, padT: 70, padB: 170, sy: 0 };
  const near360 = (a, b) => a + Math.round((b - a) / 360) * 360;     // a 와 같은 방향 가운데 b 에 가장 가까운 각도
  function arm(t, az, el, d, k = 0) {                                   // 울타리에 닿으면 거리를 줄인다. k 는 주방으로 넘어간 정도
    const a = degToRad(az), e = degToRad(el), dx = Math.sin(a) * Math.cos(e), dy = Math.sin(e), dz = Math.cos(a) * Math.cos(e); let m = d;
    if (k < 1) { for (const [nx, nz, c] of FENCE) { const v = nx * dx + nz * dz; if (v > 1e-4) m = Math.min(m, (c - nx * t[0] - nz * t[2]) / v); } if (dy > 1e-3) m = Math.min(m, (3.4 - t[1]) / dy); }
    if (k > 0) { let q = Math.pow(d, -10); const add = (x) => { q += Math.pow(Math.max(x, .3), -10); }; for (const [nx, nz, c] of FENCE2) { const v = nx * dx + nz * dz; if (v > 1e-3) add((c - nx * t[0] - nz * t[2]) / v); } if (dy > 1e-3) add((ROOF2 - t[1]) / dy); m = lerp(m, Math.pow(q, -.1), k); }     // 여러 벽에 닿을 때 꺾이지 않고 둥글게 줄어들게
    m = Math.max(m, .8); return { p: [t[0] + dx * m, t[1] + dy * m, t[2] + dz * m], m };
  }
  const tanFor = (hf) => { const k = smoothstep(aspect, .85, 1.25); return lerp(Math.tan(degToRad(hf / 2)) / Math.min(aspect, .62), Math.tan(degToRad(hf / 2)) / 1.78, k); };
  const widen = () => lerp(1.42, 1.95, smoothstep(aspect, .85, 1.25));     // 주방에서 벽에 닿은 뒤 화각을 넓힐 수 있는 만큼(세로 화면은 이미 위아래가 넓어서 조금만)
  function orbitPose(t, az, el, d, hf, sx, sy, f, k = 0) { const r = arm(t, az, el, d, k); return { p: r.p, yaw: -az, pitch: -el, tan: tanFor(hf) * Math.pow(clamp(d / r.m, 1, lerp(1.55, widen(), k)), .8), sx, sy, f }; }
  const cur = {};
  const blend = (a, b, f) => { const o = { p: [0, 1, 2].map((i) => lerp(a.p[i], b.p[i], f)) }; for (const k of ['pitch', 'sy', 'sx', 'f', 'tan']) o[k] = lerp(a[k] || 0, b[k] || 0, f); o.yaw = lerp(a.yaw, near360(b.yaw, a.yaw), f); return o; };
  let KK = null;
  function keys() {
    const k = smoothstep(aspect, .85, 1.25), ks = smoothstep(aspect, .47, .565), mix = (a, b, f) => { const o = {}; for (const n of ['yaw', 'pitch', 'hf', 'sy', 'sx', 'f', 'az', 'el', 'd']) if (n in a || n in b) o[n] = lerp(a[n] || 0, b[n] || 0, f); if (a.p) o.p = a.p.map((v, j) => lerp(v, b.p[j], f)); return o; };
    return KEYS.tall.map((a, i) => { const p = mix(a, KEYS.short[i], ks), w = KEYS.wide[i], o = mix(p, w, k); o.tan = lerp(Math.tan(degToRad(p.hf / 2)) / Math.min(aspect, .62), Math.tan(degToRad(w.hf / 2)) / 1.78, k); return o; });
  }
  function resize() {
    const r = canvas.getBoundingClientRect(); W = Math.max(2, r.width); H = Math.max(2, r.height); aspect = W / H; renderer.setPixelRatio(Q.dpr); renderer.setSize(W, H, false); renderer.getDrawingBufferSize(U.uRes.value);
    const pw = Math.round(aspect > 1 ? Q.planar : Q.planar * Math.max(.55, aspect)), ph = Math.round(aspect > 1 ? Q.planar / aspect : Q.planar); planarRT.setSize(pw, ph); KK = keys();
  }
  const e1 = new THREE.Euler(0, 0, 0, 'YXZ'), fw = new THREE.Vector3(), rt = new THREE.Vector3();
  // 스크롤 동선에서의 자리. 마지막 단계는 아일랜드를 도는 자리라 좌우로 밀면 그대로 돌아간다
  function journey() {
    const at = (i) => { const k = KK[i]; return i === 3 ? { ...orbitPose(CENTER, k.az + S.oa, clamp(k.el + S.oe, 6, 46), k.d, 50, k.sx, k.sy, k.f), tan: k.tan * Math.pow(clamp(k.d / arm(CENTER, k.az + S.oa, clamp(k.el + S.oe, 6, 46), k.d).m, 1, 1.5), .8) } : k; };
    const i = Math.min(KK.length - 2, Math.floor(S.t)), f = ease(sat(S.t - i)); return blend(at(i), at(i + 1), f);
  }
  function explore() {
    const free = 1 - (O.padT + O.padB) / H, wide = smoothstep(aspect, .85, 1.25), m = ease(R.mix); O.sy = lerp(-(O.padB - O.padT) / H, -(O.padB - O.padT) / H * lerp(.8, lerp(.62, 1.2, sat((.76 - free) / .2)), m), wide);
    const o = orbitPose(O.t, O.az, O.el, O.d * lerp(1.06, 1, wide), lerp(53, 62, wide), 0, O.sy, O.d, m); if (free < .62) o.tan *= lerp(1, 1.12, sat((.62 - free) * 5) * (1 - m * wide)); if (free < .76) o.tan *= lerp(1, 1.22, sat((.76 - free) / .22) * m * wide); return o;      // 낮은 창에서는 아래 조작판이 아일랜드를 가리지 않게 조금 더 넓게 본다
  }
  function place(time) {
    const j = journey(), f = ease(sat(O.e)); Object.assign(cur, f <= 0 ? j : f >= 1 ? explore() : blend(j, explore(), f));
    const idle = reduceMotion ? 0 : 1 - f * .85, hov = 1 - f, ax = S.lx * hov + Math.sin(time * .23) * .22 * idle, ay = S.ly * hov + Math.sin(time * .31 + 1) * .10 * idle;
    const amp = Math.min(.62, cur.f * .055), free = sat(1 - Math.max(0, S.t - 2) * 1.4) * hov, yaw = degToRad(cur.yaw) + S.yo * free, into = (1 - ease(sat(S.intro))) * 1.9 * (1 - sat(S.t)) * hov; fw.set(Math.sin(yaw), 0, -Math.cos(yaw)); rt.set(Math.cos(yaw), 0, Math.sin(yaw));
    cam.position.set(cur.p[0], cur.p[1], cur.p[2]).addScaledVector(rt, ax * amp).addScaledVector(fw, -into); cam.position.y += ay * amp * .35;
    e1.set(degToRad(cur.pitch) + S.po * free - Math.atan2(ay * amp * .35, cur.f) * .9, -(yaw) + Math.atan2(ax * amp, cur.f) * .9, 0); cam.quaternion.setFromEuler(e1);
    cam.fov = 2 * Math.atan(cur.tan) * 180 / Math.PI; cam.aspect = aspect; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] = cur.sy; cam.projectionMatrix.elements[8] = -cur.sx; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(true);
  }
  // 둘러보기 상태를 목표값으로 부드럽게 옮긴다
  function orbitStep(dt) {
    if (O.on && !O.drag) O.k += (3.4 - O.k) * (1 - Math.exp(-dt * 4)); if (O.on && !O.touched && O.view === 'all' && O.e >= 1 && !reduceMotion) O.azG += dt * 4;
    const k = 1 - Math.exp(-dt * O.k); O.az += (O.azG - O.az) * k; O.el += (O.elG - O.el) * k; O.d += (O.dG - O.d) * k; for (let i = 0; i < 3; i++) O.t[i] += (O.tG[i] - O.t[i]) * k;
    const back = O.leaving && Math.abs(O.az - near360(V('all').az, O.az)) > 38; const to = O.on ? 1 : back ? O.e : 0; O.e = reduceMotion ? to : O.e + clamp(to - O.e, -dt / 1.15, dt / 1.35); if (O.e <= 0) O.leaving = false;
    const q = 1 - Math.exp(-dt * (O.drag ? 16 : 5)); S.oa += (S.oaG - S.oa) * q; S.oe += (S.oeG - S.oe) * q; S.yo += (S.yoG - S.yo) * q; S.po += (S.poG - S.po) * q;
    const mv = Math.abs(S.goal - (S.pg ?? S.goal)); S.pg = S.goal; if (mv > 0) { const z = Math.exp(-mv * 7); S.yoG *= z; S.poG *= z; if (S.goal < 2.9) { const m = near360(0, S.oaG); S.oaG = (S.oaG - m) * z; S.oa -= m; S.oeG *= z; } }
  }
  // 바닥 거울: 카메라를 바닥 아래로 뒤집어 한 번 더 그린다
  const nY = new THREE.Vector3(0, 1, 0), pl = new THREE.Plane(), cp = new THREE.Vector4(), qv = new THREE.Vector4(), tgt = new THREE.Vector3(), Rm = new THREE.Matrix4();
  function mirror(h) {
    vcam.position.copy(cam.position); vcam.position.y = 2 * h - cam.position.y; Rm.extractRotation(cam.matrixWorld); tgt.set(0, 0, -1).applyMatrix4(Rm); tgt.y *= -1; tgt.add(vcam.position); vcam.up.set(0, 1, 0).applyMatrix4(Rm); vcam.up.y *= -1; vcam.lookAt(tgt); vcam.updateMatrixWorld(); vcam.matrixWorldInverse.copy(vcam.matrixWorld).invert(); vcam.projectionMatrix.copy(cam.projectionMatrix); vcam.projectionMatrix.elements[8] *= -1;
    U.uMirror.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(nY, vA.set(0, h + .003, 0)).applyMatrix4(vcam.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const m = vcam.projectionMatrix.elements;
    qv.x = (Math.sign(cp.x) + m[8]) / m[0]; qv.y = (Math.sign(cp.y) + m[9]) / m[5]; qv.z = -1; qv.w = (1 + m[10]) / m[14]; cp.multiplyScalar(2 / cp.dot(qv)); m[2] = cp.x; m[6] = cp.y; m[10] = cp.z + 1; m[14] = cp.w; vcam.projectionMatrixInverse.copy(vcam.projectionMatrix).invert();
  }
  function shadowPass() { renderer.setRenderTarget(sunRT); renderer.clear(); renderer.render(dScene, dummy); renderer.setRenderTarget(null); }
  function envPass() { U.uEnvOn.value = 0; U.uLinear.value = 1; const keep = U.uEnv.value; U.uEnv.value = blackCube.texture; cube.update(renderer, scene); U.uEnv.value = keep; U.uLinear.value = 0; U.uEnvOn.value = 1; }

  // ── 한 장면
  // 돌이 밝을수록 아일랜드에 닿는 햇빛 · 조명을 줄여 무늬가 하얗게 날아가지 않게 한다(어두운 돌 1, 흰 돌 .36)
  const lums = new Map(), lum = (t) => { if (!lums.has(t)) { let v = .3; try { const c = document.createElement('canvas'); c.width = 16; c.height = 8; const g = c.getContext('2d'); g.drawImage(t.image, 0, 0, 16, 8); const d = g.getImageData(0, 0, 16, 8).data; v = 0; for (let i = 0; i < d.length; i += 4) v += Math.pow((d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, 2.2); v /= d.length / 4; } catch (err) { /* 읽지 못하면 중간 밝기로 */ } lums.set(t, v); } return lums.get(t); };
  let kTo = 1;
  let slow = 0, frames = 0, acc = 0; const M = { h: 0, w: 1 };
  const SUN_E = [40 / Math.PI * 1.0, 40 / Math.PI * .90, 40 / Math.PI * .76];
  // ── 두 공간. RA 는 스크롤로 걸어 들어오는 석재 홀, RB 는 360° 로 돌려 볼 때의 주방(studio 가 준비되면 채워진다).
  // 아일랜드는 두 곳에서 똑같은 자리에 있다. 넘어갈 때는 같은 카메라로 둘 다 그려 겹치므로, 아일랜드는 그대로 있고 둘레만 바뀐다
  const RA = { sky: skyMap, sun: sunMap, env: envRT.texture, min: U.uBoxMin.value, max: U.uBoxMax.value, pos: ENV_POS, corn: CORN, root: U.uRoot.value, root4: U.uRoot4.value, rot: U.uRot.value, gobo: U.uGoboP.value, dim: .26, calm: 0, wb: U.uWB.value, tone: U.uTone.value, expo: .68, tree: 1, dirty: 0, show: [hall, out, out2, out3], cast: [dh, roof] }; let RB = null;
  function put(w) {
    for (const r of [RA, RB]) if (r) { for (const m of r.show) m.visible = r === w; for (const m of r.cast) m.visible = r === w; }
    U.uSkyMap.value = w.sky; U.uSunMap.value = w.sun; U.uEnv.value = w.env; U.uBoxMin.value = w.min; U.uBoxMax.value = w.max; U.uEnvPos.value = w.pos; U.uRoot.value = w.root; U.uRoot4.value = w.root4; U.uRot.value = w.rot; U.uGoboP.value = w.gobo; U.uDim.value = w.dim; U.uCalm.value = w.calm; U.uWB.value = w.wb; U.uTone.value = w.tone; U.uExposure.value = w.expo; U.uTree.value = w.tree; CORN = w.corn;
  }
  const glass = (v) => { if (RB) for (const m of RB.panes) m.visible = v; };
  // 주변 반사 한 면씩(주방은 면을 나눠 그려 화면이 멈칫하지 않게 한다)
  function envFace(w, i) { glass(false); U.uEnvOn.value = 0; U.uLinear.value = 1; U.uPix.value = 1.57 / 256; U.uEnv.value = blackCube.texture; w.rt.texture.generateMipmaps = i === 5; renderer.setRenderTarget(w.rt, i); renderer.clear(); renderer.render(scene, w.cube.children[i]); renderer.setRenderTarget(null); w.rt.texture.generateMipmaps = true; U.uEnv.value = w.env; U.uLinear.value = 0; U.uEnvOn.value = 1; }
  function paintRoom(w, target, time, dt, f) {
    put(w); const b = w === RB, xf = b ? 1 : f.xf;
    if (b) setSun(w.az + degToRad(reduceMotion ? 0 : Math.sin(time * .05) * .7), w.el); else setSun(SUN_AZ + degToRad((1 - f.rise) * -21 + (reduceMotion ? 0 : lerp(S.t * 3.2, S.exAz, f.xf) + Math.sin(time * .05) * lerp(1.2, .7, sat(O.e)))), SUN_EL + degToRad((1 - f.rise) * 9 - S.t * 1.0));
    const e = f.amt * (b ? w.e : 1); U.uSunE.value.set(SUN_E[0] * e, SUN_E[1] * e, SUN_E[2] * e); U.uBounce.value = .92 * (.55 + .45 * sat(S.intro * 2.2)) * f.cloud * (b ? w.bounce : 1); U.uSky.value = b ? w.skyK : .92;
    U.uFocus.value = xf; U.uLift.value = b ? w.lift : 1.5 * xf; U.uLamp.value = b ? w.lamp : lerp(.45, 11, xf); shadowPass();
    if (w.dirty > 0) { if (b) { envFace(w, 6 - w.dirty); w.dirty--; } else { envPass(); w.dirty--; } }
    // 나무가 카메라와 아일랜드 사이에 끼면 비켜 준다(잎은 오므라들고 줄기는 옅어진다). 그림자는 그대로 둔다
    { const c = cam.position, tx = lerp(CENTER[0], O.t[0], xf) - c.x, tz = lerp(CENTER[2], O.t[2], xf) - c.z, D = Math.hypot(tx, tz) || 1, rx = w.root.x - c.x, rz = w.root.z - c.z, along = (rx * tx + rz * tz) / D, side = Math.abs(rx * tz - rz * tx) / D;
      const hide = (1 - smoothstep(side, 1.2, 2.1)) * smoothstep(along, -1.0, -.4) * (1 - smoothstep(along, D - .2, D + .9)); w.tree += (1 - hide - w.tree) * (dt ? 1 - Math.exp(-dt * 9) : 1); U.uTree.value = w.tree; trunk.visible = leaf.visible = w.tree > .01; }
    // 거울 면은 하나만 쓴다: 바닥 → 단 위 바닥 → (둘러볼 때는) 상판. 바뀔 때는 옅어졌다가 다시 나타난다
    if (!b) { const th = O.e > .45 ? 1.22 : S.t > 1.55 ? .30 : 0; if (M.h !== th) { M.w = dt ? Math.max(0, M.w - dt * 4) : 0; if (M.w <= 0) M.h = th; } if (M.h === th) M.w = dt ? Math.min(1, M.w + dt * 3) : 1; }
    const h = b ? 1.22 : M.h; U.uMirrorY.value = h; U.uMirrorW.value = b ? 1 : M.w; U.uPix.value = 2 * cur.tan / U.uRes.value.y;
    if (U.uMirrorW.value > 0) { glass(false); mirror(h); U.uLinear.value = 1; U.uEnvOn.value = 0; const st = U.uPlanar.value; U.uPlanar.value = black; renderer.setRenderTarget(planarRT); renderer.clear(); renderer.render(scene, vcam); renderer.setRenderTarget(null); U.uPlanar.value = st; U.uLinear.value = 0; U.uEnvOn.value = 1; }
    if (b) glass(true); renderer.setRenderTarget(target); renderer.render(scene, cam); renderer.setRenderTarget(null);
  }
  let overRT = null; const over = new THREE.Scene(), overM = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'out vec2 vU; void main(){ vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uT; uniform float uK; void main(){ o = vec4(texture(uT, vU).rgb, uK); }', uniforms: { uT: { value: null }, uK: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false });
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const m = new THREE.Mesh(g, overM); m.frustumCulled = false; over.add(m); }
  function draw(now, dt) {
    const time = now / 1000; U.uTime.value = time % 1000; if (S.t0 === null) S.t0 = now; if (!reduceMotion) S.intro = (now - S.t0) / 3600;
    S.t += (S.goal - S.t) * (1 - Math.exp(-dt * 5.5)); S.lx += (S.gx - S.lx) * (1 - Math.exp(-dt * 3.2)); S.ly += (S.gy - S.ly) * (1 - Math.exp(-dt * 3.2));
    // 해: 들어올 때 낮은 곳에서 떠올라 자리를 잡고, 안으로 걸어가는 동안 조금씩 돈다. 구름이 지나가듯 아주 약하게 밝아졌다 어두워진다
    const f = { rise: 1 - Math.pow(1 - sat(S.intro), 3), cloud: reduceMotion ? 1 : .93 + .07 * Math.sin(time * .21) * Math.sin(time * .13 + 1.) }; f.amt = (.25 + .75 * sat(S.intro * 2.2)) * f.cloud;
    U.uStoneK.value += (kTo - U.uStoneK.value) * (dt ? 1 - Math.exp(-dt * 3.5) : 1); orbitStep(dt);
    const to = RB && (O.on ? R.mix > 0 || cam.position.z < -2 || !dt : O.leaving && O.e > (S.t > 2 ? .55 : .9)) ? 1 : 0;      // 첫 화면에서 바로 열었을 때는 카메라가 주방 안으로 들어온 다음에 바꾼다
    R.mix = reduceMotion || !dt ? to : clamp(R.mix + clamp(to - R.mix, -dt / .75, dt / 1.05), 0, 1);
    place(time); f.xf = ease(sat(O.e));
    if (S.mixTo) { S.mix = Math.min(1, S.mix + dt / 1.15); mats.isl.uniforms.uMixT.value = Math.max(S.mix, .001); if (S.mix >= 1) { mats.isl.uniforms.uAlb.value = mats.isl.uniforms.uAlb2.value; mats.isl.uniforms.uTint.value.copy(mats.isl.uniforms.uTint2.value); mats.isl.uniforms.uMixT.value = 0; S.mixTo = 0; RA.dirty = Math.max(RA.dirty, 1); if (RB) RB.dirty = 6; } }
    const k = R.mix * R.mix * (3 - 2 * R.mix);
    if (k <= 0) { if (overRT) { overRT.dispose(); overRT = null; } paintRoom(RA, null, time, dt, f); return; }
    if (k >= 1) { if (overRT) { overRT.dispose(); overRT = null; } paintRoom(RB, null, time, dt, f); return; }
    const bw = U.uRes.value.x, bh = U.uRes.value.y; if (!overRT) overRT = new THREE.WebGLRenderTarget(bw, bh, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); else if (overRT.width !== bw || overRT.height !== bh) overRT.setSize(bw, bh);
    paintRoom(RB, overRT, time, dt, f); paintRoom(RA, null, time, dt, f); overM.uniforms.uT.value = overRT.texture; overM.uniforms.uK.value = k; renderer.autoClear = false; renderer.render(over, dummy); renderer.autoClear = true;
  }
  // ── 주방(360°)을 뒤에서 준비한다. 첫 화면에는 싣지 않고, 아래로 내려가기 시작하면 조금씩 받아 둔다. 받지 못하면 지금까지처럼 홀에서 돌려 본다
  let job = null, tries = 0;
  const studio = () => job || (tries++ < 3 ? (job = build().catch((e) => { console.warn('studio', e); job = null; })) : Promise.resolve());
  async function build() {
    const RW = THREE.RepeatWrapping, fine = !coarse && renderer.capabilities.maxTextureSize >= 8192;                                 // 집(The Lake House)과 같은 규칙: 받아 둔 사진을 그대로 다시 쓴다
    const [pack, sky, sun, wallT, lake, skyD, waves] = await Promise.all([bin('studio.bin', true), tex('studio-sky.webp', { mip: false }), tex('studio-sun.webp', { mip: false }), stone('CC101'), tex('../house/vista-day' + (fine ? '-8k' : '') + '.webp', { wrap: RW }), tex('../house/sky-day.webp', { wrap: RW }), tex('../house/waves.webp', { wrap: RW })]);
    lake.wrapT = skyD.wrapT = THREE.ClampToEdgeWrapping; for (const t of [sky, sun, wallT, lake, skyD, waves]) { renderer.initTexture(t); await rest(); }
    const a = pack.a, [cx, cy, cz, k] = pack.meta.c, g = new THREE.BufferGeometry(), S2 = { uPs: { value: new THREE.Vector4(cx, cy, cz, k) }, uUs: { value: 1 / 1024 }, uStage: { value: 0 }, uLiftK: { value: 0 } };
    g.setAttribute('position', new THREE.BufferAttribute(a.p, 4)); g.setAttribute('normal', new THREE.BufferAttribute(a.n, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(a.u, 2)); g.setAttribute('lm', new THREE.BufferAttribute(a.l, 2, true)); g.setIndex(new THREE.BufferAttribute(a.i, 1));
    const P2 = { ...P, floor: [floorT, .34, .045, 1, 1, [.93, .93, .93]], terr: [floorT, .6, .03, 1, .8, [.86, .84, .80]], swall: [wallT, .6, .035, 2.5, .8], slat: [oakT, .8, .015, 3, .3], cab: [oakT, .52, .04, 0, .35], ctop: [floorT, .36, .045, 0, .4], dtop: [disp[2], .36, .045, 0, .3], plaster: [null, .92, .03, 0, .4, [.80, .785, .76]], char: [null, .5, .04, 0, 0, [.05, .048, .045]], white: [null, .36, .045, 0, 0, [.86, .855, .84]], pot: [null, .8, .03, 0, 1, [.62, .59, .54]], fabric: [null, .95, .03, 0, .8, [.74, .70, .64]], linen: [null, .95, .03, 0, .7, [.70, .685, .65]], taupe: [null, .95, .03, 0, .7, [.40, .35, .30]], sage: [null, .95, .03, 0, .7, [.36, .38, .33]], rug: [null, 1, .02, 0, 1.3, [.60, .555, .49]], curtain: [null, .95, .03, 0, .2, [.84, .82, .78]], leather: [null, .5, .045, 0, .7, [.33, .19, .11]], book: [null, .8, .03, 0, 0, [.55, .45, .36]] };
    const CLOTH = { fabric: 1, linen: 1, taupe: 1, sage: 1, rug: 1, curtain: 2 }, ls = pack.meta.g.map(([n, start, count], i) => { g.addGroup(start, count, i); const m = {}; if (n === 'floor') m.uBump = { value: .22 }; if (n === 'isl') for (const u of ['uAlb', 'uAlb2', 'uTint', 'uTint2', 'uMixT', 'uRough', 'uHasTex']) m[u] = mats.isl.uniforms[u]; return skin(n, P2[n], { ...S2, uCloth: { value: CLOTH[n] || 0 }, ...m }); });      // 아일랜드의 돌은 홀과 같은 값을 쓴다: 색을 고르면 둘 다 바뀐다
    const room = new THREE.Mesh(g, ls), lakeM = new THREE.Mesh(new THREE.SphereGeometry(70, 48, 24), sm(VERT_PLAIN, FRAG_LAKE)), pool = new THREE.Mesh(new THREE.PlaneGeometry(40, 33), sm(VERT_PLAIN, FRAG_POOL)); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .16, -5.5); lakeM.position.set(0, 1.6, -7); pool.renderOrder = 1; lakeM.renderOrder = 2;
    const pm = sm(VERT_PLAIN, FRAG_PANE, { transparent: true, depthWrite: false }), panes = [[12.9, -6.4, -7.85, 1], [12.6, -.1, -1.4, 0], [3.6, 6.2, -3.2, 1]].map(([w, x, z, r]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.35), pm); m.rotation.y = r * Math.PI / 2; m.position.set(x, 1.975, z); return m; });
    const dg = g.clone(), skip = pack.meta.g.filter(([n]) => n === 'glow' || n === 'mark'), keep = []; a.i.forEach((v, i) => { if (!skip.some(([, s, c]) => i >= s && i < s + c)) keep.push(v); }); dg.clearGroups(); dg.setIndex(keep); const cast = new THREE.Mesh(dg, dm(`uniform mat4 uVP; void main(){ gl_Position = uVP * vec4(position * ${k.toFixed(8)} + vec3(${cx.toFixed(4)}, ${cy.toFixed(4)}, ${cz.toFixed(4)}), 1.); }`));
    const show = [room, lakeM, pool, ...panes]; for (const m of [...show, cast]) { m.visible = false; m.frustumCulled = false; m.updateMatrixWorld(true); } scene.add(...show); dScene.add(cast);
    const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }), pos = new THREE.Vector3(0, 1.9, -6.4), cc = new THREE.CubeCamera(.05, 80, rt); cc.position.copy(pos); cc.coordinateSystem = renderer.coordinateSystem; cc.updateCoordinateSystem(); cc.updateMatrixWorld(true);
    const [tx, ty, tz, ts, tr] = pack.meta.tree, sd = pack.meta.sun, w = { sky, sun, env: rt.texture, rt, cube: cc, min: new THREE.Vector3(-6.4, .3, -14.25), max: new THREE.Vector3(6.2, 3.65, -1.4), pos, corn: corners([-9.1, 8.9], [.1, 3.9], [-17.4, 1.3]), root: new THREE.Vector3(tx, ty, tz), root4: new THREE.Vector4(tx, ty, tz, ts), rot: new THREE.Vector2(Math.cos(tr), Math.sin(tr)), gobo: new THREE.Vector4(1e3, 1e3, 5, 5), dim: 0, calm: 1, wb: new THREE.Vector3(.97, 1, 1.02), tone: new THREE.Vector3(1.03, 1, .955), expo: .64, tree: 1, dirty: 0, show, cast: [cast], panes, az: Math.atan2(sd[1], sd[0]), el: Math.asin(-sd[2] / Math.hypot(...sd)), e: .55, bounce: 1, skyK: .92, lift: .69, lamp: 8, out: .8 };
    { const t = api.tuneB || {}; for (const q of ['wb', 'tone']) if (t[q]) t[q] = new THREE.Vector3(...t[q]); Object.assign(w, t); } U.uSkyD.value = skyD; U.uVisD.value = lake; U.uWaves.value = waves; U.uOut.value = w.out;
    for (const m of show) { await rest(); renderer.compile(m, cam, scene); } await rest(); renderer.compile(cast, dummy, dScene); for (let i = 0; i < 400 && renderer.info.programs.some((p) => !p.isReady()); i++) await new Promise((r) => setTimeout(r, 12));
    // 한 번씩 미리 그려 둔다: 처음 넘어가는 순간에 멈칫하지 않게
    for (let i = 0; i < 6; i++) { await rest(); put(w); for (const m of show) m.visible = !panes.includes(m); for (const m of w.cast) m.visible = true; setSun(w.az, w.el); U.uSunE.value.set(...SUN_E); U.uBounce.value = .92 * w.bounce; U.uSky.value = w.skyK; U.uLift.value = w.lift; U.uLamp.value = w.lamp; U.uFocus.value = 1; shadowPass(); envFace(w, i); for (const m of [...show, ...w.cast]) m.visible = false; put(RA); }
    await rest(); RB = w; RB.dirty = 6; if (O.on && !O.touched) api.view(O.view); return w;
  }
  // 느린 기기에서는 해상도와 빛줄기 계산을 스스로 줄인다. 꽤 줄였는데도 그대로면 그림이 무거운 탓이 아니라
  // 기기가 초당 장면 수를 묶어 둔 것(절전 모드 등)이므로 줄인 것을 되돌린다 — 안 그러면 흐리기만 하고 빨라지지 않는다
  const keepQ = () => ({ dpr: Q.dpr, steps: U.uSteps.value }), best = keepQ(), setQ = (q) => { Q.dpr = q.dpr; U.uSteps.value = q.steps; resize(); }; let good = null, top = 0, held = 0, undo = 0, fast = 0, able = 0, again = 0;
  function tune(dt) {
    if ((job && !RB) || (R.mix > 0 && R.mix < 1)) { frames = 0; acc = 0; return; }                    // 준비하거나 넘어가는 동안의 느린 장면은 세지 않는다
    acc += dt; if (++frames < 36) return; const ms = acc / frames * 1000; frames = 0; acc = 0; if (ms < 24) { slow = top = held = 0; good = keepQ(); fast = ms < 19 ? fast + 1 : 0;
      // 처음 화질로 잘 돌던 PC 가 다른 작업 때문에 잠깐 느려졌던 것이면, 다시 빨라진 뒤 몇 초 지나 처음 화질로 돌아간다
      if (good.dpr === best.dpr && good.steps === best.steps) { if (fast > 4) able = 1; } else if (able && !coarse && fast > 8 && again < 3) { again++; fast = 0; setQ(best); } return; }
    fast = 0; if (ms < held * 1.25 || ++slow < 2) return; slow = held = 0;
    if (top && ms > top * .93 && undo < 3 && (Q.dpr * Q.dpr < best.dpr * best.dpr * .62 || (Q.dpr <= .85 && !U.uSteps.value))) { const q = good || best; undo++; top = 0; held = ms; setQ(q); return; }
    top = top || ms;
    if (Q.dpr > 1.3) { Q.dpr = Math.max(1.25, Q.dpr * .8); resize(); } else if (U.uSteps.value > 0) { U.uSteps.value = U.uSteps.value > 5 ? 5 : 0; } else if (Q.dpr > .85) { Q.dpr = .85; resize(); }
  }
  let last = 0, raf = 0;
  function tick(now) { raf = requestAnimationFrame(tick); const dt = last ? Math.min(.1, (now - last) / 1000) : .016; last = now; if (!S.visible || document.hidden) { frames = 0; acc = 0; return; } if (!tries && ((S.t > .45 && S.intro > .7) || S.intro > 1.7) && !(navigator.connection && navigator.connection.saveData)) studio(); tune(dt); draw(now, Math.min(dt, .05)); api.onFrame && api.onFrame(S.t, cam, W, H); }

  const LABELS = DISP.map((code, i) => ({ code, p: new THREE.Vector3(3.18 - .8 * .8, 0, 4.9 - 1.75 * i - .8 * .6) }));
  const vp = new THREE.Vector3(); let pick = 0;
  const api = {
    // 손 조작. dx, dy 는 화면 픽셀
    enter(view = 'all') { studio(); if (!O.on) { O.leaving = false; O.touched = 0; if (O.e <= 0) { const v = V('all'); O.az = S.t > 2.5 ? KK[3].az + S.oa : v.az; O.el = v.el; O.d = v.d; O.t = [...v.t]; } O.on = true; } this.view(view); },
    leave() { if (!O.on) return; O.on = false; O.leaving = true; O.view = 'all'; const v = V('all'); O.azG = near360(v.az, O.az); O.elG = v.el; O.dG = v.d; O.tG = [...v.t]; O.k = 4.2; S.oa = S.oaG = 0; S.oe = S.oeG = 0; if (reduceMotion) { O.e = 0; O.leaving = false; } },
    view(name, at) { const v = V(name); O.view = name; O.azG = near360(v.az, O.az); O.elG = v.el; O.dG = O.base = v.d; O.tG = [...v.t]; if (at) { O.tG = [clamp(at[0], -1.1, 1.1), 1.2, clamp(at[1], -9.45, -8.85)]; O.azG = O.az; O.elG = Math.max(32, O.el); O.dG = O.base = 2.3; } O.k = reduceMotion ? 1e3 : .5; if (name !== 'all') O.touched = 1; },
    drag(dx, dy) { const r = 150 / Math.min(W, 760); if (O.on) { O.touched = 1; O.drag = true; O.k = 16; O.azG -= dx * r; O.elG = clamp(O.elG + dy * r * .62, O.tG[1] > 1.1 ? 9 : RB ? 3 : 5, 70); } else if (S.t > 2.55) { O.drag = true; S.oaG -= dx * r; } else { O.drag = true; const lim = lerp(.55, 1.05, sat(S.t)); S.yoG = clamp(S.yoG - degToRad(dx * r * .5), -lim, lim); } },
    release(vx = 0, vy = 0) { if (!O.drag) return; O.drag = false; const r = 150 / Math.min(W, 760), g = reduceMotion ? 0 : .22; if (O.on) { O.azG -= clamp(vx, -2600, 2600) * r * g; O.elG = clamp(O.elG + clamp(vy, -1500, 1500) * r * g * .5, O.tG[1] > 1.1 ? 9 : RB ? 3 : 5, 70); O.k = 5.5; } else if (S.t > 2.55) S.oaG -= clamp(vx, -2600, 2600) * r * g; },
    zoom(f) {
      if (!O.on) return; O.touched = 1; if (!O.drag) O.k = 8; const low = O.tG[1] > 1.1 ? .95 : 2.3; if (!RB) { O.dG = clamp(O.dG * f, Math.max(low, O.base * .5), Math.max(O.base * 1.4, 3.2)); return; }
      // 주방에서는 방 끝까지 물러날 수 있고, 벽에 닿은 뒤로는 화각이 넓어진다. 위에서 내려다보다 물러나면 천장을 따라 낮아지며 멀어진다
      const d = clamp(O.dG * f, Math.max(low, Math.min(O.base * .5, 2.3)), Math.min(FAR2, arm(O.tG, O.azG, Math.min(O.elG, 14), FAR2, 1).m * widen())); if (f > 1) O.elG = Math.min(O.elG, Math.max(11, Math.asin(clamp((ROOF2 - O.tG[1]) / d, 0, 1)) * 180 / Math.PI));
      if (f > 1 && d > Math.max(3.9, O.base * 1.3) && /top|sink|hob/.test(O.view)) { const v = V('all'); O.view = 'all'; O.tG = [...v.t]; O.base = v.d; api.onView && api.onView('all'); }
      O.dG = d;
    },
    pads(top, bottom) { O.padT = top; O.padB = bottom; },
    // 누른 자리에 무엇이 있나. 손가락은 두꺼우니 둘레를 넉넉히 잡는다
    pick(x, y) {
      const a = new THREE.Vector3(x / W * 2 - 1, 1 - y / H * 2, .5).applyMatrix4(cam.projectionMatrixInverse).applyMatrix4(cam.matrixWorld).sub(cam.position).normalize(), c = cam.position;
      const atY = (Y) => { const t = (Y - c.y) / a.y; return t > 0 ? [c.x + a.x * t, c.z + a.z * t] : null; }, atZ = (Z) => { const t = (Z - c.z) / a.z; return t > 0 ? [c.x + a.x * t, c.y + a.y * t] : null; }, atX = (X) => { const t = (X - c.x) / a.x; return t > 0 ? [c.z + a.z * t, c.y + a.y * t] : null; };
      const f = atZ(-9.0); if (f && Math.abs(f[0] - .74) < .22 && f[1] > 1.2 && f[1] < 1.72) return ['sink'];                                     // 수전
      const p = atY(1.22); if (p && Math.abs(p[0]) < 1.7 && Math.abs(p[1] + 9.15) < .74) return Math.abs(p[0] - .74) < .46 && Math.abs(p[1] + 9.22) < .38 ? ['sink'] : Math.abs(p[0] + .78) < .44 && Math.abs(p[1] + 9.2) < .30 ? ['hob'] : ['top', p];
      const body = (q) => q && Math.abs(q[0]) < 1.65 && q[1] > .25 && q[1] < 1.25; if (c.z < -9.7 && body(atZ(-9.69))) return ['back']; if (c.z > -8.5 && body(atZ(-8.55))) return ['all'];
      const e = atX(c.x > 0 ? 1.6 : -1.6); if (e && Math.abs(e[0] + 9.15) < .62 && e[1] > .25 && e[1] < 1.25) return ['all']; return null;
    },
    get exploring() { return O.on; }, get room() { return R.mix; }, studio, VIEWS2, get stage() { return S.t; },
    setProgress(t) { S.goal = t; }, jump(t) { S.goal = S.t = t; }, look(x, y) { S.gx = x; S.gy = y; }, setVisible(v) { S.visible = v; last = 0; }, resize,
    async setStone(code) { const my = ++pick, t = await stone(code); if (my !== pick) return; mats.isl.uniforms.uAlb.value = S.mixTo ? mats.isl.uniforms.uAlb2.value : mats.isl.uniforms.uAlb.value; mats.isl.uniforms.uAlb2.value = t; kTo = lerp(1, .36, smoothstep(lum(t), .10, .62)); const k = code === 'CM104' ? .5 : 1; if (S.mixTo) mats.isl.uniforms.uTint.value.copy(mats.isl.uniforms.uTint2.value); mats.isl.uniforms.uTint2.value.set(k, k, k); mats.isl.uniforms.uRough.value = code === 'CM104' ? .36 : .40; S.mix = 0; S.mixTo = 1; if (reduceMotion) S.mix = 1; },
    labels() { return LABELS.map(({ code, p }) => { vp.set(p.x, .1, p.z).project(cam); const x = (vp.x * .5 + .5) * W; const b = (-vp.y * .5 + .5) * H; vp.copy(p); vp.y = 3.27; vp.project(cam); return { code, x, bottom: b, top: (-vp.y * .5 + .5) * H, d: cam.position.distanceTo(p), ok: vp.z < 1 && vp.z > -1 }; }); },
    still(t, intro = 1, time = 12000, view = null, az = 0, el = 0, far = 1) { if (view) { const v = V(view); Object.assign(O, { on: true, e: 1, az: v.az + az, azG: v.az + az, el: v.el + el, elG: v.el + el, d: v.d * far, dG: v.d * far, t: [...v.t], tG: [...v.t], view, touched: 1 }); } else { O.on = false; O.e = 0; O.leaving = false; } S.goal = S.t = t; S.t0 = time - intro * 3600; S.lx = S.ly = S.gx = S.gy = 0; if (S.mixTo) { const u = mats.isl.uniforms; u.uAlb.value = u.uAlb2.value; u.uTint.value.copy(u.uTint2.value); u.uMixT.value = 0; } S.mixTo = 0; RA.dirty = 1; draw(time, 0); },
    paint() { draw(performance.now(), 0); },                          // 한 장만 그린다(다른 구간에 화면을 넘겨주기 직전)
    start() { if (!raf) raf = requestAnimationFrame(tick); }, info: () => ({ dpr: Q.dpr, steps: U.uSteps.value, t: S.t, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }), S, U, KEYS, cam, rekey() { KK = keys(); }, renderer,
  };
  // 준비는 조금씩: 사진은 나눠 올리고, 그리는 프로그램은 뒤에서 다 만들어질 때까지 기다린다(한꺼번에 하면 첫 화면이 1초쯤 굳는다)
  const rest = () => new Promise((r) => { const t = setTimeout(r, 60); requestAnimationFrame(() => { clearTimeout(t); r(); }); }); let mark = performance.now(); const breathe = async () => { if (performance.now() - mark > 7) { await rest(); mark = performance.now(); } };
  for (const t of [wm105, cm104, floorT, oakT, envT, skyMap, sunMap, goboMap, noise, leafT, leafTA, bark, ...disp]) { renderer.initTexture(t); await breathe(); }
  resize(); setSun(SUN_AZ, SUN_EL); U.uSunE.value.set(...SUN_E); renderer.compile(scene, cam); await rest(); renderer.compile(dScene, dummy);
  for (let i = 0; i < 400 && renderer.info.programs.some((p) => !p.isReady()); i++) await new Promise((r) => setTimeout(r, 12));
  await rest(); shadowPass(); await rest(); envPass(); RA.dirty = 1; await rest();
  onReady && onReady(api); return api;
}
