// マレーシアのショッピングモール100：絞り込み・お気に入り
(function () {
  'use strict';

  var MALLS = window.MALLS || [];
  var STATES = window.MALL_STATES || {};
  var TAGS = window.MALL_TAGS || [];
  var FAV_KEY = 'mts-mall-favorites';

  var state = { group: 'all', st: '', q: '', tags: [], favOnly: false };

  // ── お気に入り（localStorage が使えなくても動くように）──
  var favs = {};
  var storage = null;
  try {
    var t = '__mts_test__';
    window.localStorage.setItem(t, t);
    window.localStorage.removeItem(t);
    storage = window.localStorage;
  } catch (e) { storage = null; }
  if (storage) {
    try { favs = JSON.parse(storage.getItem(FAV_KEY) || '{}') || {}; } catch (e) { favs = {}; }
  }
  function saveFavs() {
    if (!storage) return;
    try { storage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) { /* 保存できなくても続ける */ }
  }

  // ── 部品 ──
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) { var v = String(s || ''); if (v.normalize) v = v.normalize('NFKC'); return v.toLowerCase(); }
  function stateOf(m) { return STATES[m.state] || { ja: m.state, group: 'other', color: '#1F6FB2' }; }
  function mapUrl(m) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(m.nameEn + ' ' + m.state);
  }
  var ICON_HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.4C1.2 8.4 3.3 5 6.7 5c2 0 3.4 1.1 4.3 2.4h2C13.9 6.1 15.3 5 17.3 5c3.4 0 5.5 3.4 4.2 6.6C19.5 16.4 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  var ICON_PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="2.5" fill="currentColor"/></svg>';

  // ── 検索用の文字列を先に作っておく ──
  MALLS.forEach(function (m) {
    m._hay = norm([m.nameJa, m.nameEn, m.area, m.description].join(' '));
  });

  // ── 州のセレクト（その他の州）──
  var otherStates = Object.keys(STATES).filter(function (k) { return STATES[k].group === 'other'; });
  $('state').insertAdjacentHTML('beforeend', otherStates.map(function (k) {
    var n = MALLS.filter(function (m) { return m.state === k; }).length;
    return '<option value="' + esc(k) + '">' + esc(STATES[k].ja) + '（' + n + '）</option>';
  }).join(''));

  // ── 特徴タグのボタン ──
  $('tag-list').innerHTML = TAGS.map(function (t) {
    return '<button type="button" class="tag-btn" data-tag="' + esc(t) + '" aria-pressed="false">' + esc(t) + '</button>';
  }).join('');

  // ── 州のタイル地図（位置はおおまかな並び）──
  var TILE = {
    'Kedah': [2, 1], 'Kelantan': [3, 1], 'Terengganu': [4, 1],
    'Penang': [1, 2], 'Perak': [2, 2], 'Pahang': [3, 2, 2, 2],
    'Selangor': [1, 3], 'Kuala Lumpur': [2, 3],
    'Putrajaya': [1, 4], 'Negeri Sembilan': [2, 4], 'Johor': [3, 4, 2, 2],
    'Melaka': [2, 5],
    'Sabah': [7, 2], 'Sarawak': [6, 3, 1, 2]
  };
  var SHORT = { 'Selangor': 'セラン\nゴール', 'Kuala Lumpur': 'KL', 'Negeri Sembilan': 'ヌグリ', 'Terengganu': 'トレンガヌ', 'Putrajaya': 'プトラ' };
  $('tm-grid').innerHTML = '<span class="tm-sea" aria-hidden="true"></span><span class="tm-label" aria-hidden="true">ボルネオ島</span>' +
    Object.keys(TILE).map(function (k) {
      var p = TILE[k], s = STATES[k];
      var n = MALLS.filter(function (m) { return m.state === k; }).length;
      return '<button type="button" class="tm" data-state="' + esc(k) + '" aria-pressed="false" aria-label="' + esc(s.ja) + '（' + n + '件）" style="--c:' + s.color +
        ';grid-column:' + p[0] + ' / span ' + (p[2] || 1) + ';grid-row:' + p[1] + ' / span ' + (p[3] || 1) + '"><span>' + esc(SHORT[k] || s.ja) + '</span><b>' + n + '</b></button>';
    }).join('');
  function syncTiles() {
    [].forEach.call(document.querySelectorAll('.tm'), function (b) {
      var k = b.getAttribute('data-state'), g = STATES[k].group;
      var on = state.group === 'other' ? state.st === k : (state.group !== 'all' && g === state.group);
      b.setAttribute('aria-pressed', on);
      b.classList.toggle('dim', state.group !== 'all' && !on);
    });
  }

  // ── 絞り込み ──
  function matches(m) {
    var s = stateOf(m);
    if (state.group !== 'all' && s.group !== state.group) return false;
    if (state.group === 'other' && state.st && m.state !== state.st) return false;
    if (state.q) {
      var words = norm(state.q).split(/\s+/).filter(Boolean);
      for (var i = 0; i < words.length; i++) if (m._hay.indexOf(words[i]) < 0) return false;
    }
    for (var j = 0; j < state.tags.length; j++) if (m.tags.indexOf(state.tags[j]) < 0) return false;
    if (state.favOnly && !favs[m.id]) return false;
    return true;
  }

  function card(m) {
    var s = stateOf(m);
    var on = !!favs[m.id];
    var html = '<li class="card' + (m.id === shownId ? ' on' : '') + '" style="--c:' + esc(s.color) + '">' +
      '<div class="card-head"><div class="card-title">' +
        '<h2>' + esc(m.nameJa) + '</h2>' +
        '<p class="name-en" lang="en">' + esc(m.nameEn) + '</p>' +
      '</div>' +
      '<button type="button" class="fav" data-id="' + esc(m.id) + '" aria-pressed="' + on + '" aria-label="' + esc(m.nameJa) + 'をお気に入り' + (on ? 'から外す' : 'に追加') + '">' + ICON_HEART + '</button></div>' +
      '<p class="place"><span class="state">' + esc(s.ja) + '</span>' + (m.area ? '<span class="area">' + esc(m.area) + '</span>' : '') + '</p>';
    if (m.description) html += '<p class="desc">' + esc(m.description) + '</p>';
    if (m.tags && m.tags.length) html += '<ul class="tags" aria-label="特徴">' + m.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    html += '<div class="links"><button type="button" class="show-map" data-show="' + esc(m.id) + '" aria-controls="map-panel">' + ICON_PIN + 'この画面で地図</button><a class="map" href="' + esc(mapUrl(m)) + '" target="_blank" rel="noopener noreferrer">' + ICON_PIN + 'Googleマップ<span class="sr">で見る（新しいタブ）</span></a>';
    if (m.officialUrl) html += '<a class="official" href="' + esc(m.officialUrl) + '" target="_blank" rel="noopener noreferrer">公式サイト</a>';
    html += '</div></li>';
    return html;
  }

  function render() {
    var list = MALLS.filter(matches);
    syncTiles();
    $('grid').innerHTML = list.map(card).join('');
    $('empty').hidden = list.length > 0;
    var label = { all: 'すべて', kl: 'KL', sel: 'セランゴール', other: 'その他の州' }[state.group];
    if (state.group === 'other' && state.st) label = STATES[state.st].ja;
    $('count').innerHTML = esc(label) + '：<b>' + list.length + '</b>件 ／ 全' + MALLS.length + '件' +
      (Object.keys(favs).length ? '（お気に入り ' + Object.keys(favs).length + '件）' : '');
  }

  // ── タブ（左右キーでも移動）──
  var tabs = [].slice.call(document.querySelectorAll('.tab'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tab.focus();
    state.group = tab.getAttribute('data-group');
    $('state-field').hidden = state.group !== 'other';
    if (state.group !== 'other') { state.st = ''; $('state').value = ''; }
    render();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t, false); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  $('state').addEventListener('change', function () { state.st = this.value; render(); });
  $('tm-grid').addEventListener('click', function (e) {
    var b = e.target.closest('.tm'); if (!b) return;
    var k = b.getAttribute('data-state'), g = STATES[k].group;
    if (b.getAttribute('aria-pressed') === 'true') { selectTab(tabs[0], false); return; } // もう一度押すと解除
    selectTab(document.querySelector('.tab[data-group="' + g + '"]'), false);
    if (g === 'other') { state.st = k; $('state').value = k; render(); }
  });
  $('q').addEventListener('input', function () { state.q = this.value.trim(); render(); });
  $('tag-list').addEventListener('click', function (e) {
    var b = e.target.closest('.tag-btn'); if (!b) return;
    var t = b.getAttribute('data-tag');
    var i = state.tags.indexOf(t);
    if (i >= 0) state.tags.splice(i, 1); else state.tags.push(t);
    b.setAttribute('aria-pressed', i < 0);
    render();
  });
  $('fav-only').addEventListener('change', function () { state.favOnly = this.checked; render(); });

  // ── ページ内の地図（Googleマップの埋め込み。APIキー不要の検索表示）──
  var shownId = null;
  var wide = window.matchMedia ? window.matchMedia('(min-width: 1000px)') : { matches: true };
  var lastOpener = null;
  function showMap(id, opener) {
    var m = MALLS.filter(function (x) { return x.id === id; })[0]; if (!m) return;
    shownId = id;
    lastOpener = opener || null;
    var q = encodeURIComponent(m.nameEn + ' ' + m.state);
    $('map-title').innerHTML = esc(m.nameJa) + '<small lang="en">' + esc(m.nameEn) + '</small>';
    $('map-body').innerHTML = '<iframe title="' + esc(m.nameJa) + 'の地図（Googleマップ）" src="https://www.google.com/maps?q=' + q + '&amp;hl=ja&amp;output=embed" referrerpolicy="no-referrer-when-downgrade"></iframe>';
    $('map-open').href = mapUrl(m);
    $('map-foot').hidden = false;
    $('map-panel').classList.add('open');
    document.body.classList.add('map-open');
    [].forEach.call(document.querySelectorAll('.card.on'), function (c) { c.classList.remove('on'); });
    var b = $('grid').querySelector('[data-show="' + id + '"]');
    if (b) b.closest('.card').classList.add('on');
    if (!wide.matches) $('map-title').focus();
  }
  function closeMap() {
    $('map-panel').classList.remove('open');
    document.body.classList.remove('map-open');
    if (lastOpener && document.body.contains(lastOpener)) lastOpener.focus();
  }
  $('map-close').addEventListener('click', closeMap);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !wide.matches && $('map-panel').classList.contains('open')) closeMap();
  });

  $('grid').addEventListener('click', function (e) {
    var sm = e.target.closest('.show-map');
    if (sm) { showMap(sm.getAttribute('data-show'), sm); return; }
    var b = e.target.closest('.fav'); if (!b) return;
    var id = b.getAttribute('data-id');
    if (favs[id]) delete favs[id]; else favs[id] = 1;
    saveFavs();
    if (state.favOnly) { render(); return; }
    var on = !!favs[id];
    var name = b.closest('.card').querySelector('h2').textContent;
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', name + 'をお気に入り' + (on ? 'から外す' : 'に追加'));
    render();
    var again = $('grid').querySelector('.fav[data-id="' + id + '"]');
    if (again) again.focus();
  });

  function reset() {
    state.q = ''; state.tags = []; state.favOnly = false; state.st = '';
    $('q').value = ''; $('state').value = ''; $('fav-only').checked = false;
    [].forEach.call(document.querySelectorAll('.tag-btn'), function (b) { b.setAttribute('aria-pressed', 'false'); });
    selectTab(tabs[0], false);
  }
  $('reset').addEventListener('click', reset);
  $('reset2').addEventListener('click', function () { reset(); $('q').focus(); });

  // スマホでは州の地図を最初は閉じておく（一覧をすぐ見られるように）
  if (window.matchMedia && window.matchMedia('(max-width: 899px)').matches) document.querySelector('.tilemap').removeAttribute('open');

  render();
})();
