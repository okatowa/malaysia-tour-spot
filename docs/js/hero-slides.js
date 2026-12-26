/* トップページ上部：運営者が撮影した写真のスライドショー
   写真を増やすときは img/photos/ に置いて、下の SLIDES に1行足すだけ。 */
(function () {
  var SLIDES = [
    { id: 'jetty', cap: '木の桟橋から見た海と対岸の街' },
    { id: 'ipoh-station', cap: 'イポー駅（ペラ州）' },
    { id: 'lantern-street', cap: '赤い提灯が連なる古い通り' },
    { id: 'limestone-hills', cap: '湿地の向こうにそびえる石灰岩の山' },
    { id: 'kl-street', cap: 'クアラルンプール、ブキッ・ビンタン' },
    { id: 'mosque-blue', cap: '青いドームのモスク' },
    { id: 'bay-view', cap: '海にかかる長い橋と街並み' },
    { id: 'shophouse-corner', cap: '昔ながらのショップハウスの街角' },
    { id: 'hills-view', cap: '山並みと、斜面に広がる農園' },
    { id: 'seaside-park', cap: 'ヤシの木陰から見た海辺の公園' }
  ];
  var INTERVAL = 6000;
  var root = document.getElementById('hero-slides');
  if (!root) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.innerHTML = SLIDES.map(function (s, i) {
    return '<div class="hs-slide' + (i === 0 ? ' on' : '') + '" style="background-image:url(img/photos/' + s.id + (i === 0 ? '' : '') + '.webp)" role="img" aria-label="' + s.cap + '"' + (i ? ' aria-hidden="true"' : '') + '></div>';
  }).join('') +
    '<div class="hs-ui"><p class="hs-cap" aria-live="off"></p>' +
    '<div class="hs-dots" role="group" aria-label="写真を選ぶ">' + SLIDES.map(function (s, i) { return '<button type="button" aria-label="' + (i + 1) + '枚目：' + s.cap + '"></button>'; }).join('') + '</div>' +
    '<button type="button" class="hs-toggle" aria-label="スライドショーを一時停止">❚❚</button></div>';
  var slides = root.querySelectorAll('.hs-slide'), dots = root.querySelectorAll('.hs-dots button');
  var cap = root.querySelector('.hs-cap'), tog = root.querySelector('.hs-toggle');
  var at = 0, timer = null, paused = reduce;
  function show(i) {
    slides[at].classList.remove('on'); slides[at].setAttribute('aria-hidden', 'true');
    at = (i + slides.length) % slides.length;
    slides[at].classList.add('on'); slides[at].removeAttribute('aria-hidden');
    dots.forEach(function (d, k) { d.setAttribute('aria-current', k === at ? 'true' : 'false'); });
    cap.innerHTML = SLIDES[at].cap + '<small>撮影：サイト運営者</small>';
    // 次の写真を先に読み込んでおく
    var n = new Image(); n.src = 'img/photos/' + SLIDES[(at + 1) % SLIDES.length].id + '.webp';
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
