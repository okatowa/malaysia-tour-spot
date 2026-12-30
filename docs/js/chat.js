// サイト全体のチャット：フェリシアとファリヒンが相談に乗る（site.js から読み込む）
// - 右下のボタンで開く。「二人に聞く／フェリシアに聞く／ファリヒンに聞く」を切り替えられる
// - 答えは AI（サーバーは worker/src/chat.js）。会話はこのブラウザのタブの中だけに残り（sessionStorage）、サーバーには保存しない
(function () {
  'use strict';
  if (window.MTS_CHAT) return;
  window.MTS_CHAT = true;

  var me = document.currentScript;
  var page = (me && me.getAttribute('data-page')) || '';
  var root = (me && me.getAttribute('data-root')) || '';
  var API = ((window.MTS_CONFIG && MTS_CONFIG.API_URL) || 'https://malaysia-route-api.malaysia-route-api.workers.dev').replace(/\/+$/, '');
  var KEY = 'mts-chat';

  // 二人のイラスト（このサイトのためのオリジナル。実在の人物ではありません）
  var AV = {
    felicia: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#F6CFCB"/>' +
      '<path d="M15 35c0-14 7-23 17-23s17 9 17 23v12c-3 2-6 2-8 0V31H23v16c-2 2-5 2-8 0z" fill="#241C20"/>' +
      '<path d="M13 64c0-11 8-17 19-17s19 6 19 17z" fill="#C8243A"/><path d="M27 47l5 5 5-5" fill="none" stroke="#F3D2B5" stroke-width="3"/>' +
      '<rect x="28.5" y="40" width="7" height="8" rx="3" fill="#EBC3A2"/>' +
      '<ellipse cx="32" cy="31" rx="11" ry="12.5" fill="#F3D2B5"/>' +
      '<path d="M20.5 29c1-9.5 5.5-15 11.5-15s10.5 5.5 11.5 15c-3.5-3.5-7.5-5-11.5-5s-8 1.5-11.5 5z" fill="#241C20"/>' +
      '<circle cx="27.5" cy="32" r="1.5" fill="#2A1E1A"/><circle cx="36.5" cy="32" r="1.5" fill="#2A1E1A"/>' +
      '<ellipse cx="24.5" cy="36" rx="2.2" ry="1.3" fill="#F2A7A0"/><ellipse cx="39.5" cy="36" rx="2.2" ry="1.3" fill="#F2A7A0"/>' +
      '<path d="M28.5 37.5q3.5 3 7 0" fill="none" stroke="#9A4A3C" stroke-width="1.5" stroke-linecap="round"/></svg>',
    farihin: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#D3E9E2"/>' +
      '<path d="M12 64c0-11 9-17 20-17s20 6 20 17z" fill="#2E8C8C"/>' +
      '<g fill="#F2B33D"><circle cx="20" cy="56" r="1.6"/><circle cx="26" cy="60" r="1.6"/><circle cx="38" cy="60" r="1.6"/><circle cx="44" cy="56" r="1.6"/></g>' +
      '<path d="M26 47l6 6 6-6" fill="#FFF9F0"/>' +
      '<rect x="28.5" y="40" width="7" height="8" rx="3" fill="#B98762"/>' +
      '<circle cx="20.8" cy="32" r="2.4" fill="#C99671"/><circle cx="43.2" cy="32" r="2.4" fill="#C99671"/>' +
      '<ellipse cx="32" cy="31" rx="11" ry="12.5" fill="#CF9F78"/>' +
      '<path d="M19.8 30c-.6-9.5 4.6-15.5 12.2-15.5s12.8 6 12.2 15.5c-.8-3-1.8-5-3.2-6.3-2.6 1.2-6 1.8-9.6 1.6-3.4-.2-6.4-1-8.4-2.4-1.6 1.6-2.6 4-3.2 7.1z" fill="#1C1716"/>' +
      '<g fill="none" stroke="#24303A" stroke-width="1.4"><circle cx="27.3" cy="31.5" r="3.6"/><circle cx="36.7" cy="31.5" r="3.6"/><path d="M30.9 31.3h2.2"/></g>' +
      '<circle cx="27.3" cy="31.6" r="1.3" fill="#24180F"/><circle cx="36.7" cy="31.6" r="1.3" fill="#24180F"/>' +
      '<path d="M28.3 38q3.7 2.8 7.4 0" fill="none" stroke="#6E3A28" stroke-width="1.5" stroke-linecap="round"/></svg>'
  };
  var NAME = { felicia: 'フェリシア', farihin: 'ファリヒン' };
  var MODES = [['both', '二人に聞く'], ['felicia', 'フェリシア'], ['farihin', 'ファリヒン']];

  // ページに合わせた「聞いてみる」の例
  var SUGGEST = {
    food: ['辛いのが苦手でも食べられる料理は？', 'ニョニャ料理ってどんな料理？', '屋台の注文のしかたを教えて'],
    dishes: ['ラクサの種類のちがいは？', 'ニョニャ料理ってどんな料理？'],
    chains: ['朝ごはんにおすすめのお店は？', 'コンビニで買えるおすすめは？'],
    kl: ['KLで1日あるなら、どう回る？', '雨の日はどこへ行けばいい？', '夜ごはんにおすすめの屋台街は？'],
    planner: ['はじめてなら何日あるといい？', '島へ行くならどの季節？'],
    result: ['この旅で気をつけることは？', '移動のコツを教えて'],
    university: ['留学の準備は何から始める？', '大学のキャンパスの雰囲気は？'],
    life: ['住み始めて最初にすることは？', '銀行口座はどうやって作る？'],
    'life-home': ['KLで住むならどのエリア？', '部屋探しで気をつけることは？'],
    jobs: ['日本語を使う仕事にはどんなものがある？', '応募の前に確かめることは？'],
    states: ['自然が好きならどの州がいい？', 'ボルネオ島ではどこへ行けばいい？'],
    malay: ['マレー語で「ありがとう」は？', '屋台で使えるマレー語を教えて'],
    culture: ['モスクを見学するときのマナーは？', 'ハリラヤってどんなお祭り？'],
    souvenirs: ['ばらまき用のお土産は？', '日本に持ち帰れないものは？'],
    malls: ['買い物ならどのモールがおすすめ？'],
    handbook: ['出発前にしておくことは？', '両替はどこでするといい？'],
    'handbook-local': ['Grab の使い方を教えて', '空港から市内へはどう行く？']
  };
  var DEFAULT_SUGGEST = ['はじめてのマレーシア、どこに行けばいい？', '屋台では何を食べればいい？', 'マレーシアの留学ってどんな感じ？'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  // ---------- 見た目 ----------
  var css = '' +
    '.mc-fab{position:fixed;right:16px;bottom:calc(var(--gx-tab-h,0px) + 16px);z-index:70;display:flex;align-items:center;gap:8px;padding:6px 16px 6px 6px;border:0;border-radius:999px;background:#0B4D3B;color:#fff;font:inherit;font-weight:800;font-size:14px;box-shadow:0 6px 20px rgba(11,77,59,.35);cursor:pointer}' +
    '.mc-fab .avs{display:flex}.mc-fab .avs span{width:38px;height:38px;border-radius:50%;border:2px solid #fff;overflow:hidden;display:block}.mc-fab .avs span+span{margin-left:-12px}' +
    '.mc-fab:hover{background:#0E5C47}.mc-fab:focus-visible{outline:3px solid #F2B33D;outline-offset:3px}' +
    '@media (max-width:559px){.mc-fab .lbl{display:none}.mc-fab{padding:6px}}' +
    '.totop{bottom:calc(var(--gx-tab-h,0px) + 80px)!important}' +
    '.mc-panel{position:fixed;right:16px;bottom:calc(var(--gx-tab-h,0px) + 16px);z-index:80;width:390px;max-width:calc(100vw - 24px);height:600px;max-height:calc(100vh - var(--gx-tab-h,0px) - 32px);display:flex;flex-direction:column;background:#FFF9F0;border-radius:22px;box-shadow:0 18px 50px rgba(20,30,25,.35);overflow:hidden;font-size:15px;color:#2A211B}' +
    '.mc-panel[hidden]{display:none}' +
    '@media (max-width:559px){.mc-panel{right:0;left:0;bottom:0;top:0;width:auto;max-width:none;height:auto;max-height:none;border-radius:0}}' +
    '.mc-head{display:flex;align-items:center;gap:10px;padding:12px 12px 10px 14px;background:#0B4D3B;color:#fff}' +
    '.mc-head .avs{display:flex}.mc-head .avs span{width:40px;height:40px;border-radius:50%;border:2px solid #fff;overflow:hidden}.mc-head .avs span+span{margin-left:-10px}' +
    '.mc-head h2{margin:0;font-size:16px;line-height:1.3;color:#fff}.mc-head small{display:block;font-size:11.5px;opacity:.8;font-weight:500}' +
    '.mc-x{margin-left:auto;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:20px;cursor:pointer}' +
    '.mc-x:focus-visible,.mc-modes button:focus-visible,.mc-send:focus-visible,.mc-sug button:focus-visible,.mc-clear:focus-visible{outline:3px solid #F2B33D;outline-offset:2px}' +
    '.mc-modes{display:flex;gap:6px;padding:8px 10px;background:#F3E9DA;border-bottom:1px solid #E6DCCB}' +
    '.mc-modes button{flex:1;min-height:36px;border:2px solid #CDBFA9;border-radius:999px;background:#fff;font:inherit;font-size:13px;font-weight:800;color:#5B4B3E;cursor:pointer}' +
    '.mc-modes button[aria-pressed="true"]{background:#0B4D3B;border-color:#0B4D3B;color:#fff}' +
    '.mc-log{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:12px;overscroll-behavior:contain}' +
    '.mc-msg{display:flex;gap:8px;align-items:flex-start;max-width:100%}' +
    '.mc-msg .av{flex:none;width:34px;height:34px;border-radius:50%;overflow:hidden}' +
    '.mc-msg .b{background:#fff;border:1px solid #E6DCCB;border-radius:4px 16px 16px 16px;padding:9px 12px;line-height:1.7;max-width:calc(100% - 46px);word-break:break-word}' +
    '.mc-msg .n{display:block;font-size:11.5px;font-weight:800;margin-bottom:2px}' +
    '.mc-msg.felicia .n{color:#C8243A}.mc-msg.farihin .n{color:#1F7272}' +
    '.mc-msg.user{justify-content:flex-end}.mc-msg.user .b{background:#0B4D3B;color:#fff;border-color:#0B4D3B;border-radius:16px 4px 16px 16px}' +
    '.mc-msg.sys .b{background:#FDF0D8;border-color:#F2D49A;font-size:13.5px}' +
    '.mc-links{display:flex;flex-wrap:wrap;gap:6px;margin-left:42px}.mc-links a{display:inline-flex;align-items:center;min-height:34px;padding:0 12px;border-radius:999px;background:#E7F1EA;color:#0B4D3B;font-size:13px;font-weight:800;text-decoration:none}' +
    '.mc-links a:hover{background:#D5E8DB}' +
    '.mc-typing .b{color:#7A6A5C;font-size:13.5px}.mc-dots i{display:inline-block;width:6px;height:6px;margin-left:3px;border-radius:50%;background:#B9A88F;animation:mcb 1s infinite}.mc-dots i:nth-child(2){animation-delay:.15s}.mc-dots i:nth-child(3){animation-delay:.3s}' +
    '@keyframes mcb{0%,80%,100%{opacity:.3}40%{opacity:1}}@media (prefers-reduced-motion:reduce){.mc-dots i{animation:none}}' +
    '.mc-sug{display:flex;gap:6px;overflow-x:auto;padding:0 12px 8px}.mc-sug button{flex:none;min-height:34px;padding:0 12px;border:1px solid #CDBFA9;border-radius:999px;background:#fff;font:inherit;font-size:13px;color:#4A3B30;cursor:pointer}' +
    '.mc-form{display:flex;gap:8px;align-items:flex-end;padding:10px 12px 8px;border-top:1px solid #E6DCCB;background:#fff}' +
    '.mc-form textarea{flex:1;resize:none;min-height:42px;max-height:110px;padding:10px 12px;border:2px solid #CDBFA9;border-radius:14px;font:inherit;font-size:16px;line-height:1.4}' +
    '.mc-form textarea:focus{outline:none;border-color:#0B4D3B}' +
    '.mc-send{flex:none;height:44px;padding:0 16px;border:0;border-radius:14px;background:#C8243A;color:#fff;font:inherit;font-weight:800;cursor:pointer}.mc-send:disabled{opacity:.5;cursor:default}' +
    '.mc-foot{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:0 12px 10px;background:#fff;font-size:11px;color:#7A6A5C;line-height:1.5}' +
    '.mc-clear{flex:none;border:0;background:none;color:#7A6A5C;font:inherit;font-size:11.5px;text-decoration:underline;cursor:pointer}' +
    '@media print{.mc-fab,.mc-panel{display:none!important}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  // ---------- 会話の記録（このタブの中だけ） ----------
  var state = { mode: 'both', log: [] };
  try { var saved = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (saved && Array.isArray(saved.log)) state = saved; } catch (e) {}
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ mode: state.mode, log: state.log.slice(-30), open: !panel.hidden })); } catch (e) {} }

  // ---------- 組み立て ----------
  var fab = document.createElement('button');
  fab.type = 'button'; fab.className = 'mc-fab';
  fab.setAttribute('aria-haspopup', 'dialog'); fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-controls', 'mc-panel');
  fab.innerHTML = '<span class="avs"><span>' + AV.felicia + '</span><span>' + AV.farihin + '</span></span><span class="lbl">二人に相談する</span>';
  fab.setAttribute('aria-label', 'フェリシアとファリヒンに相談する（チャットを開く）');

  var panel = document.createElement('section');
  panel.id = 'mc-panel'; panel.className = 'mc-panel'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-labelledby', 'mc-title');
  panel.innerHTML =
    '<div class="mc-head"><span class="avs"><span>' + AV.felicia + '</span><span>' + AV.farihin + '</span></span>' +
      '<h2 id="mc-title">フェリシアとファリヒン<small>マレーシアのこと、なんでも相談してください</small></h2>' +
      '<button type="button" class="mc-x" aria-label="チャットを閉じる">×</button></div>' +
    '<div class="mc-modes" role="group" aria-label="だれに聞くか">' + MODES.map(function (m) {
      return '<button type="button" data-mode="' + m[0] + '" aria-pressed="false">' + m[1] + '</button>';
    }).join('') + '</div>' +
    '<div class="mc-log" id="mc-log" aria-live="polite"></div>' +
    '<div class="mc-sug" id="mc-sug" aria-label="質問の例"></div>' +
    '<form class="mc-form" id="mc-form"><label for="mc-in" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">相談の内容</label>' +
      '<textarea id="mc-in" rows="1" maxlength="400" placeholder="例：KLで夜ごはんにおすすめは？"></textarea>' +
      '<button type="submit" class="mc-send">送る</button></form>' +
    '<div class="mc-foot"><span>AI が答えます。まちがえることもあるので、大事なことは公式の情報で確かめてください。会話は保存されません。</span><button type="button" class="mc-clear">会話を消す</button></div>';

  function mount() {
    document.body.appendChild(fab);
    document.body.appendChild(panel);
    render();
    try { if (JSON.parse(sessionStorage.getItem(KEY) || '{}').open) open(false); } catch (e) {}
  }

  var log, sug, input, sendBtn, busy = false;

  function bubble(m) {
    if (m.role === 'user') return '<div class="mc-msg user"><div class="b">' + esc(m.text).replace(/\n/g, '<br>') + '</div></div>';
    if (m.role === 'sys') return '<div class="mc-msg sys"><div class="b">' + esc(m.text) + '</div></div>';
    return '<div class="mc-msg ' + m.role + '"><span class="av">' + AV[m.role] + '</span><div class="b"><span class="n">' + NAME[m.role] + '</span>' + esc(m.text).replace(/\n/g, '<br>') + '</div></div>' +
      (m.links && m.links.length ? '<div class="mc-links">' + m.links.map(function (l) { return '<a href="' + esc(root + l.href) + '">' + esc(l.title) + ' →</a>'; }).join('') + '</div>' : '');
  }

  function welcome() {
    var w = {
      both: [['felicia', 'こんにちは！フェリシアです。マラッカ出身で、KLの大学に通っています。食べ物や買い物のことなら任せてくださいね！'],
        ['farihin', 'ファリヒンです。同じ大学で教えています。日本が大好きです。旅のこと、暮らしや留学のこと、気軽に聞いてください。']],
      felicia: [['felicia', 'こんにちは！フェリシアです。おいしいもの、学生の暮らし、マラッカのこと、なんでも聞いてくださいね！']],
      farihin: [['farihin', 'こんにちは、ファリヒンです。大学や留学のこと、マレーの文化や北部の旅のことなど、お気軽にどうぞ。']]
    }[state.mode];
    return w.map(function (x) { return bubble({ role: x[0], text: x[1] }); }).join('');
  }

  function render() {
    log = panel.querySelector('#mc-log');
    sug = panel.querySelector('#mc-sug');
    input = panel.querySelector('#mc-in');
    sendBtn = panel.querySelector('.mc-send');
    [].forEach.call(panel.querySelectorAll('.mc-modes button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === state.mode)); });
    log.innerHTML = welcome() + state.log.map(bubble).join('');
    var list = state.log.length ? [] : (SUGGEST[page] || DEFAULT_SUGGEST);
    sug.innerHTML = list.map(function (q) { return '<button type="button">' + esc(q) + '</button>'; }).join('');
    sug.hidden = !list.length;
    log.scrollTop = log.scrollHeight;
  }

  function open(focus) {
    panel.hidden = false; fab.hidden = true; fab.setAttribute('aria-expanded', 'true');
    log.scrollTop = log.scrollHeight;
    if (focus !== false) input.focus();
    save();
  }
  function close() {
    panel.hidden = true; fab.hidden = false; fab.setAttribute('aria-expanded', 'false');
    fab.focus(); save();
  }

  function typing(on) {
    var t = log.querySelector('.mc-typing');
    if (t) t.remove();
    if (!on) return;
    var who = state.mode === 'both' ? 'フェリシアとファリヒン' : NAME[state.mode];
    log.insertAdjacentHTML('beforeend', '<div class="mc-msg sys mc-typing" role="status"><div class="b">' + who + 'が考えています<span class="mc-dots" aria-hidden="true"><i></i><i></i><i></i></span></div></div>');
    log.scrollTop = log.scrollHeight;
  }

  function send(text) {
    text = String(text || '').trim();
    if (!text || busy) return;
    busy = true; sendBtn.disabled = true;
    state.log.push({ role: 'user', text: text.slice(0, 400) });
    input.value = '';
    render(); save();
    typing(true);
    var messages = state.log.filter(function (m) { return m.role !== 'sys'; }).slice(-8).map(function (m) { return { role: m.role, text: m.text }; });
    fetch(API + '/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: state.mode, page: page, messages: messages }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok || !d.turns) throw new Error(d.error && /[ぁ-んァ-ン]/.test(d.error) ? d.error : 'いまチャットにつながりません。少し時間をおいて、もう一度送ってください。'); return d; }); })
      .then(function (d) {
        typing(false);
        // 一人ずつ、少し間をあけて話す
        var turns = d.turns.slice();
        (function next(i) {
          if (i >= turns.length) { busy = false; sendBtn.disabled = false; save(); return; }
          var m = { role: turns[i].who, text: turns[i].text };
          if (i === turns.length - 1 && d.links && d.links.length) m.links = d.links;
          state.log.push(m);
          log.insertAdjacentHTML('beforeend', bubble(m));
          log.scrollTop = log.scrollHeight;
          setTimeout(function () { next(i + 1); }, i + 1 < turns.length ? 700 : 0);
        })(0);
      })
      .catch(function (err) {
        typing(false);
        state.log.push({ role: 'sys', text: err.message });
        render(); save();
        busy = false; sendBtn.disabled = false;
      });
  }

  // ---------- 操作 ----------
  fab.addEventListener('click', function () { open(); });
  panel.addEventListener('click', function (e) {
    if (e.target.closest('.mc-x')) return close();
    var mb = e.target.closest('.mc-modes button');
    if (mb) { state.mode = mb.getAttribute('data-mode'); render(); save(); input.focus(); return; }
    var sb = e.target.closest('.mc-sug button');
    if (sb) return send(sb.textContent);
    if (e.target.closest('.mc-clear')) { state.log = []; render(); save(); input.focus(); }
  });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  panel.addEventListener('submit', function (e) { e.preventDefault(); send(input.value); });
  panel.addEventListener('keydown', function (e) {
    // Enter で送る（Shift+Enter で改行。日本語の変換中は送らない）
    if (e.target.id === 'mc-in' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); send(input.value); }
  });
  panel.addEventListener('input', function (e) {
    if (e.target.id !== 'mc-in') return;
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(110, e.target.scrollHeight) + 'px';
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
