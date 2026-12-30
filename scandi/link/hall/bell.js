// 은성 링크 페이지 — 현관 초인종 판. 햇빛 드는 벽에 걸린 스테인리스 판 한 장, 채널마다 벨 하나
// 글자 · 벨 · 홈의 자리는 화면의 실제 글자와 링크에서 읽는다([data-ink] 글자, [data-bell] 벨, [data-cut] 홈). HTML 만 고치면 판도 따라 바뀐다
// 글자는 화면에 투명하게 겹쳐 있어 누르기 · 읽어 주기가 그대로 된다. WebGL2 가 없으면 bell() 이 null 을 돌려주고 CSS 로 그린 판이 보인다
const DIR = new URL('./', import.meta.url).href, VER = new URL(import.meta.url).search, MAX = 12;
const ICON = {   // 24 × 24
  phone: 'M8.2 4.2 5.700 4.500C4.700 4.700 4 5.500 4.100 6.500 4.700 13.700 10.300 19.300 17.500 19.900 18.500 20 19.300 19.300 19.500 18.300L19.800 15.800 15.900 14.100 14.200 15.900C11.700 14.700 9.300 12.300 8.100 9.800L9.900 8.100Z',
  chat: 'M12 4.600C7.400 4.600 3.700 7.500 3.700 11.100 3.700 13.400 5.200 15.400 7.500 16.600L6.800 19.500 10.200 17.400C10.800 17.500 11.400 17.600 12 17.600 16.600 17.600 20.300 14.700 20.300 11.100 20.300 7.500 16.600 4.600 12 4.600Z',
  home: 'M4.500 10.700 12 4.500 19.500 10.700M6.500 9.300V19.300H17.500V9.300M10 19.300V14H14V19.300',
  pen: 'M5 19 5.900 15.300 15.600 5.600C16.300 4.900 17.400 4.900 18.100 5.600L18.400 5.900C19.100 6.600 19.100 7.700 18.400 8.400L8.700 18.100ZM13.900 7.300 16.700 10.100',
  pin: 'M12 20.300C12 20.300 18.300 14.700 18.300 10.100 18.300 6.600 15.500 3.900 12 3.900 8.500 3.900 5.700 6.600 5.700 10.100 5.700 14.700 12 20.300 12 20.300ZM14.300 10.100A2.300 2.300 0 1 1 9.700 10.100 2.300 2.300 0 1 1 14.300 10.100Z',
  door: 'M6.500 20V4.500H17.500V20M4 20H20M14.300 12.100V13.100',
  save: 'M12 4.500V14.500M7.900 10.700 12 14.800 16.100 10.700M5 19.300H19',
};
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D uInk, uShade; uniform vec2 uRes, uLook; uniform vec4 uPlate, uBtn[${MAX}], uLeaf; uniform vec2 uLit[${MAX}]; uniform int uN; uniform float uTime, uDpr;
const vec3 SUN = vec3(-.50, -.60, .62), SKYC = vec3(.640, .652, .668), SUNC = vec3(.268, .236, .182);
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float box(vec2 p, vec2 h, float r){ vec2 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
// 나뭇잎 그림자: 거리별 세 겹이 따로 흔들린다
float leaf(vec2 p){
  vec2 u = (p - uLeaf.xy) / uLeaf.z; u.x *= uLeaf.w; float t = uTime;
  vec2 s = vec2(sin(t * .71 + u.y * 2.1) + .5 * sin(t * 1.63 + u.x * 3.7), .6 * sin(t * .53 + u.x * 2.6) + .3 * sin(t * 1.37 + u.y * 4.1)) * .0042;
  vec2 a = clamp(u + s * 1.5, .001, .999), b = clamp(u + s * .8 + vec2(.002 * sin(t * .9), 0.), .001, .999), c = clamp(u + s * .35, .001, .999);
  float m = texture(uShade, vec2(a.x * 2. / 3., a.y)).r * texture(uShade, vec2(2. / 3. + b.x / 3., b.y * .5)).r * texture(uShade, vec2(2. / 3. + c.x / 3., .5 + c.y * .5)).r;
  return mix(1., m, smoothstep(-.02, .03, u.x) * smoothstep(1.02, .97, u.x) * smoothstep(1.02, .94, u.y));
}
// 솔질한 스테인리스: 결이 가로라서 비친 빛이 세로 띠로 번진다. 시선이 움직이면 띠가 미끄러진다
float env(float u){ return .715 + .165 * exp(-pow((u + .32) / .30, 2.)) + .115 * exp(-pow((u - .50) / .21, 2.)) - .075 * exp(-pow((u - .13) / .16, 2.)) - .06 * exp(-pow((u + .92) / .24, 2.)); }
void main(){
  vec2 px = vec2(v.x, 1. - v.y) * uRes, pc = uPlate.xy + uPlate.zw * .5, ph = uPlate.zw * .5; float R = 5., one = 1. / uDpr, Z = clamp(uPlate.z * .018, 7., 15.);
  float d = box(px - pc, ph, R); vec2 sl = SUN.xy / SUN.z;
  float lf = leaf(px);
  vec3 col;
  if (d > one) {
    // ── 벽
    float g = 0.; { vec2 q = px * .055, e = vec2(-.55, -.65); for (int i = 0; i < 3; i++) { float k = i == 0 ? 1. : i == 1 ? 3.1 : 8.7; g += (vn(q * k + e * k * .16) - vn(q * k)) * (i == 0 ? .50 : i == 1 ? .30 : .24); } }
    float sh = 1.; for (int i = 0; i < 5; i++) { float z = Z * (.55 + .28 * float(i)); sh = min(sh, smoothstep(-1.6 - z * .20, 1.6 + z * .62, box(px - pc + sl * z, ph, R))); }
    float ao = 1. - .34 * exp(-d / (Z * .85)) - .10 * exp(-d / (Z * 4.)), far = length((px - uRes * vec2(.34, .20)) / uRes.y);
    float s = sh * mix(1., lf, .92); col = SKYC * ao * (1. + g * .04) * (1.035 - .085 * far) + SUNC * s * (1. + g * .26) * (1.03 - .10 * far);
    col *= vec3(1.012, 1.002, .985);
  } else {
    // ── 판
    vec2 q = px - pc; float row = floor(px.y * uDpr), streak = vn(vec2(px.x * .013 + h21(vec2(row, 7.)) * 91., row)) - .5, fine = vn(vec2(px.x * .075 + h21(vec2(row, 3.)) * 57., row * 1.)) - .5;
    float D = max(uRes.x, 700.) * .92, u = (px.x - uRes.x * .5) / D - uLook.x * .42 + streak * .040 + fine * .014;
    float e = env(u) * (1. + streak * .030 + fine * .022) * (1.055 - .12 * (q.y / ph.y * .5 + .5) + uLook.y * .03);
    float band = exp(-pow((u + .30) / .34, 2.)); col = vec3(.962, .975, .985) * e; float lp = mix(1., lf, smoothstep(.30, .56, (px.x - uPlate.x) / uPlate.z + (uPlate.y - px.y) / uRes.y * .55)); col += vec3(1., .968, .915) * band * .075; col *= mix(.90, 1., lp);      // 판 위에는 모서리 쪽에만 옅게 — 글자를 가리지 않게
    // 모서리: 빛 드는 위 · 왼쪽은 반짝, 아래 · 오른쪽은 어둡게
    float in_ = -d; vec2 n = abs(q) - ph + R; n = n.x > 0. && n.y > 0. ? normalize(n) * sign(q) : (n.x > n.y ? vec2(sign(q.x), 0.) : vec2(0., sign(q.y))); float f = dot(n, normalize(SUN.xy)), ch = 1. - smoothstep(1.1, 1.1 + one, in_);
    col = mix(col, vec3(.97, .98, .985) * (.58 + .52 * f), ch * .92);
    // 새긴 글자(먹을 채운 홈) · 가로 홈
    vec2 uv = vec2(v.x, 1. - v.y), l = vec2(.85, .95) * max(one, .55) / uRes; vec4 k = texture(uInk, uv), k2 = texture(uInk, uv - l); float t = k.r, hi = max(k2.r - k.r, 0.), lo = max(k.r - k2.r, 0.);
    float cut = k.g, cut2 = texture(uInk, uv - vec2(0., 1.) / uRes).g; col *= 1. - .56 * cut; col += max(cut2 - cut, 0.) * .30;
    // ── 벨
    for (int i = 0; i < uN; i++) {
      vec4 b = uBtn[i]; vec2 r = px - b.xy; float gap = b.z * .085 + 1.9, m = length(r); if (m > b.z * 3.4 + 24.) continue;
      float rb = b.z + gap, press = uLit[i].y, lit = uLit[i].x, rim = m - rb; vec2 rn = r / max(m, 1e-3);
      vec3 led = vec3(.80, .93, 1.);
      if (rim > 0.) { col += led * lit * (.30 * exp(-rim / (b.z * .20)) + .13 * exp(-rim / (b.z * .75))) * (1. - t); col *= 1. - .16 * exp(-rim / 2.2); float cb = 1. - smoothstep(.9, .9 + one, rim); col = mix(col, vec3(.97) * (.55 - .50 * dot(rn, normalize(SUN.xy))), cb * .8); }
      float hole = 1. - smoothstep(-one * .5, one * .5, rim);
      if (hole > 0.) {
        // 틈: 어둡고, 안쪽에 빛 고리
        float w = gap * .13, ring = 1. - smoothstep(w, w + max(one, gap * .20), abs(m - b.z - gap * .54)); vec3 c = vec3(.030, .032, .036) + led * (ring * (.16 + 1.5 * lit) + .16 * lit);
        // 뚜껑: 선반으로 돌려 깎은 결 — 빛이 부채꼴로 모이고 시선을 따라 돈다
        vec2 rr = r / (1. - .018 * press); float mm = length(rr), cap = 1. - smoothstep(b.z - one, b.z, mm), an = atan(rr.y, rr.x), spin = uLook.x * .9 + (b.x - uRes.x * .5) / uRes.x * .5, q1 = sin(an + 2.25 - spin), q2 = sin(an + .72 + spin * .6), q3 = sin(an - .35 - spin * .4);
        float circ = vn(vec2(mm * uDpr * .9, 3. + b.x)) - .5, turned = .47 + .46 * exp(-q1 * q1 / .10) + .20 * exp(-q2 * q2 / .05) + .10 * exp(-q3 * q3 / .30) + circ * .075; turned = mix(.66, turned, smoothstep(b.z * .03, b.z * .30, mm));
        vec3 cc = vec3(.965, .975, .985) * turned; cc *= 1. - .10 * dot(rr, normalize(SUN.xy)) / b.z; cc += vec3(1., .97, .92) * .06 * lf;
        float ce = smoothstep(b.z - 1.5 - one, b.z - 1.2, mm); cc = mix(cc, vec3(.98) * (.56 + .50 * dot(rn, normalize(SUN.xy))), ce * .9);
        vec2 uvb = (b.xy + rr) / uRes; float ic = texture(uInk, uvb).b, ic2 = texture(uInk, uvb - l).b; cc = mix(cc, vec3(.030, .032, .036) + led * lit * .10, ic * .93); cc += max(ic2 - ic, 0.) * .26;
        cc *= 1. - .16 * press * (1. - smoothstep(-b.z * .2, b.z * 1.05, dot(rr, -normalize(SUN.xy)))) - .06 * press; cc += led * lit * .07;
        c = mix(c, cc, cap); col = mix(col, c, hole);
      }
    }
    col = mix(col, vec3(.016, .017, .019), t * .985); col += hi * .30; col *= 1. - lo * .25;
    col = mix(col, SKYC * .55, smoothstep(-one, one, d) * .5);
  }
  col = mix(vec3(.8796, .8632, .8308), col, smoothstep(0., 150., px.y));      // 위쪽은 앞 구간의 바닥색(#f1efeb)에서 이어진다
  o = vec4(pow(clamp(col, 0., 1.), vec3(1. / 2.2)) + (h21(px * uDpr) - .5) / 255., 1.);
}`;
export async function bell({ box, canvas, plate, look = [0, 0], leaf = () => [0, 0, 1, 1] }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, P = gl.createProgram(), vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); gl.attachShader(P, vs); gl.attachShader(P, fs); gl.linkProgram(P);
  const par = gl.getExtension('KHR_parallel_shader_compile'); if (par) for (let i = 0; i < 300 && !gl.getProgramParameter(P, par.COMPLETION_STATUS_KHR); i++) await new Promise((r) => setTimeout(r, 12));
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(fs) || gl.getShaderInfoLog(vs) || gl.getProgramInfoLog(P)); gl.useProgram(P);
  const U = Object.fromEntries(['uInk', 'uShade', 'uRes', 'uLook', 'uPlate', 'uBtn', 'uLit', 'uLeaf', 'uN', 'uTime', 'uDpr'].map((n) => [n, gl.getUniformLocation(P, n)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  const shade = await new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = no; im.src = DIR + 'shade.webp' + VER; });
  const tx = (unit, mip) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  tx(1, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, shade); gl.uniform1i(U.uShade, 1); tx(0, false); gl.uniform1i(U.uInk, 0);
  const ink = document.createElement('canvas'), x = ink.getContext('2d'), B = []; let W = 1, H = 1, S = 1, cap = matchMedia('(pointer:coarse)').matches ? 3.2e6 : 5.8e6;
  // 화면의 글자 · 벨 · 홈을 그 자리에 그려 둔다(빨강 글자, 초록 홈, 파랑 벨 그림)
  function carve() {
    const b = box.getBoundingClientRect(); W = b.width; H = b.height; S = Math.min(devicePixelRatio || 1, 3, Math.sqrt(cap / (W * H))); const cw = Math.round(W * S), ch = Math.round(H * S); canvas.width = ink.width = cw; canvas.height = ink.height = ch; gl.viewport(0, 0, cw, ch);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, cw, ch); x.globalCompositeOperation = 'lighter'; x.setTransform(cw / W, 0, 0, ch / H, 0, 0); x.textBaseline = 'alphabetic';
    x.fillStyle = '#f00'; const R = document.createRange();
    for (const el of box.querySelectorAll('[data-ink]')) { if (!el.offsetParent) continue; const cs = getComputedStyle(el), n = el.firstChild; if (!n || n.nodeType !== 3) continue; x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const s = n.data; for (let i = 0; i < s.length; i++) { if (s[i] === ' ') continue; R.setStart(n, i); R.setEnd(n, i + 1); const q = R.getClientRects()[0]; if (!q) continue; const m = x.measureText('x'), as = m.fontBoundingBoxAscent, de = m.fontBoundingBoxDescent; x.fillText(s[i], q.left - b.left, q.top - b.top + (q.height - as - de) / 2 + as); } }
    x.fillStyle = '#0f0'; for (const el of box.querySelectorAll('[data-cut]')) { const q = el.getBoundingClientRect(); if (q.width) x.fillRect(q.left - b.left, Math.round((q.top - b.top) * S) / S, Math.max(q.width, 1 / S), Math.max(q.height, 1)); }
    x.strokeStyle = '#00f'; x.lineCap = x.lineJoin = 'round'; B.length = 0;
    for (const el of box.querySelectorAll('[data-bell]')) { const q = el.getBoundingClientRect(), r = q.width / 2, cx = q.left - b.left + r, cy = q.top - b.top + q.height / 2, k = r * (r > 34 ? .86 : 1.0) / 24; B.push([cx, cy, r, 0]); const path = ICON[el.dataset.bell]; if (!path) continue; x.save(); x.translate(cx - 12 * k, cy - 12 * k); x.scale(k, k); x.lineWidth = r > 34 ? 1.25 : 1.55; x.stroke(new Path2D(path)); x.restore(); }
    gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ink);
    const q = plate.getBoundingClientRect(); gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, S); gl.uniform4f(U.uPlate, q.left - b.left, q.top - b.top, q.width, q.height); gl.uniform1i(U.uN, Math.min(B.length, MAX)); const fl = new Float32Array(MAX * 4); B.slice(0, MAX).forEach((v, i) => fl.set(v, i * 4)); gl.uniform4fv(U.uBtn, fl); gl.uniform4f(U.uLeaf, ...leaf(W, H));
  }
  const L = { x: look[0], y: look[1], gx: look[0], gy: look[1] }, lit = new Float32Array(MAX * 2), goal = new Float32Array(MAX * 2);
  return { L, B, goal, lit, carve, cheaper() { cap *= .62; carve(); },
    step(dt) { const k = 1 - Math.exp(-dt * 3.6); L.x += (L.gx - L.x) * k; L.y += (L.gy - L.y) * k; for (let i = 0; i < lit.length; i++) lit[i] += (goal[i] - lit[i]) * (1 - Math.exp(-dt * (i & 1 ? 26 : goal[i] > lit[i] ? 11 : 4.5))); },
    paint(t) { gl.uniform1f(U.uTime, t); gl.uniform2f(U.uLook, L.x, L.y); gl.uniform2fv(U.uLit, lit); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
}
