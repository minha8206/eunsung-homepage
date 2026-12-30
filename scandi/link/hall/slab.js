// 은성 링크 페이지 — 연락처를 새긴 원장. 글자 자리(실제 링크)를 읽어 V 자로 파고, 빛이 손을 따라 움직인다
// 글자는 화면에 그대로 있고(누르기 · 읽어 주기용) 투명하게 겹친다. WebGL2 가 없으면 slab() 이 null 을 돌려주고 글자가 그냥 보인다
const DIR = new URL('./', import.meta.url).href, VER = new URL(import.meta.url).search;
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uA, uB, uCut; uniform vec2 uRes, uLight, uOff; uniform float uMix, uPx, uGlow, uTime, uSpan, uDa, uDb;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
float n21(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 px = vec2(v.x, 1. - v.y) * uRes, q = px / uSpan; vec2 st = vec2(q.x, q.y * 1.) * vec2(.5, 1.) + uOff;
  vec3 a = lin(texture(uA, st).rgb), b = lin(texture(uB, st).rgb); float w = uMix < .001 ? 0. : uMix > .999 ? 1. : smoothstep(-.10, .10, uMix * 1.24 - .12 - length((px - uLight) / uRes.y) * .62 - texture(uB, st * 2.).r * .06); vec3 alb = mix(a, b, w); float dk = mix(uDa, uDb, w);
  vec4 c = texture(uCut, vec2(v.x, 1. - v.y)); vec2 g = (c.rg - .5) * 2.; float m = smoothstep(.30, .70, c.b), depth = c.a;
  // 빛: 원장 위 한 뼘 높이에 뜬 긴 조명
  vec3 P = vec3(px / uRes.y, 0.), Lp = vec3(uLight / uRes.y, .34), L = Lp - P; float d = length(L); L /= d; vec3 V = normalize(vec3((uRes * .5 - px) / uRes.y * .55, 1.35)); float fall = 1. / (1. + d * d * 2.1);
  vec3 N = normalize(vec3(-g * 1.35 * m, 1.)); float nl = max(dot(N, L), 0.), flat0 = max(L.z, 0.);
  float amb = mix(.60, .34, dk), key = mix(1.05, 2.3, dk);
  vec3 fill = mix(vec3(.021, .020, .019), vec3(.80, .775, .735), dk); vec3 body = mix(alb, mix(alb, fill, mix(.90, .84, dk)), m);
  vec3 col = body * (amb * mix(1., .72 + .28 * N.z, m) + key * fall * mix(flat0, nl, m) * 1.15);
  // 파인 모서리: 빛을 등진 쪽은 그늘, 마주 보는 쪽은 반짝
  float e = dot(normalize(L.xy + 1e-4), g) * m; col *= 1. - .55 * max(e, 0.) * (1. - dk * .3); vec3 H = normalize(L + V);
  float edge = m * smoothstep(.0, .55, length(g)); col += edge * pow(max(dot(N, H), 0.), 18.) * fall * mix(.55, .85, dk) * vec3(1., .985, .955);
  // 윗면 광택: 넓은 윤기 + 창 모양 비침
  float top = 1. - m, nh = max(H.z, 0.); vec3 R = reflect(-V, vec3(0., 0., 1.)); vec2 r = (P.xy + R.xy * (.62 / max(R.z, .2)) - Lp.xy); float win = smoothstep(.32, .05, abs(r.x + r.y * .22)) * smoothstep(.62, .20, abs(r.y)); win *= .82 + .18 * smoothstep(.0, .03, abs(fract((r.x + r.y * .22) * 5.2 + .5) - .5) - .02);
  float F = .04 + .30 * pow(1. - max(V.z, 0.), 4.); col += top * (pow(nh, mix(90., 160., dk)) * mix(.35, .17, dk) * fall + win * mix(.10, .055, dk) * (1. + F)) * vec3(1., .985, .96);
  col *= mix(1., .90, smoothstep(.45, 1.15, length((px - uRes * .5) / uRes.y)) ); col = col / (1. + max(col - .82, 0.) * .75);
  o = vec4(pow(clamp(col, 0., 1.), vec3(1. / 2.2)) + (n21(px) - .5) / 255., 1.);
}`;
// 칸마다 가장 가까운 바깥까지의 거리(정확한 거리 변환). 획의 가운데가 가장 깊은 V 자 홈이 된다
function edt(f, w, h) {
  const n = Math.max(w, h), g = new Float32Array(n), V = new Int32Array(n), Z = new Float32Array(n + 1), INF = 1e9;
  const run = (len, off, st) => { let any = 0; for (let q = 0; q < len; q++) { g[q] = f[off + q * st]; if (g[q]) any = 1; } if (!any) return; let k = 0; V[0] = 0; Z[0] = -INF; Z[1] = INF; for (let q = 1; q < len; q++) { let t; do { const r = V[k]; t = ((g[q] + q * q) - (g[r] + r * r)) / (2 * q - 2 * r); } while (t <= Z[k] && --k > -1); k++; V[k] = q; Z[k] = t; Z[k + 1] = INF; } k = 0; for (let q = 0; q < len; q++) { while (Z[k + 1] < q) k++; f[off + q * st] = (q - V[k]) ** 2 + g[V[k]]; } };
  for (let x = 0; x < w; x++) run(h, x, w); for (let y = 0; y < h; y++) run(w, y * w, 1); return f;
}
export async function slab({ box, canvas, start, dark, span = 1 }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
  const u = (n) => gl.getUniformLocation(P, n), U = Object.fromEntries(['uA', 'uB', 'uCut', 'uRes', 'uLight', 'uOff', 'uMix', 'uSpan', 'uDa', 'uDb'].map((n) => [n, u(n)])); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic'), T = new Map(), stone = (c) => { if (!T.has(c)) T.set(c, new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); ok(t); }; im.onerror = no; im.src = DIR + (/^(WM101|CM104)$/.test(c) ? 'slab-' : '') + c + '.webp' + VER; })); return T.get(c); };
  let A = await stone(start), B = A, da = dark(start) ? 1 : 0, db = da, mix = 0, W = 1, H = 1, S = 1; const cut = gl.createTexture();
  const bind = (i, t, l) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, i); };
  // 글자 새기기: 화면의 글자 자리와 글씨체를 그대로 읽는다
  function carve() {
    const b = box.getBoundingClientRect(); W = b.width; H = b.height; const dpr = Math.min(devicePixelRatio || 1, 2); S = Math.min(dpr, Math.sqrt(3.4e6 / (W * H))); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    const cw = Math.round(W * S), ch = Math.round(H * S), c2 = document.createElement('canvas'), x = c2.getContext('2d', { willReadFrequently: true }); c2.width = cw; c2.height = ch; const out = new Uint8Array(cw * ch * 4); for (let i = 0; i < out.length; i += 4) { out[i] = out[i + 1] = 128; }
    x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; const boxes = [];
    for (const el of box.querySelectorAll('[data-carve]')) { if (!el.offsetParent) continue; const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), r = document.createRange(); r.selectNodeContents(el); const q = r.getClientRects()[0]; if (!q) continue; x.font = `${cs.fontWeight} ${fs * S}px ${cs.fontFamily}`; if ('letterSpacing' in x) x.letterSpacing = (parseFloat(cs.letterSpacing) || 0) * S + 'px'; const tx = el.textContent, mt = x.measureText(tx), as = mt.fontBoundingBoxAscent, de = mt.fontBoundingBoxDescent, X = (q.left - b.left) * S, Y = (q.top - b.top) * S + (q.height * S - as - de) / 2 + as; x.fillText(tx, X, Y); boxes.push([Math.floor(X - 6), Math.floor(Y - as), Math.ceil(q.width * S + 14), Math.ceil(as + de), fs * S]); }
    for (const [bx, by, bw, bh, fs] of boxes) {
      const x0 = Math.max(0, bx), y0 = Math.max(0, by), w = Math.min(cw - x0, bw), h = Math.min(ch - y0, bh); if (w < 4 || h < 4) continue; const im = x.getImageData(x0, y0, w, h).data, f = new Float32Array(w * h); for (let i = 0; i < f.length; i++) { const a = im[i * 4 + 3]; f[i] = a > 250 ? 1e9 : a > 127 ? (a / 255 - .5) ** 2 : 0; } edt(f, w, h); const cap = Math.max(2.2, fs * .055); for (let i = 0; i < f.length; i++) f[i] = f[i] ? Math.min(Math.sqrt(f[i]), cap) : im[i * 4 + 3] / 255 - .5;
      for (let n = fs > 110 ? 3 : fs > 60 ? 2 : fs > 34 ? 1 : 0; n--;) { const t = new Float32Array(f); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; f[k] = (t[k] * 4 + (t[k - 1] + t[k + 1] + t[k - w] + t[k + w]) * 2 + t[k - w - 1] + t[k - w + 1] + t[k + w - 1] + t[k + w + 1]) / 16; } }   // 잔주름을 편다
      for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i, al = im[k * 4 + 3]; if (!al && !im[k * 4 - 1] && !im[k * 4 + 7]) continue; const o = ((y0 + j) * cw + x0 + i) * 4; if (al < out[o + 2]) continue; let gx = (f[k + 1] - f[k - 1]) * 2 + f[k + 1 - w] - f[k - 1 - w] + f[k + 1 + w] - f[k - 1 + w], gy = (f[k + w] - f[k - w]) * 2 + f[k + w - 1] - f[k - w - 1] + f[k + w + 1] - f[k - w + 1]; const s = 1 / 8; gx *= s; gy *= s; const l = Math.hypot(gx, gy); if (l > 1) { gx /= l; gy /= l; } out[o] = 128 + gx * 127; out[o + 1] = 128 + gy * 127; out[o + 2] = al; out[o + 3] = Math.min(255, Math.max(0, f[k] / cap * 255)); }
    }
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, cut); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cw, ch, 0, gl.RGBA, gl.UNSIGNED_BYTE, out); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return true;
  }
  const L = { x: .3, y: .25, gx: .3, gy: .25 };
  function paint() { bind(0, A, U.uA); bind(1, B, U.uB); bind(2, cut, U.uCut); gl.uniform2f(U.uRes, W, H); gl.uniform2f(U.uLight, L.x * W, L.y * H); gl.uniform2f(U.uOff, .06, .02); gl.uniform1f(U.uMix, mix); gl.uniform1f(U.uSpan, Math.max(W * .62, H * 1.04) * span); gl.uniform1f(U.uDa, da); gl.uniform1f(U.uDb, db); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  return { L, carve, paint, get busy() { return mix > 0; }, async wear(c) { const t = await stone(c); if (mix > 0) { A = B; da = db; } B = t; db = dark(c) ? 1 : 0; mix = 1e-3; return db; }, step(dt) { const k = 1 - Math.exp(-dt * 4.2); L.x += (L.gx - L.x) * k; L.y += (L.gy - L.y) * k; if (mix > 0) { mix += dt / 1.15; if (mix >= 1) { A = B; da = db; mix = 0; } } return mix > 0 || Math.abs(L.gx - L.x) + Math.abs(L.gy - L.y) > .0006; } };
}
