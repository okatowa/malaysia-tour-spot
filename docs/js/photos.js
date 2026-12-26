/* 運営者が現地で撮影した写真（img/photos/ に WebP で保存。位置情報などは削除済み）
   MTS_PHOTO.img(id, { small: true }) で <img> を返す。 */
(function () {
  var P = {
    'kl-street': { w: 1600, h: 768, alt: 'クアラルンプールのブキッ・ビンタン。高層ビルとモノレールが見える交差点' },
    'ipoh-station': { w: 1600, h: 1200, alt: 'イポー駅。白い外観とドームのある歴史ある駅舎' },
    'shophouse-corner': { w: 1600, h: 1200, alt: '昔ながらのコーヒーショップが入る、2階建てのショップハウスの街角' },
    'lantern-street': { w: 1600, h: 1200, alt: '赤い提灯が連なる、ショップハウスの古い通り' },
    'old-alley': { w: 1600, h: 1200, alt: '古い建物が残るレンガ敷きの小道' },
    'palm-street': { w: 1100, h: 1467, alt: 'ヤシの並木と高層の建物' },
    'mosque-blue': { w: 1600, h: 1200, alt: '青いドームと金色の尖塔のモスク' },
    'mosque-white': { w: 1600, h: 1579, alt: '2本の高いミナレットが立つ白いモスク' },
    'roti-canai': { w: 1600, h: 1200, alt: 'ロティチャナイと、カレーやダルの小皿、ミルクティー' },
    'appam-set': { w: 1100, h: 1467, alt: '薄焼きのアッパム、サモサ、ミルクティーが並ぶテーブル' },
    'durian': { w: 1100, h: 1467, alt: '割ったドリアン。黄色い果肉が見える' },
    'beach-boats': { w: 1100, h: 1467, alt: '砂浜の近くに停まるボート' },
    'jetty': { w: 1600, h: 1200, alt: '木の桟橋から見た海と対岸の街' },
    'bay-view': { w: 1600, h: 1200, alt: '高台から見た住宅街と、海にかかる長い橋' },
    'seaside-park': { w: 1600, h: 1200, alt: 'ヤシの木陰から見た海辺の公園' },
    'limestone-hills': { w: 1600, h: 1200, alt: '湿地の向こうにそびえる石灰岩の山' },
    'hills-view': { w: 1600, h: 1200, alt: '山並みと、斜面に広がる農園' }
  };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  window.MTS_PHOTO = {
    data: P,
    has: function (id) { return !!P[id]; },
    img: function (id, o) {
      var p = P[id]; o = o || {};
      if (!p) return '';
      var f = 'img/photos/' + id;
      return '<img src="' + f + '-s.webp" srcset="' + f + '-s.webp ' + (p.w > p.h ? 640 : 480) + 'w, ' + f + '.webp ' + p.w + 'w"' +
        ' sizes="' + (o.sizes || '(max-width: 760px) 100vw, 560px') + '" alt="' + esc(o.alt || p.alt) + '"' +
        ' width="' + p.w + '" height="' + p.h + '" loading="lazy" decoding="async"' + (o.cls ? ' class="' + o.cls + '"' : '') + '>';
    },
    CREDIT: '撮影：サイト運営者'
  };
})();
