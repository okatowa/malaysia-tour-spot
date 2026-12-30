// サイト共通の枠：上のバー、スマホ下部のメニュー、全ページ一覧のメニュー、フッター
// 使い方: <body> の直後に <script src="js/site.js" data-page="food"></script>
//   data-page … いまのページ（PAGES の id）
//   data-note … フッターに出す、そのページ用の注記（任意）
//   data-root … サブフォルダのページから使うときの、サイトの一番上への道（例: "../"）
(function () {
  'use strict';
  var me = document.currentScript;
  var current = (me && me.getAttribute('data-page')) || '';
  var note = (me && me.getAttribute('data-note')) || '';
  var root = (me && me.getAttribute('data-root')) || '';
  // サブフォルダのページでは、サイト内のリンクの前に root を付ける
  function fix(html) { return root ? html.replace(/href="(?![a-z]+:|#|\/)/g, 'href="' + root) : html; }

  var I = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    planner: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6"/>',
    malls: '<path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    flights: '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/>',
    'handbook-local': '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    kl: '<path d="M8 21V6l2-3 2 3v15M14 21V6l2-3 2 3v15M10 10h4M4 21h16"/>',
    souvenirs: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18"/><path d="M12 8c-2-4-6-4-6-1s4 1 6 1c2 0 6 2 6-1s-4-3-6 1"/>',
    life: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    'life-home': '<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 12h2M13 12h2M9 16h2M13 16h2"/>',
    'life-connect': '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 2 6 5.5"/>',
    jobs: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    about: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    handbook: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a2 2 0 0 0-2 2"/><path d="M14 9h6v9h-6"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    food: '<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5"/>',
    dishes: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/><path d="M9 8h6"/>',
    chains: '<path d="M3 9l2-5h14l2 5"/><path d="M4 9v11h16V9"/><path d="M3 9h18"/><path d="M10 20v-6h4v6"/>',
    news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M8 9h5M8 13h5M8 16h3"/>',
    malay: '<path d="M4 5h11v8H8l-4 3z"/><path d="M15 9h5v8l-3-2h-6v-2"/>',
    states: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z"/><path d="M9 4v14M15 6v14"/><circle cx="12" cy="11" r="1.5"/>',
    culture: '<path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z"/>',
    university: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
    bbs: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>'
  };
  function svg(k) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + '</svg>';
  }
  var FLOWER = '<svg viewBox="0 0 200 200" aria-hidden="true">' +
    [0, 72, 144, 216, 288].map(function (r) { return '<ellipse cx="100" cy="52" rx="36" ry="50" fill="#C8243A" transform="rotate(' + r + ' 100 100)"/>'; }).join('') +
    '<circle cx="100" cy="100" r="22" fill="#F2B33D"/></svg>';

  // ページ一覧（メニューとフッターの並び）
  var GROUPS = [
    { ja: '旅を計画する', items: [
      { id: 'planner', href: 'planner.html', ja: 'AIルート提案', sub: '日数と州を選ぶと、周り方を3案', color: '#C8243A' },
      { id: 'map', href: 'map.html', ja: 'イラストマップ', sub: '観光地・グルメ・鉄道を地図で', color: '#2E8C8C' },
      { id: 'kl', href: 'kl.html', ja: 'クアラルンプール観光ガイド', sub: '運営者のおすすめ10か所とモデルコース', color: '#14284B' },
      { id: 'states', href: 'states.html', ja: '州めぐり', sub: '13州と3つの連邦直轄領の見どころ・名物', color: '#7A3B1E' }
    ] },
    { ja: '旅の準備', items: [
      { id: 'handbook', href: 'handbook.html', ja: '旅のハンドブック', sub: '① 出発前の準備：入国・お金・SIM', color: '#0F3B5C' },
      { id: 'handbook-local', href: 'handbook-local.html', ja: '旅のハンドブック ② 現地で', sub: 'Grab・電車・アプリ・マナー', color: '#164B73' },
      { id: 'flights', href: 'flights.html', ja: '直行便一覧', sub: '日本⇔マレーシアの時刻と曜日', color: '#164B73' }
    ] },
    { ja: '住む・暮らす', items: [
      { id: 'life', href: 'life.html', ja: '生活の準備 ① 手続き', sub: 'ビザ・在留届・銀行・税金', color: '#1F5F4A' },
      { id: 'life-home', href: 'life-home.html', ja: '生活の準備 ② 住まい', sub: 'エリア・探し方・契約・光熱費', color: '#2B6E57' },
      { id: 'life-connect', href: 'life-connect.html', ja: '生活の準備 ③ アプリと仲間', sub: 'アプリ・日本人会・コミュニティ', color: '#2F7D4F' },
      { id: 'jobs', href: 'jobs.html', ja: '仕事・求人をさがす', sub: '日本語を使う求人サイトと応募の前に', color: '#2D6A3E' }
    ] },
    { ja: '食べる・買う', items: [
      { id: 'food', href: 'food.html', ja: '食べ物紹介', sub: 'マカン・マカン：定番16品・おすすめの店・屋台', color: '#B23A17' },
      { id: 'dishes', href: 'dishes.html', ja: '料理図鑑', sub: '53品と、ラクサ食べ比べなどの特集', color: '#D9822B' },
      { id: 'chains', href: 'chains.html', ja: 'チェーン店ガイド', sub: 'カフェ、コンビニ、スーパーの早見表', color: '#8A5A12' },
      { id: 'souvenirs', href: 'souvenirs.html', ja: 'お土産ガイド', sub: '食べ物・工芸品・買う場所・持ち帰りの注意', color: '#6B2A53' },
      { id: 'malls', href: 'malls/index.html', ja: 'ショッピングモール100', sub: 'エリアや特徴から探せる', color: '#1F6FB2' }
    ] },
    { ja: '知る', items: [
      { id: 'news', href: 'news.html', ja: 'ニュース', sub: '現地メディアの見出しを日本語で', color: '#0B4D3B' },
      { id: 'about', href: 'about-malaysia.html', ja: '3分でわかるマレーシア', sub: '歴史・民族・食・経済・日本との関係', color: '#0E5C47' },
      { id: 'culture', href: 'culture.html', ja: '文化紹介', sub: 'ブダヤ手帖：民族、祭り、マナー', color: '#1E3557' },
      { id: 'malay', href: 'malay.html', ja: 'はじめてのマレー語', sub: 'あいさつ・数字・屋台のひとこと', color: '#0F6E74' },
      { id: 'university', href: 'university.html', ja: '大学紹介', sub: 'キャンパス・マレーシア：20校をくらべる', color: '#1B3A6B' }
    ] },
    { ja: '話す', items: [
      { id: 'bbs', href: 'bbs.html', ja: '掲示板', sub: '旅の相談や情報交換', color: '#6B4FA0' }
    ] }
  ];
  // 料理図鑑とチェーン店は「食べ物」の仲間として扱う
  var SECTION = { kl: 'map', 'life-home': 'life', 'life-connect': 'life', jobs: 'life', dishes: 'food', chains: 'food', malls: 'food', flights: 'handbook', 'handbook-local': 'handbook', about: 'culture' }[current] || current;
  function cur(id) { return id === current || (id === SECTION && id !== 'home') ? ' aria-current="page"' : ''; }

  // 上のバー（PCは主なページを並べ、狭い画面は「メニュー」ボタン）
  var TOP = [['planner', 'AIルート提案'], ['handbook', '旅の準備'], ['map', '地図'], ['food', '食べ物'], ['news', 'ニュース'], ['culture', '文化'], ['university', '大学'], ['bbs', '掲示板']];
  var bar = '<div class="gx-bar"><div class="gx-bar-in">' +
    '<a class="gx-brand" href="index.html"' + (current === 'home' ? ' aria-current="page"' : '') + '>' + FLOWER + '<span>ジャランジャラン・マレーシア</span></a>' +
    '<nav class="gx-links" aria-label="サイト">' + TOP.map(function (t) {
      return '<a href="' + t[0] + '.html"' + cur(t[0]) + '>' + t[1] + '</a>';
    }).join('') + '</nav>' +
    '<button type="button" class="gx-menu-btn" data-gx-open aria-haspopup="dialog">' + svg('menu').replace('<svg', '<svg width="18" height="18"') + 'メニュー</button>' +
    '</div></div>';

  // スマホ下部のメニュー
  var TABS = [['home', 'index.html', 'ホーム'], ['planner', 'planner.html', 'AIルート'], ['food', 'food.html', '食べ物'], ['map', 'map.html', '地図']];
  var tabs = '<nav class="gx-tabs" aria-label="よく使うページ">' + TABS.map(function (t) {
    return '<a href="' + t[1] + '"' + (t[0] === SECTION ? ' aria-current="page"' : '') + '>' + svg(t[0]) + '<span>' + t[2] + '</span></a>';
  }).join('') + '<button type="button" data-gx-open aria-haspopup="dialog">' + svg('menu') + '<span>メニュー</span></button></nav>';

  var drawer = '<dialog class="gx-drawer" id="gx-drawer" aria-label="サイトのメニュー"><div class="gx-drawer-head"><b>メニュー</b><button type="button" class="gx-close" data-gx-close>閉じる</button></div>' +
    '<div class="gx-groups"><div class="gx-group"><ul><li><a href="index.html"' + (current === 'home' ? ' aria-current="page"' : '') + '><span class="ic" style="background:#0B4D3B">' + svg('home') + '</span><span><b>ホーム</b><small>ジャランジャラン・マレーシア</small></span></a></li></ul></div>' +
    GROUPS.map(function (g) {
      return '<div class="gx-group"><h3>' + g.ja + '</h3><ul>' + g.items.map(function (it) {
        return '<li><a href="' + it.href + '"' + (it.id === current ? ' aria-current="page"' : '') + '><span class="ic" style="background:' + it.color + '">' + svg(it.id) + '</span><span><b>' + it.ja + '</b><small>' + it.sub + '</small></span></a></li>';
      }).join('') + '</ul></div>';
    }).join('') + '</div></dialog>';

  var foot = '<footer class="gx-foot"><div class="gx-foot-in"><div>' +
    '<a class="gx-brand" href="index.html">' + FLOWER + '<span>ジャランジャラン・マレーシア</span></a>' +
    '<p>マレーシアを旅する人・学ぶ人のための情報サイト。</p>' +
    (note ? '<p class="gx-note">' + note + '</p>' : '') + '</div>' +
    '<div class="gx-foot-cols">' + GROUPS.map(function (g) {
      return '<div><h3>' + g.ja + '</h3><ul>' + g.items.map(function (it) { return '<li><a href="' + it.href + '">' + it.ja + '</a></li>'; }).join('') + '</ul></div>';
    }).join('') + '</div>' +
    '<p class="gx-copy"><a href="site-info.html" style="text-decoration:underline">このサイトについて・プライバシーポリシー</a><br>© ジャランジャラン・マレーシア ／ 掲載内容は変わることがあります。お出かけ前に公式の情報もご確認ください。</p>' +
    '</div></footer>';

  // バーは読み込んだ位置（body の先頭）にすぐ出す。ほかはページの最後に足す
  if (me) me.insertAdjacentHTML('beforebegin', fix(bar));
  function finish() {
    document.body.insertAdjacentHTML('beforeend', fix(foot + tabs + drawer));
    // フェリシアとファリヒンのチャット（js/chat.js）
    var cs = document.createElement('script');
    cs.src = root + 'js/chat.js?v=20261230';
    cs.setAttribute('data-page', current);
    cs.setAttribute('data-root', root);
    document.body.appendChild(cs);
    var dlg = document.getElementById('gx-drawer');
    var opener = null;
    document.addEventListener('click', function (e) {
      var o = e.target.closest('[data-gx-open]');
      if (o) {
        opener = o;
        if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
        return;
      }
      if (e.target.closest('[data-gx-close]') || e.target === dlg) dlg.close ? dlg.close() : dlg.removeAttribute('open');
    });
    dlg.addEventListener('close', function () { if (opener) opener.focus(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', finish);
  else finish();
})();
