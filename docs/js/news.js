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

MTS.headlineHtml = function (x) {
  var ja = x.title_ja || x.title_en;
  return '<li class="headline">' +
    '<a href="' + MTS.esc(x.url) + '" target="_blank" rel="noopener">' +
      '<span class="hl-meta">' + MTS.catLabel(x.category) + '<span>' + MTS.esc(x.source) + '</span><span>' + MTS.esc(MTS.timeAgo(x.published)) + '</span></span>' +
      '<span class="hl-title">' + MTS.esc(ja) + '</span>' +
      (x.title_ja ? '<span class="hl-en">' + MTS.esc(x.title_en) + '</span>' : '') +
    '</a></li>';
};

MTS.articleCardHtml = function (a, big) {
  var img = a.image
    ? '<img class="ac-img" src="' + MTS.esc(a.image) + '" alt="">'
    : '<div class="ac-img ac-noimg" aria-hidden="true">' + MTS.FLOWER_SVG(big ? 90 : 56, { petal: '#F6CFCB', center: '#F2B33D' }) + '</div>';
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
