// マレーシアのショッピングモール 100か所
// 形式: { id, nameJa, nameEn, state, area, description, tags: [], officialUrl, verified }
//   state       … STATES のキー（英語の州名。地図検索にも使います）
//   area        … 地区（日本語と英語）。分からないときは空
//   description … 確実な特徴だけ（40字以内）。分からないときは空
//   tags        … 駅直結 / 高級 / アウトレット / 家族向け / 庶民的 / 新規開業（確実なものだけ）
//   officialUrl … 推測では書かない（空のときは画面に出しません）
//   verified    … 公式情報で確認できたら true
//   ll          … [緯度, 経度]。OpenStreetMap（Nominatim）で調べたおおよその位置（© OpenStreetMap contributors）。分からないときは書かない（地図にピンが出ず、Googleマップで開く）
//   more        … （主要モールだけ）中にある主なお店や見どころ。確かめられたことだけ
window.MALL_STATES = {
  'Kuala Lumpur':    { ja: 'クアラルンプール', group: 'kl',   color: '#C8243A' },
  'Selangor':        { ja: 'セランゴール',     group: 'sel',  color: '#1F6FB2' },
  'Johor':           { ja: 'ジョホール',       group: 'other', color: '#0E7C66' },
  'Penang':          { ja: 'ペナン',           group: 'other', color: '#7A4FB5' },
  'Perak':           { ja: 'ペラ',             group: 'other', color: '#B35C00' },
  'Kedah':           { ja: 'クダ',             group: 'other', color: '#4F7A1F' },
  'Melaka':          { ja: 'マラッカ',         group: 'other', color: '#A3324F' },
  'Negeri Sembilan': { ja: 'ヌグリ・スンビラン', group: 'other', color: '#8A6A00' },
  'Pahang':          { ja: 'パハン',           group: 'other', color: '#1C7F8F' },
  'Kelantan':        { ja: 'クランタン',       group: 'other', color: '#9C4A2F' },
  'Terengganu':      { ja: 'トレンガヌ',       group: 'other', color: '#2F6B4F' },
  'Putrajaya':       { ja: 'プトラジャヤ',     group: 'other', color: '#5A5FA8' },
  'Sabah':           { ja: 'サバ',             group: 'other', color: '#2E7D32' },
  'Sarawak':         { ja: 'サラワク',         group: 'other', color: '#B0302A' }
};

window.MALL_TAGS = ['駅直結', '高級', 'アウトレット', '家族向け', '庶民的', '新規開業'];

window.MALLS = [
  // ── クアラルンプール 28 ──
  { id: 'kl-pavilion', nameJa: 'パビリオン・クアラルンプール', nameEn: 'Pavilion Kuala Lumpur', state: 'Kuala Lumpur', area: 'ブキッ・ビンタン（Bukit Bintang）', description: 'ブキッ・ビンタンを代表する大型モール。高級ブランドが多い', tags: ['駅直結', '高級'], ll: [3.14915, 101.71295], more: '2007年開業。館内は8つのゾーンに分かれ、2〜3階に世界の高級ブランドが集まる。', officialUrl: '', verified: false },
  { id: 'kl-lot10', nameJa: 'ロット10', nameEn: 'Lot 10', state: 'Kuala Lumpur', area: 'ブキッ・ビンタン（Bukit Bintang）', description: 'ブキッ・ビンタン中心部のモール', tags: ['駅直結'], ll: [3.14635, 101.71198], more: '1990年開業。伊勢丹、H&M、ドン・キホーテ系の「JONETZ by DON DON DONKI」が入る。', officialUrl: '', verified: false },
  { id: 'kl-fahrenheit88', nameJa: 'ファーレンハイト88', nameEn: 'Fahrenheit88', state: 'Kuala Lumpur', area: 'ブキッ・ビンタン（Bukit Bintang）', description: 'ブキッ・ビンタン通りに面したモール', tags: [], ll: [3.14707, 101.71288], officialUrl: '', verified: false },
  { id: 'kl-sungeiwang', nameJa: 'スンガイ・ワン・プラザ', nameEn: 'Sungei Wang Plaza', state: 'Kuala Lumpur', area: 'ブキッ・ビンタン（Bukit Bintang）', description: '小さな専門店がたくさん並ぶ、ブキッ・ビンタンの老舗モール', tags: ['庶民的'], ll: [3.14464, 101.71097], more: '1977年開業。ダイソー、スーパー（コールド・ストレージ）、クライミングジムなどが入る。MRT・モノレールのブキッ・ビンタン駅から近い。', officialUrl: '', verified: false },
  { id: 'kl-starhill', nameJa: 'ザ・スターヒル', nameEn: 'The Starhill', state: 'Kuala Lumpur', area: 'ブキッ・ビンタン（Bukit Bintang）', description: '高級ブランドとレストランが入るモール', tags: ['高級'], ll: [3.14742, 101.71382], officialUrl: '', verified: false },
  { id: 'kl-lowyat', nameJa: 'プラザ・ローヤット', nameEn: 'Plaza Low Yat', state: 'Kuala Lumpur', area: 'ブキッ・ビンタン（Bukit Bintang）', description: 'パソコンやスマホなど電気製品の店が集まるモール', tags: ['庶民的'], ll: [3.14403, 101.71], more: 'スマホ・パソコン・カメラ・ゲームの店が階ごとに集まる。店によって値段が違うので、比べてから買うのがコツ。モノレールのインビ駅、MRTのブキッ・ビンタン駅から歩ける。', officialUrl: '', verified: false },
  { id: 'kl-timessquare', nameJa: 'ベルジャヤ・タイムズスクエア', nameEn: 'Berjaya Times Square', state: 'Kuala Lumpur', area: 'インビ（Imbi）', description: '屋内テーマパークがある大型モール', tags: ['家族向け'], ll: [3.14223, 101.7105], more: '2003年開業の巨大な複合ビル。館内に屋内テーマパーク、ボウリング場、映画館がある。', officialUrl: '', verified: false },
  { id: 'kl-lalaport', nameJa: 'ららぽーとBBCC', nameEn: 'LaLaport BBCC', state: 'Kuala Lumpur', area: 'ブキッ・ビンタン・シティセンター（BBCC）', description: '三井不動産が手がける日系のモール', tags: ['駅直結'], ll: [3.14062, 101.70818], more: '2022年開業、東南アジア初のららぽーと（約400店）。日本のお店も多く、地下にデパ地下風のフードホール、屋上に庭園がある。', officialUrl: '', verified: false },
  { id: 'kl-suriaklcc', nameJa: 'スリアKLCC', nameEn: 'Suria KLCC', state: 'Kuala Lumpur', area: 'KLCC', description: 'ペトロナスツインタワーの足元にあるモール', tags: ['駅直結', '高級'], ll: [3.15738, 101.71238], more: '約300店。LRTのKLCC駅と地下でつながる。館内に映画館、コンサートホール、美術館、科学館、水族館がある。', officialUrl: '', verified: false },
  { id: 'kl-ombak', nameJa: 'オンバックKLCC', nameEn: 'Ombak KLCC', state: 'Kuala Lumpur', area: 'KLCC', description: '2026年開業。MRTプトラジャヤ線とつながる', tags: ['駅直結', '新規開業'], ll: [3.15635, 101.71779], officialUrl: '', verified: false },
  { id: 'kl-avenuek', nameJa: 'アベニューK', nameEn: 'Avenue K', state: 'Kuala Lumpur', area: 'KLCC', description: 'KLCC地区、アンパン通り沿いのモール', tags: [], ll: [3.15945, 101.7136], officialUrl: '', verified: false },
  { id: 'kl-118mall', nameJa: '118モール', nameEn: '118 Mall', state: 'Kuala Lumpur', area: 'ムルデカ118（Merdeka 118）', description: '超高層ビル「ムルデカ118」のモール。2026年開業', tags: ['新規開業'], ll: [3.14123, 101.7016], officialUrl: '', verified: false },
  { id: 'kl-trx', nameJa: 'ザ・エクスチェンジTRX', nameEn: 'The Exchange TRX', state: 'Kuala Lumpur', area: 'トゥン・ラザク・エクスチェンジ（TRX）', description: '新しい金融地区TRXのモール。屋上に公園がある', tags: ['駅直結', '高級'], ll: [3.14254, 101.71808], more: '2023年11月開業、400以上の店。Apple、西武百貨店、ユニクロ、無印良品、映画館、スーパーが入る。超高層ビル「エクスチェンジ106」とも通路でつながる。', officialUrl: '', verified: false },
  { id: 'kl-quill', nameJa: 'クイル・シティ・モール', nameEn: 'Quill City Mall', state: 'Kuala Lumpur', area: 'スルタン・イスマイル通り（Jalan Sultan Ismail）', description: '', tags: [], ll: [3.16, 101.70056], officialUrl: '', verified: false },
  { id: 'kl-sogo', nameJa: 'そごう クアラルンプール', nameEn: 'SOGO Kuala Lumpur', state: 'Kuala Lumpur', area: 'トゥアンク・アブドゥル・ラーマン通り（Jalan TAR）', description: 'トゥアンク・アブドゥル・ラーマン通りの百貨店', tags: [], ll: [3.15613, 101.69541], officialUrl: '', verified: false },
  { id: 'kl-midvalley', nameJa: 'ミッドバレー・メガモール', nameEn: 'Mid Valley Megamall', state: 'Kuala Lumpur', area: 'ミッドバレー・シティ（Mid Valley City）', description: 'KTMミッドバレー駅とつながる大型モール', tags: ['駅直結'], ll: [3.11766, 101.67737], more: '1999年開業。イオン、ユニクロ、無印良品、映画館（GSC）などが入り、隣のガーデンズ・モールとつながる。展示場では見本市もよく開かれる。', officialUrl: '', verified: false },
  { id: 'kl-gardens', nameJa: 'ザ・ガーデンズ・モール', nameEn: 'The Gardens Mall', state: 'Kuala Lumpur', area: 'ミッドバレー・シティ（Mid Valley City）', description: 'ミッドバレー・メガモールの隣。高級感のあるモール', tags: ['高級'], ll: [3.11864, 101.67583], officialUrl: '', verified: false },
  { id: 'kl-nusentral', nameJa: 'NUセントラル', nameEn: 'NU Sentral', state: 'Kuala Lumpur', area: 'KLセントラル（KL Sentral）', description: 'KLセントラル駅とつながるモール', tags: ['駅直結'], ll: [3.13328, 101.68699], more: 'KLセントラル駅とモノレールのKLセントラル駅を結ぶ通り道になっていて、外に出ずに乗り換えられる。', officialUrl: '', verified: false },
  { id: 'kl-bangsarvillage', nameJa: 'バンサー・ビレッジ', nameEn: 'Bangsar Village', state: 'Kuala Lumpur', area: 'バンサー（Bangsar）', description: '住宅街バンサーのモール', tags: [], ll: [3.1296, 101.67085], officialUrl: '', verified: false },
  { id: 'kl-bsc', nameJa: 'バンサー・ショッピングセンター', nameEn: 'Bangsar Shopping Centre', state: 'Kuala Lumpur', area: 'バンサー（Bangsar）', description: '住宅街バンサーのモール', tags: [], ll: [3.1431, 101.66733], officialUrl: '', verified: false },
  { id: 'kl-pavilionbj', nameJa: 'パビリオン・ブキッ・ジャリル', nameEn: 'Pavilion Bukit Jalil', state: 'Kuala Lumpur', area: 'ブキッ・ジャリル（Bukit Jalil）', description: 'KL南部ブキッ・ジャリルの大型モール', tags: [], ll: [3.05106, 101.67051], more: '2021年開業、パビリオンの2号店。東南アジア初の蔦屋書店（TSUTAYA BOOKS）がある。', officialUrl: '', verified: false },
  { id: 'kl-publika', nameJa: 'パブリカ', nameEn: 'Publika', state: 'Kuala Lumpur', area: 'ソラリス・ドゥタマス（Solaris Dutamas）', description: 'アートの展示やイベントが多いモール', tags: [], ll: [3.17045, 101.6652], officialUrl: '', verified: false },
  { id: 'kl-1montkiara', nameJa: 'ワン・モントキアラ', nameEn: '1 Mont Kiara', state: 'Kuala Lumpur', area: 'モントキアラ（Mont Kiara）', description: '外国人が多く住むモントキアラ地区のモール', tags: [], ll: [3.16561, 101.65321], officialUrl: '', verified: false },
  { id: 'kl-paviliondh', nameJa: 'パビリオン・ダマンサラ・ハイツ', nameEn: 'Pavilion Damansara Heights', state: 'Kuala Lumpur', area: 'ダマンサラ・ハイツ（Damansara Heights）', description: 'ダマンサラ・ハイツの比較的新しいモール', tags: [], ll: [3.146, 101.66333], officialUrl: '', verified: false },
  { id: 'kl-mytown', nameJa: 'マイタウン', nameEn: 'MyTOWN', state: 'Kuala Lumpur', area: 'チェラス（Cheras）', description: 'イケア（IKEA）に隣接するモール', tags: [], ll: [3.13476, 101.723], officialUrl: '', verified: false },
  { id: 'kl-sunwayvelocity', nameJa: 'サンウェイ・ベロシティ・モール', nameEn: 'Sunway Velocity Mall', state: 'Kuala Lumpur', area: 'チェラス（Cheras）', description: 'チェラス地区の大型モール', tags: ['駅直結'], ll: [3.12736, 101.72402], more: '2016年開業、約500店と映画館。LRTのマルリ駅と直結、MRTのコクレーン駅からは連絡橋で行ける。', officialUrl: '', verified: false },
  { id: 'kl-kleast', nameJa: 'KLイースト・モール', nameEn: 'KL East Mall', state: 'Kuala Lumpur', area: '', description: 'クアラルンプール北東部のモール', tags: [], ll: [3.22478, 101.73063], officialUrl: '', verified: false },
  { id: 'kl-wangsawalk', nameJa: 'ワンサ・ウォーク・モール', nameEn: 'Wangsa Walk Mall', state: 'Kuala Lumpur', area: 'ワンサ・マジュ（Wangsa Maju）', description: 'ワンサ・マジュ地区のモール', tags: [], ll: [3.19865, 101.7425], officialUrl: '', verified: false },

  // ── セランゴール 22 ──
  { id: 'sel-1utama', nameJa: 'ワン・ウタマ', nameEn: '1 Utama', state: 'Selangor', area: 'バンダル・ウタマ（Bandar Utama）', description: '国内最大級のモール。屋上に庭園がある', tags: ['家族向け'], ll: [3.15062, 101.61469], more: '1995年開業、約700店が入るマレーシア最大級のモール。イオン、パークソン（百貨店）、館内の熱帯雨林、長距離バスの乗り場もある。', officialUrl: '', verified: false },
  { id: 'sel-curve', nameJa: 'ザ・カーブ', nameEn: 'The Curve', state: 'Selangor', area: 'ムティアラ・ダマンサラ（Mutiara Damansara）', description: '屋外の歩行者通りがあるモール', tags: [], ll: [3.15777, 101.6118], more: 'イケア（IKEA）、IPCと隣り合う。中央の広場ではよく催しがある。最寄りはMRTのムティアラ・ダマンサラ駅。', officialUrl: '', verified: false },
  { id: 'sel-ipc', nameJa: 'IPCショッピングセンター', nameEn: 'IPC Shopping Centre', state: 'Selangor', area: 'ムティアラ・ダマンサラ（Mutiara Damansara）', description: 'イケア（IKEA）に隣接するモール', tags: [], ll: [3.15607, 101.61137], more: 'イケア（IKEA）、ザ・カーブと隣り合い、行き来できる。最寄りはMRTのムティアラ・ダマンサラ駅。', officialUrl: '', verified: false },
  { id: 'sel-paradigmpj', nameJa: 'パラダイム・モール ペタリンジャヤ', nameEn: 'Paradigm Mall Petaling Jaya', state: 'Selangor', area: 'クラナ・ジャヤ（Kelana Jaya）', description: 'ペタリンジャヤの大型モール', tags: [], ll: [3.10512, 101.59591], officialUrl: '', verified: false },
  { id: 'sel-starling', nameJa: 'ザ・スターリング', nameEn: 'The Starling', state: 'Selangor', area: 'ダマンサラ・アップタウン（Damansara Uptown）', description: 'ダマンサラ・アップタウンのモール', tags: [], ll: [3.13534, 101.62279], officialUrl: '', verified: false },
  { id: 'sel-atria', nameJa: 'アトリア・ショッピングギャラリー', nameEn: 'Atria Shopping Gallery', state: 'Selangor', area: 'ダマンサラ・ジャヤ（Damansara Jaya）', description: 'ダマンサラ・ジャヤのモール', tags: [], ll: [3.12716, 101.61656], officialUrl: '', verified: false },
  { id: 'sel-jaya', nameJa: 'イマゴ・ジャヤ・モール', nameEn: 'Imago Jaya Mall', state: 'Selangor', area: 'ペタリンジャヤ セクション14（Section 14）', description: 'ペタリンジャヤ中心部のモール。旧名はジャヤ・ショッピングセンター', tags: [], ll: [3.10902, 101.63705], officialUrl: '', verified: false },
  { id: 'sel-ioidamansara', nameJa: 'IOIモール ダマンサラ', nameEn: 'IOI Mall Damansara', state: 'Selangor', area: '', description: '', tags: [], ll: [3.14875, 101.59475], officialUrl: '', verified: false },
  { id: 'sel-hextar', nameJa: 'ヘクスター・ワールド', nameEn: 'Hextar World', state: 'Selangor', area: 'ダマンサラ・ペルダナ（Empire City）', description: 'エンパイア・シティのモール。2025年12月開業', tags: ['新規開業'], ll: [3.168, 101.61553], officialUrl: '', verified: false },
  { id: 'sel-sunwaypyramid', nameJa: 'サンウェイ・ピラミッド', nameEn: 'Sunway Pyramid', state: 'Selangor', area: 'バンダル・サンウェイ（Bandar Sunway）', description: 'ピラミッド型の入口とスケートリンクがある大型モール', tags: ['家族向け'], ll: [3.07249, 101.60655], more: '1997年開業、ライオン像が目印。パークソン、スーパー（ジャヤ・グローサー）、国内最大の無印良品、レゴストアなどが入る。', officialUrl: '', verified: false },
  { id: 'sel-sunwaysquare', nameJa: 'サンウェイ・スクエア・モール', nameEn: 'Sunway Square Mall', state: 'Selangor', area: 'バンダル・サンウェイ（Bandar Sunway）', description: 'サンウェイ地区の新しいモール', tags: [], ll: [3.0646, 101.60579], officialUrl: '', verified: false },
  { id: 'sel-subangparade', nameJa: 'スバン・パレード', nameEn: 'Subang Parade', state: 'Selangor', area: 'スバン・ジャヤ（Subang Jaya）', description: 'スバン・ジャヤのモール', tags: [], ll: [3.08219, 101.58552], officialUrl: '', verified: false },
  { id: 'sel-empire', nameJa: 'エンパイア・ショッピングギャラリー', nameEn: 'Empire Shopping Gallery', state: 'Selangor', area: 'スバン・ジャヤ（Subang Jaya）', description: 'スバン・ジャヤのモール', tags: [], ll: [3.08123, 101.58256], officialUrl: '', verified: false },
  { id: 'sel-ioipuchong', nameJa: 'IOIモール プチョン', nameEn: 'IOI Mall Puchong', state: 'Selangor', area: 'プチョン（Puchong）', description: 'プチョン地区の大型モール', tags: [], ll: [3.04521, 101.6182], officialUrl: '', verified: false },
  { id: 'sel-setiacity', nameJa: 'スティア・シティ・モール', nameEn: 'Setia City Mall', state: 'Selangor', area: 'スティア・アラム（Setia Alam）', description: 'シャー・アラム西部のモール', tags: [], ll: [3.10976, 101.45991], officialUrl: '', verified: false },
  { id: 'sel-centralicity', nameJa: 'セントラル・アイシティ', nameEn: 'Central i-City', state: 'Selangor', area: 'シャー・アラム（i-City）', description: 'シャー・アラムの開発地区i-Cityのモール', tags: [], ll: [3.06254, 101.48193], officialUrl: '', verified: false },
  { id: 'sel-aeonbukittinggi', nameJa: 'イオン ブキッ・ティンギ', nameEn: 'AEON Bukit Tinggi', state: 'Selangor', area: 'クラン（Klang）', description: 'クランにあるイオンの大型モール', tags: [], ll: [2.99468, 101.4455], officialUrl: '', verified: false },
  { id: 'sel-klangparade', nameJa: 'クラン・パレード', nameEn: 'Klang Parade', state: 'Selangor', area: 'クラン（Klang）', description: 'クランのモール', tags: [], ll: [3.06386, 101.45352], officialUrl: '', verified: false },
  { id: 'sel-coalfields', nameJa: 'コールフィールズ・リテールパーク', nameEn: 'Coalfields Retail Park', state: 'Selangor', area: 'スンガイ・ブロー（Sungai Buloh）', description: '屋内と屋外を組み合わせたモール。2026年開業', tags: ['新規開業'], ll: [3.24478, 101.47541], officialUrl: '', verified: false },
  { id: 'sel-ioicity', nameJa: 'IOIシティ・モール', nameEn: 'IOI City Mall', state: 'Selangor', area: 'IOIリゾート・シティ（IOI Resort City）', description: '屋内スケートリンクがある大型モール', tags: ['家族向け'], ll: [2.96984, 101.71422], more: '650以上の店が入る国内最大のモール（2022年の増床後）。スケートリンク2面、屋内アトラクション、映画館がある。電車の駅からは離れているので、車かバスで。', officialUrl: '', verified: false },
  { id: 'sel-mitsuioutlet', nameJa: '三井アウトレットパーク KLIAセパン', nameEn: 'Mitsui Outlet Park KLIA Sepang', state: 'Selangor', area: 'セパン（KLIA）', description: 'クアラルンプール国際空港の近くにあるアウトレット', tags: ['アウトレット'], ll: [2.78038, 101.67733], more: '三井不動産のアウトレット。2015年開業（2018年に増床）。', officialUrl: '', verified: false },
  { id: 'sel-mines', nameJa: 'ザ・マインズ', nameEn: 'The Mines', state: 'Selangor', area: 'スリ・ケンバンガン（Seri Kembangan）', description: 'スリ・ケンバンガンのモール', tags: [], ll: [3.02795, 101.7184], officialUrl: '', verified: false },

  // ── ジョホール 10 ──
  { id: 'jh-citysquare', nameJa: 'ジョホールバル・シティ・スクエア', nameEn: 'Johor Bahru City Square', state: 'Johor', area: 'ジョホールバル中心部', description: 'シンガポールとの出入国施設に近い中心部のモール', tags: [], ll: [1.46169, 103.764], more: '1999年開業。歩道橋でJBセントラル駅やシンガポールとの出入国施設につながり、シンガポールからの買い物客が多い。', officialUrl: '', verified: false },
  { id: 'jh-komtar', nameJa: 'コムタJBCC', nameEn: 'Komtar JBCC', state: 'Johor', area: 'ジョホールバル中心部', description: 'ジョホールバル中心部のモール', tags: [], ll: [1.46373, 103.7626], officialUrl: '', verified: false },
  { id: 'jh-southkey', nameJa: 'ミッドバレー・サウスキー', nameEn: 'Mid Valley Southkey', state: 'Johor', area: 'サウスキー（Southkey）', description: 'ジョホールバルの大型モール', tags: [], ll: [1.50097, 103.77775], more: '2019年開業、ジョホール州最大のモール（300以上の店）。そごう、映画館（GSC）、ニトリ、レゴ、高級ブランドが入る。', officialUrl: '', verified: false },
  { id: 'jh-ksl', nameJa: 'KSLシティ・モール', nameEn: 'KSL City Mall', state: 'Johor', area: 'タマン・アバッド（Taman Abad）', description: 'ジョホールバル市内のモール', tags: ['家族向け'], ll: [1.48536, 103.76232], more: '2010年開業、約500店。劇場と屋内のウォーターパークがあり、ホテルも併設。', officialUrl: '', verified: false },
  { id: 'jh-paradigm', nameJa: 'パラダイム・モール ジョホールバル', nameEn: 'Paradigm Mall Johor Bahru', state: 'Johor', area: 'スクダイ（Skudai）', description: 'スクダイ地区の大型モール', tags: [], ll: [1.51618, 103.68526], officialUrl: '', verified: false },
  { id: 'jh-rf', nameJa: 'R&Fモール', nameEn: 'R&F Mall', state: 'Johor', area: 'タンジュン・プテリ（Tanjung Puteri）', description: 'シンガポールとの出入国施設に近いモール', tags: [], ll: [1.45956, 103.76991], officialUrl: '', verified: false },
  { id: 'jh-toppen', nameJa: 'トッペン・ショッピングセンター', nameEn: 'Toppen Shopping Centre', state: 'Johor', area: 'テブラウ（Tebrau）', description: 'イケア（IKEA）に隣接するモール', tags: [], ll: [1.55293, 103.79785], officialUrl: '', verified: false },
  { id: 'jh-aeontebrau', nameJa: 'イオン テブラウ・シティ', nameEn: 'AEON Tebrau City', state: 'Johor', area: 'テブラウ（Tebrau）', description: 'テブラウにあるイオンの大型モール', tags: [], ll: [1.54931, 103.79548], officialUrl: '', verified: false },
  { id: 'jh-jpo', nameJa: 'ジョホール・プレミアム・アウトレット', nameEn: 'Johor Premium Outlets', state: 'Johor', area: 'クライ（Kulai）', description: '海外ブランドが多いアウトレット', tags: ['アウトレット'], ll: [1.60375, 103.62198], more: '2011年開業、海外ブランドなど約150店のアウトレット。スナイ空港の近く、シンガポール中心部から車で約1時間。', officialUrl: '', verified: false },
  { id: 'jh-sks', nameJa: 'SKSシティ・モールJBCC', nameEn: 'SKS City Mall JBCC', state: 'Johor', area: 'ジョホールバル中心部', description: '', tags: [], officialUrl: '', verified: false },

  // ── ペナン 8 ──
  { id: 'pn-gurneyplaza', nameJa: 'ガーニー・プラザ', nameEn: 'Gurney Plaza', state: 'Penang', area: 'ガーニー・ドライブ（Gurney Drive）', description: '海沿いのガーニー・ドライブにある大型モール', tags: [], ll: [5.4373, 100.3094], more: '2001年開業、ジョージタウンで最大のモール。パークソン（百貨店）、北部最大級の映画館（GSC）、地元料理のフードホールがある。', officialUrl: '', verified: false },
  { id: 'pn-gurneyparagon', nameJa: 'ガーニー・パラゴン', nameEn: 'Gurney Paragon', state: 'Penang', area: 'ガーニー・ドライブ（Gurney Drive）', description: 'ガーニー・ドライブのモール', tags: [], ll: [5.43983, 100.30919], more: '2013年開業。IMAXのある映画館（TGV）、長さ70mの大きな本棚がある書店（BookXcess）、デカトロンが入る。', officialUrl: '', verified: false },
  { id: 'pn-queensbay', nameJa: 'クイーンズベイ・モール', nameEn: 'Queensbay Mall', state: 'Penang', area: 'バヤン・レパス（Bayan Lepas）', description: 'ペナン島南東部の大型モール', tags: [], ll: [5.33327, 100.30652], more: '2006年開業、ペナンで2番目に大きいモール（400以上の店）。イオン（スーパーと衣料品）と映画館（GSC）が入る。', officialUrl: '', verified: false },
  { id: 'pn-1stavenue', nameJa: 'ファースト・アベニュー', nameEn: '1st Avenue', state: 'Penang', area: 'ジョージタウン（George Town）', description: 'ジョージタウン中心部のモール', tags: [], ll: [5.41382, 100.33116], officialUrl: '', verified: false },
  { id: 'pn-straitsquay', nameJa: 'ストレイツ・キー', nameEn: 'Straits Quay', state: 'Penang', area: 'タンジュン・トコン（Tanjung Tokong）', description: 'マリーナに面した海辺のモール', tags: [], ll: [5.45786, 100.31314], officialUrl: '', verified: false },
  { id: 'pn-waterfront', nameJa: 'ザ・ウォーターフロント・ショップス', nameEn: 'The Waterfront Shoppes', state: 'Penang', area: 'ザ・ライト・シティ（The Light City）', description: 'ザ・ライト・シティのモール。2026年10月に先行開業', tags: ['新規開業'], ll: [5.37022, 100.31613], officialUrl: '', verified: false },
  { id: 'pn-sunwaycarnival', nameJa: 'サンウェイ・カーニバル・モール', nameEn: 'Sunway Carnival Mall', state: 'Penang', area: 'スブラン・ジャヤ（Seberang Jaya）', description: '本土側スブランプライのモール', tags: [], ll: [5.39923, 100.39816], officialUrl: '', verified: false },
  { id: 'pn-designvillage', nameJa: 'デザイン・ビレッジ', nameEn: 'Design Village', state: 'Penang', area: 'バトゥ・カワン（Batu Kawan）', description: '本土側バトゥ・カワンのアウトレット', tags: ['アウトレット'], ll: [5.24367, 100.43647], officialUrl: '', verified: false },

  // ── ペラ 4 ──
  { id: 'pr-ipohparade', nameJa: 'イポー・パレード', nameEn: 'Ipoh Parade', state: 'Perak', area: 'イポー（Ipoh）', description: 'イポー市内のモール', tags: [], ll: [4.59601, 101.09011], officialUrl: '', verified: false },
  { id: 'pr-aeonstation18', nameJa: 'イオン イポー・ステーション18', nameEn: 'AEON Ipoh Station 18', state: 'Perak', area: 'イポー（Ipoh）', description: 'イポー南部のイオンのモール', tags: [], ll: [4.5457, 101.07033], officialUrl: '', verified: false },
  { id: 'pr-aeonkinta', nameJa: 'イオン キンタ・シティ', nameEn: 'AEON Kinta City', state: 'Perak', area: 'イポー（Ipoh）', description: 'イポー市内のイオンのモール', tags: [], ll: [4.61357, 101.11871], officialUrl: '', verified: false },
  { id: 'pr-aeonmanjung', nameJa: 'イオン スリ・マンジュン', nameEn: 'AEON Seri Manjung', state: 'Perak', area: 'スリ・マンジュン（Seri Manjung）', description: 'ペラ州西部のイオンのモール', tags: [], ll: [4.21972, 100.67115], officialUrl: '', verified: false },

  // ── クダ 3 ──
  { id: 'kd-amancentral', nameJa: 'アマン・セントラル', nameEn: 'Aman Central', state: 'Kedah', area: 'アロースター（Alor Setar）', description: 'クダ州の州都アロースターのモール', tags: [], ll: [6.12508, 100.36631], officialUrl: '', verified: false },
  { id: 'kd-alorsetarmall', nameJa: 'アロースター・モール', nameEn: 'Alor Setar Mall', state: 'Kedah', area: 'アロースター（Alor Setar）', description: '州都アロースターのモール', tags: [], ll: [6.08109, 100.36114], officialUrl: '', verified: false },
  { id: 'kd-langkawifair', nameJa: 'ランカウイ・フェア', nameEn: 'Langkawi Fair', state: 'Kedah', area: 'ランカウイ島 クア（Kuah）', description: '免税の島ランカウイ、クアの町のモール', tags: [], ll: [6.30992, 99.85676], more: 'ランカウイ島で最大級のモールのひとつ。100以上の店とスーパー兼デパートが入る。', officialUrl: '', verified: false },

  // ── マラッカ 4 ──
  { id: 'ml-dataranpahlawan', nameJa: 'ダタラン・パラワン', nameEn: 'Dataran Pahlawan', state: 'Melaka', area: 'バンダル・ヒリル（Bandar Hilir）', description: '世界遺産の旧市街に近いモール', tags: [], ll: [2.19048, 102.25166], officialUrl: '', verified: false },
  { id: 'ml-mahkota', nameJa: 'マコタ・パレード', nameEn: 'Mahkota Parade', state: 'Melaka', area: 'バンダル・ヒリル（Bandar Hilir）', description: '旧市街に近いモール', tags: [], ll: [2.18872, 102.24987], officialUrl: '', verified: false },
  { id: 'ml-aeonbandaraya', nameJa: 'イオン バンダラヤ・マラッカ', nameEn: 'AEON Bandaraya Melaka', state: 'Melaka', area: 'アイル・クロ（Ayer Keroh）方面', description: 'マラッカにあるイオンの大型モール', tags: [], ll: [2.21505, 102.24602], officialUrl: '', verified: false },
  { id: 'ml-shore', nameJa: 'ザ・ショア', nameEn: 'The Shore', state: 'Melaka', area: 'マラッカ川沿い', description: '水族館が入るマラッカ川沿いのモール', tags: [], ll: [2.20248, 102.2501], more: 'マラッカで人気のモールのひとつ。', officialUrl: '', verified: false },

  // ── ヌグリ・スンビラン 2 ──
  { id: 'ns-aeonseremban2', nameJa: 'イオン スレンバン2', nameEn: 'AEON Seremban 2', state: 'Negeri Sembilan', area: 'スレンバン2（Seremban 2）', description: 'スレンバン郊外のイオンのモール', tags: [], ll: [2.70182, 101.91189], officialUrl: '', verified: false },
  { id: 'ns-palmmall', nameJa: 'パーム・モール', nameEn: 'Palm Mall', state: 'Negeri Sembilan', area: 'スレンバン（Seremban）', description: '州都スレンバンのモール', tags: [], ll: [2.71978, 101.92269], officialUrl: '', verified: false },

  // ── パハン 5 ──
  { id: 'ph-skyavenue', nameJa: 'スカイアベニュー', nameEn: 'SkyAvenue', state: 'Pahang', area: 'ゲンティン・ハイランド（Genting Highlands）', description: '高原リゾート、ゲンティン・ハイランドのモール', tags: ['家族向け'], ll: [3.42439, 101.79611], more: 'ゲンティン・ハイランド山頂のリゾートにある。レストラン街、ブランド店、IMAXのある映画館が入り、ロープウェイ（アワナ・スカイウェイ）やテーマパークとつながる。', officialUrl: '', verified: false },
  { id: 'ph-gentingoutlets', nameJa: 'ゲンティン・ハイランド・プレミアム・アウトレット', nameEn: 'Genting Highlands Premium Outlets', state: 'Pahang', area: 'ゲンティン・ハイランド（Genting Highlands）', description: '高原の中腹にあるアウトレット', tags: ['アウトレット'], ll: [3.40318, 101.78301], officialUrl: '', verified: false },
  { id: 'ph-eastcoast', nameJa: 'イーストコースト・モール', nameEn: 'East Coast Mall', state: 'Pahang', area: 'クアンタン（Kuantan）', description: '東海岸の都市クアンタンの大型モール', tags: [], ll: [3.81819, 103.32633], officialUrl: '', verified: false },
  { id: 'ph-kuantancity', nameJa: 'クアンタン・シティ・モール', nameEn: 'Kuantan City Mall', state: 'Pahang', area: 'クアンタン（Kuantan）', description: 'クアンタン市内のモール', tags: [], ll: [3.81772, 103.32758], officialUrl: '', verified: false },
  { id: 'ph-kuantanparade', nameJa: 'クアンタン・パレード', nameEn: 'Kuantan Parade', state: 'Pahang', area: 'クアンタン（Kuantan）', description: '東海岸の都市クアンタンのモール', tags: [], ll: [3.80485, 103.32343], officialUrl: '', verified: false },

  // ── クランタン 2 ──
  { id: 'kt-aeonkb', nameJa: 'イオンモール コタバル', nameEn: 'AEON Mall Kota Bharu', state: 'Kelantan', area: 'コタバル（Kota Bharu）', description: '州都コタバルのイオンのモール', tags: [], ll: [6.11026, 102.23075], officialUrl: '', verified: false },
  { id: 'kt-kbmall', nameJa: 'KBモール', nameEn: 'KB Mall', state: 'Kelantan', area: 'コタバル（Kota Bharu）', description: '州都コタバル中心部のモール', tags: [], ll: [6.11755, 102.24103], officialUrl: '', verified: false },

  // ── トレンガヌ 1 ──
  { id: 'tr-ktcc', nameJa: 'KTCCモール', nameEn: 'KTCC Mall', state: 'Terengganu', area: 'クアラ・トレンガヌ（Kuala Terengganu）', description: '州都クアラ・トレンガヌのモール', tags: [], ll: [5.33363, 103.15037], officialUrl: '', verified: false },

  // ── プトラジャヤ 1 ──
  { id: 'pj-alamanda', nameJa: 'アラマンダ・ショッピングセンター', nameEn: 'Alamanda Shopping Centre', state: 'Putrajaya', area: 'プトラジャヤ', description: '行政都市プトラジャヤのモール', tags: [], ll: [2.93957, 101.71028], officialUrl: '', verified: false },

  // ── サバ 5 ──
  { id: 'sb-imago', nameJa: 'イマゴ', nameEn: 'Imago', state: 'Sabah', area: 'コタキナバル（Kota Kinabalu）', description: 'コタキナバルの大型モール', tags: [], ll: [5.97091, 116.06642], more: '2015年開業、約300店。百貨店（パークソン）、スーパー、映画館（MBO）が入る。', officialUrl: '', verified: false },
  { id: 'sb-suriasabah', nameJa: 'スリア・サバ', nameEn: 'Suria Sabah', state: 'Sabah', area: 'コタキナバル（Kota Kinabalu）', description: 'コタキナバル中心部、海沿いのモール', tags: [], ll: [5.98749, 116.07714], more: '映画館（GSC）が入る。', officialUrl: '', verified: false },
  { id: 'sb-centrepoint', nameJa: 'センターポイント・サバ', nameEn: 'Centre Point Sabah', state: 'Sabah', area: 'コタキナバル（Kota Kinabalu）', description: 'コタキナバル中心部のモール', tags: [], ll: [5.97836, 116.07192], officialUrl: '', verified: false },
  { id: 'sb-citymall', nameJa: 'シティ・モール', nameEn: 'City Mall', state: 'Sabah', area: 'コタキナバル（Kota Kinabalu）', description: 'コタキナバルのモール', tags: [], ll: [5.96172, 116.09653], officialUrl: '', verified: false },
  { id: 'sb-harbourmall', nameJa: 'ハーバー・モール サンダカン', nameEn: 'Harbour Mall Sandakan', state: 'Sabah', area: 'サンダカン（Sandakan）', description: '港町サンダカンの海沿いのモール', tags: [], ll: [5.83859, 118.11985], officialUrl: '', verified: false },

  // ── サラワク 5 ──
  { id: 'sw-spring', nameJa: 'ザ・スプリング', nameEn: 'The Spring', state: 'Sarawak', area: 'クチン（Kuching）', description: '州都クチンのモール', tags: [], ll: [1.53551, 110.35819], officialUrl: '', verified: false },
  { id: 'sw-vivacity', nameJa: 'ヴィヴァシティ・メガモール', nameEn: 'Vivacity Megamall', state: 'Sarawak', area: 'クチン（Kuching）', description: 'クチンの大型モール', tags: [], ll: [1.5268, 110.3693], officialUrl: '', verified: false },
  { id: 'sw-plazamerdeka', nameJa: 'プラザ・ムルデカ', nameEn: 'Plaza Merdeka', state: 'Sarawak', area: 'クチン（Kuching）', description: 'クチン中心部のモール', tags: [], ll: [1.5585, 110.3441], officialUrl: '', verified: false },
  { id: 'sw-aeonkuching', nameJa: 'イオンモール クチン・セントラル', nameEn: 'AEON Mall Kuching Central', state: 'Sarawak', area: 'クチン（Kuching）', description: 'クチンのイオンの大型モール', tags: [], ll: [1.52725, 110.33723], officialUrl: '', verified: false },
  { id: 'sw-bintang', nameJa: 'ビンタン・メガモール', nameEn: 'Bintang Megamall', state: 'Sarawak', area: 'ミリ（Miri）', description: 'サラワク州北部の都市ミリのモール', tags: [], ll: [4.39723, 113.99333], officialUrl: '', verified: false }
];
