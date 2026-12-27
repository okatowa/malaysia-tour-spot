// 日本⇔マレーシアの直行便データ（flights.html が読み込みます）
// ─────────────────────────────────────────────
// 更新のしかた
//   1. 下の UPDATED を確認した日に書きかえる
//   2. 便を足す・消す・時刻を直す（1便＝1行）
//   3. 情報源どうしで食い違う・曜日が分からないなどは check: "理由" を書く（ページに「未確定」と出ます。書かない便は「確定」）
//
// 項目
//   dir   … 'out'＝日本→マレーシア、'in'＝マレーシア→日本
//   al    … 航空会社コード（AIRLINES のキー）
//   no    … 便名
//   from / to … 空港コード（AIRPORTS のキー）
//   dep / arr … 現地時刻 'HH:MM'。分からないときは '9時台' のように書くか null
//   plus  … 到着が翌日なら 1
//   days  … 運航曜日 [0..6]（0＝日曜）。毎日は 'daily'。分からないときは文字で（例 '週5便'）
//   extra … 期間限定の追加などのメモ
//   period… 運航期間のメモ
//   src   … 出典の番号（SOURCES の添字）
// ─────────────────────────────────────────────
window.FLIGHTS = {
  UPDATED: '2026-12-27',

  AIRPORTS: {
    NRT: { ja: '成田', city: '東京', tz: 9, sky: 'narita_international_airport', skyIn: 'kuala_lumpur_intl_sepang-narita_international_airport' },
    HND: { ja: '羽田', city: '東京', tz: 9, sky: 'haneda_airport', skyIn: 'kuala_lumpur_intl_sepang-haneda_airport' },
    KIX: { ja: '関西', city: '大阪', tz: 9, sky: 'kansai_international_airport' },
    FUK: { ja: '福岡', city: '福岡', tz: 9, sky: 'fukuoka_airport_itazuke_air_base', skyIn: 'kuala_lumpur-fukuoka' },
    CTS: { ja: '新千歳', city: '札幌', tz: 9 },
    KUL: { ja: 'クアラルンプール', city: 'クアラルンプール', tz: 8 }
  },

  AIRLINES: {
    MH: { ja: 'マレーシア航空', en: 'Malaysia Airlines', color: '#0A2E6E', url: 'https://www.malaysiaairlines.com/', lcc: false },
    JL: { ja: '日本航空（JAL）', en: 'Japan Airlines', color: '#C8102E', url: 'https://www.jal.co.jp/', lcc: false },
    NH: { ja: '全日空（ANA）', en: 'All Nippon Airways', color: '#13448F', url: 'https://www.ana.co.jp/', lcc: false },
    OD: { ja: 'バティック・エア・マレーシア', en: 'Batik Air Malaysia', color: '#7A1E3A', url: 'https://www.batikair.com.my/', lcc: false },
    D7: { ja: 'エアアジアX', en: 'AirAsia X', color: '#E31B23', url: 'https://www.airasia.com/', lcc: true },
    ZG: { ja: 'ZIPAIR', en: 'ZIPAIR Tokyo', color: '#1C8C7A', url: 'https://www.zipair.net/', lcc: true }
  },

  SOURCES: [
    { t: 'マレーシア留学ガイド「日本 ⇔ KLフライト（直行便）」', u: 'https://m-ryugaku.com/tips/filights2026' },
    { t: '海外ホテル予約ガイド「日本からクアラルンプールへのフライト時刻表」（2026年12月26日更新）', u: 'https://www.kaigaihotel.jp/malaysia/timetable-kuala-lumpur.html' },
    { t: 'トラベル Watch「ZIPAIR、成田～クアラルンプール線を10月20日に新規就航」', u: 'https://travel.watch.impress.co.jp/docs/news/2127190.html' },
    { t: '観光経済新聞「マレーシア航空、福岡＝クアラルンプール直行便を9月就航」', u: 'https://www.kankokeizai.com/2604170930kks/' },
    { t: 'TRAICY「エアアジアX、札幌/千歳〜クアラルンプール線の運航再開」（2026年8月22日）', u: 'https://www.traicy.com/posts/20260822379293/' },
    { t: 'ANA「国際線のご案内」（冬ダイヤの運航日）', u: 'https://www.ana.co.jp/ja/us/plan-book/routes-timetables/international-route-information/' },
    { t: 'JAL「マレーシア路線」', u: 'https://www.jal.co.jp/jp/ja/inter/route/mjb/' }
  ],

  LIST: [
    // ── 日本 → マレーシア ──
    { dir: 'out', al: 'MH', no: 'MH89',  from: 'NRT', to: 'KUL', dep: '10:20', arr: '16:45', days: 'daily', src: [0, 1] },
    { dir: 'out', al: 'JL', no: 'JL723', from: 'NRT', to: 'KUL', dep: '11:20', arr: '17:45', days: 'daily', src: [0, 1, 6] },
    { dir: 'out', al: 'ZG', no: 'ZG61',  from: 'NRT', to: 'KUL', dep: '16:50', arr: '23:40', days: 'daily', period: '2026年10月20日〜2027年3月27日', src: [2] },
    { dir: 'out', al: 'NH', no: 'NH815', from: 'NRT', to: 'KUL', dep: '17:15', arr: '23:30', days: 'daily', src: [0, 1] },
    { dir: 'out', al: 'OD', no: 'OD871', from: 'NRT', to: 'KUL', dep: '22:00', arr: '04:25', plus: 1, days: 'daily', check: '出発時刻が情報源によって22:00と21時台に分かれています', src: [0, 1] },
    { dir: 'out', al: 'MH', no: 'MH71',  from: 'NRT', to: 'KUL', dep: '22:30', arr: '04:55', plus: 1, days: '週5便', check: '運航する曜日を確認できていません', src: [0, 1] },
    { dir: 'out', al: 'OD', no: 'OD873', from: 'NRT', to: 'KUL', dep: '9時台', arr: null, days: '—', check: '1つの情報源にしか載っておらず、時刻の詳細が不明です', src: [1] },
    { dir: 'out', al: 'D7', no: 'D7 523', from: 'HND', to: 'KUL', dep: '23:45', arr: '06:00', plus: 1, days: 'daily', src: [0, 1] },
    { dir: 'out', al: 'NH', no: 'NH885', from: 'HND', to: 'KUL', dep: '00:05', arr: '06:45', days: 'daily', check: '到着時刻が情報源によって6:15と6:45に分かれています。冬ダイヤは毎日運航（10月25日を除く）とANAが案内', src: [0, 5] },
    { dir: 'out', al: 'D7', no: 'D7 533', from: 'KIX', to: 'KUL', dep: '09:35', arr: '15:25', days: 'daily', check: '出発時刻が情報源によって9:35と10時台に分かれています', src: [0, 1] },
    { dir: 'out', al: 'MH', no: 'MH53',  from: 'KIX', to: 'KUL', dep: '09:55', arr: '15:45', days: 'daily', src: [0, 1] },
    { dir: 'out', al: 'MH', no: 'MH57',  from: 'FUK', to: 'KUL', dep: '10:00', arr: '15:45', days: [1, 2, 4, 6, 0], period: '2026年9月2日から', src: [3, 0] },
    { dir: 'out', al: 'D7', no: 'D7 551', from: 'CTS', to: 'KUL', dep: '10:10', arr: '18:00', days: [1, 3, 5, 0], extra: '12月15日〜1月26日は火曜も運航', period: '2027年3月26日まで', src: [4] },

    // ── マレーシア → 日本 ──
    { dir: 'in', al: 'OD', no: 'OD872', from: 'KUL', to: 'NRT', dep: '0時台', arr: null, days: '—', check: '1つの情報源にしか載っておらず、時刻の詳細が不明です', src: [1] },
    { dir: 'in', al: 'ZG', no: 'ZG62',  from: 'KUL', to: 'NRT', dep: '01:10', arr: '09:00', days: 'daily', period: '2026年10月20日〜2027年3月27日', src: [2] },
    { dir: 'in', al: 'OD', no: 'OD870', from: 'KUL', to: 'NRT', dep: '07:20', arr: '15:45', days: 'daily', check: '出発時刻が情報源によって7:20と12時台に分かれています', src: [0, 1] },
    { dir: 'in', al: 'NH', no: 'NH816', from: 'KUL', to: 'NRT', dep: '08:00', arr: '16:05', days: 'daily', check: '出発時刻が情報源によって8:00と7時台に分かれています', src: [0, 1, 5] },
    { dir: 'in', al: 'MH', no: 'MH70',  from: 'KUL', to: 'NRT', dep: '09:40', arr: '17:45', days: '週5便', check: '運航する曜日を確認できていません', src: [0, 1] },
    { dir: 'in', al: 'JL', no: 'JL724', from: 'KUL', to: 'NRT', dep: '22:50', arr: '07:05', plus: 1, days: 'daily', src: [0, 1, 6] },
    { dir: 'in', al: 'MH', no: 'MH88',  from: 'KUL', to: 'NRT', dep: '23:30', arr: '07:40', plus: 1, days: 'daily', src: [0, 1] },
    { dir: 'in', al: 'NH', no: 'NH886', from: 'KUL', to: 'HND', dep: '14:15', arr: '22:15', days: 'daily', check: '週5便とする情報源と、毎日とする案内があります', src: [0, 1] },
    { dir: 'in', al: 'D7', no: 'D7 522', from: 'KUL', to: 'HND', dep: '14:40', arr: '22:45', days: 'daily', src: [0, 1] },
    { dir: 'in', al: 'D7', no: 'D7 532', from: 'KUL', to: 'KIX', dep: '01:10', arr: '08:30', days: 'daily', src: [0, 1] },
    { dir: 'in', al: 'MH', no: 'MH52',  from: 'KUL', to: 'KIX', dep: '22:10', arr: '05:40', plus: 1, days: 'daily', src: [0, 1] },
    { dir: 'in', al: 'MH', no: 'MH56',  from: 'KUL', to: 'FUK', dep: '23:45', arr: '07:05', plus: 1, days: [1, 3, 5, 6, 0], period: '2026年9月2日から', src: [3, 0] },
    { dir: 'in', al: 'D7', no: 'D7 550', from: 'KUL', to: 'CTS', dep: '00:20', arr: '08:55', days: [1, 3, 5, 0], extra: '12月15日〜1月26日は火曜も運航', period: '2027年3月26日まで', src: [4] }
  ]
};
