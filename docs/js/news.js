// ニュースの共通処理（ホーム・ニュース一覧・記事ページで使う）
window.MTS = window.MTS || {};

MTS.NEWS_CATS = {
  economy: '経済・ビジネス',
  society: '政治・社会',
  travel: '旅行・交通',
  food: 'グルメ・イベント',
  info: 'お知らせ'
};

MTS.esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};

MTS.fmtDate = function (iso) {
  if (!iso) return '';
  var d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
  if (isNaN(d.getTime())) return '';
  return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
};

MTS.timeAgo = function (iso) {
  var t = Date.parse(iso);
  if (!t) return '';
  var m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'たった今';
  if (m < 60) return m + '分前';
  var h = Math.round(m / 60);
  if (h < 24) return h + '時間前';
  return Math.round(h / 24) + '日前';
};

// 編集部の記事一覧
MTS.loadArticles = function () {
  return fetch('news/articles.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : { articles: [] }; })
    .then(function (d) {
      return (d.articles || []).slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); });
    })
    .catch(function () { return []; });
};

// 現地メディアの見出し
MTS.loadHeadlines = function () {
  var api = ((window.MTS_CONFIG && MTS_CONFIG.API_URL) || '').replace(/\/+$/, '');
  if (!api) return Promise.resolve({ items: [] });
  return fetch(api + '/news')
    .then(function (r) { return r.ok ? r.json() : { items: [] }; })
    .catch(function () { return { items: [] }; });
};

MTS.catLabel = function (id) {
  return '<span class="news-cat cat-' + MTS.esc(id) + '">' + MTS.esc(MTS.NEWS_CATS[id] || 'ニュース') + '</span>';
};

// 機械翻訳でよく崩れる地名・肩書きを表示のときに直す
MTS.FIX_JA = [
  [/テレグガヌ|テレンガヌ|トレンガヌー/g, 'トレンガヌ'],
  [/ケランタン/g, 'クランタン'],
  [/セランゴル(?!ー)/g, 'セランゴール'],
  [/スルターン/g, 'スルタン'],
  [/フル・ドゥン(?!グ)/g, 'フル・ドゥングン'],
  [/ドゥンゴン/g, 'ドゥングン'],
  [/マーシン/g, 'メルシン'],
  [/チェラティング/g, 'チェラティン'],
  [/コタサス/g, 'コタSAS'],
  [/ケダー?州/g, 'クダ州'],
  [/ペルリス/g, 'プルリス'],
  [/MB(?=[ァ-ヶー・])/g, '州首相'],
  [/ハジジー?首長/g, 'サバ州首相ハジジ']
];
// 訳に出てくる州名が原文にない（地名の取り違え）ときは英語の見出しを出す
MTS.PLACE_CHECK = [[/クランタン/, /Kelantan/i], [/クダ/, /Kedah/i], [/トレンガヌ/, /Terengganu/i], [/プルリス/, /Perlis/i], [/ペナン/, /Penang|Pinang/i], [/パハン/, /Pahang/i], [/ジョホール/, /Johor/i], [/セランゴール/, /Selangor/i], [/サラワク/, /Sarawak/i], [/マラッカ/, /Melaka|Malacca/i], [/ヌグリ/, /Negeri|Sembilan/i]];
MTS.fixJa = function (ja, en) {
  var s = String(ja || '');
  MTS.FIX_JA.forEach(function (r) { s = s.replace(r[0], r[1]); });
  // 原文が州首相（MB / Menteri Besar / Chief Minister）の話なのに「首相」となっているもの
  if (/\bMB\b|Menteri Besar|Ketua Menteri|Chief Minister/i.test(en || '') && !/州首相/.test(s)) {
    s = s.replace(/新しい首相/g, '新しい州首相').replace(/(新)?首相(候補|人事|の任命|を任命)/g, function (m, a, b) { return (a || '') + '州首相' + b; });
    s = s.replace(/首長/g, '州首相');
  }
  // Menteri（大臣）を州首相と訳したもの
  if (/\bMenteri\b(?!\s+Besar)/i.test(en || '') && !/Menteri Besar|\bMB\b|Chief Minister/i.test(en || '')) s = s.replace(/州首相/g, '大臣');
  if (MTS.PLACE_CHECK.some(function (p) { return p[0].test(s) && !p[1].test(en || ''); })) return '';
  return s;
};

MTS.headlineHtml = function (x) {
  var ja = (x.title_ja && MTS.fixJa(x.title_ja, x.title_en)) || x.title_en;
  return '<li class="headline">' +
    '<a href="' + MTS.esc(x.url) + '" target="_blank" rel="noopener">' +
      '<span class="hl-meta">' + MTS.catLabel(x.category) + '<span>' + MTS.esc(x.source) + '</span><span>' + MTS.esc(MTS.timeAgo(x.published)) + '</span></span>' +
      '<span class="hl-title">' + MTS.esc(ja) + '</span>' +
      (ja !== x.title_en ? '<span class="hl-en">' + MTS.esc(x.title_en) + '</span>' : '') +
    '</a></li>';
};

MTS.NEWS_ART = function (seed) {
  var bgs = ['#1F7A55', '#1B3A6B', '#B5462A', '#2A7F8F'];
  var h = 0; String(seed || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
  var bg = bgs[h % bgs.length];
  return '<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block">' +
    '<rect width="320" height="180" fill="' + bg + '"/>' +
    '<g fill="#fff" opacity=".08"><circle cx="30" cy="30" r="40"/><circle cx="300" cy="160" r="56"/></g>' +
    '<g transform="translate(92 30) rotate(-4)">' +
      '<rect x="4" y="6" width="140" height="120" rx="6" fill="#000" opacity=".15"/>' +
      '<rect width="140" height="120" rx="6" fill="#FFFDF7"/>' +
      '<rect x="12" y="12" width="70" height="9" rx="3" fill="#18202B"/>' +
      '<rect x="12" y="28" width="116" height="3" fill="#18202B" opacity=".25"/>' +
      '<rect x="12" y="38" width="58" height="44" rx="3" fill="#BFE3F5"/>' +
      '<path d="M12 82 V64 h8 v-10 h6 v28 M30 82 V58 h6 v-8 h3 v8 h6 v24 M50 82 V66 h10 v-6 h6 v22" fill="#6E8FA6"/>' +
      '<circle cx="60" cy="48" r="5" fill="#FFD36B"/>' +
      '<g fill="#18202B" opacity=".3"><rect x="78" y="40" width="50" height="4" rx="2"/><rect x="78" y="50" width="44" height="4" rx="2"/><rect x="78" y="60" width="50" height="4" rx="2"/><rect x="78" y="70" width="36" height="4" rx="2"/>' +
      '<rect x="12" y="92" width="116" height="4" rx="2"/><rect x="12" y="102" width="100" height="4" rx="2"/></g>' +
    '</g>' +
    '<g transform="translate(232 42)">' + MTS.FLOWER_SVG(54, { petal: '#F6CFCB', center: '#F2B33D' }).replace('<svg', '<svg x="0" y="0"') + '</g>' +
  '</svg>';
};

MTS.articleCardHtml = function (a, big) {
  var img = a.image
    ? '<img class="ac-img" src="' + MTS.esc(a.image) + '" alt="">'
    : (window.WM && WM.has('n-news'))
      // 画像のない記事は街の写真（カード全体がリンクなので、出典は文字だけで表示）
      ? '<div class="ac-img ac-noimg wm">' + WM.img('n-news', '') + '<span class="wm-credit">' + WM.credit('n-news').replace(/<[^>]+>/g, '') + '</span></div>'
      : '<div class="ac-img ac-noimg" aria-hidden="true">' + MTS.NEWS_ART(a.id) + '</div>';
  return '<a class="article-card' + (big ? ' big' : '') + '" href="article.html?id=' + encodeURIComponent(a.id) + '">' + img +
    '<div class="ac-body">' +
      '<span class="hl-meta">' + MTS.catLabel(a.category) + '<span>' + MTS.esc(MTS.fmtDate(a.date)) + '</span></span>' +
      '<h3>' + MTS.esc(a.title) + '</h3>' +
      (a.lead ? '<p>' + MTS.esc(a.lead) + '</p>' : '') +
    '</div></a>';
};

// 記事本文用のかんたんな Markdown（見出し・段落・箇条書き・太字・リンク）
MTS.markdown = function (md) {
  var inline = function (s) {
    return MTS.esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  };
  var out = [];
  var list = null;
  var para = [];
  function flush() {
    if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; }
    if (list) { out.push('<ul>' + list.map(function (li) { return '<li>' + inline(li) + '</li>'; }).join('') + '</ul>'); list = null; }
  }
  String(md || '').split(/\r?\n/).forEach(function (line) {
    var m;
    if (!line.trim()) { flush(); return; }
    if ((m = line.match(/^(#{2,3})\s+(.*)$/))) { flush(); out.push('<h' + m[1].length + '>' + inline(m[2]) + '</h' + m[1].length + '>'); return; }
    if ((m = line.match(/^[-*]\s+(.*)$/))) { if (para.length) flush(); list = list || []; list.push(m[1]); return; }
    if (list) flush();
    para.push(line.trim());
  });
  flush();
  return out.join('\n');
};
