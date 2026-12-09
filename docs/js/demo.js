// API未接続のときに表示するサンプル提案（6泊7日・KUL入国／PEN出国・グルメと歴史）
window.MTS = window.MTS || {};

MTS.DEMO_RESULT = {
  plans: [
    {
      title: '世界遺産2都市＋食の町',
      route: 'マラッカ → クアラルンプール → イポー → ペナン',
      highlight: '宿替え3回 ・ 最長の移動 約2.5時間',
      recommended: true,
      summary: '南から北へ一方向に進み、世界遺産の2都市と食の町イポーを鉄道とバスでつなぐルートです。',
      legs: [
        { mode: 'bus', duration: '約2時間半', detail: 'KLIA（空港）→ マラッカ・セントラル' },
        { mode: 'bus', duration: '約2時間', detail: 'マラッカ → KL（TBSバスターミナル）' },
        { mode: 'train', duration: '約2時間半', detail: 'ETS鉄道 KLセントラル → イポー' },
        { mode: 'train', duration: '約1時間半＋フェリー', detail: 'ETS鉄道 イポー → バターワース、フェリーでペナン島へ' },
        { mode: 'flight', duration: '', detail: 'ペナン国際空港（PEN）から帰国' }
      ],
      stops: [
        { city: 'マラッカ', city_latin: 'Melaka', state: 'マラッカ州', nights: 1, days: 'Day 1〜2', description: '世界遺産の旧市街。オランダ広場、ジョンカー・ストリートの夜市、ニョニャ料理。', tags: ['世界遺産', 'グルメ'] },
        { city: 'クアラルンプール', city_latin: 'Kuala Lumpur', state: '連邦直轄領', nights: 2, days: 'Day 2〜4', description: 'ペトロナスツインタワー、バトゥ洞窟、ジャラン・アローの屋台街。', tags: ['グルメ', 'ショッピング'] },
        { city: 'イポー', city_latin: 'Ipoh', state: 'ペラ州', nights: 1, days: 'Day 4〜5', description: '旧市街の壁画とホワイトコーヒー、名物のもやし鶏。洞窟寺院も近い。', tags: ['グルメ', '街歩き'] },
        { city: 'ペナン（ジョージタウン）', city_latin: 'George Town', state: 'ペナン州', nights: 2, days: 'Day 5〜7', description: '世界遺産の街並みとストリートアート、ホーカーで食べ歩き、ペナンヒル。', tags: ['世界遺産', 'グルメ'] }
      ],
      reasons: [
        'KUL入国・PEN出国なので、南から北へ一方向に進み、同じ道を戻りません',
        'グルメと歴史の希望から、マラッカとジョージタウンを両方入れました',
        '移動は鉄道とバスだけ。いちばん長い移動でも約2時間半です'
      ],
      cautions: [
        'ジョンカー・ストリートの夜市は金〜日曜だけ。マラッカ泊を週末にすると楽しめます',
        'ETS鉄道は週末に混むので、早めの予約がおすすめです'
      ]
    },
    {
      title: '2都市でゆったり',
      route: 'クアラルンプール → ペナン',
      highlight: '宿替え1回 ・ 国内線で移動',
      recommended: false,
      summary: '拠点を2つに絞り、マラッカは日帰りで訪ねる、荷物の移動が少ないルートです。',
      legs: [
        { mode: 'train', duration: '約30分', detail: 'KLIAエクスプレスでKLセントラルへ' },
        { mode: 'flight', duration: '約1時間', detail: 'KL → ペナン（国内線）' },
        { mode: 'flight', duration: '', detail: 'ペナン国際空港（PEN）から帰国' }
      ],
      stops: [
        { city: 'クアラルンプール', city_latin: 'Kuala Lumpur', state: '連邦直轄領', nights: 3, days: 'Day 1〜4', description: '市内観光に加え、1日はマラッカへバスで日帰り。', tags: ['グルメ', '日帰り旅'] },
        { city: 'ペナン（ジョージタウン）', city_latin: 'George Town', state: 'ペナン州', nights: 3, days: 'Day 4〜7', description: '旧市街の散策、ホーカー、ビーチのあるバトゥ・フェリンギでのんびり。', tags: ['世界遺産', 'のんびり'] }
      ],
      reasons: ['宿替えが1回だけなので、荷物の移動が少なくて済みます', '国内線を使い、移動時間を短くしています'],
      cautions: ['マラッカ日帰りは往復で約4時間かかります']
    },
    {
      title: '高原にも寄り道',
      route: 'クアラルンプール → キャメロンハイランド → ペナン',
      highlight: '宿替え2回 ・ 山道のバスあり',
      recommended: false,
      summary: '涼しい高原の紅茶畑を挟んで、都会と古い街並みを楽しむルートです。',
      legs: [
        { mode: 'train', duration: '約30分', detail: 'KLIAエクスプレスでKLセントラルへ' },
        { mode: 'bus', duration: '約4時間', detail: 'KL → キャメロンハイランド（山道）' },
        { mode: 'bus', duration: '約5時間', detail: 'キャメロンハイランド → ペナン' },
        { mode: 'flight', duration: '', detail: 'ペナン国際空港（PEN）から帰国' }
      ],
      stops: [
        { city: 'クアラルンプール', city_latin: 'Kuala Lumpur', state: '連邦直轄領', nights: 2, days: 'Day 1〜3', description: 'ツインタワー、屋台街、バトゥ洞窟。', tags: ['グルメ'] },
        { city: 'キャメロンハイランド', city_latin: 'Cameron Highlands', state: 'パハン州', nights: 2, days: 'Day 3〜5', description: '紅茶畑と苺農園、苔の森。朝晩は涼しいので羽織るものを。', tags: ['自然', '高原'] },
        { city: 'ペナン（ジョージタウン）', city_latin: 'George Town', state: 'ペナン州', nights: 2, days: 'Day 5〜7', description: '世界遺産の街並みとホーカー。', tags: ['世界遺産', 'グルメ'] }
      ],
      reasons: ['暑さの中に涼しい高原を挟めます'],
      cautions: ['山道のバスは揺れるので、酔いやすい方は酔い止めを']
    }
  ]
};
