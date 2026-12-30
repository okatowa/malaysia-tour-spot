// ホームに並べるコンテンツ。ready: true のものだけ本物のページへ、ほかは Coming soon ページへ。
// for …   ホームの大きなタブ（FOR の id）。複数に入れてよい
// shelf … タブとは別の棚（SHELVES の id）。食べる・買う、知る
window.MTS = window.MTS || {};

MTS.FOR = [
  { id: 'travel', en: 'for Travel', title: '旅する人へ', lead: '旅のルートづくりから、出発前の準備、現地での移動まで。', icon: '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"></path>' },
  { id: 'life', en: 'for Life', title: '暮らす人へ', lead: '仕事や家族の都合で住む人へ。着いてからの手続き、住まい探し、暮らしのアプリ。', icon: '<path d="M3 11l9-7 9 7"></path><path d="M5 10v10h14V10"></path><path d="M10 20v-5h4v5"></path>' },
  { id: 'student', en: 'for Student', title: '学ぶ人へ', lead: '留学を考えている人・これから行く人へ。大学選びと、学生ビザや住まいの準備。', icon: '<path d="M2 9l10-5 10 5-10 5z"></path><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"></path>' },
  { id: 'board', en: 'Board', title: '掲示板', lead: '旅の相談や現地の情報を、マレーシアが好きな人どうしで交換できます。', icon: '<path d="M4 5h16v11H9l-5 4z"></path><path d="M8 9h8M8 12h5"></path>' }
];

MTS.SHELVES = [
  { id: 'eat', title: '食べる・買う', ml: 'Makan & Beli' },
  { id: 'learn', title: '知る', ml: 'Kenali' }
];

MTS.SECTIONS = [
  { id: 'planner', for: ['travel'], ready: true, featuredFor: 'travel', href: 'planner.html', title: 'AIルート提案', ml: 'Perancang Laluan', color: '#C8243A',
    desc: '日数と行きたい州を選ぶだけ。移動手段や季節まで考えた周り方を、AIが3つ提案します。',
    icon: '<circle cx="6" cy="18" r="2"></circle><circle cx="18" cy="6" r="2"></circle><path d="M8 18h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6"></path>' },
  { id: 'handbook', for: ['travel'], ready: true, href: 'handbook.html', title: '旅のハンドブック ① 出発前', ml: 'Buku Panduan', color: '#0F3B5C',
    desc: 'ビザと入国カード（MDAC）、お金と両替、SIMとeSIM、持ち物。出発までに済ませておくこと。',
    icon: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"></path><path d="M20 4h-4a2 2 0 0 0-2 2"></path><path d="M14 9h6v9h-6"></path>' },
  { id: 'handbook-local', for: ['travel'], ready: true, href: 'handbook-local.html', title: '旅のハンドブック ② 現地で', ml: 'Di Malaysia', color: '#164B73',
    desc: 'Grab、電車と空港アクセス、便利なアプリ、マナー。着いてから困らないために。',
    icon: '<rect x="6" y="3" width="12" height="15" rx="3"></rect><path d="M6 12h12M9 18l-2 3M15 18l2 3"></path><circle cx="9.5" cy="15" r=".8"></circle><circle cx="14.5" cy="15" r=".8"></circle>' },
  { id: 'life', for: ['life', 'student'], ready: true, href: 'life.html', title: '生活の準備 ① 手続き', ml: 'Persediaan Hidup', color: '#1F5F4A',
    desc: '留学・仕事・長期滞在の人へ。ビザ、在留届、銀行口座、税金など、着いてからの手続き。',
    icon: '<rect x="5" y="3" width="14" height="18" rx="2"></rect><path d="M9 8h6M9 12h6M9 16h3"></path>' },
  { id: 'life-home', for: ['life', 'student'], ready: true, href: 'life-home.html', title: '生活の準備 ② 住まい', ml: 'Rumah', color: '#2B6E57',
    desc: '住むエリアの選び方、部屋の探し方、契約の流れ、家賃と光熱費の目安。',
    icon: '<path d="M3 11l9-7 9 7"></path><path d="M5 10v10h14V10"></path><path d="M10 20v-5h4v5"></path>' },
  { id: 'life-connect', for: ['life'], ready: true, href: 'life-connect.html', title: '生活の準備 ③ アプリと仲間', ml: 'Komuniti', color: '#2F7D4F',
    desc: '暮らしに欠かせないアプリと、日本人会などのコミュニティ。現地でつながる方法。',
    icon: '<circle cx="9" cy="8" r="3"></circle><circle cx="17" cy="10" r="2.5"></circle><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M14.5 15.5c3 0 5.5 1.8 5.5 4.5"></path>' },
  { id: 'jobs', for: ['life', 'student'], ready: true, href: 'jobs.html', title: '仕事・求人をさがす', ml: 'Kerja', color: '#2D6A3E',
    desc: 'カモメ、マレーシアスカウト、マイナビ転職、Indeed など、日本語を使う仕事が見つかるサイトと、応募の前に確かめること。',
    icon: '<rect x="3" y="7" width="18" height="13" rx="2"></rect><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"></path>' },
  { id: 'states', for: ['travel'], ready: true, href: 'states.html', title: '州めぐり', ml: 'Negeri-negeri', color: '#7A3B1E',
    desc: '地図から選ぶ13の州と3つの連邦直轄領。見どころ、エリア別ガイド、泊まる・回るコツ、名物の味を写真つきで。',
    icon: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z"></path><path d="M9 4v14M15 6v14"></path><circle cx="12" cy="11" r="1.5"></circle>' },
  { id: 'flights', for: ['travel'], ready: true, href: 'flights.html', title: '直行便一覧', ml: 'Penerbangan', color: '#164B73',
    desc: '成田・羽田・関西・福岡・新千歳とクアラルンプールを結ぶ直行便。時刻と曜日、航空券の検索リンク。',
    icon: '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"></path>' },
  { id: 'kl', for: ['travel'], ready: true, href: 'kl.html', title: 'クアラルンプール観光ガイド', ml: 'Jalan-jalan di KL', color: '#14284B',
    desc: 'ピンクモスク、バトゥ洞窟、ツインタワー、屋台街。運営者のおすすめ10か所と、行き方のコツ、モデルコース。',
    icon: '<path d="M8 21V6l2-3 2 3v15M14 21V6l2-3 2 3v15M10 10h4M4 21h16"></path>' },
  { id: 'map', for: ['travel'], ready: true, href: 'map.html', title: 'イラストマップ', ml: 'Peta', color: '#2E8C8C',
    desc: '観光地・グルメ・鉄道の3つの地図を切り替えて、全国とクアラルンプールを絵で探せます。',
    icon: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"></path><path d="M9 4v14M15 6v14"></path>' },
  { id: 'food', shelf: 'eat', ready: true, href: 'food.html', title: '食べ物紹介', ml: 'Makan Makan', color: '#B23A17',
    desc: 'ナシレマ、ラクサ、ロティチャナイ。まず覚えたい定番16品と運営者のおすすめの店、屋台での注文のしかた。',
    icon: '<path d="M4 11h16a8 8 0 0 1-16 0z"></path><path d="M8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5"></path>' },
  { id: 'dishes', shelf: 'eat', ready: true, href: 'dishes.html', title: '料理図鑑', ml: 'Ensiklopedia', color: '#D9822B',
    desc: '料理53品を地域やルーツで探せる図鑑。ラクサの食べ比べなど、5本の特集も。',
    icon: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"></path><path d="M5 17a3 3 0 0 1 3-3h11"></path><path d="M9 8h6"></path>' },
  { id: 'chains', shelf: 'eat', ready: true, href: 'chains.html', title: 'チェーン店ガイド', ml: 'Kedai Rantaian', color: '#8A5A12',
    desc: 'コピティアム、ドリンク、コンビニ、スーパー。街でよく見るお店の早見表。',
    icon: '<path d="M3 9l2-5h14l2 5"></path><path d="M4 9v11h16V9"></path><path d="M3 9h18"></path><path d="M10 20v-6h4v6"></path>' },
  { id: 'souvenirs', shelf: 'eat', ready: true, href: 'souvenirs.html', title: 'お土産ガイド', ml: 'Oleh-oleh', color: '#6B2A53',
    desc: 'チョコ、ホワイトコーヒー、紅茶、ばらまき用のお菓子、バティック。買う場所と、日本へ持ち帰るときの注意も。',
    icon: '<rect x="3" y="8" width="18" height="13" rx="2"></rect><path d="M12 8v13M3 12h18"></path><path d="M12 8c-2-4-6-4-6-1s4 1 6 1c2 0 6 2 6-1s-4-3-6 1"></path>' },
  { id: 'malls', shelf: 'eat', ready: true, href: 'malls/index.html', title: 'ショッピングモール100', ml: 'Pusat Beli-belah', color: '#1F6FB2',
    desc: 'KL、セランゴール、ジョホール、ペナンなどのモール100か所。エリアや特徴で探して地図で確認。',
    icon: '<path d="M6 8h12l-1 12H7z"></path><path d="M9 8V6a3 3 0 0 1 6 0v2"></path>' },
  { id: 'about', shelf: 'learn', ready: true, href: 'about-malaysia.html', title: '3分でわかるマレーシア', ml: 'Kenali Malaysia', color: '#0E5C47',
    desc: '歴史、元は別の国だった成り立ち、多民族、住みやすさ、食べ物、経済、日本との関わりを写真つきで。',
    icon: '<circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l3 2M9 2h6"></path>' },
  { id: 'culture', shelf: 'learn', ready: true, href: 'culture.html', title: '文化紹介', ml: 'Budaya', color: '#1E3557',
    desc: 'マレー系・中華系・インド系、先住民族の人々の暮らし。祭り、衣装、あいさつとマナー。',
    icon: '<path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z"></path>' },
  { id: 'malay', shelf: 'learn', for: ['student'], ready: true, href: 'malay.html', title: 'はじめてのマレー語', ml: 'Bahasa Melayu', color: '#0F6E74',
    desc: '発音のきほん、あいさつ、数字とお金、屋台や買い物で使えるひとこと。小テストと、もっと学ぶための教材も。',
    icon: '<path d="M4 5h11v8H8l-4 3z"></path><path d="M15 9h5v8l-3-2h-6v-2"></path>' },
  { id: 'university', for: ['student'], featuredFor: 'student', ready: true, href: 'university.html', title: '大学紹介', ml: 'Universiti', color: '#1B3A6B',
    desc: '公立・私立・海外大学の分校、20校を得意分野やエリアからくらべられます。',
    icon: '<path d="M2 9l10-5 10 5-10 5z"></path><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"></path>' },
  { id: 'news', shelf: 'learn', ready: true, href: 'news.html', title: 'ニュース', ml: 'Berita', color: '#0B4D3B',
    desc: '編集部の記事と、現地メディアの最新ニュースを日本語の見出しで。',
    icon: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"></path><path d="M17 9h3v8a2 2 0 0 1-2 2"></path><path d="M8 9h5M8 13h5M8 16h3"></path>' },
  { id: 'board', for: ['board'], ready: true, href: 'bbs.html', title: '掲示板', ml: 'Papan Kenyataan', color: '#6B4FA0',
    desc: '旅の相談や現地の情報を、マレーシアが好きな人どうしで交換できます。',
    icon: '<path d="M4 5h16v11H9l-5 4z"></path><path d="M8 9h8M8 12h5"></path>' },
  { id: 'articles', shelf: 'learn', title: 'コラム', ml: 'Artikel', color: '#6B5A4C',
    desc: '運営者が書く、旅のコラムや現地レポート。',
    icon: '<path d="M5 3h10l4 4v14H5z"></path><path d="M14 3v5h5M8 12h8M8 16h6"></path>' },
  { id: 'klmap', hidden: true, ready: true, href: 'map.html?map=kl', title: 'KLマップ', ml: 'Peta Kuala Lumpur',
    desc: 'クアラルンプールの観光地、屋台街、電車の路線を、イラストの地図で。',
    icon: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"></path><circle cx="12" cy="10" r="2.5"></circle>' }
];

MTS.ICON = function (paths, size) {
  size = size || 26;
  return '<svg aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
};
