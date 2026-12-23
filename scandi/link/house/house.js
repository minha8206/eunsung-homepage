// 은성 링크 페이지 — 세라믹 하우스(거실 · 주방 · 침실 · 욕실 · 로비를 걸어 다니며 보는 실시간 3D)
// 하늘빛 · 튕긴 햇빛 · 실내 조명은 블렌더로 미리 계산한 지도 세 장(sky · sun · lamp.webp)에서 읽고, 직사광 · 그림자 · 반사 · 나무 · 불꽃 · 하늘은 그때그때 그린다.
// 원본 모델과 계산 스크립트는 저장소 docs/link-hall/house/ 에 있다. 단위 m, x 오른쪽 · y 위 · z 앞(남쪽).
import * as THREE from '/assets/vendor/three-0.160.0.module.min.js';

const DIR = new URL('./', import.meta.url).href, HALL = new URL('../hall/', import.meta.url).href, VER = new URL(import.meta.url).search;
const { clamp, lerp, smoothstep, degToRad: rad } = THREE.MathUtils;
const sat = (x) => clamp(x, 0, 1), ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);

const COMMON = /* glsl */`
precision highp float; precision highp sampler2DShadow;
uniform vec3 uSunDir, uSunE, uSky, uLampC; uniform mat4 uSunM, uLeafM; uniform sampler2DShadow uShadow, uLeafS; uniform sampler2D uNoise, uSkyD, uSkyE, uIsle, uIsleA, uWaves; uniform vec3 uDom;
uniform float uTime, uLinear, uSteps, uExposure, uBounce, uWind, uDusk, uPix; uniform vec2 uRes;
const float PI = 3.14159265;
float sat01(float x){ return clamp(x, 0., 1.); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float tap(sampler2DShadow s, vec3 c){ return texture(s, c); }
float sh1(vec3 p){ vec3 c = (uSunM * vec4(p, 1.)).xyz * .5 + .5; if (any(greaterThan(abs(c - .5), vec3(.4995)))) return 1.; return texture(uShadow, c); }
float leafs(vec3 p, float a){ vec3 c = (uLeafM * vec4(p, 1.)).xyz * .5 + .5; if (any(greaterThan(abs(c - .5), vec3(.499)))) return 1.; float s = 0.; for (int i = 0; i < 5; i++){ float t = a + float(i) * 2.39996, r = sqrt((float(i) + .5) / 5.) * .0032; s += texture(uLeafS, vec3(c.xy + vec2(cos(t), sin(t)) * r, c.z)); } return s / 5.; }
float shadow(vec3 p, float rot){
  vec3 c = (uSunM * vec4(p, 1.)).xyz * .5 + .5; if (any(greaterThan(abs(c - .5), vec3(.4995)))) return 1.;
  float s = 0., a = rot * 6.2832; vec2 px = vec2(1.) / vec2(textureSize(uShadow, 0)); float R = 2.6 * float(textureSize(uShadow, 0).x) / 4096. + .9;
  for (int i = 0; i < 4; i++){ float t = a + float(i) * 1.5708; s += texture(uShadow, vec3(c.xy + vec2(cos(t), sin(t)) * R * px, c.z)); }
  if (s > .01 && s < 3.99 && uLinear < .5){ for (int i = 0; i < 8; i++){ float r = sqrt((float(i) + .5) / 8.) * R, t = a + float(i) * 2.39996; s += texture(uShadow, vec3(c.xy + vec2(cos(t), sin(t)) * r * px, c.z)); } s /= 12.; } else s *= .25;
  if (s > .01) s *= leafs(p, a); return s;
}
vec3 agx(vec3 v){
  const mat3 A = mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
  const mat3 B = mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
  v = A * max(v, 1e-6); v = clamp((log2(v) + 12.47393) / 16.5, 0., 1.);
  vec3 x2 = v * v, x4 = x2 * x2; v = 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + .4298 * x2 + .1191 * v - .00232;
  v = pow(max(v, 0.), vec3(1.42)) * 1.07; float l = dot(v, vec3(.2126, .7152, .0722)); v = l + (v - l) * 1.18;
  return B * v;
}
vec3 grade(vec3 c){ vec2 q = gl_FragCoord.xy / uRes - .5; c *= uExposure * (1. - dot(q, q) * .28) * mix(vec3(1.02, 1., .985), vec3(1.0, 1., 1.02), uDusk); c = agx(c); return clamp(c, 0., 1.) + (ign(gl_FragCoord.xy + fract(uTime) * 61.) - .5) / 200.; }
vec4 finish(vec3 c){ if (uLinear > .5) return vec4(min(c, vec3(24.)), 1.); return vec4(grade(c), 1.); }
// 하늘은 실제로 찍은 360도 사진 두 장(낮의 뭉게구름 · 노을). 바다는 물결 타일로 그때그때 계산하고, 섬은 미리 계산한 띠 그림을 안개에 묻는다
vec3 skyCol(vec3 d, float lod){
  vec2 u = vec2(atan(d.z, d.x) * .15915494 + .5, 1. - clamp(acos(clamp(d.y, 0., 1.)) / 1.5707963, 0., .9988)); vec3 c = vec3(0.);
  if (uDusk < .99) c += pow(textureLod(uSkyD, u, lod).rgb, vec3(2.2)) * 12. * (1. - uDusk);
  if (uDusk > .01){ vec3 e = pow(textureLod(uSkyE, u, lod).rgb, vec3(2.2)) * 8.; e = pow(e, vec3(1.35)) * vec3(.46, .36, .40); c += e * uDusk; }
  return c;
}
vec3 sea(vec3 d, vec3 hz){
  float y = max(-d.y, 2e-4), t = (cameraPosition.y + 36.5) / y; vec2 p = cameraPosition.xz + d.xz * t; float fp = t * uPix / sqrt(max(y, .0015)), T = uTime;
  mat2 r1 = mat2(.829, .559, -.559, .829), r2 = mat2(.342, -.940, .940, .342);
  vec3 a = textureLod(uWaves, p / 96. + T * vec2(.0040, .0105), log2(max(fp * 5.33, 1.))).rgb - .5, b = textureLod(uWaves, r1 * p / 31. + T * vec2(.011, .024), log2(max(fp * 16.5, 1.))).rgb - .5, c = textureLod(uWaves, r2 * p / 9.3 + T * vec2(.045, .052), log2(max(fp * 55., 1.))).rgb - .5;
  vec2 s = a.rg * .85 + (b.rg * r1) * .75 + (c.rg * r2) * .55; float sig = .15 * smoothstep(.2, 9., fp) ; vec3 N = normalize(vec3(-s.x, 1., -s.y)), V = -d;
  float nv = max(dot(N, V), 0.); nv = sqrt(nv * nv + sig * sig * .55); vec3 R = reflect(d, N); R.y = abs(R.y) + sig * .62 + .02; R = normalize(R); float F = .02 + .93 * pow(1. - min(nv, 1.), 5.);
  vec3 rf = skyCol(R, 3.2 + sig * 9.); float ps = textureLod(uNoise, p / 5200. + T * .0004, 1.).r * .6 + textureLod(uNoise, p / 1500., 2.).g * .4; vec3 up = mix(vec3(.045, .215, .285), vec3(.085, .36, .42), smoothstep(.35, .70, ps)) * mix(1., .035, uDusk);
  vec3 col = mix(up, rf, F); float fo = smoothstep(.30, .42, a.b * .9 + b.b * .55 + c.b * .25) * smoothstep(5., .4, fp); col += fo * vec3(1.5, 1.6, 1.65) * mix(1., .05, uDusk);
  if (uDusk > .02){ vec3 S = normalize(vec3(-.40, .045, .92)); float g = pow(max(dot(normalize(vec3(R.x, R.y * .30, R.z)), S), 0.), 220.); col += vec3(2.3, 1.05, .42) * g * uDusk * (.35 + 1.4 * smoothstep(-.02, .10, s.y + c.g * .3)); }
  return mix(hz, col, exp(-t / 15000.));
}
vec3 vista(vec3 d){
  float L = max(length(d.xz), 1e-4), e = atan(d.y / L) * 57.29578; if (e > 11.7) return skyCol(d, 0.);
  vec3 h = skyCol(normalize(vec3(d.x / L, .012, d.z / L)), 3.5), s = e < -.02 ? sea(d, h * .97) : skyCol(d, 0.); s = mix(s, h, .55 * smoothstep(.5, .0, abs(e)));
  float az = atan(-d.x, d.z), k = 1.; if (d.z < 0.) { az = sign(az) * (PI - abs(az)); k = 1. + 1.4 * smoothstep(0., .75, -d.z / L); } vec2 u = vec2(.5 + az / PI, (e / k + 1.25) / 6.09); if (u.y < 0. || u.y > 1.) return s;
  vec2 m = textureLod(uIsleA, u, 0.).rg; if (m.x < .004) return s; vec3 c = pow(textureLod(uIsle, u, 0.).rgb, vec3(2.2)) * 6.; c *= mix(vec3(1.), vec3(.030, .030, .044), uDusk);
  if (uDusk > .05 && e < 1.4 * k){ vec2 g = vec2(az * 260., e * 9. / k), id = floor(g), r = fract(sin(vec2(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)))) * 43758.5453), q = (fract(g) - .25 - .5 * r) * vec2(1., 1.3); c += step(.90, r.x) * exp(-dot(q, q) * 90.) * mix(vec3(2.6, 1.25, .45), vec3(1.8, 1.5, 1.1), r.y) * uDusk * (.8 + .2 * sin(uTime * (1. + r.y * 2.) + r.x * 40.)); }
  return mix(s, mix(h * .96, c, m.y), m.x);
}
// 햇빛이 지나는 공기
vec3 air(vec3 c, vec3 p){
  vec3 d = p - cameraPosition; float L = length(d); if (uLinear > .5 || uSteps < 1. || uSunE.x < .2) return c;
  float M = min(L, 16.), j = ign(gl_FragCoord.xy + fract(uTime * 7.) * 37.), s = 0.; vec3 r = d / L; for (float i = 0.; i < uSteps; i++) s += sh1(cameraPosition + r * M * (i + j) / uSteps) * step((cameraPosition + r * M * (i + j) / uSteps).z, .0);
  vec2 h = mod(floor(gl_FragCoord.xy), 2.) - .5; s -= dFdx(s) * h.x; s -= dFdy(s) * h.y; s = clamp(s, 0., uSteps);
  float g = dot(r, uSunDir); return c + uSunE * (s / uSteps) * M * .0011 * (1. + .9 * g * g);
}`;
const V_STATIC = /* glsl */`
in vec2 lm; in vec4 vl; out vec3 vP; centroid out vec3 vN; out vec2 vU; centroid out vec2 vL; out vec4 vR; centroid out vec4 vC; uniform mat4 uMirror;
void main(){ vP = (modelMatrix * vec4(position, 1.)).xyz; vN = normal; vU = uv / 2048.; vL = lm; vC = vl; vR = uMirror * vec4(vP, 1.); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
const F_STATIC = COMMON + /* glsl */`
in vec3 vP; centroid in vec3 vN; in vec2 vU; centroid in vec2 vL; in vec4 vR; centroid in vec4 vC; out vec4 o;
uniform sampler2D uSkyMap, uSunMap, uLampMap, uAlb, uAlb2, uPlanar; uniform samplerCube uEnv; uniform vec3 uTint, uTint2, uBoxMin, uBoxMax, uEnvPos, uAnchor;
uniform float uHasTex, uRough, uF0, uJoint, uMetal, uEmit, uMixT, uSpan, uDetail, uBump, uEnvOn, uFloor, uCloth, uPulse, uEnvLod, uWarm, uMatte, uFill, uPlan; uniform sampler2D uWeave; uniform vec3 uWv, uSkyT, uSunT;
vec3 lmp(sampler2D t, float r){ return pow(texture(t, vL).rgb, vec3(2.2)) * r; }
void main(){
  vec3 V = cameraPosition - vP; float dist = length(V); V /= dist; vec3 N = normalize(vN); if (dot(N, V) < 0. && uLinear < .5) N = -N;
  vec3 an = abs(N); vec2 pl = an.y > .6 ? vP.xz : an.x > .6 ? vP.zy : vP.xy; vec3 alb = uTint;
  if (uPlan > 0.){ vec2 g = vP.xz / uPlan; vec3 t1 = texture(uAlb, g).rgb, t2 = texture(uAlb, vec2(g.x * .62 - g.y * .55, g.x * .55 + g.y * .62) + .37).rgb; alb = mix(t1, t2, smoothstep(.40, .60, texture(uNoise, vP.xz * .045).r)) * uTint * (.72 + .56 * texture(uNoise, vP.xz * .021).g); }
  else if (uHasTex > .5){ alb = texture(uAlb, vU).rgb * uTint; }
  if (uMixT > 0.){ float w = smoothstep(0., .22, uMixT * 1.5 - distance(vP, uAnchor) / uSpan - .12 + (texture(uNoise, pl * .30).r - .5) * .35); alb = mix(alb, texture(uAlb2, vU).rgb * uTint2, w); }
  vec3 n1 = texture(uNoise, pl * .47).rgb - .5, n2 = texture(uNoise, pl * 2.9).rgb - .5; float near = smoothstep(9., 1., dist);
  alb *= 1. + (n1.b * .10 + n2.b * .16 * near) * uDetail; vec3 wn = vec3(0.);
  if (uWv.x > 0.){ vec3 w = pow(an, vec3(5.)); w /= w.x + w.y + w.z; vec3 x = texture(uWeave, vP.zy / uWv.x).rgb, y = texture(uWeave, vP.xz / uWv.x).rgb, z = texture(uWeave, vP.xy / uWv.x).rgb; x.rg = x.rg * 2. - 1.; y.rg = y.rg * 2. - 1.; z.rg = z.rg * 2. - 1.; wn = (vec3(0., x.g, x.r) * w.x + vec3(y.r, 0., -y.g) * w.y + vec3(z.r, z.g, 0.) * w.z) * uWv.y; float l = x.b * w.x + y.b * w.y + z.b * w.z; alb *= mix(1., l / .72, uWv.z); }
  if (uJoint > .5){ vec2 m = abs(fract(vU + .5) - .5) * vec2(3.2, 1.6), fw = max(fwidth(vU) * vec2(3.2, 1.6), 1e-5), k = 1. - smoothstep(vec2(.001), vec2(.001) + fw * 1.2, m); k *= min(vec2(1.), .0032 / fw); alb *= 1. - .5 * max(k.x, k.y) * uJoint; }
  vec3 T = normalize(cross(an.y > .6 ? vec3(0, 0, 1) : vec3(0, 1, 0), N)), Bn = cross(N, T); vec3 Ns = normalize(N + (T * (n1.r + n2.r * .5) + Bn * (n1.g + n2.g * .5)) * .045 * uBump + wn);
  vec3 irr = lmp(uSkyMap, 6.) * uSky + lmp(uSunMap, 5.) * uBounce + (lmp(uLampMap, 10.).g + uFill * uDusk) * uLampC;
  if (vC.a > .99){ vec3 q = vC.rgb * vC.rgb * vec3(6., 5., 10.); irr = q.x * uSky * uSkyT + q.y * uBounce * uSunT + q.z * uLampC; } irr *= max(.35, 1. + 1.25 * dot(Ns - N, uDom));
  float ndl = max(dot(N, -uSunDir), 0.), S = 0.; if (ndl > 0. && uSunE.x > .02) S = shadow(vP + N * .02, uLinear > .5 ? 0. : ign(gl_FragCoord.xy));
  vec3 dir = uSunE * S; vec3 dif = alb * (irr + dir * ndl) * (1. - uMetal); float nv = max(dot(Ns, V), 1e-3);
  if (uCloth > .5) dif += alb * irr * pow(1. - nv, 3.) * .28;
  vec3 F0 = mix(vec3(uF0), alb, uMetal), F = F0 + (max(vec3(1. - uRough), F0) - F0) * pow(sat01(1. - nv), 5.), spec = vec3(0.);
  if (uEnvOn > .5){
    vec3 R = reflect(-V, Ns) + 1e-5, a = (uBoxMax - vP) / R, b = (uBoxMin - vP) / R, m = max(a, b); float t = max(min(min(m.x, m.y), m.z), .05); vec3 e = textureLod(uEnv, vP + R * t - uEnvPos, uRough * uEnvLod).rgb; float occ = sat01(dot(irr, vec3(.33)) * mix(1.6, 5., uDusk));
    if (uFloor > .5 && uLinear < .5 && vP.y < .03 && N.y > .9){
      vec2 q = vR.xy / vR.w + Ns.xz * .05; vec3 z = vec3(0.); float ws = 0., jj = ign(gl_FragCoord.xy + 17.);
      for (int i = 0; i < 5; i++){ float f = (float(i) + jj) / 5. - .5, w = exp(-f * f * 5.); z += textureLod(uPlanar, q + vec2(f * .006, f * .055), 1.9 + abs(f) * 2.2).rgb * w; ws += w; } e = z / ws; occ = 1.; F = min(F * 2.0, vec3(.6)); dif *= .84;
    }
    spec += e * F * occ * uMatte; vec3 H = normalize(V - uSunDir); float al = uRough * uRough + .01, nh = max(dot(Ns, H), 0.), dd = nh * nh * (al * al - 1.) + 1., D = al * al / (PI * dd * dd); spec += dir * PI * ndl * D * .25 / max(nv * ndl + .08, .08) * (F0 + (1. - F0) * pow(sat01(1. - dot(V, H)), 5.)) * .5;
  }
  vec3 c = dif + spec; if (uEmit > 0.) c = vec3(1., .84, .64) * uEmit * uWarm; c += uPulse * vec3(1., .93, .80) * (.10 + .5 * pow(1. - nv, 2.)) * mix(1.2, .5, uDusk); o = finish(air(c, vP));
}`;
const V_PLAIN = 'out vec3 vP, vN; void main(){ vP = (modelMatrix * vec4(position, 1.)).xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }';
const F_DOME = COMMON + 'in vec3 vP, vN; out vec4 o; void main(){ vec3 c = vista(normalize(vP - cameraPosition)); if (uLinear < .5){ float l = dot(c, vec3(.2126, .7152, .0722)); c = max(mix(vec3(l), c, mix(1.14, 1.05, uDusk)), 0.) * mix(.80, 1., uDusk); } o = finish(c); }';
const F_PANE = COMMON + /* glsl */`
in vec3 vP, vN; out vec4 o; uniform samplerCube uEnv; uniform vec3 uBoxMin, uBoxMax, uEnvPos;
void main(){ vec3 V = normalize(cameraPosition - vP), N = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(N, V) < 0.) N = -N; vec3 R = reflect(-V, N) + 1e-5, a = (uBoxMax - vP) / R, b = (uBoxMin - vP) / R, m = max(a, b); float t = max(min(min(m.x, m.y), m.z), .05); float F = .045 + .955 * pow(1. - max(dot(N, V), 0.), 5.); o = vec4(grade(textureLod(uEnv, vP + R * t - uEnvPos, mix(1.6, .6, uDusk)).rgb), min(F * mix(.30, 1.35, uDusk), .75)); }`;
const F_WATER = COMMON + /* glsl */`
in vec3 vP, vN; out vec4 o; uniform float uPool;
void main(){ vec3 V = cameraPosition - vP; float L = length(V); V /= L; float t = uTime; vec2 p = vP.xz; vec3 a = texture(uWaves, p / 7.3 + t * vec2(.010, .016)).rgb - .5, b = texture(uWaves, vec2(p.y, -p.x) / 3.1 + t * vec2(-.021, .017)).rgb - .5; vec2 s = a.rg * .16 + b.rg * .12;
  vec3 N = normalize(vec3(-s.x, 1., -s.y)); float F = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.); vec3 R = reflect(-V, N); R.y = abs(R.y) + .01; vec3 r = refract(-V, N, .752); vec2 f = p + r.xz / max(-r.y, .2) * 1.35;
  vec3 c1 = texture(uWaves, f / 2.3 + t * vec2(.030, .021)).rgb, c2 = texture(uWaves, vec2(-f.y, f.x) / 1.7 - t * vec2(.024, .031)).rgb; float ca = pow(max(1. - abs(c1.b - c2.b) * 2.2, 0.), 14.); vec2 g = abs(fract(f / .30) - .5); float gr = 1. - .16 * smoothstep(.47, .495, max(g.x, g.y)) * smoothstep(16., 4., L); vec3 tile = vec3(.46, .60, .60) * gr * exp(-vec3(.42, .085, .055) * (1.35 / max(-r.y, .25) * 1.6));
  float S = sh1(vP + vec3(0., .02, 0.)); vec3 body = tile * (uSky * 2.3 + uSunE * S * (.34 + ca * .85)) + uDusk * tile * vec3(.35, 1.45, 1.65) * (.55 + ca * .8); vec3 H = normalize(V - uSunDir); o = finish(mix(body, skyCol(normalize(R), 1.5), F) + uSunE * S * pow(max(dot(N, H), 0.), 1400.) * 26.); }`;
const F_FIRE = COMMON + /* glsl */`
in vec3 vP, vN; out vec4 o;
void main(){ float x = vP.x, y = (vP.y - .645) / .40, t = uTime; float w = (textureLod(uNoise, vec2(x * .22, y * .10 - t * .12), 2.).r - .5) * .22 * y; float n = textureLod(uNoise, vec2((x + w) * .62, y * .11 - t * .17), 1.5).r * .65 + textureLod(uNoise, vec2((x + w) * 1.35 + .3, y * .20 - t * .29), 1.5).g * .35;
  float h = .42 + .50 * (textureLod(uNoise, vec2(x * .30, t * .045), 2.).b - .5) * 2.; float f = smoothstep(.0, .34, h + (n - .5) * 1.5 * (.25 + y) - y) * smoothstep(2.0, 1.75, abs(x)) * smoothstep(-.01, .03, y); f *= mix(1., .72, y);
  vec3 c = mix(vec3(9., 2.2, .30), vec3(14., 8., 2.6), smoothstep(.55, .0, y)) * f; if (uLinear > .5) { o = vec4(c * .8, f); return; } o = vec4(grade(c), f * .95); }`;
// ───────── 식물: 스캔한 나무(잎은 실제 잎 사진을 붙인 네모 여러 장)
const WIND = `vec3 sway(vec3 p, float h){ float t = uTime; vec3 w = vec3(sin(t * .8 + p.z * .9 + p.x * .3) + .5 * sin(t * 1.9 + p.x * 1.7), .22 * sin(t * 1.3 + p.x * 1.1), sin(t * .63 + p.x * .8) * .6 + .4 * sin(t * 2.1 + p.y * 1.5)); return p + w * h * h * uWind * .0032; }`;
const V_STEM = `in vec4 sp, sn; in vec2 su; out vec3 vP, vN; out vec2 vT; uniform vec4 uRoot; uniform vec2 uRot; uniform float uTime, uWind, uScl, uDepthPass; uniform mat4 uVP; ${WIND}
void main(){ vec3 q = sp.xyz / uScl; vec3 p = vec3(q.x * uRot.x + q.z * uRot.y, q.y, q.z * uRot.x - q.x * uRot.y) * uRoot.w + uRoot.xyz; p = sway(p, q.y); vP = p; vN = vec3(sn.x * uRot.x + sn.z * uRot.y, sn.y, sn.z * uRot.x - sn.x * uRot.y); vT = su / 4096.; gl_Position = uDepthPass > .5 ? uVP * vec4(p, 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const V_LEAF = `in vec2 qd; in vec4 lc, lx, ly; out vec3 vP, vN; out vec2 vT; out float vO, vR; uniform vec4 uRoot, uBox[24]; uniform vec2 uRot; uniform vec3 uMid; uniform float uTime, uWind, uScl, uDepthPass, uFat; uniform mat4 uVP; ${WIND}
vec3 rot(vec3 q){ return vec3(q.x * uRot.x + q.z * uRot.y, q.y, q.z * uRot.x - q.x * uRot.y); }
void main(){ vec3 c = lc.xyz / uScl, X = lx.xyz * lx.w * .14 * uFat, Y = ly.xyz * ly.w * .14 * uFat; float id = floor(lc.w / 256.); vO = (lc.w - id * 256.) / 255.; vR = fract(c.x * 17.3 + c.z * 9.1 + c.y * 5.7); vec4 bx = uBox[int(id)];
  vec3 Fn = normalize(cross(lx.xyz, ly.xyz)); float fl = sin(uTime * (2. + vR * 2.) + vR * 40.) * .10 * uWind; vec3 q = c + X * qd.x + Y * qd.y + Fn * (fl * length(Y) * (qd.y + 1.) + (1. - qd.x * qd.x) * length(X) * -.12); vec3 cw = rot(c) * uRoot.w + uRoot.xyz, p = rot(q) * uRoot.w + uRoot.xyz; p += sway(cw, c.y) - cw;
  if (uDepthPass < .5) p = mix(cw, p, smoothstep(.25, .8, distance(cameraPosition, cw))); vP = p; vN = normalize(rot(Fn)); vec3 rad = normalize(rot(c - uMid) + vec3(0., .15, 0.)); vN = normalize(vN * sign(dot(vN, rad) + 1e-4) * .8 + rad * .75); vT = mix(bx.xy, bx.zw, qd * .5 + .5); gl_Position = uDepthPass > .5 ? uVP * vec4(p, 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const LEAFY = `uniform sampler2D uLeaf, uLeafA; float cut(vec2 t){ float a = texture(uLeafA, t).r; if (uLinear > .5) { if (a < .45) discard; return 1.; } a = (a - .42) / max(fwidth(a), .02) + .5; if (a < .12) discard; return clamp(a, 0., 1.); }`;
const F_LEAF = COMMON + LEAFY + `in vec3 vP, vN; in vec2 vT; in float vO, vR; out vec4 o; uniform vec4 uAmb; uniform vec3 uGreen;
void main(){ float al = cut(vT); vec3 V = normalize(cameraPosition - vP), N = normalize(vN), alb = pow(texture(uLeaf, vT).rgb, vec3(2.2)) * uGreen; alb *= mix(.72, 1.25, vR); float S = uSunE.x > .02 ? sh1(vP - uSunDir * .07) : 0., nl = dot(N, -uSunDir), oc = vO * vO;
  vec3 am = uSky * mix(vec3(1.35, 1.45, 1.25), vec3(3.1, 3.5, 3.9), .5 + .5 * N.y) * uAmb.x + uBounce * vec3(1.1, 1., .82) * uAmb.y + uLampC * uAmb.z * mix(1., 1.9 - 1.5 * smoothstep(.6, 3.2, vP.y), step(1.8, uAmb.x + uAmb.z * 2.)); float tr = pow(max(dot(V, uSunDir), 0.), 3.) * .8 + .28;
  vec3 c = alb * am * oc + uSunE * S * mix(.55, 1., vO) * (alb * max(nl * .75 + .20, 0.) + alb * vec3(1.05, 1.35, .42) * tr * .55); float nv = max(dot(N, V), 0.); vec3 H = normalize(V - uSunDir); c += (uSunE * S * pow(max(dot(N, H), 0.), 26.) * .055 + skyCol(normalize(reflect(-V, N) * vec3(1., .5, 1.) + vec3(0., .5, 0.)), 6.) * uAmb.x * .030 * oc) * (.5 + pow(1. - nv, 3.)); o = finish(c); o.a = al; }`;
const F_STEM = COMMON + `in vec3 vP, vN; in vec2 vT; out vec4 o; uniform sampler2D uBark; uniform vec4 uAmb; void main(){ vec3 N = normalize(vN), alb = pow(texture(uBark, vT).rgb, vec3(2.2)) * 1.15; float S = uSunE.x > .02 ? sh1(vP - uSunDir * .05) : 0.; vec3 am = uSky * mix(vec3(1.1, 1.05, .9), vec3(2.6, 2.8, 3.), .5 + .5 * N.y) * uAmb.x + uBounce * vec3(1., .92, .78) * uAmb.y + uLampC * uAmb.z; o = finish(alb * (am * .75 + uSunE * S * max(dot(N, -uSunDir), 0.))); }`;
const V_TUFT = `in vec4 sp, sn, io; in vec2 su, ir; out vec3 vP, vN; out vec2 vT; out float vO, vR; uniform float uTime, uWind; void main(){ vec3 q = sp.xyz / 60000.; vec3 r = vec3(q.x * ir.x + q.z * ir.y, q.y, q.z * ir.x - q.x * ir.y) * io.w; float h = r.y; r.xz += vec2(sin(uTime * 1.6 + io.x * 1.3 + io.z), cos(uTime * 1.2 + io.x * 2.)) * h * h * .35 * uWind; vP = r + io.xyz; vN = normalize(vec3(sn.x * .3, 1., sn.z * .3)); vT = su / 4096.; vO = clamp(h / .18, .25, 1.); vR = fract(io.x * 3.7 + io.z * 1.9); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
const F_TUFT = COMMON + `in vec3 vP, vN; in vec2 vT; in float vO, vR; out vec4 o; uniform sampler2D uLeaf; void main(){ vec3 alb = pow(texture(uLeaf, vT).rgb, vec3(2.2)) * mix(vec3(1.0, 1.1, .8), vec3(1.5, 1.35, .9), vR); float S = uSunE.x > .02 ? sh1(vP - uSunDir * .05) : 0.; o = finish(alb * (uSky * vec3(2.9, 3.2, 3.3) * vO + uSunE * S * .62 * vO)); }`;

// ───────── 방: 이름 · 상자 · 반사를 찍는 자리 · 함께 보이는 방 · 처음 서는 자리
export const ROOMS = {
  L: { n: '거실', box: [-7, 0, -11.1, 7, 6.4, 0], env: [.4, 2.1, -4.6], see: 'LKBHX', at: [2.9, -1.35, -10, 5], tall: [4.2, -1.9, -27, 7], panT: [[4.3, -1.9, -29, 7], [-3.4, -1.9, 24, 7]], pan: [[3.3, -1.4, -13, 5], [-3.4, -1.5, 15, 5]] },
  K: { n: '주방', box: [-19, 0, -9, -7.1, 3.1, 0], env: [-10.2, 1.5, -3.7], see: 'KLX', at: [-8.1, -1.15, -58, -3], tall: [-8.3, -3.4, -66, -2], panT: [[-8.2, -3.3, -62, -2], [-9.6, -3.8, -78, -2]], pan: [[-8.0, -1.2, -56, -3], [-9.2, -4.0, -72, -3]] },
  B: { n: '침실', box: [7.2, 0, -8, 16, 3.1, 0], env: [13.4, 1.5, -2.6], see: 'BWLX', at: [8.5, -1.0, 40, -3], tall: [14.9, -1.5, -30, -3], panT: [[14.9, -1.5, -32, -3], [12.4, -1.2, -7, -3]], pan: [[8.5, -1.0, 38, -3], [13.6, -1.1, -14, -3]] },
  W: { n: '욕실', box: [16.2, 0, -8, 23, 3.1, 0], env: [19.6, 1.5, -5], see: 'WBX', at: [16.95, -1.1, 38, -4], tall: [17.3, -3.0, 16, -4], panT: [[17.3, -3.4, 10, -4], [17.2, -1.5, 30, -4]], pan: [[16.9, -1.1, 36, -4], [17.3, -4.6, 20, -4]] },
  H: { n: '로비', box: [-7, 0, -20.6, 7, 4.5, -11.4], env: [0, 1.9, -13.6], see: 'HLX', at: [0, -12.4, 0, 3], tall: [0, -12.2, 0, 5], panT: [[-.9, -12.2, 5, 5], [.9, -12.7, -5, 5]], pan: [[-1.7, -12.3, 8, 3], [1.7, -12.5, -8, 3]] },
};
// ───────── 바꿔 입힐 수 있는 자리: 재질 이름 · 처음 색 · 점을 찍을 자리
export const PARTS = {
  art: { r: 'L', n: '아트월', m: ['art'], c: 'WM105', a: [0, 2.6, -10.75], s: 7 }, floor: { r: 'L', n: '바닥', m: ['floor'], c: 'CC102', a: [-1.8, 0, -1.6], s: 14 }, ctab: { r: 'L', n: '테이블', m: ['ctab'], c: 'CM104', a: [-.4, .36, -5.8], s: 2.6 }, stair: { r: 'L', n: '계단', m: ['stair'], c: 'CC102', a: [6.2, 1.55, -6.4], s: 6 },
  island: { r: 'K', n: '아일랜드', m: ['island'], c: 'CM104', a: [-11.0, .93, -5.7], s: 4 }, splash: { r: 'K', n: '주방 벽', m: ['splash'], c: 'WM101', a: [-12.6, 2.2, -8.95], s: 6 }, dtab: { r: 'K', n: '식탁', m: ['dtab'], c: 'WM101', a: [-12.4, .76, -2.3], s: 3.4 }, kfloor: { r: 'K', n: '바닥', same: 'floor', a: [-9.6, 0, -4.2] },
  head: { r: 'B', n: '침대 벽', m: ['head'], c: 'ST107', a: [12.6, 1.9, -7.86], s: 6.5 }, bwood: { r: 'B', n: '바닥', m: ['bwood'], c: 'OAK', a: [13.2, 0, -2.2], s: 9 },
  bwall: { r: 'W', n: '욕실 벽', m: ['bwall'], c: 'ST112', a: [21.0, 1.9, -7.98], s: 8 }, van: { r: 'W', n: '세면대', m: ['van'], c: 'CM104', a: [18.9, .80, -7.36], s: 5 }, bfloor: { r: 'W', n: '바닥', m: ['bfloor'], c: 'CC102', a: [18.6, 0, -4.9], s: 8 },
  lwall: { r: 'H', n: '뒷벽', m: ['lwall'], c: 'CM104', a: [-2.6, 3.1, -20.4], s: 7 }, desk: { r: 'H', n: '리셉션', m: ['desk'], c: 'WM105', a: [0, .72, -17.35], s: 4 }, lfloor: { r: 'H', n: '바닥', m: ['lfloor'], c: 'ST104', a: [0, 0, -14.8], s: 11 }, col: { r: 'H', n: '기둥', m: ['col'], c: 'ST105', a: [4.75, 1.8, -13.55], s: 6 },
};
const TREES = [[-6.0, 9.75, .56, .50, 1.9, 1, 'L', [.30, .34, .42]], [-9.6, -2.3, .40, .82, .4, 1, 'X', [1, .5, .62]], [9.8, -2.3, .40, .78, 2.6, 1, 'X', [1, .5, .62]], [-18.3, 5.6, .38, .33, 1.5, .8, 'K', [.42, .50, .42]], [22.35, 1.0, .36, .33, 1.6, .8, 'W', [.60, .50, .38]], [-10.6, 13.6, -.05, 1.0, 5, .7, 'X', [.85, .4, .48]], [10.6, 14.2, -.05, 1.0, 6.2, .7, 'X', [.85, .4, .48]], [-10.2, 18.2, -.05, .85, 7, .6, 'X', [.85, .4, .48]], [10.2, 18.4, -.05, .9, 8.4, .6, 'X', [.85, .4, .48]], [-17.2, -9.2, -.06, 1.3, 9, .8, 'X', [1, .4, .42]], [17.6, -10.0, -.06, 1.35, 10.4, .8, 'X', [1, .4, .42]], [-23.4, -5.6, -.06, 1.15, 3.3, .7, 'X', [1, .4, .42]], [24.2, -7.2, -.06, 1.2, 4.4, .7, 'X', [1, .4, .42]], [-6.2, 12.5, .5, .44, 11.2, .9, 'H', [.40, .34, .50]], [6.2, 12.5, .5, .44, 12.6, .9, 'H', [.40, .34, .50]]];

export async function createHouse({ renderer, reduceMotion = false }) {
  const coarse = matchMedia('(pointer:coarse)').matches, maxTex = renderer.capabilities.maxTextureSize, aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const hi = !coarse && maxTex >= 8192;
  const Q = { dpr: Math.min(window.devicePixelRatio || 1, coarse ? 2 : 1.75), steps: coarse ? 6 : 10, shadow: coarse || maxTex < 8192 ? 2048 : 4096, planar: coarse ? 448 : 720, env: coarse ? 128 : 256 };
  // ── 읽기
  const tl = new THREE.TextureLoader(), cache = new Map();
  const tex = (url, o = {}) => tl.loadAsync(url + VER).then((t) => { t.colorSpace = o.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = o.wrap || THREE.ClampToEdgeWrapping; if (o.wrapS) t.wrapS = o.wrapS; t.generateMipmaps = o.mip !== false; t.minFilter = o.mip === false ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; t.anisotropy = o.mip === false ? 1 : aniso; return t; });
  const stone = (c) => { if (!cache.has(c)) cache.set(c, tex(HALL + c + '.webp', { srgb: true, wrap: THREE.MirroredRepeatWrapping })); return cache.get(c); };
  const unpack = (buf) => { const n = new DataView(buf).getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), T = { f: Float32Array, H: Uint16Array, h: Int16Array, b: Int8Array, B: Uint8Array, I: Uint32Array }, a = {}; for (const k in meta.b) { const [off, len, t] = meta.b[k]; a[k] = new T[t](buf, 4 + n + off, len); } return { meta, a }; };
  const get = (u, gz) => fetch(u + VER).then((r) => { if (!r.ok) throw new Error(u); return gz ? new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : r.arrayBuffer(); }).then(unpack);
  const need = [...new Set(Object.values(PARTS).filter((p) => p.c).map((p) => p.c).concat('OAK'))];
  const RP = { wrap: THREE.RepeatWrapping }, WS = { wrap: THREE.RepeatWrapping, srgb: true }, lm = hi ? '-4k.webp' : '.webp';
  const [house, garden, skyMap, sunMap, lampMap, noise, skyD, skyE, isle, isleA, waves, boucle, linenT, leatherT, lawnT, gravelT, leafT, leafTA, leafS, leafSA, bark, tuftT, ...st] = await Promise.all([get(DIR + 'house.bin', true), get(DIR + 'garden.bin', true), ...['sky', 'sun', 'lamp'].map((n) => tex(DIR + n + lm, { mip: false })), tex(HALL + 'noise.webp', RP), ...['sky-day', 'sky-eve'].map((n) => tex(DIR + n + '.webp', { wrapS: THREE.RepeatWrapping })), ...['isle', 'isle-a'].map((n) => tex(DIR + n + '.webp', { mip: false })), ...['waves', 'cloth-boucle', 'cloth-linen', 'cloth-leather'].map((n) => tex(DIR + n + '.webp', RP)), ...['lawn', 'gravel'].map((n) => tex(DIR + n + '.webp', WS)), ...['leaf-t', 'leaf-t-a', 'leaf-s', 'leaf-s-a', 'bark', 'tuft'].map((n) => tex(DIR + n + '.webp', RP)), ...need.map(stone)]);
  const ST = Object.fromEntries(need.map((c, i) => [c, st[i]]));

  const mkShadow = (w, h) => { const rt = new THREE.WebGLRenderTarget(w, h, { depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); Object.assign(rt.depthTexture, { compareFunction: THREE.LessEqualCompare, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); return rt; };
  const sunRT = mkShadow(Q.shadow, Q.shadow), leafRT = mkShadow(1024, 1024), planarRT = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true; const blackCube = new THREE.WebGLCubeRenderTarget(4);
  const val = (v) => ({ value: v });
  const U = { uSunDir: val(new THREE.Vector3()), uSunE: val(new THREE.Vector3()), uSky: val(new THREE.Vector3(1, 1, 1)), uLampC: val(new THREE.Vector3()), uSunM: val(new THREE.Matrix4()), uLeafM: val(new THREE.Matrix4()), uShadow: val(sunRT.depthTexture), uLeafS: val(leafRT.depthTexture), uNoise: val(noise), uSkyD: val(skyD), uSkyE: val(skyE), uIsle: val(isle), uIsleA: val(isleA), uWaves: val(waves), uPix: val(.001), uDom: val(new THREE.Vector3(0, .35, .94)), uTime: val(0), uLinear: val(0), uSteps: val(Q.steps), uExposure: val(.5), uBounce: val(1), uWind: val(reduceMotion ? 0 : 1), uDusk: val(0), uRes: val(new THREE.Vector2(1, 1)), uSkyMap: val(skyMap), uSunMap: val(sunMap), uLampMap: val(lampMap), uPlanar: val(planarRT.texture), uMirror: val(new THREE.Matrix4()), uEnvOn: val(0), uEnvLod: val(Math.log2(Q.env) - .5), uWarm: val(1), uVP: val(new THREE.Matrix4()), uDepthPass: val(0) };
  const scene = new THREE.Scene(), G3 = THREE.GLSL3, RM = {}, mats = {}, groups = {};
  // 재질: [사진, 거칠기, 반사율, 줄눈, 잔무늬, 색, 금속, 빛]
  const F = { fabric: [.74, .70, .64], linen: [.86, .845, .81], taupe: [.40, .35, .30], sage: [.36, .38, .33], rug: [.62, .575, .51], curtain: [.84, .82, .78] };
  const M0 = { oak: [ST.OAK, .5, .04, 0, .35], wood: [ST.OAK, .5, .04, 0, .35], plaster: [null, .92, .03, 0, .45, [.80, .785, .755]], white: [null, .28, .045, 0, 0, [.86, .855, .84]], black: [null, .08, .05, 0, 0, [.012, .012, .014]], char: [null, .5, .04, 0, 0, [.05, .048, .045]], leather: [null, .5, .045, 0, .7, [.33, .19, .11]], pot: [null, .8, .03, 0, 1, [.62, .59, .54]], soil: [null, 1, .02, 0, 1, [.09, .07, .055]], lawn: [lawnT, 1, .02, 0, .4, [.92, .80, .92]], gravel: [gravelT, 1, .02, 0, .4, [1.1, 1.08, 1.02]], hill: [lawnT, 1, .02, 0, .6, [.70, .62, .66]], soilbed: [null, 1, .02, 0, 1, [.10, .08, .06]], lemon: [null, .42, .045, 0, .3, [.78, .56, .06]], coffee: [null, .1, .045, 0, 0, [.05, .025, .012]], shade: [null, .95, .02, 0, 0, [.86, .84, .79]], book: [null, .8, .03, 0, 0, [.55, .45, .36]], green: [null, .6, .04, 0, 0, [.14, .20, .08]], sign: [null, .34, .5, 0, 0, [.80, .70, .55], .55], bronze: [null, .46, .5, 0, .1, [.115, .092, .072], 1], steel: [null, .30, .5, 0, .1, [.55, .55, .56], .7], mirror: [null, 0, .9, 0, 0, [.92, .92, .92], 1], glow: [null, 1, 0, 0, 0, [1, 1, 1], 0, 5], water: [null, .02, .03, 0, 0, [.62, .80, .80]], terr: [ST.CC102, .6, .03, 1, .8, [.50, .485, .46]] }; for (const c of ['WM105', 'WM101', 'ST107', 'CC102', 'ST104', 'ST112', 'CM104']) M0['sl' + c] = [ST[c], .34, .045, 0, .4, c === 'CM104' ? [.62, .62, .62] : [1, 1, 1]];
  const WV = { linen: [boucle, .42, .42, .75], fabric: [linenT, .30, .34, .55], taupe: [linenT, .26, .34, .60], sage: [linenT, .30, .40, .65], rug: [boucle, .36, .34, .80], curtain: [linenT, .34, .22, .35], leather: [leatherT, .46, .22, .35] };
  WV.shade = [linenT, .16, .22, .5]; const COT = [linenT, .22, .16, .30];
  const PLAN = { lawn: 2.3, hill: 3.1, gravel: 1.25 }, VT = house.meta.vt || {};
  const PM = {}; for (const [k, p] of Object.entries(PARTS)) if (p.m) p.m.forEach((m) => { PM[m] = k; });
  const FL = new Set(['floor', 'lfloor', 'bfloor', 'bwood']), PU = {};
  for (const [k, p] of Object.entries(PARTS)) if (p.m) PU[k] = { uAlb: val(ST[p.c]), uAlb2: val(ST[p.c]), uTint: val(tintOf(p.c)), uTint2: val(tintOf(p.c)), uMixT: val(0), uAnchor: val(new THREE.Vector3(...p.a)), uSpan: val(p.s), uPulse: val(0) };
  function tintOf(c) { const k = c === 'CM104' ? .62 : 1; return new THREE.Vector3(k, k, k); }
  const ZU = { uMixT: val(0), uAlb2: val(black), uTint2: val(new THREE.Vector3(1, 1, 1)), uAnchor: val(new THREE.Vector3()), uSpan: val(1), uPulse: val(0) };
  for (const r of 'LKBWHX') { const R = ROOMS[r] || ROOMS.L, b = R.box; RM[r] = ROOMS[r] ? { rt: new THREE.WebGLCubeRenderTarget(Q.env, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }), u: { uEnv: val(null), uBoxMin: val(new THREE.Vector3(b[0], b[1], b[2])), uBoxMax: val(new THREE.Vector3(b[3], b[4], b[5])), uEnvPos: val(new THREE.Vector3(...R.env)) } } : { u: RM.L.u }; if (RM[r].rt) RM[r].u.uEnv.value = RM[r].rt.texture; }
  const smat = (r, name) => {
    const k = PM[name], [t, ro, f0, jo, de, ti, me, em] = k ? [null, FL.has(name) ? .27 : /^(art|lwall|head|bwall|splash|col|desk)$/.test(name) ? .5 : .36, .045, name === 'bwood' ? 0 : /floor|wall|art|splash|head/.test(name) ? 1 : 0, .5] : F[name] ? [null, .95, .025, 0, .6, F[name]] : M0[name] || [null, .7, .04, 0, 0, [.5, .5, .5]];
    const wv = name === 'linen' && (r === 'B' || r === 'W') ? COT : WV[name];
    return new THREE.ShaderMaterial({ glslVersion: G3, vertexShader: V_STATIC, fragmentShader: F_STATIC, side: THREE.DoubleSide, uniforms: { ...U, ...RM[r].u, ...ZU, uAlb: val(t || black), uTint: val(new THREE.Vector3(...(ti || [1, 1, 1]))), ...(k ? PU[k] : {}), uHasTex: val(t || k ? 1 : 0), uRough: val(ro), uF0: val(f0), uJoint: val(jo), uDetail: val(de), uBump: val(/^(water|mirror|black|white)$/.test(name) ? 0 : FL.has(name) || name === 'terr' ? .7 : name === 'plaster' ? .3 : .08), uMetal: val(me || 0), uEmit: val(em || 0), uFloor: val(FL.has(name) ? 1 : 0), uCloth: val(F[name] ? 1 : 0), uMatte: val(/^(art|lwall|head|bwall|splash|col|desk)$/.test(name) || name.startsWith('sl') ? .42 : F[name] ? .15 : name === 'bronze' ? .75 : 1), uFill: val(name === 'curtain' ? .17 : name === 'shade' ? 1.5 : 0), uPlan: val(PLAN[name] || 0), uWeave: val(wv ? wv[0] : black), uWv: val(new THREE.Vector3(...(wv ? wv.slice(1) : [0, 0, 0]))), uSkyT: val(new THREE.Vector3(...((VT[r] || VT.L || [[1, 1, 1]])[0]))), uSunT: val(new THREE.Vector3(...((VT[r] || VT.L || [0, [1, 1, 1]])[1]))) } });
  };
  const CPU = {};      // 누른 자리를 찾을 때 쓴다
  for (const r in house.meta.r) {
    const a = house.a, g = new THREE.BufferGeometry(), list = []; g.setAttribute('position', new THREE.BufferAttribute(a[r + 'p'], 3)); g.setAttribute('normal', new THREE.BufferAttribute(a[r + 'n'], 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(a[r + 'u'], 2)); g.setAttribute('lm', new THREE.BufferAttribute(a[r + 'l'], 2, true)); g.setAttribute('vl', new THREE.BufferAttribute(a[r + 'v'], 4, true)); g.setIndex(new THREE.BufferAttribute(a[r + 'i'], 1));
    house.meta.r[r].forEach(([name, s, c], i) => { g.addGroup(s, c, i); const m = smat(r, name); list.push(m); mats[r + name] = m; }); const mesh = new THREE.Mesh(g, list); mesh.scale.setScalar(.001); mesh.updateMatrixWorld(); scene.add(mesh); groups[r] = [mesh]; CPU[r] = { p: a[r + 'p'], i: a[r + 'i'], g: house.meta.r[r] };
  }
  { const pos = new THREE.BufferAttribute(house.a.gp, 3); house.meta.g.forEach(([k, s, c]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', pos); g.setDrawRange(s, c); const r = 'LKBWH'[k], m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: G3, vertexShader: V_PLAIN, fragmentShader: F_PANE, side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { ...U, ...RM[r].u } })); m.scale.setScalar(.001); m.frustumCulled = false; m.renderOrder = 3; m.userData.pane = 1; scene.add(m); groups[r].push(m); }); }
  const plain = (geo, f, o = {}) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ glslVersion: G3, vertexShader: V_PLAIN, fragmentShader: f, uniforms: { ...U, uPool: val(1) }, side: THREE.DoubleSide, ...o })); m.frustumCulled = false; scene.add(m); return m; };
  const dome = plain(new THREE.SphereGeometry(70, 32, 20), F_DOME, { side: THREE.BackSide, depthWrite: false }); dome.renderOrder = -1; const pg = new THREE.PlaneGeometry(14, 7.2); pg.rotateX(-Math.PI / 2); const pool = plain(pg, F_WATER); pool.position.set(0, -.072, 7.8); groups.X.push(pool);
  const fire = plain(new THREE.PlaneGeometry(4.0, .42), F_FIRE, { transparent: true, depthWrite: false }); fire.position.set(0, .85, -10.87); fire.renderOrder = 2; groups.L.push(fire);
  // 나무 · 관목 · 풀. 잎은 순서를 섞어 두어 앞에서부터 일부만 그려도 고르게 성기다
  const dep = [], dScene = new THREE.Scene(), lScene = new THREE.Scene(), plants = [], V = garden.meta.v, GA = garden.a, DF = 'precision mediump float; out vec4 o; void main(){ o = vec4(1.); }', DL = `precision mediump float; in vec2 vT; out vec4 o; uniform sampler2D uLeafA; void main(){ if (texture(uLeafA, vT).r < .45) discard; o = vec4(1.); }`, dU = { ...U, uDepthPass: val(1) }, dm = (v, u, f = DF) => new THREE.ShaderMaterial({ glslVersion: G3, vertexShader: v, fragmentShader: f, side: THREE.DoubleSide, uniforms: u, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2.2, polygonOffsetUnits: 6 });
  const quad = new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2), nopos = new THREE.BufferAttribute(new Float32Array(3), 3), lots = coarse ? .36 : 1;
  const stemGeo = (k) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', nopos); g.setAttribute('sp', new THREE.BufferAttribute(GA[k + 'p'], 4)); g.setAttribute('sn', new THREE.BufferAttribute(GA[k + 'n'], 4, true)); g.setAttribute('su', new THREE.BufferAttribute(GA[k + 'u'], 2)); g.setIndex(new THREE.BufferAttribute(GA[k + 'i'], 1)); return g; };
  const leafAt = (c, x, y) => [new THREE.InstancedBufferAttribute(c, 4), new THREE.InstancedBufferAttribute(x, 4, true), new THREE.InstancedBufferAttribute(y, 4, true)];
  const leafGeo = (A, n) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', nopos); g.setAttribute('qd', quad); g.setIndex([0, 1, 2, 2, 1, 3]); ['lc', 'lx', 'ly'].forEach((k, i) => g.setAttribute(k, A[i])); g.instanceCount = n; return g; };
  const boxes = (k) => { const b = V[k].box.map((q) => new THREE.Vector4(...q)); while (b.length < 24) b.push(new THREE.Vector4()); return b; }, KIT = { t: { stem: stemGeo('t'), leaf: leafAt(GA.tc, GA.tx, GA.ty), box: boxes('t'), n: V.t.n, tx: [leafT, leafTA], mid: [0, 2.9, 0], gr: [.86, .88, .78] } };
  function plant(kit, root, rot, amb, frac, sphere, r, cast) {
    const n = Math.round(kit.n * frac), u = { ...U, uRoot: val(new THREE.Vector4(...root)), uRot: val(new THREE.Vector2(Math.cos(rot), Math.sin(rot))), uScl: val(7000), uMid: val(new THREE.Vector3(...kit.mid)), uBox: val(kit.box), uFat: val(Math.min(1.7, 1 / Math.sqrt(frac))), uAmb: val(new THREE.Vector4(...amb, 0)), uLeaf: val(kit.tx[0]), uLeafA: val(kit.tx[1]), uBark: val(bark), uGreen: val(new THREE.Vector3(...kit.gr)) }, lg = leafGeo(kit.leaf, n), mk = (v, f, o = {}) => new THREE.ShaderMaterial({ glslVersion: G3, vertexShader: v, fragmentShader: f, side: THREE.DoubleSide, uniforms: u, ...o }), ms = [new THREE.Mesh(lg, mk(V_LEAF, F_LEAF, { alphaToCoverage: true }))]; if (kit.stem) ms.push(new THREE.Mesh(kit.stem, mk(V_STEM, F_STEM)));
    for (const m of ms) { m.userData.plant = 1; m.frustumCulled = false; m.userData.ball = sphere; plants.push(m); scene.add(m); groups[r].push(m); }
    if (cast) { const du = { ...u, uDepthPass: val(1), uVP: cast === 1 ? U.uLeafM : U.uSunM, uWind: cast === 1 ? U.uWind : val(0) }; const a = new THREE.Mesh(lg, dm(V_LEAF, du, DL)); a.frustumCulled = false; (cast === 1 ? lScene : dScene).add(a); if (kit.stem) { const b = new THREE.Mesh(kit.stem, dm(V_STEM, du)); b.frustumCulled = false; (cast === 1 ? lScene : dScene).add(b); } }
  }
  TREES.forEach(([x, y, z, sc, k, frac, r, amb], i) => plant(KIT.t, [x, z, -y, sc], k, amb, Math.max(.12, frac * lots), new THREE.Sphere(new THREE.Vector3(x, z + 2.5 * sc, -y), 2.9 * sc), r, i === 1 || i === 2 ? 1 : r === 'X' ? 2 : 0));
  // 관목: 잔디 끝의 낮은 울타리. 여러 그루를 몇 덩어리로 합쳐 그린다
  { let sd = 5; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), P = []; for (let x = -27; x < 31.5; x += .62 + rnd() * .5) { const pool = Math.abs(x) < 8.6, zz = pool ? 13.0 + rnd() * .9 : 14.7 + rnd() * 1.5; P.push([x, pool ? -1.62 - rnd() * .25 : -.74 - rnd() * .46, zz, .72 + rnd() * .42, rnd() * 6.283, 'abc'[Math.floor(rnd() * 2.6)]]); if (!pool && rnd() > .45) P.push([x + rnd(), -.42, 13.9 + rnd() * .5, .42 + rnd() * .25, rnd() * 6.283, 'c']); }
    for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) P.push([sx * (7.6 + rnd() * 1.1), -.62 - rnd() * .2, 12.3 + k * .42, .55 + rnd() * .3, rnd() * 6.283, 'bc'[k % 2]]);
    for (const [x, z] of [[-16.4, 8.9], [-18.1, 9.7], [16.9, 9.6], [18.5, 10.5], [-23.0, 5.1], [-24.2, 6.2], [24.9, 6.8], [23.5, 7.8], [-13.4, -10.2], [-13.0, -15.9], [13.0, -11.0], [13.1, -16.4], [-13.1, -20.1], [13.0, -20.0]]) for (let k = 0; k < 3; k++) P.push([x + (rnd() - .5) * 1.5, -.10, z + (rnd() - .5) * 1.5, .36 + rnd() * .34, rnd() * 6.283, 'bc'[k % 2]]);
    for (const x of [-9.6, 9.8]) for (let k = 0; k < 7; k++) P.push([x + (rnd() - .5) * 1.15, .40, 2.3 + (rnd() - .5) * 1.05, .22 + rnd() * .16, rnd() * 6.283, 'c']);
    const cl = {}; for (const q of P) { const key = q[2] < -8 ? 'N' + (q[0] < 0 ? 0 : 1) : 'S' + Math.max(0, Math.min(3, Math.floor((q[0] + 28) / 15))); (cl[key] = cl[key] || []).push(q); }
    for (const key in cl) { const Lst = cl[key], ox = Lst.reduce((a, q) => a + q[0], 0) / Lst.length, oz = Lst.reduce((a, q) => a + q[2], 0) / Lst.length, S = 2000, cnt = Lst.map((q) => Math.round(V[q[5]].n * (coarse ? .24 : .85))), N = cnt.reduce((a, b) => a + b, 0), c = new Int16Array(N * 4), X = new Int8Array(N * 4), Y = new Int8Array(N * 4), bx = [], of = {}; for (const k of 'abc') { of[k] = bx.length; V[k].box.forEach((q) => bx.push(new THREE.Vector4(...q))); } let o = 0; const fat = coarse ? 1.8 : 1.32;
      Lst.forEach(([x, y, z, sc, a, k], j) => { const C = Math.cos(a), Sn = Math.sin(a), A = GA[k + 'c'], B = GA[k + 'x'], D = GA[k + 'y']; for (let i = 0; i < cnt[j]; i++, o++) { const px = A[i * 4] / 7000 * sc, py = A[i * 4 + 1] / 7000 * sc, pz = A[i * 4 + 2] / 7000 * sc; c[o * 4] = (px * C + pz * Sn + x - ox) * S; c[o * 4 + 1] = (py + y) * S; c[o * 4 + 2] = (pz * C - px * Sn + z - oz) * S; const w = A[i * 4 + 3], id = w >> 8; c[o * 4 + 3] = ((id + of[k]) % 24) * 256 + (w & 255); for (const [Q, R] of [[B, X], [D, Y]]) { R[o * 4] = Q[i * 4] * C + Q[i * 4 + 2] * Sn; R[o * 4 + 1] = Q[i * 4 + 1]; R[o * 4 + 2] = Q[i * 4 + 2] * C - Q[i * 4] * Sn; R[o * 4 + 3] = Math.min(127, Q[i * 4 + 3] * sc * fat); } } });
      const kit = { leaf: leafAt(c, X, Y), box: bx.concat(Array(Math.max(0, 24 - bx.length)).fill(new THREE.Vector4())).slice(0, 24), n: N, tx: [leafS, leafSA], mid: [0, -1.5, 0], gr: [.44, .60, .50] }, u0 = plants.length; plant(kit, [ox, 0, oz, 1], 0, [1, .4, .06], 1, new THREE.Sphere(new THREE.Vector3(ox, 0, oz), 9.5), 'X', 2); for (let i = u0; i < plants.length; i++) plants[i].material.uniforms.uScl.value = S; dScene.children[dScene.children.length - 1].material.uniforms.uScl = val(S); } }
  // 풀 포기: 잔디 가장자리 · 나무 밑 · 관목 앞
  { let sd = 9; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), P = [], n = coarse ? .35 : 1; const PT = [[], [], []], put = (x, y, z, s, k) => { if (rnd() < n) PT[k].push([x, y, z, s]); }; for (let x = -26; x < 30; x += .16) { if (Math.abs(x) > 7.6 && x > -21 && x < 25) { put(x, -.05, 3.74 + rnd() * .10, .30 + rnd() * .35, 2); } if (Math.abs(x) > 7.7) for (let q = 0; q < 3; q++) put(x + rnd() * .15, -.09, 13.6 + rnd() * 1.0, .9 + rnd() * 1.1, 2); } for (const t of TREES) if (t[6] === 'X' && t[2] < 0) for (let k = 0; k < 26; k++) { const a = rnd() * 6.283, q = .16 + rnd() * .75; put(t[0] + Math.cos(a) * q, -.06, -t[1] + Math.sin(a) * q, .5 + rnd() * .7, 2); }
    ['g', 'h', 'j'].forEach((k, j) => { const L = PT[j], g0 = stemGeo(k), g = new THREE.InstancedBufferGeometry(); for (const a of ['position', 'sp', 'sn', 'su']) g.setAttribute(a, g0.getAttribute(a)); g.setIndex(g0.index); g.instanceCount = L.length; g.setAttribute('io', new THREE.InstancedBufferAttribute(new Float32Array(L.flat()), 4)); g.setAttribute('ir', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(() => { const a = rnd() * 6.283; return [Math.cos(a), Math.sin(a)]; })), 2)); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: G3, vertexShader: V_TUFT, fragmentShader: F_TUFT, side: THREE.DoubleSide, uniforms: { ...U, uLeaf: val(tuftT) } })); m.frustumCulled = false; m.userData.plant = 1; plants.push(m); scene.add(m); groups.X.push(m); }); }
  // 해가 보는 장면: 빛을 내는 것과 유리는 뺀다
  for (const r in house.meta.r) { const src = groups[r][0].geometry, idx = house.a[r + 'i'], skip = house.meta.r[r].filter(([n]) => /^(glow|lawn|gravel|water|hill)$/.test(n)), T = idx.constructor, keep = []; for (const [n, s, c] of house.meta.r[r]) if (!skip.some((q) => q[0] === n)) for (let i = s; i < s + c; i++) keep.push(idx[i]); const g = new THREE.BufferGeometry(); g.setAttribute('position', src.getAttribute('position')); g.setIndex(new THREE.BufferAttribute(new T(keep), 1)); const m = new THREE.Mesh(g, dm('uniform mat4 uVP; void main(){ gl_Position = uVP * modelMatrix * vec4(position, 1.); }', { ...dU, uVP: U.uSunM })); m.scale.setScalar(.001); m.updateMatrixWorld(); m.frustumCulled = false; dScene.add(m); }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-19.3, 3.55, 1.4, 23.3, 3.55, 1.4, 23.3, 3.55, -9.3, -19.3, 3.55, -9.3, -7.3, 6.8, 1.7, 10.2, 6.8, 1.7, 10.2, 6.8, -11.4, -7.3, 6.8, -11.4, -7.3, 4.95, -11.2, 7.3, 4.95, -11.2, 7.3, 4.95, -21, -7.3, 4.95, -21]), 3)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11]); const cut = new THREE.Mesh(g, dm('uniform mat4 uVP; void main(){ gl_Position = uVP * vec4(position, 1.); }', { ...dU, uVP: U.uSunM })); cut.frustumCulled = false; /* 거실 위는 뚫려 있어야 하므로 날개 지붕은 거실 자리를 비운다 */ g.setIndex([4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11]); dScene.add(cut); }
  const dummy = new THREE.Camera();
  // ── 해
  const SUN = new THREE.Vector3(.52, -.60, -.62).normalize(), vA = new THREE.Vector3(), vB = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0); U.uSunDir.value.copy(SUN);
  function fit(M, x0, x1, y0, y1, z0, z1) { const P = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) P.push(new THREE.Vector3(x, y, z)); vA.crossVectors(SUN, up).normalize(); vB.crossVectors(vA, SUN).normalize(); const r = [vA, vB, SUN].map((v) => { const d = P.map((p) => p.dot(v)); return [Math.min(...d), Math.max(...d)]; }), row = (v, [a, b]) => [v.x * 2 / (b - a), v.y * 2 / (b - a), v.z * 2 / (b - a), -(a + b) / (b - a)]; M.set(...row(vA, r[0]), ...row(vB, r[1]), ...row(SUN, r[2]), 0, 0, 0, 1); }
  fit(U.uSunM.value, -19.6, 23.6, 0, 6.8, -20.9, 3.4); fit(U.uLeafM.value, -13.2, 13.2, 0, 5.2, -1.5, 5.0);
  const target = (rt, s) => { renderer.setRenderTarget(rt); renderer.clear(); renderer.render(s, dummy); renderer.setRenderTarget(null); };

  // ── 카메라 · 걷기
  const cam = new THREE.PerspectiveCamera(50, 1, .06, 120), vcam = new THREE.PerspectiveCamera(); let W = 1, H = 1, aspect = 1, padB = 0;
  const nav = (() => { const [nx, nz, X0, Z0, C] = house.meta.nav, b = house.a.nav; const ok = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && !!(b[(j * nx + i) >> 3] & (128 >> ((j * nx + i) & 7))); return { nx, nz, C, ok, cell: (x, z) => [Math.floor((x - X0) / C), Math.floor((z - Z0) / C)], pos: (i, j) => [X0 + (i + .5) * C, Z0 + (j + .5) * C] }; })();
  function nearest(x, z) { const [i, j] = nav.cell(x, z); if (nav.ok(i, j)) return [i, j]; for (let r = 1; r < 40; r++) { let best = null, bd = 1e9; for (let a = -r; a <= r; a++) for (const [p, q] of [[i + a, j - r], [i + a, j + r], [i - r, j + a], [i + r, j + a]]) if (nav.ok(p, q)) { const d = (p - i) ** 2 + (q - j) ** 2; if (d < bd) { bd = d; best = [p, q]; } } if (best) return best; } return null; }
  function clear(a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let k = 0; k <= n; k++) if (!nav.ok(Math.round(lerp(a[0], b[0], k / n)), Math.round(lerp(a[1], b[1], k / n)))) return false; return true; }
  function route(x0, z0, x1, z1) {
    const s = nearest(x0, z0), e = nearest(x1, z1); if (!s || !e) return null; const { nx, nz } = nav, id = (i, j) => j * nx + i, G = new Float64Array(nx * nz).fill(1e9), done = new Uint8Array(nx * nz), from = new Int32Array(nx * nz).fill(-1), heap = [], push = (f, k) => { let i = heap.push([f, k]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
    const hh = (i, j) => Math.hypot(i - e[0], j - e[1]); G[id(...s)] = 0; push(hh(...s), id(...s)); const goal = id(...e); while (heap.length) { const [, k] = pop(); if (k === goal) break; if (done[k]) continue; done[k] = 1; const i = k % nx, j = (k - i) / nx; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b || !nav.ok(i + a, j + b) || (a && b && (!nav.ok(i + a, j) || !nav.ok(i, j + b)))) continue; const q = id(i + a, j + b); if (done[q]) continue; const g = G[k] + Math.hypot(a, b); if (g < G[q]) { G[q] = g; from[q] = k; push(g + hh(i + a, j + b), q); } } }
    if (goal !== id(...s) && from[goal] < 0) return null; let c = []; for (let k = goal; k >= 0; k = from[k]) c.push([k % nx, Math.floor(k / nx)]); c.reverse(); const pts = [c[0]]; let i = 0; while (i < c.length - 1) { let j = c.length - 1; while (j > i + 1 && !clear(c[i], c[j])) j--; pts.push(c[j]); i = j; }
    const w = pts.map(([a, b]) => { const p = nav.pos(a, b); return new THREE.Vector3(p[0], 0, p[1]); }); w[0].set(x0, 0, z0); if (nav.ok(...nav.cell(x1, z1))) w[w.length - 1].set(x1, 0, z1); if (w.length < 2) w.push(w[0].clone()); return new THREE.CatmullRomCurve3(w, false, 'centripetal', .5);
  }
  const C = { x: 2.9, z: -1.35, yaw: -10, pitch: 5, yawG: -10, pitchG: 5, zoom: 1, zoomG: 1, k: 6, room: 'L', drag: false, walk: null, touched: false, idle: 0, tour: null, vel: 0 };
  const roomAt = (x, z) => (z < -11.25 ? 'H' : x < -7.1 ? 'K' : x > 16.1 ? 'W' : x > 7.1 ? 'B' : 'L'), near360 = (a, b) => a + Math.round((b - a) / 360) * 360, home = (r) => (aspect < 1 ? ROOMS[r].tall : ROOMS[r].at);
  function walk(x, z, end = null, slow = 1) { const c = route(C.x, C.z, x, z); if (!c) return false; const L = c.getLength(); if (reduceMotion || L < .05) { C.x = c.getPoint(1).x; C.z = c.getPoint(1).z; if (end) { C.yaw = C.yawG = end[0]; C.pitch = C.pitchG = end[1]; } return true; } C.walk = { c, L, t: 0, T: Math.max(.5, slow * clamp(L / 2.7, .7, 3.0 + L * .06)), end, y0: C.yaw }; return true; }
  function step(dt) {
    if (C.walk) { const w = C.walk; w.t = Math.min(1, w.t + dt / w.T); const f = w.t < .5 ? 2 * w.t * w.t : 1 - 2 * (1 - w.t) * (1 - w.t), p = w.c.getPointAt(f); C.x = p.x; C.z = p.z;
      if (w.end && !C.drag) { const q = w.c.getPointAt(Math.min(1, f + 1.4 / Math.max(w.L, 1.4))), dx = q.x - p.x, dz = q.z - p.z, hd = Math.hypot(dx, dz) > .25 ? Math.atan2(dx, -dz) * 180 / Math.PI : w.end[0], k = smoothstep(f, .45, .92) + (w.L < 3 ? 1 : 0); C.yawG = near360(hd, C.yaw); C.yawG += (near360(w.end[0], C.yawG) - C.yawG) * Math.min(1, k); C.pitchG = lerp(0, w.end[1], Math.min(1, k)); C.k = 3.6; } if (w.t >= 1) { if (w.end) { C.yawG = near360(w.end[0], C.yaw); C.pitchG = w.end[1]; } C.walk = null; if (C.pend) { const k = C.pend; C.pend = null; api.face(k); } } }
    else if (C.tour) { const t = C.tour; t.t += dt; const [a, b] = pan(t.r), f = ease(sat(t.t / t.T)); C.x = lerp(a[0], b[0], f); C.z = lerp(a[1], b[1], f); C.yawG = near360(lerp(a[2], b[2], f), C.yaw); C.pitchG = lerp(a[3], b[3], f); C.k = 2.2; if (t.t >= t.T) { const n = 'LKHBW', i = (n.indexOf(t.r) + 1) % 5; go(n[i], true); } }
    else if (!C.drag && !reduceMotion) { C.idle += dt; if (C.idle > (C.touched ? 45 : 1.2)) { C.touched = false; startTour(C.room); } }
    const k = 1 - Math.exp(-dt * (C.drag ? 18 : C.k)); if (!C.drag && Math.abs(C.vel) > .2) { C.yawG += C.vel * dt; C.vel *= Math.exp(-dt * 3.2); } C.yaw += (C.yawG - C.yaw) * k; C.pitch += (C.pitchG - C.pitch) * k; C.zoom += (C.zoomG - C.zoom) * (1 - Math.exp(-dt * 7));
    const r = roomAt(C.x, C.z); if (r !== C.room) { C.room = r; api.onRoom && api.onRoom(r); }
  }
  const pan = (r) => (aspect < 1 ? ROOMS[r].panT : ROOMS[r].pan);
  function startTour(r) { const [a] = pan(r); if (Math.hypot(C.x - a[0], C.z - a[1]) > .3) { if (!walk(a[0], a[1], [a[2], a[3]], 1.6)) return; } C.tour = { r, t: 0, T: 13 }; }
  function go(r, auto = false) { const h = home(r); if (auto) { C.tour = null; const [a] = pan(r); if (walk(a[0], a[1], [a[2], a[3]], 1.5)) C.tour = { r, t: 0, T: 13 }; } else { touch(); C.zoomG = 1; walk(h[0], h[1], [h[2], h[3]]); } }
  function touch() { C.touched = true; C.idle = 0; C.tour = null; }
  function place() {
    const tv = (aspect < 1 ? Math.min(Math.tan(rad(42)), Math.tan(rad(58 / 2)) / aspect) : Math.min(Math.tan(rad(84 / 2)) / aspect, Math.tan(rad(36)))) / C.zoom; cam.position.set(C.x, 1.52, C.z); cam.rotation.set(rad(C.pitch), -rad(C.yaw), 0, 'YXZ'); cam.fov = 2 * Math.atan(tv) * 180 / Math.PI; cam.aspect = aspect; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] = -padB / H * .9; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(true);
  }
  // ── 바닥 거울
  const nY = new THREE.Vector3(0, 1, 0), pln = new THREE.Plane(), cp = new THREE.Vector4(), qv = new THREE.Vector4(), tgt = new THREE.Vector3(), Rm = new THREE.Matrix4();
  function mirror() {
    vcam.position.copy(cam.position); vcam.position.y = -cam.position.y; Rm.extractRotation(cam.matrixWorld); tgt.set(0, 0, -1).applyMatrix4(Rm); tgt.y *= -1; tgt.add(vcam.position); vcam.up.set(0, 1, 0).applyMatrix4(Rm); vcam.up.y *= -1; vcam.lookAt(tgt); vcam.updateMatrixWorld(); vcam.matrixWorldInverse.copy(vcam.matrixWorld).invert(); vcam.projectionMatrix.copy(cam.projectionMatrix);
    U.uMirror.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse); pln.setFromNormalAndCoplanarPoint(nY, tgt.set(0, .02, 0)).applyMatrix4(vcam.matrixWorldInverse); cp.set(pln.normal.x, pln.normal.y, pln.normal.z, pln.constant); const m = vcam.projectionMatrix.elements;
    qv.x = (Math.sign(cp.x) + m[8]) / m[0]; qv.y = (Math.sign(cp.y) + m[9]) / m[5]; qv.z = -1; qv.w = (1 + m[10]) / m[14]; cp.multiplyScalar(2 / cp.dot(qv)); m[2] = cp.x; m[6] = cp.y; m[10] = cp.z + 1; m[14] = cp.w; vcam.projectionMatrixInverse.copy(vcam.projectionMatrix).invert();
  }
  const fr = new THREE.Frustum(), fm = new THREE.Matrix4(), cullPlants = (c) => { fr.setFromProjectionMatrix(fm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); for (const m of plants) if (m.visible && m.userData.ball && !fr.intersectsSphere(m.userData.ball)) m.visible = false; };
  const show = (s) => { for (const r in groups) for (const m of groups[r]) m.visible = s.includes(r); }, panes = []; scene.traverse((m) => { if (m.userData.pane) panes.push(m); });
  const cubes = {}; for (const r in ROOMS) { cubes[r] = new THREE.CubeCamera(.05, 120, RM[r].rt); cubes[r].position.set(...ROOMS[r].env); cubes[r].updateMatrixWorld(true); }
  function envPass(r) { const keep = RM[r].u.uEnv.value; show(ROOMS[r].see); panes.forEach((p) => { p.visible = false; }); ring.visible = false; U.uEnvOn.value = 0; U.uLinear.value = 1; U.uPix.value = 1.57 / Q.env; RM[r].u.uEnv.value = blackCube.texture; const st = U.uPlanar.value; U.uPlanar.value = black; cubes[r].update(renderer, scene); U.uPlanar.value = st; RM[r].u.uEnv.value = keep; U.uLinear.value = 0; U.uEnvOn.value = 1; }
  const envQ = new Set('LKBWH');
  // 바닥에 놓이는 고리: 여기를 누르면 이리로 걸어간다
  const ring = new THREE.Mesh(new THREE.RingGeometry(.20, .235, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); ring.renderOrder = 4; ring.position.y = .022; scene.add(ring); let ringA = 0, ringG = 0;
  let warm = 0, night = 0, nightG = 0, frames = 0, acc = 0, slow = 0, shDirty = true, tick2 = 0, planarSkip = 0;
  const lerp3 = (v, a, b, t) => v.set(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
  function light() { const t = night, e = ease(t), d = Math.pow(1 - sat(t * 1.5), 1.6), g = sat(t * 3); U.uSunE.value.set(11.4 * d, 11.4 * d * lerp(.90, .55, g), 11.4 * d * lerp(.77, .28, g)); lerp3(U.uSky.value, [1, 1, 1], [.0085, .0095, .014], Math.pow(e, .55)); U.uBounce.value = d; const l = lerp(.34, 1, smoothstep(t, .1, .8)); U.uLampC.value.set(l * 1.17, l * .975, l * .755); U.uWarm.value = lerp(1.0, .62, e); U.uDusk.value = smoothstep(t, .15, 1); U.uDom.value.set(0, lerp(.30, .95, e), lerp(.95, .30, e)); U.uExposure.value = lerp(.47, 1.16, smoothstep(t, .15, 1)) * (C.room === 'B' ? lerp(1.26, 1, e) : C.room === 'H' ? lerp(1.10, 1, e) : C.room === 'K' ? lerp(.95, 1, e) : 1) * (1 - .17 * (1 - e) * sat(-Math.cos(rad(C.yaw)) * 1.6 - .2) * sat(1.25 + (C.room === 'H' ? -9 : C.z) / 14)); }
  let expo = 0;
  const PQ = {};       // 바뀌는 중인 돌
  function draw(now, dt) {
    U.uTime.value = (now / 1000) % 1000; if (night !== nightG) { night = nightG > night ? Math.min(nightG, night + dt / 2.6) : Math.max(nightG, night - dt / 2.2); if (night === nightG || tick2 % 12 === 0) envQ.add(C.room); if (night === nightG) 'LKBWH'.split('').forEach((r) => envQ.add(r)); }
    if (dt) step(dt); place(); light(); expo = dt && expo ? expo + (U.uExposure.value - expo) * (1 - Math.exp(-dt * 2.5)) : U.uExposure.value; tick2++;
    if (shDirty) { target(sunRT, dScene); target(leafRT, lScene); shDirty = false; } else if (U.uSunE.value.x > .05 && (tick2 % (coarse ? 3 : 1) === 0 || !dt)) target(leafRT, lScene);
    U.uExposure.value = expo; if (envQ.size && tick2 > 0) { const r = envQ.has(C.room) ? C.room : [...envQ][0]; envQ.delete(r); envPass(r); }
    for (const k in PQ) { const q = PQ[k], u = PU[k]; q.t = dt ? Math.min(1, q.t + dt / 1.1) : 1; u.uMixT.value = Math.max(q.t, .001); u.uPulse.value = 0; if (q.t >= 1) { u.uAlb.value = u.uAlb2.value; u.uTint.value.copy(u.uTint2.value); u.uMixT.value = 0; delete PQ[k]; envQ.add(PARTS[k].r); } }
    for (const k in PU) { const u = PU[k].uPulse; if (u.value > 0) u.value = Math.max(0, u.value - dt * 1.1); }
    show(ROOMS[C.room].see); ringA += (ringG - ringA) * (1 - Math.exp(-dt * 10)); ring.material.opacity = ringA * .85; const rv = ringA > .01; ring.visible = false;
    if (!(planarSkip && tick2 % 2)) { mirror(); U.uLinear.value = 1; U.uEnvOn.value = 0; const p = U.uPlanar.value; U.uPlanar.value = black; panes.forEach((m) => { m.visible = false; }); if (coarse) for (const m of plants) m.visible = false; else cullPlants(vcam); renderer.setRenderTarget(planarRT); renderer.clear(); renderer.render(scene, vcam); renderer.setRenderTarget(null); U.uPlanar.value = p; U.uLinear.value = 0; U.uEnvOn.value = 1; const see = ROOMS[C.room].see; for (const r in groups) for (const m of groups[r]) if (m.userData.pane || m.userData.plant) m.visible = see.includes(r); }
    ring.visible = rv; cullPlants(cam); U.uPix.value = 2 * Math.tan(rad(cam.fov / 2)) / U.uRes.value.y; renderer.render(scene, cam);
  }
  function tune(dt) { if (warm < 90) { warm++; return; } acc += dt; if (++frames < 40) return; const ms = acc / frames * 1000; frames = 0; acc = 0; if (ms < 24) { slow = 0; return; } if (++slow < 2) return; slow = 0; if (Q.dpr > 1.3) { Q.dpr = Math.max(1.2, Q.dpr * .8); size(); } else if (!planarSkip) { planarSkip = 1; thin(); } else if (U.uSteps.value > 0) U.uSteps.value = U.uSteps.value > 4 ? 4 : 0; else if (Q.dpr > .85) { Q.dpr = .85; size(); } }
  const thin = () => { for (const m of plants) { const g = m.geometry, f = m.material.uniforms.uFat; if (f && g.instanceCount > 900) { g.instanceCount = Math.round(g.instanceCount * .5); f.value *= 1.32; } } };      // 느린 기기에서는 잎을 반만 그리고 조금 키운다
  function size() { renderer.setPixelRatio(Q.dpr); renderer.setSize(W, H, false); renderer.getDrawingBufferSize(U.uRes.value); const p = Q.planar; planarRT.setSize(Math.round(aspect > 1 ? p : p * Math.max(.5, aspect)), Math.round(aspect > 1 ? p / aspect : p)); }
  let last = 0, raf = 0, active = false;
  function tick(now) { raf = requestAnimationFrame(tick); const dt = last ? Math.min(.1, (now - last) / 1000) : .016; last = now; if (!active || document.hidden) { frames = acc = 0; return; } draw(now, Math.min(dt, .05)); tune(dt); api.onFrame && api.onFrame(); }
  // ── 누른 자리 찾기: 보이는 방의 삼각형을 훑는다
  const O = new THREE.Vector3(), D = new THREE.Vector3(), v3 = new THREE.Vector3();
  function aim(x, y) { D.set(x / W * 2 - 1, 1 - y / H * 2, .5).applyMatrix4(cam.projectionMatrixInverse).applyMatrix4(cam.matrixWorld).sub(cam.position).normalize(); O.copy(cam.position); }
  function hit(x, y) {
    aim(x, y); const ox = O.x * 1000, oy = O.y * 1000, oz = O.z * 1000, dx = D.x, dy = D.y, dz = D.z; let best = 1e9, bn = null, br = null;
    for (const r of ROOMS[C.room].see) { const q = CPU[r]; if (!q) continue; for (const [n, s, c] of q.g) { if (n === 'glow') continue; const p = q.p, I = q.i; for (let k = s; k < s + c; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, e = I[k + 2] * 3, ax = p[a], ay = p[a + 1], az = p[a + 2], e1x = p[b] - ax, e1y = p[b + 1] - ay, e1z = p[b + 2] - az, e2x = p[e] - ax, e2y = p[e + 1] - ay, e2z = p[e + 2] - az, px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (det > -1e-6 && det < 1e-6) continue; const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 60 && t < best) { best = t; bn = n; br = r; } } } }
    return bn ? { m: bn, r: br, d: best / 1000, p: [O.x + dx * best / 1000, O.y + dy * best / 1000, O.z + dz * best / 1000] } : null;
  }
  const api = {
    C, U, Q, cam, ROOMS, PARTS, renderer, go, walk, nav, route,
    info: () => ({ dpr: Q.dpr, steps: U.uSteps.value, room: C.room, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }),
    setActive(v) { if (v && !active) warm = 0; active = v; last = 0; if (v && !raf) raf = requestAnimationFrame(tick); }, get active() { return active; },
    resize(w, h, pad = 0) { W = Math.max(2, w); H = Math.max(2, h); aspect = W / H; padB = pad; size(); },
    paint() { draw(performance.now(), 0); },
    start() { const h = home(C.room); if (!C.touched && !C.tour && !C.walk) { C.x = h[0]; C.z = h[1]; C.yaw = C.yawG = h[2]; C.pitch = C.pitchG = h[3]; } },
    drag(dx, dy) { if (!C.drag) { C.drag = true; C.pend = null; touch(); C.vel = 0; } const r = 2 * Math.atan(Math.tan(rad(cam.fov / 2)) * aspect) * 180 / Math.PI / W * 1.15; C.yawG -= dx * r; C.pitchG = clamp(C.pitchG + dy * r, -38, 48); if (C.walk) C.walk.end = null; },
    release(vx = 0) { if (!C.drag) return; C.drag = false; C.idle = 0; C.k = 9; const r = 60 / W; C.vel = reduceMotion ? 0 : clamp(-vx * r * .9, -190, 190); },
    zoom(f) { touch(); C.zoomG = clamp(C.zoomG * f, .85, 2.2); }, touch,
    turn(d) { touch(); C.k = 5; C.yawG += d; }, forward(m) { touch(); const y = rad(C.yaw), n = nearest(C.x + Math.sin(y) * m, C.z - Math.cos(y) * m); if (n) { const p = nav.pos(...n); walk(p[0], p[1]); } },
    tap(x, y) { touch(); const h = hit(x, y); if (!h) return null; if (PM[h.m] && !FL.has(h.m) && h.d < 16 && PARTS[PM[h.m]].r === (h.r === 'X' ? '' : h.r)) { const k = PM[h.m]; PU[k].uAnchor.value.set(...h.p); return { part: k }; } const w = nearest(h.p[0], h.p[2]); if (!w) return null; const p = nav.pos(...w); ring.position.set(p[0], .022, p[1]); ringA = 1.2; ringG = 0; walk(p[0], p[1]); return { walk: p }; },
    hover(x, y) { if (x === null || C.walk) { ringG = 0; return false; } aim(x, y); if (D.y > -.03) { ringG = 0; return false; } const t = -O.y / D.y, px = O.x + D.x * t, pz = O.z + D.z * t; if (t > 14 || !nav.ok(...nav.cell(px, pz))) { ringG = 0; return false; } ring.position.set(px, .022, pz); ringG = .8; return true; },
    // 고른 자리가 화면 밖이거나 가장자리면 그쪽으로 고개를 돌린다. 바닥은 조금 내려다본다
    face(k) { const p = PARTS[k]; if (C.walk) { C.pend = k; return; } if (p.r !== C.room) return; const fl = p.a[1] < .05; v3.set(...p.a); const dx = v3.x - C.x, dz = v3.z - C.z, d = Math.hypot(dx, dz); v3.project(cam); const mid = Math.abs(v3.x) < .55 && v3.z < 1 && Math.abs(v3.y + padB / H * .9) < .55; C.k = 3.4; if (fl) { C.pitchG = Math.min(C.pitchG, -15); if (!mid && d > 2.5) C.yawG = near360(Math.atan2(dx, -dz) * 180 / Math.PI, C.yaw); return; } if (mid) return; C.yawG = near360(Math.atan2(dx, -dz) * 180 / Math.PI, C.yaw); C.pitchG = clamp(Math.atan2(p.a[1] - 1.52, d) * 180 / Math.PI, -24, 14); },
    pulse(k) { const u = PU[PARTS[k].same || k]; if (u) u.uPulse.value = 1; },
    async setStone(k, code) { const id = PARTS[k].same || k, u = PU[id], q = (u.pick = (u.pick || 0) + 1), t = await stone(code); if (u.pick !== q) return; if (PQ[id]) { u.uAlb.value = u.uAlb2.value; u.uTint.value.copy(u.uTint2.value); } u.uAlb2.value = t; u.uTint2.value.copy(tintOf(code)); if (id === 'lwall' && mats.Hsign) mats.Hsign.uniforms.uTint.value.set(...(code === 'CM104' ? [.80, .70, .55] : [.085, .062, .042]));   // 밝은 돌 위에서는 글자를 짙은 청동색으로
      if (!PARTS[k].tapped) u.uAnchor.value.set(...PARTS[k].a); PQ[id] = { t: reduceMotion ? 1 : 0 }; },
    setNight(v) { nightG = v ? 1 : 0; if (reduceMotion) night = nightG; 'LKBWH'.split('').forEach((r) => envQ.add(r)); }, get night() { return nightG; },
    spots() { const o = []; for (const k in PARTS) { const p = PARTS[k]; if (p.r !== C.room) continue; v3.set(...p.a); const d = v3.distanceTo(cam.position); v3.project(cam); o.push({ k, x: (v3.x * .5 + .5) * W, y: (-v3.y * .5 + .5) * H, d, ok: v3.z < 1 && v3.z > -1 && Math.abs(v3.x) < .97 && Math.abs(v3.y) < .95 }); } return o; },
    still(x, z, yaw, pitch, n = 0, time = 12000) { C.touched = true; C.tour = C.walk = null; Object.assign(C, { x, z, yaw, yawG: yaw, pitch, pitchG: pitch, room: roomAt(x, z), zoom: 1, zoomG: 1 }); night = nightG = n; for (let i = 0; i < 6; i++) { envQ.add(C.room); draw(time, 0); envQ.delete(C.room); if (!i) for (const r in PQ) PQ[r].t = 1; if (i) break; } },
    stillAll() { for (const r of 'LKBWH') { envPass(r); envQ.delete(r); } },
  };
  const rest = () => new Promise((r) => { const t = setTimeout(r, 60); requestAnimationFrame(() => { clearTimeout(t); r(); }); });
  for (const t of [skyMap, sunMap, lampMap, noise, skyD, skyE, isle, isleA, waves, boucle, linenT, leatherT, lawnT, gravelT, leafT, leafTA, leafS, leafSA, bark, tuftT, ...st]) { renderer.initTexture(t); await rest(); }
  if (renderer.compileAsync) await renderer.compileAsync(scene, cam).catch(() => {});
  return api;
}
