// マレーシアの州・選択肢データ
window.MTS = window.MTS || {};

MTS.REGIONS = [
  { id: 'north', name: '半島北部', ml: 'Utara', note: '', states: [
    { id: 'perlis', name: 'プルリス', ml: 'Perlis', hl: '田園風景と洞窟、タイ国境の町', fam: [['🌾','田園風景','石灰岩の山と水田が広がる'],['🛂','パダン・ブサール','タイとの国境の町。国境の市場']] },
    { id: 'kedah', name: 'クダ', ml: 'Kedah', hl: 'ランカウイ島、一面の水田', fam: [['🏝','ランカウイ島','免税のリゾート島。ビーチとロープウェイ'],['🌾','一面の水田','マレーシア有数の米どころ']] },
    { id: 'penang', name: 'ペナン', ml: 'Pulau Pinang', hl: 'ジョージタウン、屋台グルメ', fam: [['🏛','ジョージタウン','世界遺産の街並みとストリートアート'],['🍜','屋台グルメ','食べ歩きで有名な食の島'],['⛰','ペナン・ヒル','ケーブルカーで登る丘']], first: true },
    { id: 'perak', name: 'ペラ', ml: 'Perak', hl: 'イポー旧市街、パンコール島', fam: [['☕','イポー','レトロな旧市街とホワイトコーヒー'],['🏝','パンコール島','のんびりした小さな島']] }
  ]},
  { id: 'central', name: '半島中部', ml: 'Tengah', note: '', states: [
    { id: 'selangor', name: 'セランゴール', ml: 'Selangor', hl: 'バトゥ洞窟、ホタル観賞', fam: [['🛕','バトゥ洞窟','虹色の階段と巨大な神像'],['✨','ホタル観賞','夜の川辺で光るホタル（クアラ・セランゴール）']] },
    { id: 'kl', name: 'クアラルンプール', ml: 'Kuala Lumpur', hl: '首都、ツインタワー、屋台街', fam: [['🏙','ツインタワー','首都のシンボル、ペトロナスツインタワー'],['🍢','屋台街','夜のジャラン・アロー'],['🛍','ブキッ・ビンタン','大型モールが集まる買い物の中心']], first: true, ft: true },
    { id: 'putrajaya', name: 'プトラジャヤ', ml: 'Putrajaya', hl: '行政都市、ピンクモスク', fam: [['🕌','ピンクモスク','湖に面したピンク色のプトラ・モスク'],['🏛','行政都市','官庁の建物と大きな湖、橋']], ft: true },
    { id: 'ns', name: 'ヌグリ・スンビラン', ml: 'Negeri Sembilan', hl: 'ミナンカバウ建築、海辺の町', fam: [['🏠','ミナンカバウ建築','角のように反った屋根の伝統建築'],['🏖','ポートディクソン','KLから近い海辺の町']] }
  ]},
  { id: 'south', name: '半島南部', ml: 'Selatan', note: '', states: [
    { id: 'melaka', name: 'マラッカ', ml: 'Melaka', hl: '世界遺産の古都、ニョニャ料理', fam: [['🏛','世界遺産の古都','赤い教会とオランダ広場'],['🍲','ニョニャ料理','中華とマレーがまざった料理'],['🚤','リバークルーズ','川沿いの街並みを船から']], first: true },
    { id: 'johor', name: 'ジョホール', ml: 'Johor', hl: 'ジョホールバル、シンガポール隣接', fam: [['🌉','ジョホールバル','シンガポールと橋でつながる街'],['🎢','レゴランド','マレーシアのレゴランド']] }
  ]},
  { id: 'east', name: '東海岸', ml: 'Pantai Timur', note: '11〜2月はモンスーン期', states: [
    { id: 'pahang', name: 'パハン', ml: 'Pahang', hl: 'キャメロンハイランド、タマンヌガラ', fam: [['🍃','キャメロンハイランド','涼しい高原、紅茶畑'],['🌳','タマンヌガラ','世界最古級の熱帯雨林'],['🎡','ゲンティン・ハイランド','山の上のリゾートとテーマパーク']] },
    { id: 'terengganu', name: 'トレンガヌ', ml: 'Terengganu', hl: 'レダン島、ペルヘンティアン島', fam: [['🏝','レダン島・ペルヘンティアン島','透明な海。シュノーケルやダイビング'],['🕌','クリスタル・モスク','ガラス張りのモスク']] },
    { id: 'kelantan', name: 'クランタン', ml: 'Kelantan', hl: 'コタバル、マレーの伝統文化', fam: [['🪁','マレーの伝統文化','凧あげ、影絵芝居、ろうけつ染め'],['🛒','コタバルの市場','色とりどりの中央市場']] }
  ]},
  { id: 'borneo', name: 'ボルネオ島', ml: 'Borneo', note: '半島から飛行機で約2〜2.5時間', states: [
    { id: 'sabah', name: 'サバ', ml: 'Sabah', hl: 'キナバル山、コタキナバル', fam: [['⛰','キナバル山','世界遺産の公園にそびえる高峰'],['🌅','コタキナバル','海沿いの街と夕日'],['🦧','オランウータン','セピロックの保護センター']] },
    { id: 'sarawak', name: 'サラワク', ml: 'Sarawak', hl: 'クチン、ロングハウス', fam: [['🐱','クチン','川沿いの州都、「猫の町」'],['🏠','ロングハウス','先住民族の長い高床の家'],['🦇','ムル国立公園','世界遺産の巨大な洞窟']] },
    { id: 'labuan', name: 'ラブアン', ml: 'Labuan', hl: '免税の島、沈船ダイビング', fam: [['🛍','免税の島','お酒やたばこが免税'],['🤿','沈船ダイビング','沈没船を見に潜る']], ft: true }
  ]}
];

MTS.STATE_BY_ID = {};
MTS.REGIONS.forEach(function (r) {
  r.states.forEach(function (s) { MTS.STATE_BY_ID[s.id] = Object.assign({ region: r.id }, s); });
});

MTS.PURPOSES = [
  { id: 'food', label: 'ホーカー・屋台グルメ' },
  { id: 'history', label: '世界遺産・街歩き' },
  { id: 'jungle', label: 'ジャングル・自然' },
  { id: 'beach', label: 'ビーチ・島' },
  { id: 'shop', label: 'ショッピング' },
  { id: 'art', label: 'ストリートアート' },
  { id: 'culture', label: '祭り・多民族の文化' }
];

MTS.MOVES = [
  { id: 'rail', label: '鉄道・バス中心' },
  { id: 'air', label: '国内線もOK' },
  { id: 'car', label: 'レンタカー' }
];

MTS.PACES = ['とてもゆったり', 'ゆったり', 'ふつう', 'やや詰め込み', '詰め込み'];

MTS.AIRPORTS = [
  { id: 'KUL', label: 'クアラルンプール（KUL）' },
  { id: 'PEN', label: 'ペナン（PEN）' },
  { id: 'BKI', label: 'コタキナバル（BKI）' },
  { id: 'KCH', label: 'クチン（KCH）' },
  { id: 'LGK', label: 'ランカウイ（LGK）' },
  { id: 'JHB', label: 'ジョホールバル（JHB）' }
];

// 「迷ったら定番ルートから」で入る条件
MTS.EXAMPLES = [
  { title: '西海岸を縦断', sub: 'KL → マラッカ → ペナン ・ 5〜7日',
    cond: { nights: 6, states: ['kl', 'melaka', 'penang'], purposes: ['food', 'history'], move: 'rail', arrival: 'KUL', departure: 'PEN' } },
  { title: 'ボルネオの自然', sub: 'サバ → サラワク ・ 6〜8日',
    cond: { nights: 7, states: ['sabah', 'sarawak'], purposes: ['jungle', 'culture'], move: 'air', arrival: 'BKI', departure: 'KCH' } },
  { title: '島と古い街並み', sub: 'ペナン → ランカウイ ・ 4〜6日',
    cond: { nights: 5, states: ['penang', 'kedah'], purposes: ['beach', 'food'], move: 'air', arrival: 'PEN', departure: 'LGK' } }
];

MTS.FLOWER_SVG = function (size, opts) {
  opts = opts || {};
  var petal = opts.petal || '#C8243A';
  var center = opts.center || '#F2B33D';
  var cls = opts.cls ? ' class="' + opts.cls + '"' : '';
  var rots = [0, 72, 144, 216, 288].map(function (r) {
    return '<ellipse cx="100" cy="52" rx="36" ry="50" transform="rotate(' + r + ' 100 100)"></ellipse>';
  }).join('');
  return '<svg' + cls + ' aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 200 200"><g fill="' + petal + '">' + rots + '</g><circle cx="100" cy="100" r="22" fill="' + center + '"></circle></svg>';
};
