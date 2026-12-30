(function () {
  'use strict';

  var STORAGE_KEY = 'mts-conditions';
  var PRESETS = [2, 4, 6, 9];

  var state = {
    nights: 6,
    start: '',
    arrival: 'KUL',
    departure: 'PEN',
    states: { kl: true, penang: true },
    purposes: { food: true, history: true },
    move: 'rail',
    pace: 3,
    note: ''
  };

  // 前回の条件があれば復元
  try {
    var saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
    if (saved) applyConditions(saved);
  } catch (e) { /* ignore */ }
  // 州の特集ページから来たとき（planner.html?state=penang）：その州を選んだ状態にする
  (function () {
    var m = /[?&]state=([a-z]+)/.exec(location.search);
    if (m && MTS.STATE_BY_ID[m[1]]) { state.states = {}; state.states[m[1]] = true; }
  })();

  function applyConditions(c) {
    if (c.nights) state.nights = clampNights(c.nights);
    if (typeof c.start === 'string') state.start = c.start;
    if (c.arrival) state.arrival = c.arrival;
    if (c.departure) state.departure = c.departure;
    if (Array.isArray(c.states)) { state.states = {}; c.states.forEach(function (id) { state.states[id] = true; }); }
    if (Array.isArray(c.purposes)) { state.purposes = {}; c.purposes.forEach(function (id) { state.purposes[id] = true; }); }
    if (c.move) state.move = c.move;
    if (c.pace) state.pace = c.pace;
    if (typeof c.note === 'string') state.note = c.note;
  }

  function clampNights(v) {
    v = parseInt(v, 10);
    if (isNaN(v)) return 1;
    return Math.max(1, Math.min(30, v));
  }

  var $ = function (id) { return document.getElementById(id); };

  // ---------- 装飾 ----------
  $('hero-art').className = 'hero-art hero-photo';
  $('hero-art').innerHTML =
    '<img src="img/photos/bay-view-s.webp" srcset="img/photos/bay-view-s.webp 640w, img/photos/bay-view.webp 1600w" sizes="(max-width: 760px) 100vw, 420px" width="1600" height="1200" alt="高台から見た住宅街と、海にかかる長い橋">' +
    '<span class="hero-photo-credit">撮影：サイト運営者</span>';

  // ---------- 1. 日程 ----------
  var nightsInput = $('nights');
  $('dec').addEventListener('click', function () { setNights(state.nights - 1); });
  $('inc').addEventListener('click', function () { setNights(state.nights + 1); });
  nightsInput.addEventListener('input', function () {
    if (nightsInput.value === '') return;
    state.nights = clampNights(nightsInput.value);
    render();
  });
  nightsInput.addEventListener('blur', function () { nightsInput.value = state.nights; });
  function setNights(v) { state.nights = clampNights(v); nightsInput.value = state.nights; render(); }

  var presetBox = $('presets');
  PRESETS.forEach(function (n) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip small';
    b.dataset.n = n;
    b.textContent = n + '泊' + (n + 1) + '日';
    b.addEventListener('click', function () { setNights(n); });
    presetBox.appendChild(b);
  });

  var startInput = $('start');
  startInput.addEventListener('input', function () { state.start = startInput.value; render(); });

  // ---------- 2. 空港 ----------
  function fillAirports(select, extraLabel, value) {
    MTS.AIRPORTS.forEach(function (a) {
      var o = document.createElement('option');
      o.value = a.id; o.textContent = a.label;
      select.appendChild(o);
    });
    var o2 = document.createElement('option');
    o2.value = 'ANY'; o2.textContent = extraLabel;
    select.appendChild(o2);
    select.value = value;
  }
  fillAirports($('arrival'), 'まだ決めていない', state.arrival);
  fillAirports($('departure'), '入国と同じ空港', state.departure);
  $('arrival').addEventListener('change', function (e) { state.arrival = e.target.value; render(); });
  $('departure').addEventListener('change', function (e) { state.departure = e.target.value; render(); });

  // ---------- 3. 州 ----------
  var regionsBox = $('regions');
  MTS.REGIONS.forEach(function (r) {
    var wrap = document.createElement('div');
    wrap.className = 'region';
    var head = '<div class="region-head"><h3>' + r.name + '</h3><span class="ml">' + r.ml + '</span>' +
      (r.note ? '<span class="note">' + r.note + '</span>' : '') + '</div>';
    var grid = '<div class="state-grid">' + r.states.map(function (s) {
      return '<button type="button" class="st" data-state="' + s.id + '" aria-pressed="false">' +
        '<span class="name">' + s.name + (s.ft ? '<span class="ft">直轄領</span>' : '') + '</span>' +
        '<span class="ml">' + s.ml + '</span>' +
        (s.first ? '<span class="first">はじめての旅で人気</span>' : '') +
        // 有名なもの：地名を知らなくても「何があるか」が分かるように、アイコンとひと言をつける
        (s.fam ? '<span class="fam"><span class="fam-h">有名なもの</span>' + s.fam.map(function (f) {
          return '<span class="fam-i"><span class="fam-ic" aria-hidden="true">' + f[0] + '</span><span><b>' + f[1] + '</b><small>' + f[2] + '</small></span></span>';
        }).join('') + '</span>' : '<span class="hl">' + s.hl + '</span>') +
        '<span class="stamp">' + MTS.FLOWER_SVG(26) + '</span>' +
        '</button>';
    }).join('') + '</div>';
    wrap.innerHTML = head + grid;
    regionsBox.appendChild(wrap);
  });
  regionsBox.addEventListener('click', function (e) {
    var btn = e.target.closest('.st');
    if (!btn) return;
    var id = btn.dataset.state;
    state.states[id] = !state.states[id];
    render();
  });
  $('clear-states').addEventListener('click', function () { state.states = {}; render(); });

  // ---------- 4. 目的 / 5. 移動 ----------
  function makeChips(box, items, onClick) {
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.id = it.id;
      b.textContent = it.label;
      b.addEventListener('click', function () { onClick(it.id); });
      box.appendChild(b);
    });
  }
  makeChips($('purposes'), MTS.PURPOSES, function (id) { state.purposes[id] = !state.purposes[id]; render(); });
  makeChips($('moves'), MTS.MOVES, function (id) { state.move = id; render(); });

  // ---------- 6. ペース / メモ ----------
  var pace = $('pace');
  pace.addEventListener('input', function () { state.pace = parseInt(pace.value, 10); render(); });
  var note = $('note');
  note.addEventListener('input', function () { state.note = note.value; });

  // ---------- 定番ルート ----------
  var exBox = $('examples');
  MTS.EXAMPLES.forEach(function (ex) {
    var b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<b>' + ex.title + '</b><span>' + ex.sub + '</span>';
    b.addEventListener('click', function () {
      applyConditions(ex.cond);
      syncInputs();
      render();
      $('h-days').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    exBox.appendChild(b);
  });

  function syncInputs() {
    nightsInput.value = state.nights;
    startInput.value = state.start;
    $('arrival').value = state.arrival;
    $('departure').value = state.departure;
    pace.value = state.pace;
    note.value = state.note;
  }

  // ---------- 描画 ----------
  function startDate() {
    if (!state.start) return null;
    var d = new Date(state.start + 'T00:00:00');
    return isNaN(d.getTime()) ? null : d;
  }

  function airportLabel(id, fallback) {
    var a = MTS.AIRPORTS.find(function (x) { return x.id === id; });
    return a ? a.id : fallback;
  }

  function render() {
    var n = state.nights;
    $('days-out').textContent = (n + 1) + '日';

    Array.prototype.forEach.call(presetBox.querySelectorAll('.chip'), function (b) {
      b.setAttribute('aria-pressed', String(parseInt(b.dataset.n, 10) === n));
    });

    var d = startDate();
    var month = 0;
    if (d) {
      month = d.getMonth() + 1;
      var r = new Date(d.getTime());
      r.setDate(r.getDate() + n);
      $('return-label').textContent = '→ 帰国日 ' + (r.getMonth() + 1) + '月' + r.getDate() + '日';
      $('sum-start').textContent = d.getFullYear() + '年' + month + '月' + d.getDate() + '日';
    } else {
      $('return-label').textContent = '出発日を入れると帰国日を表示します';
      $('sum-start').textContent = '未定（いちばん良い時期を提案）';
    }

    var picked = [];
    var eastPicked = false;
    Array.prototype.forEach.call(regionsBox.querySelectorAll('.st'), function (b) {
      var on = !!state.states[b.dataset.state];
      b.setAttribute('aria-pressed', String(on));
      if (on) {
        var s = MTS.STATE_BY_ID[b.dataset.state];
        picked.push(s.name);
        if (s.region === 'east') eastPicked = true;
      }
    });
    $('picked-count').textContent = picked.length;
    $('monsoon-warn').hidden = !(eastPicked && [11, 12, 1, 2].indexOf(month) >= 0);

    var purposeNames = [];
    Array.prototype.forEach.call($('purposes').querySelectorAll('.chip'), function (b) {
      var on = !!state.purposes[b.dataset.id];
      b.setAttribute('aria-pressed', String(on));
      if (on) purposeNames.push(b.textContent);
    });
    Array.prototype.forEach.call($('moves').querySelectorAll('.chip'), function (b) {
      b.setAttribute('aria-pressed', String(state.move === b.dataset.id));
    });

    $('sum-days').textContent = n + '泊' + (n + 1) + '日';
    $('sum-air').textContent = airportLabel(state.arrival, '未定') + ' → ' + airportLabel(state.departure, '入国と同じ');
    $('sum-states').textContent = picked.length ? picked.join('・') : 'AIにおまかせ';
    $('sum-purposes').textContent = purposeNames.length ? purposeNames.join('・') : '指定なし';
    $('sum-move').textContent = (MTS.MOVES.find(function (m) { return m.id === state.move; }) || MTS.MOVES[0]).label;
  }

  // ---------- 送信 ----------
  $('plan-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var cond = {
      nights: state.nights,
      start: state.start,
      arrival: state.arrival,
      departure: state.departure,
      states: Object.keys(state.states).filter(function (k) { return state.states[k]; }),
      purposes: Object.keys(state.purposes).filter(function (k) { return state.purposes[k]; }),
      move: state.move,
      pace: state.pace,
      note: state.note.trim().slice(0, 300)
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cond));
    sessionStorage.removeItem('mts-plans');
    location.href = 'result.html';
  });

  syncInputs();
  render();
})();
