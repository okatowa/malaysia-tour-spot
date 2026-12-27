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

  function legHtml(leg, i) {
    var icon = ICONS[leg.mode] || ICONS.other;
    var head = [MODE_LABEL[leg.mode] || '移動', leg.duration].filter(Boolean).join(' ');
    return '<li class="tl-item tl-move" style="animation-delay:' + (i * 0.1) + 's">' +
      '<div class="tl-icon"><div class="move-dot"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + icon + '</svg></div></div>' +
      '<p><b>' + esc(head) + '</b>　' + esc(leg.detail) + '</p></li>';
  }

  function stopHtml(s, i) {
    var ph = window.MTS_ROUTE ? MTS_ROUTE.photo(s) : '';
    return '<li class="tl-item tl-stay" style="animation-delay:' + (i * 0.1 + 0.05) + 's">' +
      '<div class="stay-mark"><div><span>' + esc(s.nights) + '泊</span></div></div>' +
      '<div class="stay-card' + (ph ? ' has-photo' : '') + '">' + ph + '<div class="stay-text">' +
      '<p class="meta">' + esc(s.days) + ' ・ <span class="latin">' + esc(s.city_latin) + '</span>' + (s.state ? ' ・ ' + esc(s.state) : '') + '</p>' +
      '<h3>' + esc(s.city) + '</h3>' +
      '<p class="desc">' + esc(s.description) + '</p>' +
      (s.tags && s.tags.length ? '<div class="tags">' + s.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
      '</div></div></li>';
  }

  function timelineHtml(plan) {
    var legs = plan.legs || [];
    var stops = plan.stops || [];
    var items = [];
    var k = 0;
    for (var i = 0; i < stops.length; i++) {
      if (legs[i]) items.push(legHtml(legs[i], k++));
      items.push(stopHtml(stops[i], k++));
    }
    for (var j = stops.length; j < legs.length; j++) items.push(legHtml(legs[j], k++));
    return '<ol class="timeline"><li class="rail" aria-hidden="true"></li>' + items.join('') + '</ol>';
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
