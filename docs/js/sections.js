// ホームに並べるコンテンツ。ready: true のものだけ本物のページへ、ほかは Coming soon ページへ。
window.MTS = window.MTS || {};

MTS.SECTIONS = [
  { id: 'news', ready: true, href: 'news.html', title: 'ニュース', ml: 'Berita',
    desc: '編集部の記事と、現地メディアの最新ニュースを日本語の見出しで。',
    icon: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"></path><path d="M17 9h3v8a2 2 0 0 1-2 2"></path><path d="M8 9h5M8 13h5M8 16h3"></path>' },
  { id: 'planner', ready: true, href: 'planner.html', title: 'AIルート提案', ml: 'Perancang Laluan',
    desc: '日数と行きたい州を選ぶだけで、移動と季節まで考えた周り方をAIが3案提案します。',
    icon: '<circle cx="6" cy="18" r="2"></circle><circle cx="18" cy="6" r="2"></circle><path d="M8 18h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6"></path>' },
  { id: 'food', ready: true, href: 'food.html', title: '食べ物紹介', ml: 'Makanan',
    desc: 'ナシレマ、ラクサ、ロティチャナイ。屋台の定番から州ごとの名物まで。',
    icon: '<path d="M4 11h16a8 8 0 0 1-16 0z"></path><path d="M8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5"></path>' },
  { id: 'map', ready: true, href: 'map.html', title: 'マレーシア全体地図', ml: 'Peta Malaysia',
    desc: '名物料理と名所をイラストで。全体地図とKLマップを切り替えて探せます。', sub: ['KLマップ'],
    icon: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"></path><path d="M9 4v14M15 6v14"></path>' },
  { id: 'board', ready: true, href: 'bbs.html', title: '掲示板', ml: 'Papan Kenyataan',
    desc: '旅の質問や現地の最新情報を、旅行者どうしで共有できる場所。',
    icon: '<path d="M4 5h16v11H9l-5 4z"></path><path d="M8 9h8M8 12h5"></path>' },
  { id: 'culture', ready: true, href: 'culture.html', title: '文化紹介', ml: 'Budaya',
    desc: 'マレー・中華・インド系が暮らす多民族の国。祭りやマナー、宗教のこと。',
    icon: '<path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z"></path>' },
  { id: 'university', ready: true, href: 'university.html', title: '大学紹介', ml: 'Universiti',
    desc: 'マレーシアの大学と留学情報。キャンパスや学生生活を紹介します。',
    icon: '<path d="M2 9l10-5 10 5-10 5z"></path><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"></path>' },
  { id: 'articles', title: '記事', ml: 'Artikel',
    desc: '運営者が書く、旅のコラムや現地レポート。',
    icon: '<path d="M5 3h10l4 4v14H5z"></path><path d="M14 3v5h5M8 12h8M8 16h6"></path>' },
  { id: 'klmap', hidden: true, ready: true, href: 'map.html?map=kl', title: 'KLマップ', ml: 'Peta Kuala Lumpur',
    desc: 'クアラルンプールの見どころ、駅、屋台街をまとめた地図。',
    icon: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"></path><circle cx="12" cy="10" r="2.5"></circle>' }
];

MTS.ICON = function (paths, size) {
  size = size || 26;
  return '<svg aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
};
