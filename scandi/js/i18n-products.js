/* ===== 제품 데이터 -> EN 사전 연결 (쇼룸 / 제품 상세 전용) =====

   제품명·컬렉션명은 JSON 에서 렌더되므로 i18n-en.js 의 정적 사전만으로는
   EN 모드에서 한국어가 그대로 남는다. 그렇다고 컴포넌트 렌더 코드에 언어
   분기를 넣으면 토글 때마다 재렌더를 강제해야 한다.

   대신 JSON 이 이미 들고 있는 en / collectionEn 값을 런타임에 사전으로
   합쳐 넣는다. 그러면 기존 텍스트 치환 엔진이 알아서 바꿔 준다 —
   데이터의 출처는 JSON 한 곳으로 유지되고, 렌더 코드는 건드리지 않는다.

   색상 상세의 "이 컬러로 시공한 공간" 캡션(지역 · 형태)도 같은 방식이다 —
   data/case-refs.json 이 영문(labelEn)을 같이 들고 있다.

   합치는 시점(2026-12 수정): 사전 본체(js/i18n-en.js)는 EN 을 고른 순간에야 내려받는다.
   예전에는 본체가 오기 전에 여기서 window.I18N_EN = {} 를 만들어 버려서, i18n.js 가
   "사전이 이미 있다"고 보고 본체를 받지 않았다 — 페이지를 연 뒤 EN 을 누르면 제품명만
   바뀌고 메뉴·버튼은 한국어로 남았다. 지금은 본체가 있으면 거기에 합치고, 없으면
   본체가 window.I18N_EN 에 대입되는 순간에 끼어들어 합친다(i18n-portfolio.js 와 같은 방식).

   이 파일은 카탈로그를 쓰는 페이지(showroom, product-detail)에만 넣는다. */
(function () {
  var FILES = [
    'data/products-terracanto.json',
    'data/products-viatera.json',
    'data/products-himacs.json',
    'data/products-bmc.json',
  ];
  var CASE_REFS = 'data/case-refs.json';

  var ADD = {};   /* 한국어 -> 영문. 사전 본체에 이미 있는 키는 덮지 않는다 */

  function collect(list) {
    list.forEach(function (p) {
      if (!p) return;
      if (p.name && p.en && ADD[p.name] === undefined) ADD[p.name] = p.en;
      if (p.collection && p.collectionEn && ADD[p.collection] === undefined) ADD[p.collection] = p.collectionEn;
    });
  }
  function collectCaseRefs(refs) {
    Object.keys(refs || {}).forEach(function (code) {
      ((refs[code] && refs[code].items) || []).forEach(function (it) {
        if (it && it.label && it.labelEn && ADD[it.label] === undefined) ADD[it.label] = it.labelEn;
      });
    });
  }

  /* 이미 있는 키는 덮지 않는다 — 정적 사전이 문맥을 더 잘 아는 경우가 있다 */
  function mergeInto(base) {
    var added = 0;
    for (var k in ADD) {
      if (Object.prototype.hasOwnProperty.call(ADD, k) && base[k] === undefined) { base[k] = ADD[k]; added++; }
    }
    return added;
  }

  function attach() {
    if (window.I18N_EN) {
      /* 사전이 늘었으니 지금 EN 모드라면 다시 훑어 준다 */
      if (mergeInto(window.I18N_EN) && window.EunsungI18n && window.EunsungI18n.refresh) window.EunsungI18n.refresh();
      return;
    }
    /* 본체가 아직 없다 — window.I18N_EN 에 대입되는 순간 합친다. 그 전에는 undefined 로 보여야
       i18n.js 가 본체를 내려받는다(값이 있으면 받지 않는다). */
    var store;
    try {
      Object.defineProperty(window, 'I18N_EN', {
        configurable: true, enumerable: true,
        get: function () { return store; },
        set: function (v) { store = v; if (v && typeof v === 'object') mergeInto(v); }
      });
    } catch (e) { /* 합치지 못해도 한국어로는 정상 동작한다 */ }
  }

  function init() {
    if (!window.fetch) return;
    Promise.all(FILES.map(function (f) {
      return fetch(f).then(function (r) { return r.json(); })['catch'](function () { return []; });
    }).concat([
      fetch(CASE_REFS).then(function (r) { return r.ok ? r.json() : {}; })['catch'](function () { return {}; })
    ])).then(function (sets) {
      var caseRefs = sets.pop();
      sets.forEach(function (s) { if (s && s.length) collect(s); });
      collectCaseRefs(caseRefs);
      attach();
    })['catch'](function () { /* 사전이 안 붙어도 한국어로는 정상 동작한다 */ });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
