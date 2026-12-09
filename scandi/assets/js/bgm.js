/* ============================================================================
   bgm.js — 메인 페이지 배경음악 + SOUND ON/OFF 버튼 (2026-12)

   · 음원: assets/audio/bgm-bach-prelude-c.mp3 (출처·라이선스는 assets/audio/CREDITS.txt)
   · 히어로 영상과 별개의 <audio> 로 반복 재생한다 — 영상이 되감기거나 멈춰도 음악은 이어진다.
   · 기본 볼륨 15%, 시작할 때 3초 페이드인.
   · 브라우저 자동 재생 제한: 먼저 바로 재생을 시도하고, 막히면 첫 클릭·터치·키 입력에서 시작한다.
   · 방문자가 끄면 localStorage 에 남겨 다음 방문에도 자동으로 켜지 않는다.
   · 버튼은 오른쪽 아래 고정. 플로팅 상담 버튼(.iw-root) · 연말 팝업 탭(.esh-mini) · 모바일 하단 CTA 바
     (.es-ctabar) · 히어로 띠의 일시정지 버튼과 겹치지 않게 자리를 스스로 잡는다.
     모바일(≤768)은 자리가 좁아 동그란 버튼만 두고, 상태가 바뀔 때 SOUND ON / OFF 글자를 잠깐 펼친다.
   · CSS 는 이 파일이 직접 주입한다(mobile-nav.js 와 같은 방식 — /assets/ 장기 캐시와 세대가 어긋나지 않게).
   · 음원을 바꿀 땐 새 파일 이름으로 올리고 CONFIG.SRC 와 index.html 의 ?v= 를 함께 바꾼다.
   · 끄려면 index.html 의 bgm.js script 태그 한 줄만 지우면 된다.
============================================================================ */
(function () {
  'use strict';
  if (window.__esBgm) return;
  window.__esBgm = 1;

  var CONFIG = {
    SRC: 'assets/audio/bgm-bach-prelude-c.mp3',
    VOLUME: 0.15,     // 기본 볼륨 15%
    FADE_IN: 3.0,     // 초
    FADE_OUT: 0.6,    // 초
    KEY: 'es_bgm'     // localStorage — 'off': 방문자가 껐다 / 'on': 방문자가 직접 켰다
  };

  var win = window, doc = document;
  var ls = (function () { try { var s = win.localStorage; s.getItem(CONFIG.KEY); return s; } catch (e) { return null; } })();
  var saved = ls ? ls.getItem(CONFIG.KEY) : null;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  /* 켜고 싶은 상태인가 — 기본은 켬. 방문자가 껐거나(저장됨) 데이터 절약 모드면 끔으로 시작한다 */
  var wanted = saved === 'on' || (saved !== 'off' && !saveData);

  var audio = null, ctx = null, gain = null, useGain = false;
  var fadeTimer = null, starting = false, byHand = false, stopping = false, selfPause = false, resumeOnShow = false, armed = false;
  var btn = null, stateEl = null, lastOn = null, tipTimer = null;
  var mqSmall = win.matchMedia ? win.matchMedia('(max-width:768px)') : { matches: false };

  var GESTURES = ['pointerup', 'touchend', 'click', 'keydown'];   // 브라우저가 "사용자 동작"으로 쳐 주는 입력

  function save(v) { try { if (ls) ls.setItem(CONFIG.KEY, v); } catch (e) { /* 무시 */ } }

  /* ─────────────────────────── 오디오 ─────────────────────────── */
  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'none';
    audio.loop = true;
    audio.setAttribute('playsinline', '');
    audio.src = CONFIG.SRC;
    /* iOS 는 audio.volume 을 스크립트로 바꿀 수 없다(읽으면 늘 1). 그때만 Web Audio 의 GainNode 로 15% 를 만든다 */
    try { audio.volume = 0.5; useGain = Math.abs(audio.volume - 0.5) > 0.01; } catch (e) { useGain = true; }
    if (!useGain) audio.volume = 0;
    audio.addEventListener('play', paint);
    audio.addEventListener('playing', paint);
    audio.addEventListener('pause', function () {
      /* 우리가 멈춘 게 아니면(잠금 화면 컨트롤 · 전화 등) 방문자가 끈 것으로 본다 — 저장하지는 않는다 */
      if (!selfPause && !doc.hidden) { wanted = false; disarm(); }
      selfPause = false; stopping = false;
      paint();
    });
    audio.addEventListener('error', function () { wanted = false; starting = false; disarm(); paint(); });
    return audio;
  }

  /* 사용자 동작(클릭·터치) 안에서만 부른다 */
  function ensureGain() {
    if (gain) return true;
    var AC = win.AudioContext || win.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      var src = ctx.createMediaElementSource(audio);
      gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(gain);
      gain.connect(ctx.destination);
      /* 앱을 오갔다 돌아오면 iOS 가 오디오 컨텍스트를 재워 둘 때가 있다 — 다음 터치에서 깨운다 */
      GESTURES.forEach(function (n) {
        win.addEventListener(n, function () {
          if (ctx && ctx.state !== 'running' && isOn()) { try { ctx.resume(); } catch (e) { /* 무시 */ } }
        }, { capture: true, passive: true });
      });
      return true;
    } catch (e) { gain = null; return false; }
  }

  function level() { return useGain ? (gain ? gain.gain.value : 0) : audio.volume; }
  function setLevel(v) {
    v = Math.max(0, Math.min(1, v));
    if (useGain) { if (gain) gain.gain.value = v; } else { try { audio.volume = v; } catch (e) { /* 무시 */ } }
  }
  function fadeTo(target, sec, done) {
    if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
    var from = level(), t0 = Date.now(), ms = Math.max(1, sec * 1000);
    fadeTimer = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / ms);
      setLevel(from + (target - from) * (k * k * (3 - 2 * k)));   // 부드럽게 시작하고 부드럽게 닿는다
      if (k >= 1) { clearInterval(fadeTimer); fadeTimer = null; if (done) done(); }
    }, 40);
  }

  function isOn() { return !!audio && !audio.paused && !stopping; }

  /* gesture: 사용자 동작 안에서 불렸는가 / explicit: 방문자가 SOUND 버튼을 직접 눌렀는가 */
  function start(gesture, explicit) {
    if (starting || isOn()) return;
    ensureAudio();
    if (useGain && !gain) {
      if (!gesture) { arm(); return; }
      /* 볼륨을 낮출 방법이 없으면(아주 오래된 브라우저) 자동으로는 틀지 않는다 — 버튼을 직접 눌렀을 때만 */
      if (!ensureGain() && !explicit) { wanted = false; disarm(); paint(); return; }
    }
    if (ctx && ctx.state !== 'running') { try { ctx.resume(); } catch (e) { /* 무시 */ } }
    if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
    starting = true; byHand = !!gesture; stopping = false;
    setLevel(0);
    var p;
    try { p = audio.play(); } catch (e) { p = null; starting = false; arm(); paint(); return; }
    var ok = function () {
      starting = false; disarm();
      fadeTo(gain || !useGain ? CONFIG.VOLUME : 1, CONFIG.FADE_IN);
      session();
      paint();
    };
    var fail = function () { starting = false; if (wanted) arm(); paint(); };   // 자동 재생이 막힘 → 첫 동작을 기다린다
    if (p && typeof p.then === 'function') p.then(ok, fail); else ok();
    paint();
  }

  function stop(now) {
    if (!audio || audio.paused) return;
    var end = function () { selfPause = true; try { audio.pause(); } catch (e) { /* 무시 */ } };
    if (now) { if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; } setLevel(0); end(); return; }
    stopping = true;
    fadeTo(0, CONFIG.FADE_OUT, end);
  }

  /* 잠금 화면·알림 영역에 뜨는 재생 정보 */
  function session() {
    try {
      if ('mediaSession' in navigator && win.MediaMetadata && !navigator.mediaSession.metadata) {
        navigator.mediaSession.metadata = new win.MediaMetadata({ title: 'Prelude in C major, BWV 846', artist: 'J.S. Bach', album: 'EUNSUNG' });
      }
    } catch (e) { /* 무시 */ }
  }

  /* ───────────────────── 자동 재생 제한 대응 ───────────────────── */
  function onGesture(e) {
    if (!wanted) { disarm(); return; }
    if (btn && e.target && btn.contains(e.target)) return;   // 버튼 자체는 버튼의 클릭 핸들러가 맡는다
    start(true, false);
  }
  function arm() {
    if (armed) return; armed = true;
    GESTURES.forEach(function (n) { win.addEventListener(n, onGesture, { capture: true, passive: true }); });
  }
  function disarm() {
    if (!armed) return; armed = false;
    GESTURES.forEach(function (n) { win.removeEventListener(n, onGesture, { capture: true }); });
  }

  /* ─────────────────────────── 버튼 ─────────────────────────── */
  var CSS = [
    '.esb{position:fixed;right:24px;bottom:24px;z-index:8999;display:inline-flex;align-items:center;gap:9px;height:32px;margin:0;padding:0 13px 0 12px;border:0;border-radius:8px;background:#fff;color:#16202A;font:600 12px/1 "Manrope","Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,system-ui,sans-serif;letter-spacing:.03em;white-space:nowrap;cursor:pointer;box-shadow:0 2px 12px rgba(0,0,0,.12);-webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;opacity:0;visibility:hidden;transition:opacity .4s ease,visibility 0s linear .4s,bottom .3s ease,transform .2s ease}',
    '.esb.is-ready{opacity:1;visibility:visible;transition:opacity .4s ease,bottom .3s ease,transform .2s ease}',
    '.esb::after{content:"";position:absolute;left:-4px;right:-4px;top:-7px;bottom:-7px}',
    '.esb:hover{transform:translateY(-1px)}',
    '.esb:focus-visible{outline:2px solid #16202A;outline-offset:3px}',
    '.esb-eq{position:relative;display:inline-flex;align-items:flex-end;gap:2px;width:10px;height:12px}',
    '.esb-eq i{display:block;width:2px;height:5px;border-radius:1px;background:currentColor;opacity:.38;transition:opacity .3s ease}',
    '.esb-eq i:nth-child(2){height:10px}',
    '.esb-eq i:nth-child(3){height:7px}',
    /* 꺼짐: 막대 위에 빗금 한 줄 */
    '.esb-eq::after{content:"";position:absolute;left:-3px;right:-3px;top:50%;height:1.5px;margin-top:-.75px;border-radius:1px;background:currentColor;opacity:.7;transform:rotate(-40deg);transition:opacity .3s ease}',
    '.esb.is-on .esb-eq::after{opacity:0}',
    '.esb-t{display:inline-flex;gap:.38em}',
    '.esb-s{display:inline-block;min-width:1.95em;text-align:left;color:rgba(22,32,42,.55);transition:color .3s ease}',
    '.esb.is-on .esb-s{color:#16202A}',
    '.esb.is-on .esb-eq i{opacity:1;animation:esb-eq 1.3s ease-in-out infinite}',
    '.esb.is-on .esb-eq i:nth-child(2){animation-delay:-.45s}',
    '.esb.is-on .esb-eq i:nth-child(3){animation-delay:-.9s}',
    '@keyframes esb-eq{0%,100%{height:3px}50%{height:12px}}',
    '@media (max-width:768px){.esb{right:14px;gap:0;justify-content:center;min-width:32px;padding:0 11px;border-radius:16px;font-size:11.5px}.esb-t{max-width:0;margin-left:0;opacity:0;overflow:hidden;transition:max-width .35s ease,margin-left .35s ease,opacity .25s ease}.esb.is-tip .esb-t{max-width:90px;margin-left:8px;opacity:1}}',
    '@media (prefers-reduced-motion:reduce){.esb,.esb.is-ready{transition:opacity .2s}.esb:hover{transform:none}.esb.is-on .esb-eq i{animation:none;height:8px}.esb.is-on .esb-eq i:nth-child(2){height:12px}.esb.is-on .esb-eq i:nth-child(3){height:5px}}',
    '@media print{.esb{display:none}}'
  ].join('');

  function build() {
    var st = doc.createElement('style');
    st.setAttribute('data-esb', '');
    st.textContent = CSS;
    doc.head.appendChild(st);

    btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'esb';
    btn.innerHTML = '<span class="esb-eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="esb-t" aria-hidden="true"><span>SOUND</span><span class="esb-s">OFF</span></span>';
    stateEl = btn.querySelector('.esb-s');
    btn.addEventListener('click', function () {
      if (isOn() || starting) { wanted = false; save('off'); disarm(); stop(false); }
      else { wanted = true; save('on'); start(true, true); }
      paint();
    });
    doc.body.appendChild(btn);
  }

  function paint() {
    if (!btn) return;
    var on = isOn() || (starting && byHand);   // 자동 재생을 떠보는 동안에는 켜진 것으로 그리지 않는다
    var en = String(doc.documentElement.lang || 'ko').toLowerCase().indexOf('en') === 0;
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', en ? (on ? 'Turn background music off' : 'Turn background music on') : (on ? '배경음악 끄기' : '배경음악 켜기'));
    stateEl.textContent = on ? 'ON' : 'OFF';
    if (lastOn !== null && lastOn !== on) tip();
    lastOn = on;
  }
  /* 모바일에서는 동그란 버튼만 두고, 상태가 바뀔 때 SOUND ON / OFF 글자를 잠깐 펼쳐 보여준다 */
  function tip() {
    if (!btn || !mqSmall.matches) return;
    btn.classList.add('is-tip');
    clearTimeout(tipTimer);
    tipTimer = setTimeout(function () { btn.classList.remove('is-tip'); }, 2400);
  }

  /* ───────────────────────── 버튼 자리 ─────────────────────────
     데스크톱: 플로팅 상담 버튼 묶음 위(연말 팝업 탭이 떠 있으면 그 위).
     모바일: 하단 CTA 바 위. 히어로 띠(일시정지 버튼)가 그 자리에 보이는 동안은 띠 위로 올라간다. */
  function box(el) {
    if (!el) return null;
    var cs = win.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return null;
    var r = el.getBoundingClientRect();
    return (r.width < 2 || r.height < 2) ? null : r;
  }
  function place() {
    if (!btn) return;
    var vh = win.innerHeight, h = btn.offsetHeight || 32, b = 24;
    var iw = box(doc.getElementById('iwRoot'));
    var bar = box(doc.getElementById('esCtabar'));
    var mini = box(doc.querySelector('.esh-mini.is-open'));
    if (iw) b = Math.max(b, vh - iw.top + 14);
    if (bar) {
      b = Math.max(b, vh - bar.top + 12);
      var band = box(doc.querySelector('.hh-band'));
      if (band && band.bottom > vh - b - h - 6 && band.top < vh - b + 6) b = Math.max(b, vh - bar.top + band.height + 10);
    }
    if (mini) b = Math.max(b, vh - mini.top + (bar ? 6 : 12));
    btn.style.bottom = Math.round(b) + 'px';
  }
  var raf = 0;
  function placeSoon() {
    if (raf) return;
    raf = (win.requestAnimationFrame || win.setTimeout)(function () { raf = 0; place(); }, 16);
  }

  /* ─────────────────────────── 진입점 ─────────────────────────── */
  function init() {
    build();
    place();
    paint();
    [0, 300, 900, 2000, 4000].forEach(function (ms) { setTimeout(function () { place(); btn.classList.add('is-ready'); }, ms + 60); });

    win.addEventListener('resize', placeSoon);
    win.addEventListener('orientationchange', placeSoon);
    win.addEventListener('scroll', placeSoon, { passive: true });
    /* 연말 팝업이 접히고 펴지거나 상담 버튼이 나중에 붙는 것을 따라간다 */
    if ('MutationObserver' in win) {
      new MutationObserver(function () { placeSoon(); setTimeout(place, 450); })
        .observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }

    /* 탭을 떠나면 멈추고, 돌아오면 이어서 */
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) {
        if (audio && !audio.paused) { resumeOnShow = !stopping; stop(true); }
      } else if (resumeOnShow) {
        resumeOnShow = false;
        if (wanted) start(false, false);
      }
    });
    win.addEventListener('pagehide', function () { if (audio && !audio.paused) { resumeOnShow = wanted && !stopping; stop(true); } });
    win.addEventListener('pageshow', function (e) { if (e.persisted && resumeOnShow && wanted) { resumeOnShow = false; arm(); start(false, false); } });

    if (wanted) {
      arm();
      var kick = function () { if (wanted && !doc.hidden) start(false, false); };
      if (doc.readyState === 'complete') setTimeout(kick, 700);
      else win.addEventListener('load', function () { setTimeout(kick, 700); });
    }
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
