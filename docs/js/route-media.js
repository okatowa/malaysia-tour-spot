/* AIルート提案の結果に、写真と地図の位置を足すための表
   - AI が返す都市名（city / city_latin / state）から場所を探す
   - 写真はサイト内にある出典付きの写真だけを使う（wm: Wikimedia の写真 → js/wm-photos.js、hero: トップのスライド写真）
   - 写真がない場所は、写真なしで表示する（別の場所の写真を当てない）
   - 緯度・経度は街の中心のおおよその位置（地図の点を置くためのもの） */
(function () {
  'use strict';

  function wmc(a, l, file) {
    return '写真：<a href="https://commons.wikimedia.org/wiki/File:' + file + '" target="_blank" rel="noopener">' + a + ' / ' + l + ' / Wikimedia Commons</a>';
  }

  // トップのスライドと同じ写真（img/hero/）。いまは使っていない（重複を避けるため、各地は wm: の別の写真）
  var HERO = {
    petronas: { alt: 'ペトロナスツインタワーとクアラルンプールの街', credit: wmc('CEphoto, Uwe Aranas', 'CC BY-SA 3.0', 'Kuala_Lumpur_Malaysia_Skyline-03.jpg') },
    batu: { alt: 'バトゥ洞窟の虹色の階段', credit: wmc('Chainwit.', 'CC BY-SA 4.0', 'Batu_Caves_stairs_2022-05.jpg') },
    putra: { alt: 'プトラジャヤのプトラ・モスク', credit: wmc('Santaria Fi', 'CC BY 4.0', 'Masjid_Putra,_Putrajaya,_Malaysia.jpg') },
    kinabalu: { alt: 'クンダサンから見たキナバル山', credit: wmc('kallerna', 'CC BY-SA 4.0', 'Kinabalu_Sabah_Borneo_Kampong_Kundasang_panorama_2.jpg') },
    keklok: { alt: '夕暮れの極楽寺（ペナン島）', credit: wmc('HundenvonPenang', 'CC BY-SA 4.0', 'Kek_Lok_Si_at_dusk.jpg') },
    cameron: { alt: 'キャメロンハイランドの茶畑', credit: wmc('Will Ellis', 'CC BY 2.0', 'Tea_fields_(Will_Ellis).jpg') },
    georgetown: { alt: 'ジョージタウンの夜景', credit: wmc('HundenvonPenang', 'CC BY-SA 4.0', 'Skyline_of_George_Town,_Penang_at_night_Nov2024-29-17.jpg') }
  };

  // k: 探すことば（小文字の英字か日本語。上から順に調べるので、細かい場所を先に書く）
  var PLACES = [
    { k: ['batu cave', 'バトゥ洞窟', 'バトゥ・ケイブ'], lat: 3.237, lon: 101.684, wm: 'rt-batu' },
    { k: ['putrajaya', 'プトラジャヤ'], lat: 2.926, lon: 101.696, wm: 'rt-putra' },
    { k: ['genting', 'ゲンティン'], lat: 3.423, lon: 101.793, wm: 'rp-genting' },
    { k: ['fraser', 'フレイザー'], lat: 3.712, lon: 101.740, wm: 'rp-fraser' },
    { k: ['kuala selangor', 'クアラ・セランゴール', 'クアラセランゴール'], lat: 3.340, lon: 101.250, wm: 'rp-kselangor' },
    { k: ['sekinchan', 'スキンチャン'], lat: 3.503, lon: 101.103, wm: 'rp-sekinchan' },
    { k: ['klang', 'クラン（', 'クラン港'], lat: 3.044, lon: 101.445, wm: 'rt-klang' },
    { k: ['kuala lumpur', 'クアラルンプール', 'kl sentral'], lat: 3.139, lon: 101.687, wm: 'rt-kl' },
    { k: ['george town', 'georgetown', 'ジョージタウン'], lat: 5.414, lon: 100.329, wm: 'rt-georgetown' },
    { k: ['penang hill', 'ペナンヒル', 'air itam', 'kek lok si'], lat: 5.400, lon: 100.277, wm: 'rt-penanghill' },
    { k: ['batu ferringhi', 'バトゥ・フェリンギ'], lat: 5.472, lon: 100.247, wm: 'rp-ferringhi' },
    { k: ['penang', 'pinang', 'ペナン'], lat: 5.414, lon: 100.329, wm: 'rt-georgetown' },
    { k: ['melaka', 'malacca', 'マラッカ', 'ムラカ'], lat: 2.194, lon: 102.249, wm: 'rt-melaka' },
    { k: ['cameron', 'キャメロン'], lat: 4.471, lon: 101.377, wm: 'rt-cameron' },
    { k: ['ipoh', 'イポー'], lat: 4.597, lon: 101.090, wm: 'rt-ipoh' },
    { k: ['taiping', 'タイピン'], lat: 4.851, lon: 100.741, wm: 'rp-taiping' },
    { k: ['pangkor', 'パンコール'], lat: 4.215, lon: 100.556, wm: 'rp-pangkor' },
    { k: ['langkawi', 'ランカウイ'], lat: 6.350, lon: 99.800, wm: 'rp-langkawi' },
    { k: ['alor setar', 'alor star', 'アロースター', 'アロースタ'], lat: 6.121, lon: 100.367, wm: 'rt-alorsetar' },
    { k: ['kangar', 'perlis', 'padang besar', 'プルリス', 'ペルリス'], lat: 6.440, lon: 100.198, wm: 'rt-perlis' },
    { k: ['kota bharu', 'kota bahru', 'コタバル', 'コタ・バル'], lat: 6.125, lon: 102.238, wm: 'rt-kotabharu' },
    { k: ['perhentian', 'プルフンティアン', 'ペルヘンティアン'], lat: 5.917, lon: 102.735, wm: 'rt-perhentian' },
    { k: ['redang', 'レダン'], lat: 5.775, lon: 103.010, wm: 'rt-redang' },
    { k: ['kuala terengganu', 'クアラ・トレンガヌ', 'クアラトレンガヌ'], lat: 5.330, lon: 103.137, wm: 'rp-kterengganu' },
    { k: ['kuantan', 'クアンタン'], lat: 3.808, lon: 103.326, wm: 'rp-kuantan' },
    { k: ['cherating', 'チェラティン'], lat: 4.128, lon: 103.392, wm: 'rp-cherating' },
    { k: ['taman negara', 'タマン・ネガラ', 'タマンネガラ'], lat: 4.384, lon: 102.400, wm: 'rp-tamannegara' },
    { k: ['tioman', 'ティオマン'], lat: 2.790, lon: 104.170, wm: 'rp-tioman' },
    { k: ['mersing', 'メルシン'], lat: 2.431, lon: 103.838, wm: 'rp-mersing' },
    { k: ['desaru', 'デサル'], lat: 1.548, lon: 104.262, wm: 'rp-desaru' },
    { k: ['johor bahru', 'johor baharu', 'ジョホールバル', 'ジョホール・バル'], lat: 1.465, lon: 103.758, wm: 'rt-jb' },
    { k: ['seremban', 'スレンバン'], lat: 2.726, lon: 101.938, wm: 'rp-seremban' },
    { k: ['port dickson', 'ポート・ディクソン', 'ポートディクソン'], lat: 2.522, lon: 101.796, wm: 'rp-pd' },
    { k: ['kundasang', 'mount kinabalu', 'kinabalu park', 'クンダサン', 'キナバル山', 'キナバル公園'], lat: 5.984, lon: 116.580, wm: 'rt-kinabalu' },
    { k: ['kota kinabalu', 'コタキナバル', 'コタ・キナバル'], lat: 5.980, lon: 116.073, wm: 'rt-kk' },
    { k: ['sandakan', 'サンダカン', 'sepilok', 'セピロック'], lat: 5.840, lon: 118.117, wm: 'rp-sandakan' },
    { k: ['kinabatangan', 'キナバタンガン'], lat: 5.500, lon: 118.250, wm: 'rp-kinabatangan' },
    { k: ['semporna', 'センポルナ', 'sipadan', 'シパダン'], lat: 4.480, lon: 118.611, wm: 'rp-semporna' },
    { k: ['tawau', 'タワウ'], lat: 4.245, lon: 117.891, wm: 'rp-tawau' },
    { k: ['kuching', 'クチン'], lat: 1.558, lon: 110.344, wm: 'rt-kuching' },
    { k: ['bako', 'バコ'], lat: 1.716, lon: 110.467, wm: 'rp-bako' },
    { k: ['miri', 'ミリ'], lat: 4.399, lon: 113.991, wm: 'rp-miri' },
    { k: ['mulu', 'ムル'], lat: 4.048, lon: 114.812, wm: 'rp-mulu' },
    { k: ['sibu', 'シブ'], lat: 2.287, lon: 111.831, wm: 'rp-sibu' },
    { k: ['labuan', 'ラブアン'], lat: 5.280, lon: 115.242, wm: 'rt-labuan' },
    { k: ['kajang', 'カジャン'], lat: 2.993, lon: 101.787, wm: 'rt-kajang' },
    { k: ['petaling jaya', 'ペタリンジャヤ'], lat: 3.107, lon: 101.607, wm: 'rt-pj' }
  ];
  // 都市で見つからないときの州（州都あたり）。写真は州全体を表すものがあるときだけ
  var STATES = [
    { k: ['selangor', 'セランゴール'], lat: 3.073, lon: 101.518 },
    { k: ['kedah', 'クダ', 'ケダ'], lat: 6.121, lon: 100.367, wm: 'rt-alorsetar' },
    { k: ['perak', 'ペラ'], lat: 4.597, lon: 101.090 },
    { k: ['pahang', 'パハン'], lat: 3.808, lon: 103.326 },
    { k: ['terengganu', 'トレンガヌ'], lat: 5.330, lon: 103.137 },
    { k: ['kelantan', 'クランタン'], lat: 6.125, lon: 102.238 },
    { k: ['johor', 'ジョホール'], lat: 1.465, lon: 103.758 },
    { k: ['negeri sembilan', 'ヌグリ'], lat: 2.726, lon: 101.938 },
    { k: ['sabah', 'サバ'], lat: 5.980, lon: 116.073 },
    { k: ['sarawak', 'サラワク'], lat: 1.558, lon: 110.344 }
  ];

  function find(list, text) {
    for (var i = 0; i < list.length; i++) {
      for (var j = 0; j < list[i].k.length; j++) {
        if (text.indexOf(list[i].k[j]) !== -1) return list[i];
      }
    }
    return null;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // 停泊地 → { lat, lon, photo(html), exact }
  function place(stop) {
    var cityText = ((stop.city_latin || '') + ' ' + (stop.city || '')).toLowerCase();
    var p = find(PLACES, cityText);
    var exact = !!p;
    if (!p) p = find(STATES, ((stop.state || '') + ' ' + cityText).toLowerCase());
    if (!p) return null;
    return { lat: p.lat, lon: p.lon, exact: exact, wm: p.wm, hero: p.hero };
  }

  function photo(stop, pl) {
    pl = pl || place(stop);
    if (!pl) return '';
    var alt = (stop.city || '') + 'の風景';
    if (pl.hero && HERO[pl.hero]) {
      var h = HERO[pl.hero];
      return '<figure class="wm stop-photo"><img src="img/hero/' + pl.hero + '-s.webp" alt="' + esc(h.alt) + '" loading="lazy" decoding="async">' +
        '<figcaption class="wm-credit">' + h.credit + '</figcaption></figure>';
    }
    if (pl.wm && window.WM && WM.has(pl.wm)) return WM.fig(pl.wm, alt, 'stop-photo');
    return '';
  }

  window.MTS_ROUTE = { place: place, photo: photo };
})();
