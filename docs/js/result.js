(function () {
  'use strict';

  var COND_KEY = 'mts-conditions';
  var PLANS_KEY = 'mts-plans';
  var TIMEOUT_MS = 150000;

  var $ = function (id) { return document.getElementById(id); };
  var main = $('result-main');

  var cond = null;
  try { cond = JSON.parse(sessionStorage.getItem(COND_KEY) || 'null'); } catch (e) { cond = null; }
  if (!cond) { location.replace('planner.html'); return; }

  var apiUrl = ((window.MTS_CONFIG && MTS_CONFIG.API_URL) || '').replace(/\/+$/, '');
  var current = { plans: [], selected: 0, demo: false };

  // ---------- 条件チップ ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function condChips() {
    var chips = [cond.nights + '泊' + (cond.nights + 1) + '日'];
    if (cond.start) {
      var d = new Date(cond.start + 'T00:00:00');
      if (!isNaN(d.getTime())) chips.push((d.getMonth() + 1) + '月' + d.getDate() + '日 出発');
    }
    chips.push((cond.arrival === 'ANY' ? '入国未定' : cond.arrival + '入国') + ' ／ ' + (cond.departure === 'ANY' ? '同じ空港から出国' : cond.departure + '出国'));
    chips.push(cond.states.length ? cond.states.map(function (id) { return (MTS.STATE_BY_ID[id] || {}).name; }).join('・') : '州はAIにおまかせ');
    var p = cond.purposes.map(function (id) { return (MTS.PURPOSES.find(function (x) { return x.id === id; }) || {}).label; }).filter(Boolean);
    if (p.length) chips.push(p.join('・'));
    $('cond-chips').innerHTML = chips.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('');
  }
  condChips();

  // ---------- API ----------
  function buildPayload(request) {
    var c = Object.assign({}, cond);
    c.state_names = cond.states.map(function (id) { return (MTS.STATE_BY_ID[id] || {}).name + '（' + (MTS.STATE_BY_ID[id] || {}).ml + '）'; });
    c.purpose_labels = cond.purposes.map(function (id) { return (MTS.PURPOSES.find(function (x) { return x.id === id; }) || {}).label; });
    c.move_label = (MTS.MOVES.find(function (m) { return m.id === cond.move; }) || {}).label;
    c.pace_label = MTS.PACES[(cond.pace || 3) - 1];
    var body = { conditions: c };
    if (request) {
      body.request = request;
      body.previous_plan = current.plans[current.selected] || null;
    }
    return body;
  }

  function fetchPlans(request) {
    if (!apiUrl) {
      return new Promise(function (resolve) {
        setTimeout(function () { resolve({ plans: MTS.DEMO_RESULT.plans, demo: true }); }, 1200);
      });
    }
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS);
    return fetch(apiUrl + '/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildPayload(request)),
      signal: ctrl.signal
    }).then(function (res) {
      clearTimeout(timer);
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          var err = new Error(data.error || ('HTTP ' + res.status));
          err.status = res.status;
          throw err;
        }
        if (!data.plans || !data.plans.length) throw new Error('提案を受け取れませんでした');
        return { plans: data.plans, demo: false };
      });
    }, function (e) {
      clearTimeout(timer);
      throw new Error(e.name === 'AbortError' ? '時間がかかりすぎたため中断しました' : 'サーバーにつながりませんでした');
    });
  }

  // ---------- 描画: ローディング / エラー ----------
  function showLoading(msg) {
    main.innerHTML =
      '<div class="panel loading">' +
      MTS.FLOWER_SVG(96, { cls: 'flower' }) +
      '<p class="latin">Sekejap ya...</p>' +
      '<p><b>' + esc(msg || 'AIが周り方を考えています') + '</b></p>' +
      '<p class="sub">移動時間や季節を確かめながら3案を組み立てています。1分ほどかかることがあります。</p>' +
      '</div>';
  }

  function showError(message) {
    main.innerHTML =
      '<div class="panel error-box">' +
      '<p><b>うまく提案を作れませんでした</b></p>' +
      '<p class="hint">' + esc(message) + '</p>' +
      '<button type="button" class="cta" id="retry" style="max-width:320px;margin:0 auto">もう一度ためす</button>' +
      '</div>';
    $('retry').addEventListener('click', function () { load(); });
  }

  // ---------- 描画: 結果 ----------
  var ICONS = {
    bus: '<rect x="4" y="4" width="16" height="12" rx="2"></rect><path d="M4 11h16M7 16v3M17 16v3"></path>',
    train: '<rect x="5" y="3" width="14" height="13" rx="3"></rect><path d="M5 10h14M8 20l2-4M16 20l-2-4"></path>',
    flight: '<path d="M21 12L3 5l3 7-3 7z"></path>',
    ferry: '<path d="M3 17c2 2 4 2 6 0s4-2 6 0 4 2 6 0M5 14l1-5h12l1 5M9 9V5h6v4"></path>',
    car: '<path d="M5 16v-5l2-5h10l2 5v5M3 16h18M7 19v-3M17 19v-3"></path>',
    walk: '<circle cx="12" cy="4" r="2"></circle><path d="M10 22l2-7 3 3v6M9 12l3-4 4 3"></path>',
    other: '<circle cx="12" cy="12" r="8"></circle><path d="M12 8v4l3 2"></path>'
  };
  var MODE_LABEL = { bus: 'バス', train: '鉄道', flight: '飛行機', ferry: 'フェリー', car: '車', walk: '徒歩', other: '移動' };

  // 予約サイトへのリンク：バスは redBus（区間のページ）、鉄道は KTMB（ETS などの時刻と予約）
  // redBus の町の名前（URL の中の名前）。島や国立公園は、バスで向かう町にする。わからない所は redBus のトップへ
  var BUS_TOWN = {
    kl: 'kuala-lumpur', putrajaya: 'putrajaya', kselangor: 'kuala-selangor', sekinchan: 'sekinchan', genting: 'genting-highlands',
    georgetown: 'penang', ferringhi: 'penang', alorsetar: 'alor-setar', kangar: 'kangar', ipoh: 'ipoh', taiping: 'taiping',
    pangkor: 'lumut', cameron: 'cameron-highlands', melaka: 'malacca', seremban: 'seremban', pd: 'port-dickson', jb: 'johor-bahru',
    mersing: 'mersing', tioman: 'mersing', kuantan: 'kuantan', tamannegara: 'jerantut', kterengganu: 'kuala-terengganu',
    redang: 'merang', perhentian: 'kuala-besut', kotabharu: 'kota-bharu', kk: 'kota-kinabalu', kinabalu: 'kundasang',
    sandakan: 'sandakan', kinabatangan: 'sandakan', semporna: 'semporna', tawau: 'tawau', kuching: 'kuching', bako: 'kuching',
    miri: 'miri', sibu: 'sibu'
  };
  var KTMB = 'https://online.ktmb.com.my/';
  function AIR_TOWN(code) { var p = { KUL: 'kl', PEN: 'georgetown', BKI: 'kk', KCH: 'kuching', LGK: 'langkawi', JHB: 'jb' }[code]; return p ? { place: p } : null; }
  function bookHtml(leg, from, to, airport) {
    var link = null;
    if (leg.mode === 'bus') {
      var a = from && BUS_TOWN[from.place], b = to && BUS_TOWN[to.place];
      link = {
        href: a && b && a !== b ? 'https://www.redbus.my/bus-tickets/' + a + '-to-' + b : 'https://www.redbus.my/',
        label: 'redBus でバスをさがす'
      };
    } else if (leg.mode === 'train' && !airport) { // 空港の電車（KLIA エクスプレスなど）は KTMB ではないので出さない
      link = { href: KTMB, label: 'KTMB（ETS）の時刻と予約' };
    }
    if (!link) return '';
    return '<a class="book" href="' + link.href + '" target="_blank" rel="noopener">' + link.label + ' <span aria-hidden="true">↗</span><span class="vh">（新しいタブで開きます）</span></a>';
  }

  function legHtml(leg, i, from, to, airport) {
    var icon = ICONS[leg.mode] || ICONS.other;
    var head = [MODE_LABEL[leg.mode] || '移動', leg.duration].filter(Boolean).join(' ');
    return '<li class="tl-item tl-move" style="animation-delay:' + (i * 0.1) + 's">' +
      '<div class="tl-icon"><div class="move-dot"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + icon + '</svg></div></div>' +
      '<div class="mv"><p><b>' + esc(head) + '</b>　' + esc(leg.detail) + '</p>' + bookHtml(leg, from, to, airport) + '</div></li>';
  }

  function stopHtml(s, i) {
    var ph = window.MTS_ROUTE ? MTS_ROUTE.photo(s) : '';
    return '<li class="tl-item tl-stay" style="animation-delay:' + (i * 0.1 + 0.05) + 's">' +
      '<div class="stay-mark"><div><span>' + esc(s.nights) + '泊</span></div></div>' +
      '<div class="stay-card' + (ph ? ' has-photo' : '') + '">' + ph + '<div class="stay-text">' +
      '<p class="meta">' + esc(s.days) + ' ・ <span class="latin">' + esc(s.city_latin) + '</span>' + (s.state ? ' ・ ' + esc(s.state) : '') + '</p>' +
      '<h3>' + esc(s.city) + '</h3>' +
      '<p class="desc">' + esc(s.description) + '</p>' +
      (s.spots && s.spots.length ? '<p class="spots"><b>見どころ</b>' + s.spots.map(esc).join(' ・ ') + '</p>' : '') +
      (s.tags && s.tags.length ? '<div class="tags">' + s.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
      '</div></div></li>';
  }

  function timelineHtml(plan) {
    var legs = plan.legs || [];
    var stops = plan.stops || [];
    var items = [];
    var k = 0;
    for (var i = 0; i < stops.length; i++) {
      // 最初と最後の移動は空港から／空港へ（空港のある町として扱う）
      if (legs[i]) items.push(legHtml(legs[i], k++, i ? stops[i - 1] : AIR_TOWN(cond.arrival), stops[i], !i));
      items.push(stopHtml(stops[i], k++));
    }
    for (var j = stops.length; j < legs.length; j++) items.push(legHtml(legs[j], k++, stops[j - 1], AIR_TOWN(cond.departure === 'ANY' ? cond.arrival : cond.departure), true));
    return '<ol class="timeline"><li class="rail" aria-hidden="true"></li>' + items.join('') + '</ol>';
  }

  // ---------- 描画: ルートの地図 ----------
  function stopQuery(s) {
    return (s.city_latin || s.city || '') + ', Malaysia';
  }
  function routeLink(stops) {
    if (stops.length === 1) return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(stopQuery(stops[0]));
    var mid = stops.slice(1, -1).slice(0, 8).map(stopQuery);
    return 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(stopQuery(stops[0])) +
      '&destination=' + encodeURIComponent(stopQuery(stops[stops.length - 1])) +
      (mid.length ? '&waypoints=' + encodeURIComponent(mid.join('|')) : '');
  }
  function routeMapHtml(plan) {
    var O = window.MY_OUTLINE, R = window.MTS_ROUTE;
    var stops = plan.stops || [];
    if (!O || !R || !stops.length) return '';
    var pts = [];
    stops.forEach(function (s, i) {
      var p = R.place(s);
      if (p) pts.push({ i: i, s: s, x: (p.lon - O.LON0) * O.K, y: (O.LAT0 - p.lat) * O.K });
    });
    var svg = '';
    if (pts.length) {
      // 表示される枠の大きさに合わせて、縦横比を決める（余白が出ないように）
      var dispW = Math.max(260, Math.min(820, (main.clientWidth || 360) - (innerWidth < 760 ? 34 : 360)));
      var dispH = Math.min(420, Math.max(240, dispW * 0.78));
      var ratio = dispW / dispH;
      var w, h, vb, u, r, fs;
      pts.forEach(function (p) { p.px = p.x; p.py = p.y; });
      for (var pass = 0; pass < 2; pass++) {
        // 2回目は、ずらしたあとの点の位置で範囲を決め直す
        var xs = pts.map(function (p) { return p.px; }), ys = pts.map(function (p) { return p.py; });
        var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
        w = Math.max(x1 - x0 + 240, 300); h = Math.max(y1 - y0 + 150, 220);
        if (w / h > ratio) h = w / ratio; else w = h * ratio;
        var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        vb = [cx - w / 2, cy - h / 2, w, h].map(function (n) { return Math.round(n); });
        u = w / dispW; // 画面の1pxに相当する長さ
        r = 12 * u; fs = 13 * u;
        // 近すぎる点は少しずらす
        pts.forEach(function (p, k) {
          p.px = p.x; p.py = p.y;
          for (var j = 0; j < k; j++) {
            var q = pts[j];
            if (Math.abs(q.px - p.px) < r * 2.1 && Math.abs(q.py - p.py) < r * 2.1) { p.px = q.px + r * 2.3; p.py = q.py; j = -1; }
          }
        });
      }
      // 都市名は、点や他の名前と重ならない向きに置く
      var boxes = pts.map(function (p) { return { x: p.px - r, y: p.py - r, w: 2 * r, h: 2 * r }; });
      function hit(b) {
        if (b.x < vb[0] + 2 * u || b.x + b.w > vb[0] + w - 2 * u || b.y < vb[1] + 2 * u || b.y + b.h > vb[1] + h - 2 * u) return true;
        return boxes.some(function (o) { return b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y; });
      }
      pts.forEach(function (p) {
        p.label = p.s.city.replace(/（.*?）/g, '');
        var tw = p.label.length * fs * 1.02, th = fs * 1.2, gap = r + 4 * u;
        var lo = vb[0] + 3 * u, hi = vb[0] + w - 3 * u - tw;
        var mx = Math.max(lo, Math.min(hi, p.px - tw / 2));
        var cands = [
          { x: p.px + gap, y: p.py - th / 2, a: 'start' },
          { x: p.px - gap - tw, y: p.py - th / 2, a: 'end' },
          { x: mx, y: p.py - r - 3 * u - th, a: 'start' },
          { x: mx, y: p.py + r + 3 * u, a: 'start' },
          { x: p.px - tw, y: p.py - r - 3 * u - th, a: 'start' },
          { x: p.px - tw, y: p.py + r + 3 * u, a: 'start' }
        ];
        var c = cands.filter(function (c) { return !hit({ x: c.x, y: c.y, w: tw, h: th }); })[0] || cands[(p.px - vb[0]) < w * 0.6 ? 0 : 1];
        boxes.push({ x: c.x, y: c.y, w: tw, h: th });
        p.lx = c.a === 'start' ? c.x : c.a === 'end' ? c.x + tw : c.x + tw / 2;
        p.ly = c.y + th * 0.8; p.la = c.a;
      });
      var line = [];
      pts.forEach(function (p) { line.push(p.x.toFixed(1) + ' ' + p.y.toFixed(1)); });
      svg = '<svg class="rm-svg" viewBox="' + vb.join(' ') + '" role="img" aria-label="ルートの地図：' + esc(pts.map(function (p) { return p.s.city; }).join('→')) + '">' +
        '<rect x="-2000" y="-2000" width="6000" height="5000" fill="#D6ECEF"/>' +
        '<path d="' + O.nb + '" fill="#EFE8DA" stroke="#C9BBA3" stroke-width="1" vector-effect="non-scaling-stroke"/>' +
        '<path d="' + O.my + '" fill="#FBEFD6" stroke="#8C6A4F" stroke-width="1.4" vector-effect="non-scaling-stroke"/>' +
        (pts.length > 1 ? '<polyline points="' + line.join(' ') + '" fill="none" stroke="#C8243A" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' : '') +
        pts.map(function (p) {
          return '<g class="rm-pin" data-i="' + p.i + '" tabindex="0" role="button" aria-label="' + (p.i + 1) + '. ' + esc(p.s.city) + '：Googleマップで見る">' +
            (p.px !== p.x ? '<line x1="' + p.x.toFixed(1) + '" y1="' + p.y.toFixed(1) + '" x2="' + p.px.toFixed(1) + '" y2="' + p.py.toFixed(1) + '" stroke="#0F4C4C" stroke-width="1.5" vector-effect="non-scaling-stroke"/>' : '') +
            '<circle cx="' + p.px.toFixed(1) + '" cy="' + p.py.toFixed(1) + '" r="' + r.toFixed(2) + '" fill="#0F4C4C" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/>' +
            '<text x="' + p.px.toFixed(1) + '" y="' + (p.py + fs * 0.36).toFixed(1) + '" font-size="' + fs.toFixed(2) + '" text-anchor="middle" fill="#fff" font-weight="800">' + (p.i + 1) + '</text>' +
            '<text class="rm-lbl" x="' + p.lx.toFixed(1) + '" y="' + p.ly.toFixed(1) + '" font-size="' + fs.toFixed(2) + '" text-anchor="' + p.la + '" stroke-width="' + (4 * u).toFixed(2) + '">' + esc(p.label) + '</text>' +
            '</g>';
        }).join('') +
        '</svg>';
    }
    var chips = stops.map(function (s, i) {
      return '<button type="button" class="rm-chip" data-i="' + i + '"><span>' + (i + 1) + '</span>' + esc(s.city) + '</button>';
    }).join('');
    return '<section class="route-map" aria-label="ルートの地図">' + svg +
      '<div class="rm-bar"><p class="rm-help">番号や都市名を押すと、Googleマップで場所を表示します</p>' +
      '<div class="rm-chips">' + chips + '</div>' +
      '<a class="rm-open" href="' + esc(routeLink(stops)) + '" target="_blank" rel="noopener noreferrer">Googleマップでルートを開く <span aria-hidden="true">↗</span></a></div>' +
      '<div class="rm-embed" id="rm-embed" hidden><div class="rm-embed-head"><b id="rm-embed-title"></b><button type="button" id="rm-embed-close" aria-label="地図を閉じる">×</button></div><div id="rm-embed-body"></div></div>' +
      '<p class="rm-note">地図上の位置はおおよそです。経路は直線で結んでいます。</p>' +
      '</section>';
  }
  function bindRouteMap(plan) {
    var box = $('rm-embed');
    if (!box) return;
    var stops = plan.stops || [];
    var at = -1;
    function show(i, opener) {
      var s = stops[i];
      if (!s) return;
      if (at === i && !box.hidden) { box.hidden = true; at = -1; mark(); return; }
      at = i;
      $('rm-embed-title').textContent = (i + 1) + '. ' + s.city;
      $('rm-embed-body').innerHTML = '<iframe title="' + esc(s.city) + 'のGoogleマップ" src="https://www.google.com/maps?q=' + encodeURIComponent(stopQuery(s)) + '&hl=ja&z=11&output=embed" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';
      box.hidden = false;
      mark();
      if (opener && box.getBoundingClientRect().bottom > innerHeight) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function mark() {
      Array.prototype.forEach.call(main.querySelectorAll('.rm-chip, .rm-pin'), function (el) {
        var on = +el.dataset.i === at;
        el.classList.toggle('on', on);
        if (el.classList.contains('rm-chip')) el.setAttribute('aria-pressed', String(on));
      });
    }
    Array.prototype.forEach.call(main.querySelectorAll('.rm-chip, .rm-pin'), function (el) {
      el.addEventListener('click', function () { show(+el.dataset.i, el); });
      if (el.classList.contains('rm-pin')) el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(+el.dataset.i, el); }
      });
    });
    mark();
    $('rm-embed-close').addEventListener('click', function () { box.hidden = true; at = -1; mark(); });
  }

  function listCard(title, items, warn) {
    if (!items || !items.length) return '';
    return '<section class="panel side-card' + (warn ? ' warn-card' : '') + '"><h2>' + esc(title) + '</h2><ul>' +
      items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>';
  }

  function planText(plan) {
    var lines = ['【' + plan.title + '】', plan.route, ''];
    (plan.stops || []).forEach(function (s) { lines.push('・' + s.days + ' ' + s.city + '（' + s.nights + '泊）'); });
    lines.push('', location.origin + location.pathname.replace(/result\.html$/, ''));
    return lines.join('\n');
  }

  function renderResult() {
    var plans = current.plans;
    var sel = Math.min(current.selected, plans.length - 1);
    var plan = plans[sel];
    var letters = ['A', 'B', 'C', 'D'];

    var tabs = plans.map(function (p, i) {
      return '<button type="button" role="tab" class="opt" data-i="' + i + '" aria-selected="' + (i === sel) + '" aria-controls="route-panel">' +
        '<span class="tag">案' + letters[i] + (p.recommended ? ' <span class="badge">おすすめ</span>' : '') + '</span>' +
        '<span class="title">' + esc(p.title) + '</span>' +
        '<span class="sub">' + esc(p.route) + '</span>' +
        '<span class="sub" style="font-size:13px">' + esc(p.highlight) + '</span>' +
        '</button>';
    }).join('');

    main.innerHTML =
      (current.demo ? '<p class="notice">いまはデモ表示です（AI未接続）。条件にかかわらず同じサンプルが出ます。</p>' : '') +
      '<div class="tabs" role="tablist" aria-label="ルート案">' + tabs + '</div>' +
      '<div class="result-body">' +
        '<section class="panel route-panel" id="route-panel" role="tabpanel" aria-label="案' + letters[sel] + 'のルート">' +
          '<div class="route-head"><h2>案' + letters[sel] + ' のルート</h2><p>' + esc(plan.route) + '</p></div>' +
          (plan.summary ? '<p class="route-summary">' + esc(plan.summary) + '</p>' : '') +
          routeMapHtml(plan) +
          timelineHtml(plan) +
        '</section>' +
        '<aside class="side">' +
          listCard('このルートにした理由', plan.reasons, false) +
          listCard('出発前に知っておくこと', plan.cautions, true) +
          '<section class="panel side-card ask-card">' +
            '<label for="ask" style="font-weight:900;font-size:18px">AIに相談して調整</label>' +
            '<div class="chips" id="ask-chips">' +
              ['もっとゆったりに', '島を1つ追加して', '飛行機で時短したい', '子ども連れ向けに'].map(function (t) {
                return '<button type="button" class="chip mini">' + t + '</button>';
              }).join('') +
            '</div>' +
            '<form class="ask-row" id="ask-form">' +
              '<input id="ask" class="input" type="text" maxlength="200" placeholder="例：イポーをやめて高原に行きたい">' +
              '<button type="submit" class="send-btn" aria-label="送信"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>' +
            '</form>' +
          '</section>' +
          '<button type="button" class="cta" id="share-btn">このルートを共有する' +
            '<svg class="arw" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>' +
          '<p class="hint" id="share-msg" aria-live="polite" style="text-align:center;font-size:13px"></p>' +
        '</aside>' +
      '</div>';

    bindRouteMap(plan);
    Array.prototype.forEach.call(main.querySelectorAll('.opt'), function (b) {
      b.addEventListener('click', function () {
        current.selected = parseInt(b.dataset.i, 10);
        save();
        renderResult();
      });
    });
    Array.prototype.forEach.call(main.querySelectorAll('#ask-chips .chip'), function (b) {
      b.addEventListener('click', function () { $('ask').value = b.textContent; $('ask').focus(); });
    });
    $('ask-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var q = $('ask').value.trim();
      if (!q) { $('ask').focus(); return; }
      load(q);
    });
    $('share-btn').addEventListener('click', function () {
      var text = planText(plan);
      if (navigator.share) {
        navigator.share({ title: plan.title, text: text }).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(function () { $('share-msg').textContent = 'ルートをコピーしました'; });
      }
    });
  }

  // ---------- 状態の保存 ----------
  function save() {
    sessionStorage.setItem(PLANS_KEY, JSON.stringify({ key: JSON.stringify(cond), plans: current.plans, selected: current.selected, demo: current.demo }));
  }

  function load(request) {
    showLoading(request ? '「' + request + '」で組み直しています' : null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetchPlans(request).then(function (r) {
      current.plans = r.plans;
      current.demo = r.demo;
      current.selected = Math.max(0, r.plans.findIndex(function (p) { return p.recommended; }));
      save();
      renderResult();
    }, function (err) {
      showError(err.message === 'Too many requests' ? '続けて送信されたため、少し時間をおいてからもう一度お試しください。' : err.message);
    });
  }

  // 同じ条件の結果が残っていれば再利用
  try {
    var cached = JSON.parse(sessionStorage.getItem(PLANS_KEY) || 'null');
    if (cached && cached.key === JSON.stringify(cond) && cached.plans && cached.plans.length) {
      current.plans = cached.plans;
      current.selected = cached.selected || 0;
      current.demo = !!cached.demo;
      renderResult();
      return;
    }
  } catch (e) { /* ignore */ }
  load();
})();
