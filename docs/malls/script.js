// マレーシアのショッピングモール100：地図（Leaflet＋OpenStreetMap）と一覧・絞り込み・お気に入り
(function () {
  'use strict';

  var MALLS = window.MALLS || [];
  var STATES = window.MALL_STATES || {};
  var TAGS = window.MALL_TAGS || [];
  var FAV_KEY = 'mts-mall-favorites';
  var ORDER = Object.keys(STATES);

  var state = { group: 'all', st: '', q: '', tags: [], favOnly: false };
  var shownId = null;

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
  // 検索用：中黒・ハイフン・空白などを除いて比べる（「クイーンズベイモール」でも「クイーンズベイ・モール」でも見つかるように）
  function squash(s) { return norm(s).replace(/[\s・･·\-‐‑–—_.,、。（）()'’&]/g, ''); }
  function stateOf(m) { return STATES[m.state] || { ja: m.state, group: 'other', color: '#1F6FB2' }; }
  function byId(id) { for (var i = 0; i < MALLS.length; i++) if (MALLS[i].id === id) return MALLS[i]; return null; }
  function gmapUrl(m) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(m.nameEn + ' ' + m.state);
  }
  var ICON_HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.4C1.2 8.4 3.3 5 6.7 5c2 0 3.4 1.1 4.3 2.4h2C13.9 6.1 15.3 5 17.3 5c3.4 0 5.5 3.4 4.2 6.6C19.5 16.4 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

  // ── 検索用の文字列を先に作っておく ──
  MALLS.forEach(function (m) {
    m._hay = squash([m.nameJa, m.nameEn, m.area, m.description, m.more, (m.tags || []).join(' ')].join(' '));
  });
  $('fact-n').textContent = MALLS.length;

  // ── 州のセレクト（その他の州）──
  var otherStates = ORDER.filter(function (k) { return STATES[k].group === 'other'; });
  $('state').insertAdjacentHTML('beforeend', otherStates.map(function (k) {
    var n = MALLS.filter(function (m) { return m.state === k; }).length;
    return '<option value="' + esc(k) + '">' + esc(STATES[k].ja) + '（' + n + '）</option>';
  }).join(''));

  // ── 特徴タグのボタン ──
  $('tag-list').innerHTML = TAGS.map(function (t) {
    return '<button type="button" class="tag-btn" data-tag="' + esc(t) + '" aria-pressed="false">' + esc(t) + '</button>';
  }).join('');

  // ── 地図 ──
  var map = null, cluster = null, markers = {};
  var MY_BOUNDS = [[1.2, 100.0], [7.0, 118.6]]; // マレーシア全体
  var PENINSULA = [[1.25, 100.1], [6.75, 104.4]]; // マレー半島（モールの多くはここ）
  // 最初の表示：PCはマレーシア全体（ピンが画面の上寄りに来るよう下に余白）、スマホは半島を大きく
  function fitHome() {
    var narrow = window.matchMedia && window.matchMedia('(max-width: 999px)').matches;
    if (narrow) map.fitBounds(PENINSULA);
    else map.fitBounds(MY_BOUNDS, { paddingTopLeft: [20, 20], paddingBottomRight: [20, 220] });
  }
  function pinIcon(color, on) {
    return L.divIcon({
      className: 'pin' + (on ? ' on' : ''), iconSize: [26, 34], iconAnchor: [13, 33], popupAnchor: [0, -30],
      html: '<svg viewBox="0 0 26 34" aria-hidden="true"><path d="M13 33S2 21 2 12.5a11 11 0 0 1 22 0C24 21 13 33 13 33z" fill="' + color + '" stroke="#fff" stroke-width="2"/><circle cx="13" cy="12.5" r="4.2" fill="#fff"/></svg>'
    });
  }
  function popupHtml(m) {
    var s = stateOf(m);
    var h = '<div class="pop"><h3>' + esc(m.nameJa) + '</h3><p class="en" lang="en">' + esc(m.nameEn) + '</p>' +
      '<p class="area">' + esc(s.ja) + (m.area ? '・' + esc(m.area) : '') + '</p>';
    if (m.description) h += '<p class="desc">' + esc(m.description) + '</p>';
    if (m.more) h += '<p class="desc">' + esc(m.more) + '</p>';
    h += '<div class="links"><a href="' + esc(gmapUrl(m)) + '" target="_blank" rel="noopener noreferrer">Googleマップ<span class="sr">で見る（新しいタブ）</span></a>';
    if (m.officialUrl) h += '<a href="' + esc(m.officialUrl) + '" target="_blank" rel="noopener noreferrer">公式サイト<span class="sr">（新しいタブ）</span></a>';
    return h + '</div></div>';
  }
  if (window.L && $('map')) {
    map = L.map('map', { zoomSnap: 0.25, scrollWheelZoom: true, minZoom: 4 });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    }).addTo(map);
    fitHome();
    setTimeout(function () { map.invalidateSize(); if (!shownId) fitHome(); }, 200); // レイアウトが決まってから合わせ直す
    cluster = L.markerClusterGroup({
      showCoverageOnHover: false, maxClusterRadius: 44, spiderfyOnMaxZoom: true,
      iconCreateFunction: function (c) {
        var n = c.getChildCount();
        return L.divIcon({ className: '', iconSize: n > 9 ? [48, 48] : [40, 40], html: '<div class="mc' + (n > 9 ? ' big' : '') + '">' + n + '</div>' });
      }
    });
    map.addLayer(cluster);
    MALLS.forEach(function (m) {
      if (!m.ll) return;
      var mk = L.marker(m.ll, { icon: pinIcon(stateOf(m).color), title: m.nameJa, alt: m.nameJa, riseOnHover: true });
      mk.bindPopup(function () { return popupHtml(m); }, { maxWidth: 280 });
      mk.on('click', function () { select(m.id, 'map'); });
      mk.on('popupclose', function () { if (shownId === m.id) setOn(null); });
      markers[m.id] = mk;
    });
  }

  // ── 絞り込み ──
  function matches(m) {
    var s = stateOf(m);
    if (state.group !== 'all' && s.group !== state.group) return false;
    if (state.group === 'other' && state.st && m.state !== state.st) return false;
    if (state.q) {
      var words = norm(state.q).split(/\s+/).map(squash).filter(Boolean);
      for (var i = 0; i < words.length; i++) if (m._hay.indexOf(words[i]) < 0) return false;
    }
    for (var j = 0; j < state.tags.length; j++) if (m.tags.indexOf(state.tags[j]) < 0) return false;
    if (state.favOnly && !favs[m.id]) return false;
    return true;
  }

  function row(m) {
    var s = stateOf(m);
    var on = !!favs[m.id];
    var h = '<li class="row' + (m.id === shownId ? ' on' : '') + '" data-id="' + esc(m.id) + '" style="--c:' + esc(s.color) + '">' +
      '<button type="button" class="row-main" data-go="' + esc(m.id) + '">' +
        '<b>' + esc(m.nameJa) + '</b><span class="en" lang="en">' + esc(m.nameEn) + '</span>' +
        '<span class="area">' + esc(s.ja) + (m.area ? '・' + esc(m.area) : '') + '</span>';
    if (m.description) h += '<span class="desc">' + esc(m.description) + '</span>';
    if (m.more) h += '<span class="more-tx">' + esc(m.more) + '</span>';
    if (m.tags && m.tags.length) h += '<span class="tags">' + m.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</span>';
    h += '<span class="sr">（' + (m.ll ? '地図で見る' : 'Googleマップで見る') + '）</span></button>' +
      '<button type="button" class="fav" data-id="' + esc(m.id) + '" aria-pressed="' + on + '" aria-label="' + esc(m.nameJa) + 'をお気に入り' + (on ? 'から外す' : 'に追加') + '">' + ICON_HEART + '</button></li>';
    return h;
  }

  var lastKey = null;
  function render(keepView) {
    var list = MALLS.filter(matches);
    // 州ごとに見出しをつけて並べる
    var html = '', cur = '';
    list.slice().sort(function (a, b) { return ORDER.indexOf(a.state) - ORDER.indexOf(b.state); }).forEach(function (m) {
      if (m.state !== cur) {
        cur = m.state;
        var s = stateOf(m), n = list.filter(function (x) { return x.state === cur; }).length;
        html += '<li class="st-head" style="--c:' + esc(s.color) + '" aria-hidden="true">' + esc(s.ja) + '（' + n + '）</li>';
      }
      html += row(m);
    });
    $('list').innerHTML = html;
    $('empty').hidden = list.length > 0;
    var label = { all: 'すべて', kl: 'KL', sel: 'セランゴール', other: 'その他の州' }[state.group];
    if (state.group === 'other' && state.st) label = STATES[state.st].ja;
    var nf = Object.keys(favs).length;
    $('count').innerHTML = esc(label) + '：<b>' + list.length + '</b>件 ／ 全' + MALLS.length + '件' + (nf ? '（お気に入り ' + nf + '件）' : '');
    var nOn = state.tags.length + (state.favOnly ? 1 : 0);
    $('on-n').hidden = !nOn; $('on-n').textContent = nOn + '件選択中';

    // 地図のピンも同じ条件で
    if (cluster) {
      var key = list.map(function (m) { return m.id; }).join(',');
      if (key !== lastKey) {
        lastKey = key;
        cluster.clearLayers();
        var shown = list.filter(function (m) { return markers[m.id]; }).map(function (m) { return markers[m.id]; });
        cluster.addLayers(shown);
        if (!keepView) {
          if (shown.length && list.length < MALLS.length) map.fitBounds(L.featureGroup(shown).getBounds(), { padding: [40, 40], maxZoom: 14 });
          else fitHome();
        }
      }
    }
  }

  // ── 選ぶ（一覧→地図、地図→一覧）──
  var wide = window.matchMedia ? window.matchMedia('(min-width: 1000px)') : { matches: true };
  function setOn(id) {
    if (shownId && markers[shownId]) markers[shownId].setIcon(pinIcon(stateOf(byId(shownId)).color));
    shownId = id;
    [].forEach.call(document.querySelectorAll('.row.on'), function (r) { r.classList.remove('on'); });
    if (!id) return null;
    if (markers[id]) markers[id].setIcon(pinIcon(stateOf(byId(id)).color, true));
    var r = $('list').querySelector('.row[data-id="' + id + '"]');
    if (r) r.classList.add('on');
    return r;
  }
  function select(id, from) {
    var m = byId(id); if (!m) return;
    var r = setOn(id);
    if (from === 'map' || from === 'hash') {
      // PCでは一覧の中だけをスクロール（ページは動かさない）
      if (r && wide.matches) {
        var box = $("list"), top = r.offsetTop; // .list は position: relative
        if (top < box.scrollTop + 30 || top > box.scrollTop + box.clientHeight - 80) box.scrollTop = top - 60;
      }
      if (from === 'map') return;
    }
    if (!markers[id]) { window.open(gmapUrl(m), '_blank', 'noopener'); return; } // 位置が分からないモールはGoogleマップで
    if (!wide.matches) $('map').scrollIntoView({ behavior: 'smooth', block: 'center' });
    cluster.zoomToShowLayer(markers[id], function () {
      if (map.getZoom() < 14) map.setView(markers[id].getLatLng(), 14);
      markers[id].openPopup();
    });
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  }

  // ── 操作 ──
  var tabs = [].slice.call(document.querySelectorAll('.tab'));
  function selectTab(tab, focus) {
    tabs.forEach(function (x) {
      var on = x === tab;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
    });
    if (focus) tab.focus();
    state.group = tab.getAttribute('data-group');
    $('state-field').hidden = state.group !== 'other';
    if (state.group !== 'other') { state.st = ''; $('state').value = ''; }
    render();
  }
  tabs.forEach(function (x, i) {
    x.addEventListener('click', function () { selectTab(x, false); });
    x.addEventListener('keydown', function (e) {
      var j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault(); selectTab(tabs[(j + tabs.length) % tabs.length], true);
    });
  });
  $('state').addEventListener('change', function () { state.st = this.value; render(); });
  var qTimer = null;
  $('q').addEventListener('input', function () {
    var v = this.value.trim();
    clearTimeout(qTimer);
    qTimer = setTimeout(function () { state.q = v; render(); }, 180);
  });
  $('tag-list').addEventListener('click', function (e) {
    var b = e.target.closest('.tag-btn'); if (!b) return;
    var tg = b.getAttribute('data-tag');
    var i = state.tags.indexOf(tg);
    if (i >= 0) state.tags.splice(i, 1); else state.tags.push(tg);
    b.setAttribute('aria-pressed', i < 0);
    render();
  });
  $('fav-only').addEventListener('change', function () { state.favOnly = this.checked; render(); });

  $('list').addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]');
    if (go) { select(go.getAttribute('data-go'), 'list'); return; }
    var b = e.target.closest('.fav'); if (!b) return;
    var id = b.getAttribute('data-id');
    if (favs[id]) delete favs[id]; else favs[id] = 1;
    saveFavs();
    var box = $('list'), y = box.scrollTop;
    render(true);
    box.scrollTop = y;
    var again = $('list').querySelector('.fav[data-id="' + id + '"]');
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

  // PCでは絞り込みを最初から開いておく
  if (wide.matches) $('more').open = true;

  render();
  // malls/index.html#kl-pavilion のように、モールを指定して開ける
  var start = location.hash.slice(1);
  if (start && byId(start)) setTimeout(function () { select(start, 'hash'); }, 400);
})();
