/* トップページ上部：写真のスライドショー
   運営者の写真は img/photos/、名所の写真（Wikimedia Commons）は img/hero/ に置き、下の SLIDES に1行足す。
   各写真には必ず出典（撮影者・ライセンス）を書くこと。 */
(function () {
  var OWN = '撮影：サイト運営者';
  function wm(a, l, file) {
    return '写真：<a href="https://commons.wikimedia.org/wiki/File:' + file + '" target="_blank" rel="noopener">' + a + ' / ' + l + ' / Wikimedia Commons</a>';
  }
  var SLIDES = [
    { src: 'hero/petronas', cap: 'ペトロナスツインタワーとクアラルンプールの街', credit: wm('CEphoto, Uwe Aranas', 'CC BY-SA 3.0', 'Kuala_Lumpur_Malaysia_Skyline-03.jpg') },
    { src: 'hero/langkawi', cap: 'ランカウイ島のスカイブリッジ（クダ州）', credit: wm('CEphoto, Uwe Aranas', 'CC BY-SA 3.0', 'Langkawi_Malaysia_Langkawi-Sky-Bridge-01.jpg') },
    { src: 'hero/batu', cap: 'バトゥ洞窟の虹色の階段（セランゴール州）', credit: wm('Chainwit.', 'CC BY-SA 4.0', 'Batu_Caves_stairs_2022-05.jpg') },
    { src: 'photos/hills-view', cap: '山並みと、斜面に広がる農園', credit: OWN },
    { src: 'hero/putra', cap: 'プトラ・モスク（プトラジャヤ）', credit: wm('Santaria Fi', 'CC BY 4.0', 'Masjid_Putra,_Putrajaya,_Malaysia.jpg') },
    { src: 'hero/tioman', cap: 'ティオマン島の海辺（パハン州）', credit: wm('Peter Gronemann from Switzerland', 'CC BY 2.0', 'Tioman_island_(3678622941).jpg') },
    { src: 'hero/kinabalu', cap: 'キナバル山（サバ州・ボルネオ島）', credit: wm('kallerna', 'CC BY-SA 4.0', 'Kinabalu_Sabah_Borneo_Kampong_Kundasang_panorama_2.jpg') },
    { src: 'hero/longhouse', cap: '森の中のロングハウス（サラワク州・ボルネオ島）', credit: wm('Rod Waddington from Kergunyah, Australia', 'CC BY-SA 2.0', 'Longhouse,_Sarawak_(7246599192).jpg') },
    { src: 'photos/limestone-hills', cap: '湿地の向こうにそびえる石灰岩の山', credit: OWN },
    { src: 'hero/keklok', cap: '夕暮れの極楽寺（ペナン島）', credit: wm('HundenvonPenang', 'CC BY-SA 4.0', 'Kek_Lok_Si_at_dusk.jpg') },
    { src: 'hero/cameron', cap: 'キャメロンハイランドの茶畑（パハン州）', credit: wm('Will Ellis', 'CC BY 2.0', 'Tea_fields_(Will_Ellis).jpg') },
    { src: 'hero/georgetown', cap: 'ジョージタウンの夜景（ペナン島）', credit: wm('HundenvonPenang', 'CC BY-SA 4.0', 'Skyline_of_George_Town,_Penang_at_night_Nov2024-29-17.jpg') }
  ];
  var INTERVAL = 6000;
  var root = document.getElementById('hero-slides');
  if (!root) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // スマホでは小さい写真を使う
  var sfx = matchMedia('(max-width: 759px)').matches ? '-s.webp' : '.webp';
  function url(s) { return 'img/' + s.src + sfx; }
  root.innerHTML = SLIDES.map(function (s, i) {
    return '<div class="hs-slide' + (i === 0 ? ' on' : '') + '"' + (i < 2 ? ' style="background-image:url(' + url(s) + ')"' : '') + ' role="img" aria-label="' + s.cap + '"' + (i ? ' aria-hidden="true"' : '') + '></div>';
  }).join('') +
    '<div class="hs-ui"><p class="hs-cap" aria-live="off"></p>' +
    '<div class="hs-dots" role="group" aria-label="写真を選ぶ">' + SLIDES.map(function (s, i) { return '<button type="button" aria-label="' + (i + 1) + '枚目：' + s.cap + '"></button>'; }).join('') + '</div>' +
    '<button type="button" class="hs-toggle" aria-label="スライドショーを一時停止">❚❚</button></div>';
  var slides = root.querySelectorAll('.hs-slide'), dots = root.querySelectorAll('.hs-dots button');
  var cap = root.querySelector('.hs-cap'), tog = root.querySelector('.hs-toggle');
  var at = 0, timer = null, paused = reduce;
  function load(i) { if (!slides[i].style.backgroundImage) slides[i].style.backgroundImage = 'url(' + url(SLIDES[i]) + ')'; }
  function show(i) {
    slides[at].classList.remove('on'); slides[at].setAttribute('aria-hidden', 'true');
    at = (i + slides.length) % slides.length;
    load(at);
    slides[at].classList.add('on'); slides[at].removeAttribute('aria-hidden');
    dots.forEach(function (d, k) { d.setAttribute('aria-current', k === at ? 'true' : 'false'); });
    cap.innerHTML = SLIDES[at].cap + '<small>' + SLIDES[at].credit + '</small>';
    // 次の写真を先に読み込んでおく
    load((at + 1) % slides.length);
  }
  function play() { clearInterval(timer); if (!paused) timer = setInterval(function () { show(at + 1); }, INTERVAL); }
  function setPaused(p) {
    paused = p; tog.textContent = p ? '▶' : '❚❚';
    tog.setAttribute('aria-label', p ? 'スライドショーを再生' : 'スライドショーを一時停止'); play();
  }
  dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); play(); }); });
  tog.addEventListener('click', function () { setPaused(!paused); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) clearInterval(timer); else play(); });
  show(0); setPaused(paused);
})();
