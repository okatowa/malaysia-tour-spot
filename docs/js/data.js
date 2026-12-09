// マレーシアの州・選択肢データ
window.MTS = window.MTS || {};

MTS.REGIONS = [
  { id: 'north', name: '半島北部', ml: 'Utara', note: '', states: [
    { id: 'perlis', name: 'ペルリス', ml: 'Perlis', hl: '田園風景と洞窟、タイ国境の町' },
    { id: 'kedah', name: 'ケダ', ml: 'Kedah', hl: 'ランカウイ島、一面の水田' },
    { id: 'penang', name: 'ペナン', ml: 'Pulau Pinang', hl: 'ジョージタウン、屋台グルメ' },
    { id: 'perak', name: 'ペラ', ml: 'Perak', hl: 'イポー旧市街、パンコール島' }
  ]},
  { id: 'central', name: '半島中部', ml: 'Tengah', note: '', states: [
    { id: 'selangor', name: 'セランゴール', ml: 'Selangor', hl: 'バトゥ洞窟、ホタル観賞' },
    { id: 'kl', name: 'クアラルンプール', ml: 'Kuala Lumpur', hl: '首都、ツインタワー、屋台街', ft: true },
    { id: 'putrajaya', name: 'プトラジャヤ', ml: 'Putrajaya', hl: '行政都市、ピンクモスク', ft: true },
    { id: 'ns', name: 'ヌグリ・スンビラン', ml: 'Negeri Sembilan', hl: 'ミナンカバウ建築、海辺の町' }
  ]},
  { id: 'south', name: '半島南部', ml: 'Selatan', note: '', states: [
    { id: 'melaka', name: 'マラッカ', ml: 'Melaka', hl: '世界遺産の古都、ニョニャ料理' },
    { id: 'johor', name: 'ジョホール', ml: 'Johor', hl: 'ジョホールバル、シンガポール隣接' }
  ]},
  { id: 'east', name: '東海岸', ml: 'Pantai Timur', note: '11〜2月はモンスーン期', states: [
    { id: 'pahang', name: 'パハン', ml: 'Pahang', hl: 'キャメロンハイランド、タマンヌガラ' },
    { id: 'terengganu', name: 'トレンガヌ', ml: 'Terengganu', hl: 'レダン島、ペルヘンティアン島' },
    { id: 'kelantan', name: 'クランタン', ml: 'Kelantan', hl: 'コタバル、マレーの伝統文化' }
  ]},
  { id: 'borneo', name: 'ボルネオ島', ml: 'Borneo', note: '半島から飛行機で約2〜2.5時間', states: [
    { id: 'sabah', name: 'サバ', ml: 'Sabah', hl: 'キナバル山、コタキナバル' },
    { id: 'sarawak', name: 'サラワク', ml: 'Sarawak', hl: 'クチン、ロングハウス' },
    { id: 'labuan', name: 'ラブアン', ml: 'Labuan', hl: '免税の島、沈船ダイビング', ft: true }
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
