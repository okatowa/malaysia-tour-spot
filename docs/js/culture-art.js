// 文化紹介ページのイラスト（すべてオリジナルのSVG。実在の人物・作品を写したものではありません）
// CULTURE_ART[key] で 400x300 の SVG 文字列を返す
(function () {
  'use strict';
  var C = {
    indigo: '#1E3557', indigo2: '#2A4670', gold: '#C8952C', goldL: '#F2D592', cloth: '#FBF6EC', cloth2: '#F3EAD8',
    madder: '#A3322A', leaf: '#3F7D5A', leafL: '#7FB069', wood: '#8A5A2B', woodD: '#5E3B1C', sky: '#DCE9F2', ink: '#2B1D14'
  };
  var SKIN = ['#E0AC80', '#C98A5B', '#A86B43', '#8A5434', '#D9A27A'];

  function svg(body, bg) {
    return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect width="400" height="300" fill="' + (bg || C.cloth2) + '"/>' + body + '</svg>';
  }
  // 背景にうっすら敷くソンケット風の菱形
  function diamonds(color, op) {
    var s = '<g fill="none" stroke="' + color + '" stroke-width="1.5" opacity="' + (op || .25) + '">';
    for (var y = 0; y < 300; y += 40) for (var x = (y / 40) % 2 ? 20 : 0; x < 420; x += 40) s += '<path d="M' + x + ' ' + (y - 14) + 'l14 14-14 14-14-14z"/>';
    return s + '</g>';
  }
  function tree(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><path d="M-3 0h6v-40h-6z" fill="' + C.woodD + '"/>' +
      '<path d="M0-40c-18-2-30 4-36 14M0-40c18-2 30 4 36 14M0-40c-10-10-26-12-34-6M0-40c10-10 26-12 34-6M0-40c-2-12 2-22 8-26" stroke="' + C.leaf + '" stroke-width="7" fill="none" stroke-linecap="round"/></g>';
  }
  function bush(x, y, w, c) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + w + '" ry="' + (w * .55) + '" fill="' + (c || C.leaf) + '"/>'; }

  // ---------- 人物 ----------
  // kind: kurung / melayu / kebaya / cheongsam / saree / borneo / casual
  function person(x, y, s, o) {
    var skin = o.skin || SKIN[1], top = o.top || C.indigo, bot = o.bottom || top, acc = o.acc || C.gold, hair = o.hair || '#1F1712';
    var g = '';
    var trousers = o.kind === 'melayu' || o.kind === 'casual';
    // 足元
    if (trousers) {
      g += '<path d="M-15-74h13l-1 70h-11zM2-74h13l-1 70H3z" fill="' + bot + '"/>';
    } else if (o.kind === 'cheongsam') {
      g += '<path d="M-9-40h7v36h-7zM2-40h7v36H2z" fill="' + skin + '"/>';
    } else {
      g += '<path d="M-19-76h38l5 72h-48z" fill="' + bot + '"/>';
      if (o.kind === 'kebaya') g += [0, 1, 2, 3].map(function (i) { return '<path d="M-21 ' + (-62 + i * 15) + 'h42" stroke="' + acc + '" stroke-width="3" stroke-dasharray="5 4"/>'; }).join('');
      if (o.kind === 'borneo') g += '<path d="M-22-22h44M-22-14h44" stroke="#E8C547" stroke-width="3"/><path d="M-22-18h44" stroke="#C8243A" stroke-width="3"/><path d="M-22-10h44" stroke="#fff" stroke-width="2" stroke-dasharray="2 3"/>';
      if (o.kind === 'kurung' && o.flower) g += [[-10, -55], [8, -40], [-6, -22], [12, -16]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="' + o.flower + '"/>'; }).join('');
    }
    g += '<ellipse cx="-8" cy="-3" rx="8" ry="3.5" fill="' + C.ink + '"/><ellipse cx="8" cy="-3" rx="8" ry="3.5" fill="' + C.ink + '"/>';
    // 胴体
    if (o.kind === 'kurung') g += '<path d="M-17-126q17-6 34 0l7 84h-48z" fill="' + top + '"/>' + (o.flower ? '<circle cx="-6" cy="-100" r="3" fill="' + o.flower + '"/><circle cx="8" cy="-80" r="3" fill="' + o.flower + '"/><circle cx="-10" cy="-60" r="3" fill="' + o.flower + '"/>' : '');
    else if (o.kind === 'cheongsam') g += '<path d="M-16-126q16-6 32 0l3 54-3 34h-32l-3-34z" fill="' + top + '"/><path d="M9-62v22" stroke="' + C.ink + '" stroke-width="1.2" opacity=".4"/><path d="M-6-126q6 6 12 0" stroke="' + acc + '" stroke-width="3" fill="none"/><path d="M0-122l10 8" stroke="' + acc + '" stroke-width="2"/>' +
      '<circle cx="-6" cy="-100" r="4" fill="none" stroke="' + acc + '" stroke-width="1.5"/><circle cx="6" cy="-84" r="4" fill="none" stroke="' + acc + '" stroke-width="1.5"/>';
    else if (o.kind === 'kebaya') g += '<path d="M-17-126q17-6 34 0l4 54h-42z" fill="' + top + '"/><path d="M0-126l-6 54M0-126l6 54" stroke="' + acc + '" stroke-width="1.5" fill="none" opacity=".7"/>' +
      [[-9, -110], [-12, -92], [10, -104], [12, -86]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="' + (o.flower || '#E05A7A') + '"/>'; }).join('') + '<circle cx="0" cy="-104" r="2.5" fill="' + C.gold + '"/><circle cx="0" cy="-92" r="2.5" fill="' + C.gold + '"/>';
    else if (o.kind === 'saree') g += '<path d="M-16-126q16-6 32 0l2 30h-36z" fill="' + top + '"/><path d="M-18-98h36l2 24h-40z" fill="' + top + '"/>' +
      '<path d="M18-80L-16-124l-8 4 4 44z" fill="' + acc + '"/><path d="M18-80L-16-124" stroke="' + C.gold + '" stroke-width="3"/><path d="M-24-120l4 44" stroke="' + C.gold + '" stroke-width="3"/>';
    else if (o.kind === 'melayu') g += '<path d="M-18-126q18-6 36 0l4 56h-44z" fill="' + top + '"/><path d="M0-126v16" stroke="' + C.ink + '" stroke-width="1" opacity=".35"/>' +
      '<path d="M-22-86h44l3 30h-50z" fill="' + acc + '"/><path d="M-21-80h42M-21-70h43M-22-62h44" stroke="' + C.goldL + '" stroke-width="1.6" stroke-dasharray="3 3"/>';
    else if (o.kind === 'borneo') g += '<path d="M-17-126q17-6 34 0l4 54h-42z" fill="' + top + '"/><path d="M-16-118h32" stroke="#C8243A" stroke-width="4"/><path d="M-17-111h34" stroke="#E8C547" stroke-width="3"/><path d="M-17-105h34" stroke="#fff" stroke-width="2" stroke-dasharray="2 3"/>' +
      '<path d="M-19-80h38" stroke="#E8C547" stroke-width="4"/><circle cx="-10" cy="-94" r="2" fill="#C0C8CC"/><circle cx="0" cy="-94" r="2" fill="#C0C8CC"/><circle cx="10" cy="-94" r="2" fill="#C0C8CC"/>';
    else g += '<path d="M-18-126q18-6 36 0l3 52h-42z" fill="' + top + '"/>' + (o.bag ? '<path d="M14-122l10 2 2 36-12 4z" fill="' + o.bag + '"/>' : '');
    // 腕
    var sleeve = o.kind === 'saree' ? skin : top;
    g += '<path d="M-17-121l-8 40M17-121l8 40" stroke="' + sleeve + '" stroke-width="9" stroke-linecap="round"/>';
    if (o.kind === 'saree') g += '<path d="M-17-121l-3 10M17-121l3 10" stroke="' + top + '" stroke-width="9" stroke-linecap="round"/>';
    g += '<circle cx="-25" cy="-79" r="5" fill="' + skin + '"/><circle cx="25" cy="-79" r="5" fill="' + skin + '"/>';
    if (o.hold) g += o.hold;
    // 首と頭
    g += '<path d="M-5-134h10v10h-10z" fill="' + skin + '"/>';
    if (o.bun) g += '<circle cx="0" cy="-160" r="8" fill="' + hair + '"/>';
    if (o.long) g += '<path d="M-15-146q-4 24 2 30h26q6-6 2-30z" fill="' + hair + '"/>';
    g += '<circle cx="0" cy="-144" r="14" fill="' + skin + '"/>';
    if (o.tudung) {
      g += '<path d="M-19-140q0-24 19-24t19 24l6 22q-25 12-50 0zM0-157a11 12 0 1 0 .1 0z" fill="' + o.tudung + '" fill-rule="evenodd"/>';
    } else {
      g += '<path d="M-15-144q0-16 15-16t15 16q-6-8-15-8t-15 8z" fill="' + hair + '"/>';
    }
    if (o.songkok) g += '<path d="M-13-152h26v-10q-13-3-26 0z" fill="#1C1C1C"/>';
    if (o.headband) g += '<path d="M-15-150q15-5 30 0" stroke="#C8243A" stroke-width="4" fill="none"/><path d="M-15-150q15-5 30 0" stroke="#E8C547" stroke-width="2" stroke-dasharray="2 3" fill="none"/><path d="M10-152l8-18M13-151l12-14" stroke="' + C.ink + '" stroke-width="2.4" stroke-linecap="round"/>';
    if (o.flowerHair) g += '<circle cx="11" cy="-155" r="4" fill="' + o.flowerHair + '"/>';
    g += '<circle cx="-5" cy="-144" r="1.6" fill="' + C.ink + '"/><circle cx="5" cy="-144" r="1.6" fill="' + C.ink + '"/><path d="M-4-138q4 3 8 0" stroke="' + C.ink + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + g + '</g>';
  }

  // ---------- 建物 ----------
  function stiltHouse(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      [-70, -36, 0, 36, 70].map(function (px) { return '<rect x="' + (px - 3) + '" y="-40" width="6" height="40" fill="' + C.woodD + '"/>'; }).join('') +
      '<rect x="-80" y="-104" width="160" height="66" fill="' + C.wood + '"/>' +
      '<path d="M-96-100L0-170 96-100z" fill="' + C.madder + '"/><path d="M-96-100L0-170 96-100" stroke="' + C.woodD + '" stroke-width="4" fill="none"/>' +
      '<path d="M-30-136h60" stroke="' + C.goldL + '" stroke-width="3"/>' +
      '<rect x="-60" y="-92" width="26" height="30" fill="' + C.woodD + '"/><rect x="34" y="-92" width="26" height="30" fill="' + C.woodD + '"/>' +
      '<path d="M-60-77h26M47-92v30M34-77h26M-47-92v30" stroke="' + C.goldL + '" stroke-width="2"/>' +
      '<rect x="-12" y="-96" width="24" height="58" fill="' + C.woodD + '"/>' +
      '<path d="M-14-38l-16 38M14-38l16 38M-17-30h34M-21-20h42M-25-10h50" stroke="' + C.woodD + '" stroke-width="3"/></g>';
  }
  function shophouse(x, y, w, h, wall, shutter) {
    var s = '<g transform="translate(' + x + ' ' + y + ')"><rect x="0" y="' + (-h) + '" width="' + w + '" height="' + h + '" fill="' + wall + '"/>' +
      '<path d="M-4 ' + (-h) + 'h' + (w + 8) + 'l-4-10h' + (-w) + 'z" fill="' + C.madder + '"/>' +
      '<rect x="' + (w * .15) + '" y="' + (-h + 18) + '" width="' + (w * .25) + '" height="' + (h * .28) + '" rx="3" fill="' + shutter + '"/><rect x="' + (w * .6) + '" y="' + (-h + 18) + '" width="' + (w * .25) + '" height="' + (h * .28) + '" rx="3" fill="' + shutter + '"/>' +
      '<path d="M0 ' + (-h * .42) + 'h' + w + '" stroke="#fff" stroke-width="4" opacity=".6"/>' +
      '<path d="M' + (w * .12) + ' 0v' + (-h * .3) + 'q' + (w * .38) + ' -' + (h * .14) + ' ' + (w * .76) + ' 0v' + (h * .3) + '" fill="rgba(0,0,0,.18)"/>';
    return s + '</g>';
  }
  function lantern(x, y, r) {
    r = r || 10;
    return '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 ' + (-r - 8) + 'v8" stroke="' + C.ink + '" stroke-width="1.5"/><ellipse cx="0" cy="0" rx="' + r + '" ry="' + (r * 1.15) + '" fill="#D42B2B"/><path d="M' + (-r * .5) + ' ' + (-r) + 'q-4 ' + r + ' 0 ' + (r * 2) + 'M' + (r * .5) + ' ' + (-r) + 'q4 ' + r + ' 0 ' + (r * 2) + '" stroke="#8E1414" stroke-width="1.2" fill="none"/><rect x="' + (-r * .5) + '" y="' + (-r * 1.25) + '" width="' + r + '" height="4" fill="' + C.gold + '"/><rect x="' + (-r * .5) + '" y="' + (r * 1.05) + '" width="' + r + '" height="4" fill="' + C.gold + '"/><path d="M0 ' + (r * 1.3) + 'v8" stroke="' + C.gold + '" stroke-width="2"/></g>';
  }
  function diya(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><path d="M-12 0q12 10 24 0z" fill="#C0602B"/><path d="M-12 0h24" stroke="#8A3E14" stroke-width="2"/><path d="M0-2q-5-8 0-16q5 8 0 16z" fill="#FFC94A"/><path d="M0-4q-2-4 0-8q2 4 0 8z" fill="#fff"/></g>';
  }
  function longhouse(x, y, n, s) {
    var w = n * 46;
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">';
    for (var i = 0; i <= n; i++) g += '<rect x="' + (i * 46 - 3) + '" y="-36" width="6" height="36" fill="' + C.woodD + '"/>';
    g += '<rect x="-10" y="-46" width="' + (w + 20) + '" height="10" fill="' + C.wood + '"/>' +
      '<rect x="0" y="-100" width="' + w + '" height="54" fill="#B88550"/>' +
      '<path d="M-20-96L' + (w * .5) + '-136 ' + (w + 20) + '-96z" fill="#6B4A2A"/>' +
      '<path d="M-20-96h' + (w + 40) + '" stroke="' + C.woodD + '" stroke-width="4"/>';
    for (var j = 0; j < n; j++) g += '<rect x="' + (j * 46 + 15) + '" y="-88" width="16" height="42" rx="2" fill="' + C.woodD + '"/><path d="M' + (j * 46 + 4) + ' -62h8M' + (j * 46 + 34) + ' -62h8" stroke="#E8C547" stroke-width="2"/>';
    g += '<path d="M-10-46l-10 46M-14-34h10M-17-22h10M-19-10h10" stroke="' + C.woodD + '" stroke-width="3"/>';
    return g + '</g>';
  }
  // 布（模様）
  function clothPanel(x, y, w, h, base, pattern) {
    return '<g transform="translate(' + x + ' ' + y + ')"><rect width="' + w + '" height="' + h + '" rx="4" fill="' + base + '"/>' + pattern + '</g>';
  }

  var A = {};

  // ---------- ページ上部・どんな国？・食文化 ----------
  A.hero = svg(diamonds(C.goldL, .12) +
    shophouse(10, 230, 90, 170, '#E9C77A', '#3F7D5A') + shophouse(100, 230, 90, 190, '#F0D9C4', '#2A4670') + shophouse(190, 230, 90, 175, '#CFE1D3', '#A3322A') + shophouse(280, 230, 110, 185, '#F3D0C4', '#1E3557') +
    '<path d="M0 62q100 30 200 0t200 0" stroke="' + C.goldL + '" stroke-width="2" fill="none"/>' +
    [30, 75, 120, 165, 235, 280, 325, 370].map(function (lx, i) { var ly = 62 + 22 * Math.sin((lx / 200) * Math.PI) * (lx < 200 ? 1 : 1); return i % 2 ? lantern(lx, ly + 18, 9) : '<path d="M' + (lx - 10) + ' ' + (ly + 2) + 'l10 16 10-16z" fill="' + [C.gold, C.leafL, '#E05A7A', '#5D7FC9'][i % 4] + '"/>'; }).join('') +
    '<rect y="230" width="400" height="70" fill="#C9B08A"/><path d="M0 232h400" stroke="#A88E64" stroke-width="3"/>' +
    person(62, 290, .78, { kind: 'kurung', top: '#E77FA0', bottom: '#E77FA0', tudung: '#7A3B6E', skin: SKIN[0], flower: '#FFE3EC' }) +
    person(128, 292, .84, { kind: 'melayu', top: '#2F7D4F', bottom: '#2F7D4F', acc: '#7A2E1E', songkok: true, skin: SKIN[1] }) +
    person(196, 290, .8, { kind: 'cheongsam', top: '#C8243A', acc: C.gold, bun: true, skin: SKIN[0] }) +
    person(264, 292, .8, { kind: 'saree', top: '#6B2E8C', bottom: '#E8913A', acc: '#E8913A', long: true, skin: SKIN[3], flowerHair: '#FFF' }) +
    person(334, 290, .82, { kind: 'borneo', top: '#1E1A1A', bottom: '#1E1A1A', headband: true, skin: SKIN[2] }), C.indigo2);

  A.about = svg('<rect width="400" height="300" fill="#DCE9F2"/><circle cx="330" cy="62" r="26" fill="#FFE08A"/>' +
    '<path d="M0 120q60-20 120 0t140-8 140 8v180H0z" fill="#C9DCC8" opacity=".7"/>' +
    // モスク
    '<rect x="20" y="150" width="90" height="90" fill="#F4EFE6"/><path d="M35 150q30-56 60 0z" fill="#3F8C8C"/><path d="M65 92v-10" stroke="' + C.gold + '" stroke-width="3"/><circle cx="65" cy="80" r="4" fill="' + C.gold + '"/>' +
    '<rect x="112" y="112" width="12" height="128" fill="#F4EFE6"/><path d="M110 112l8-18 8 18z" fill="#3F8C8C"/>' +
    [32, 56, 80].map(function (wx) { return '<path d="M' + wx + ' 205v-20q8-12 16 0v20z" fill="#3F8C8C" opacity=".7"/>'; }).join('') +
    // 中国寺院
    '<rect x="140" y="178" width="76" height="62" fill="#C8243A"/><path d="M128 180q50-28 100 0l-6-10q-44-22-88 0z" fill="#2F7D4F"/><path d="M126 182q6-8 12-6M230 182q-6-8-12-6" stroke="#2F7D4F" stroke-width="4" fill="none"/>' +
    '<rect x="166" y="200" width="24" height="40" fill="#7A1414"/>' + lantern(150, 200, 6) + lantern(206, 200, 6) +
    // ヒンドゥー寺院（塔門）
    '<path d="M242 240v-50h56v50z" fill="#E8B25A"/><path d="M246 190l4-22h40l4 22z" fill="#E07A5F"/><path d="M252 168l4-18h28l4 18z" fill="#5D9C8C"/><path d="M258 150l4-14h16l4 14z" fill="#E8B25A"/><path d="M264 136l6-12 6 12z" fill="' + C.gold + '"/>' +
    '<path d="M262 240v-26q8-10 16 0v26z" fill="#7A3B1A"/>' +
    // 教会
    '<rect x="312" y="170" width="70" height="70" fill="#F4EFE6"/><path d="M308 172l39-30 39 30z" fill="#A3322A"/><rect x="338" y="104" width="18" height="40" fill="#F4EFE6"/><path d="M334 106l13-22 13 22z" fill="#A3322A"/><path d="M347 70v14M341 76h12" stroke="' + C.ink + '" stroke-width="2.4"/>' +
    '<path d="M340 240v-24q7-10 14 0v24z" fill="#5E3B1C"/><circle cx="347" cy="190" r="7" fill="#5D7FC9"/>' +
    '<rect y="240" width="400" height="60" fill="#B9A27E"/>' + tree(130, 250, .8) + tree(305, 252, .7) +
    person(196, 292, .32, { kind: 'casual', top: '#5D7FC9', bottom: '#3B3B3B', skin: SKIN[2] }) + person(226, 292, .32, { kind: 'kurung', top: '#E8913A', tudung: '#2F7D4F', skin: SKIN[0] }), '#DCE9F2');

  A.food = svg('<rect width="400" height="300" fill="#F7E3C0"/>' +
    '<path d="M0 0h400v46H0z" fill="' + C.madder + '"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<path d="M' + (i * 40) + ' 46q20 22 40 0" fill="' + (i % 2 ? C.madder : '#fff') + '"/>'; }).join('') +
    '<rect x="20" y="88" width="110" height="64" rx="8" fill="#fff" opacity=".7"/><path d="M34 108h80M34 122h60M34 136h70" stroke="' + C.madder + '" stroke-width="5" stroke-linecap="round" opacity=".6"/>' +
    '<rect x="270" y="80" width="110" height="72" rx="8" fill="#fff" opacity=".7"/><path d="M284 100h80M284 114h50M284 128h70" stroke="' + C.leaf + '" stroke-width="5" stroke-linecap="round" opacity=".6"/>' +
    '<path d="M0 180h400v120H0z" fill="#D9B98A"/><path d="M0 180h400" stroke="#B58F5C" stroke-width="4"/>' +
    // ナシレマ
    '<ellipse cx="80" cy="222" rx="58" ry="22" fill="#3E8C47"/><path d="M62 220q0-24 20-24t20 24z" fill="#fff"/><circle cx="110" cy="214" r="9" fill="#D7442A"/><ellipse cx="54" cy="226" rx="9" ry="5" fill="#F5C542"/><circle cx="96" cy="232" r="4" fill="#8A5A2B"/>' +
    // 麺
    '<path d="M150 206h80q0 34-40 34t-40-34z" fill="#fff" stroke="#E3CFAB" stroke-width="2"/><ellipse cx="190" cy="206" rx="40" ry="10" fill="#E8913A"/><path d="M164 206q6-5 12 0t12 0 12 0 12 0" stroke="#F5D78E" stroke-width="3" fill="none"/><path d="M210 190l16-30M216 192l18-26" stroke="#8A5A2B" stroke-width="3" stroke-linecap="round"/>' +
    // ロティとカレー
    '<ellipse cx="300" cy="226" rx="52" ry="20" fill="#fff" stroke="#E3CFAB" stroke-width="2"/><path d="M262 224q10-18 40-16t34 14q-10 14-40 12t-34-10z" fill="#E9C27A"/><path d="M272 222q20-8 50-2" stroke="#C99A4A" stroke-width="2" fill="none"/><ellipse cx="340" cy="210" rx="16" ry="8" fill="#D9822B"/>' +
    // テタリック
    '<path d="M362 180h28l-4 46h-20z" fill="#fff" opacity=".85"/><path d="M364 194h24l-3 32h-18z" fill="#C98A4A"/><path d="M363 186h26v8h-26z" fill="#FFF3DE"/>', '#F7E3C0');

  // ---------- 民族と暮らし ----------
  A['p-malay'] = svg('<rect width="400" height="300" fill="#DCE9F2"/><circle cx="70" cy="60" r="22" fill="#FFE08A"/>' + tree(345, 232, 1.2) + tree(40, 236, .9) +
    '<rect y="232" width="400" height="68" fill="#B9C98A"/>' + stiltHouse(200, 232, .95) +
    person(118, 292, .55, { kind: 'kurung', top: '#3F8C8C', tudung: '#E7B3C3', skin: SKIN[0], flower: '#FFF3C9' }) +
    person(290, 294, .58, { kind: 'melayu', top: '#FFF3DE', acc: '#7A2E1E', songkok: true, skin: SKIN[1] }), '#DCE9F2');
  A['p-chinese'] = svg('<rect width="400" height="300" fill="#FBE7D4"/>' + shophouse(20, 250, 180, 220, '#F3D9A6', '#2F7D4F') + shophouse(200, 250, 180, 220, '#F0C8B8', '#1E3557') +
    lantern(70, 70, 14) + lantern(150, 70, 14) + lantern(250, 70, 14) + lantern(330, 70, 14) +
    '<rect x="96" y="132" width="16" height="70" fill="#C8243A"/><rect x="288" y="132" width="16" height="70" fill="#C8243A"/><path d="M100 142h8M100 156h8M100 170h8M100 184h8M292 142h8M292 156h8M292 170h8M292 184h8" stroke="' + C.gold + '" stroke-width="3"/>' +
    '<rect y="250" width="400" height="50" fill="#C9B08A"/>' +
    '<circle cx="60" cy="264" r="12" fill="#F28C28"/><circle cx="82" cy="266" r="12" fill="#F28C28"/><circle cx="71" cy="252" r="12" fill="#F28C28"/><path d="M71 242l4-6" stroke="' + C.leaf + '" stroke-width="3"/>' +
    person(200, 294, .58, { kind: 'cheongsam', top: '#C8243A', acc: C.gold, bun: true, skin: SKIN[0] }) +
    person(300, 294, .5, { kind: 'casual', top: '#C8243A', bottom: '#2B2B2B', skin: SKIN[0] }), '#FBE7D4');
  A['p-indian'] = svg('<rect width="400" height="300" fill="#FBEBD3"/>' +
    '<rect x="110" y="40" width="180" height="210" fill="#E8B25A"/><rect x="140" y="70" width="120" height="180" rx="6" fill="#7A3B1A"/><path d="M200 70v180" stroke="#5E2A10" stroke-width="3"/>' +
    '<circle cx="190" cy="160" r="4" fill="' + C.gold + '"/><circle cx="210" cy="160" r="4" fill="' + C.gold + '"/>' +
    '<path d="M110 46h180" stroke="#2F7D4F" stroke-width="5"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return '<path d="M' + (118 + i * 20) + ' 46q4 18 0 26q-4-8 0-26z" fill="' + (i % 2 ? '#3F7D5A' : '#7FB069') + '"/><circle cx="' + (128 + i * 20) + '" cy="50" r="4" fill="' + (i % 2 ? '#F28C28' : '#F5C542') + '"/>'; }).join('') +
    '<rect y="250" width="400" height="50" fill="#D9B98A"/>' +
    // コーラム
    '<g transform="translate(200 274)"><ellipse rx="70" ry="18" fill="#fff" opacity=".9"/><ellipse rx="52" ry="12" fill="none" stroke="#E05A7A" stroke-width="3"/><ellipse rx="34" ry="8" fill="none" stroke="#F5C542" stroke-width="3"/><ellipse rx="16" ry="4" fill="#5D7FC9"/>' +
    [0, 60, 120, 180, 240, 300].map(function (a) { var r = a * Math.PI / 180; return '<circle cx="' + (Math.cos(r) * 62).toFixed(1) + '" cy="' + (Math.sin(r) * 15).toFixed(1) + '" r="3" fill="#2F7D4F"/>'; }).join('') + '</g>' +
    diya(60, 250) + diya(90, 250) + diya(310, 250) + diya(340, 250) +
    person(62, 240, .48, { kind: 'saree', top: '#2F7D4F', bottom: '#C8243A', acc: '#C8243A', long: true, skin: SKIN[3], flowerHair: '#fff' }), '#FBEBD3');
  A['p-nyonya'] = svg('<rect width="400" height="300" fill="#E9F0E4"/>' +
    '<rect x="0" y="0" width="400" height="200" fill="#CFE3D9"/>' + diamonds('#2F7D4F', .18) +
    '<rect x="40" y="40" width="80" height="110" rx="6" fill="#A3322A"/><rect x="50" y="50" width="60" height="90" rx="4" fill="none" stroke="' + C.gold + '" stroke-width="3"/><path d="M80 60q-16 20 0 40q16 20 0 40" stroke="' + C.gold + '" stroke-width="3" fill="none"/>' +
    '<rect y="200" width="400" height="100" fill="#F3E6CF"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<rect x="' + (i * 40) + '" y="' + (200 + (i % 2) * 50) + '" width="40" height="50" fill="#7FB0A8" opacity=".35"/>'; }).join('') +
    // テーブルと器
    '<rect x="150" y="170" width="220" height="16" fill="#5E2A10"/><path d="M160 186v70M360 186v70" stroke="#5E2A10" stroke-width="10"/><path d="M160 200h200" stroke="' + C.gold + '" stroke-width="3"/>' +
    '<g transform="translate(200 170)"><path d="M-20 0q-6-30 6-36h28q12 6 6 36z" fill="#F2A7C0"/><path d="M-14-36q14-14 28 0z" fill="#F2A7C0"/><circle cx="0" cy="-46" r="5" fill="' + C.gold + '"/><path d="M-16-18h32" stroke="#3F8C8C" stroke-width="5"/><circle cx="0" cy="-18" r="6" fill="#F5C542"/></g>' +
    '<g transform="translate(270 170)"><path d="M-16 0q-4-24 4-28h24q8 4 4 28z" fill="#7FC4B8"/><path d="M-10-28q10-10 20 0z" fill="#7FC4B8"/><path d="M-12-12h24" stroke="#E05A7A" stroke-width="4"/></g>' +
    '<g transform="translate(330 170)"><ellipse cx="0" cy="-6" rx="20" ry="7" fill="#F5C542"/><ellipse cx="0" cy="-8" rx="14" ry="4" fill="#E05A7A"/></g>' +
    person(80, 294, .6, { kind: 'kebaya', top: '#FFF8F0', bottom: '#3F8C8C', acc: '#F5C542', flower: '#E05A7A', bun: true, skin: SKIN[0] }), '#E9F0E4');
  A['p-borneo'] = svg('<rect width="400" height="300" fill="#DDEBE0"/>' + tree(30, 200, 1.1) + tree(380, 196, 1) +
    '<path d="M0 260q100-14 200 0t200 0v40H0z" fill="#6FA8C9"/>' + longhouse(36, 214, 7, .72) +
    '<rect x="20" y="214" width="360" height="14" fill="' + C.wood + '"/>' +
    person(120, 292, .5, { kind: 'borneo', top: '#1E1A1A', headband: true, skin: SKIN[2] }) +
    person(200, 292, .5, { kind: 'borneo', top: '#1E1A1A', skin: SKIN[2], bun: true, flowerHair: '#E8C547' }) +
    person(280, 292, .5, { kind: 'borneo', top: '#3A1E1E', headband: true, skin: SKIN[3] }), '#DDEBE0');
  A['p-asli'] = svg('<rect width="400" height="300" fill="#E4EED8"/>' +
    [20, 44, 340, 366].map(function (bx) { return '<path d="M' + bx + ' 300V40" stroke="#8DB04E" stroke-width="10"/><path d="M' + bx + ' 80h0M' + bx + ' 140h0M' + bx + ' 200h0" stroke="#5E7F2E" stroke-width="12" stroke-linecap="round"/><path d="M' + bx + ' 60q20-10 34-4M' + bx + ' 120q-20-10-34-4" stroke="#5E7F2E" stroke-width="5" fill="none" stroke-linecap="round"/>'; }).join('') +
    '<rect y="220" width="400" height="80" fill="#C9B08A"/>' +
    // 編んだマット
    '<g transform="translate(90 196)"><rect width="150" height="80" fill="#D9B46A"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<path d="M' + (i * 15 + 7) + ' 0v80" stroke="#A8823A" stroke-width="7" stroke-dasharray="10 10" stroke-dashoffset="' + (i % 2 ? 10 : 0) + '"/>'; }).join('') + '<path d="M0 40h150" stroke="#7A3B1A" stroke-width="5"/></g>' +
    // かご
    '<g transform="translate(290 250)"><path d="M-34-60h68l-10 60h-48z" fill="#C99A4A"/>' + [0, 1, 2, 3, 4].map(function (i) { return '<path d="M-32 ' + (-52 + i * 12) + 'h64" stroke="#8A5A2B" stroke-width="4"/>'; }).join('') + [-20, -6, 8, 22].map(function (x) { return '<path d="M' + x + ' -60l-2 60" stroke="#8A5A2B" stroke-width="2"/>'; }).join('') + '<path d="M-30-60q30-40 60 0" stroke="#8A5A2B" stroke-width="5" fill="none"/></g>' +
    '<g transform="translate(70 272)"><ellipse rx="34" ry="12" fill="#B88A44"/><ellipse rx="24" ry="7" fill="#8A5A2B"/></g>', '#E4EED8');

  // ---------- 住まい ----------
  A.h0 = svg('<rect width="400" height="300" fill="#DCE9F2"/><circle cx="330" cy="54" r="20" fill="#FFE08A"/>' + tree(60, 240, 1.1) + tree(350, 244, .9) +
    '<rect y="240" width="400" height="60" fill="#B9C98A"/>' + stiltHouse(200, 240, 1.05), '#DCE9F2');
  A.h1 = svg('<rect width="400" height="300" fill="#E8EEF2"/>' +
    shophouse(0, 260, 100, 200, '#E9C77A', '#3F7D5A') + shophouse(100, 260, 100, 210, '#F3D0C4', '#1E3557') + shophouse(200, 260, 100, 196, '#CFE1D3', '#A3322A') + shophouse(300, 260, 100, 206, '#BFD4EA', '#8A5A2B') +
    '<rect y="260" width="400" height="40" fill="#B5A58A"/><path d="M0 262h400" stroke="#8E7E62" stroke-width="3"/>' +
    lantern(150, 120, 8) + lantern(250, 120, 8), '#E8EEF2');
  A.h2 = svg('<rect width="400" height="300" fill="#DDEBE0"/>' + tree(20, 190, 1) + tree(385, 186, .9) + bush(70, 196, 30) + bush(330, 198, 34) +
    longhouse(36, 200, 7, .72) + '<path d="M0 220q100-10 200 0t200 0v80H0z" fill="#6FA8C9"/><path d="M40 250q30-6 60 0M240 270q30-6 60 0" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/>' +
    '<path d="M150 262q40 12 80 0l-6 8h-68z" fill="' + C.woodD + '"/>', '#DDEBE0');

  // ---------- 衣装・工芸 ----------
  function stage(bg, fig) {
    return svg('<rect width="400" height="300" fill="' + bg + '"/>' + diamonds('#fff', .25) + '<ellipse cx="200" cy="282" rx="90" ry="12" fill="rgba(0,0,0,.12)"/>' + fig, bg);
  }
  A['g-Baju Kurung'] = stage('#F6DDE3', person(200, 284, 1.45, { kind: 'kurung', top: '#E77FA0', tudung: '#8E3A6E', skin: SKIN[0], flower: '#FFF3C9' }));
  A['g-Baju Melayu'] = stage('#DCEBE0', person(200, 284, 1.45, { kind: 'melayu', top: '#2F7D4F', acc: '#6B1E2A', songkok: true, skin: SKIN[1] }));
  A['g-Kebaya Nyonya'] = stage('#E3F0EC', person(200, 284, 1.45, { kind: 'kebaya', top: '#FFFBF4', bottom: '#2F6F8F', acc: '#F5C542', flower: '#E05A7A', bun: true, skin: SKIN[0] }));
  A['g-Cheongsam'] = stage('#FBE3D8', person(200, 284, 1.45, { kind: 'cheongsam', top: '#C8243A', acc: C.gold, bun: true, skin: SKIN[0] }));
  A['g-Saree'] = stage('#F5E6F2', person(200, 284, 1.45, { kind: 'saree', top: '#2A4670', bottom: '#C8243A', acc: '#E8913A', long: true, skin: SKIN[3], flowerHair: '#fff' }));
  A['g-Pakaian Tradisional'] = stage('#E8E2D6', person(200, 284, 1.45, { kind: 'borneo', top: '#1E1A1A', headband: true, skin: SKIN[2] }));

  var batikFlowers = '';
  [[60, 60], [170, 50], [100, 140], [210, 150], [50, 200], [170, 220]].forEach(function (p, i) {
    batikFlowers += '<g transform="translate(' + p[0] + ' ' + p[1] + ')">' + [0, 72, 144, 216, 288].map(function (r) { return '<ellipse cx="0" cy="-14" rx="8" ry="14" fill="' + (i % 2 ? '#E8913A' : '#C8243A') + '" transform="rotate(' + r + ')"/>'; }).join('') + '<circle r="6" fill="#F5C542"/><circle r="6" fill="none" stroke="#1E3557" stroke-width="2"/></g>' +
      '<path d="M' + (p[0] + 16) + ' ' + (p[1] + 14) + 'q20 10 30 30" stroke="#2F7D4F" stroke-width="4" fill="none"/><ellipse cx="' + (p[0] + 36) + '" cy="' + (p[1] + 30) + '" rx="10" ry="5" fill="#3F7D5A" transform="rotate(40 ' + (p[0] + 36) + ' ' + (p[1] + 30) + ')"/>';
  });
  A['g-Batik'] = svg(clothPanel(40, 20, 260, 260, '#F5E6C8', batikFlowers + '<rect width="260" height="260" rx="4" fill="none" stroke="#1E3557" stroke-width="6"/>') +
    '<g transform="translate(330 170) rotate(30)"><rect x="-4" y="-80" width="8" height="70" rx="4" fill="#8A5A2B"/><path d="M-10-10h20l-4 18h-12z" fill="#C0C8CC"/><path d="M0 8v12" stroke="#5E3B1C" stroke-width="3"/></g>' +
    '<path d="M300 250q20-10 40 0" stroke="#5E3B1C" stroke-width="3" fill="none" stroke-dasharray="4 4"/>', '#EADCC4');

  var songket = '';
  for (var sy = 0; sy < 6; sy++) for (var sx = 0; sx < 7; sx++) {
    var cx = 20 + sx * 40 + (sy % 2) * 20, cy = 24 + sy * 40;
    songket += '<path d="M' + cx + ' ' + (cy - 14) + 'l14 14-14 14-14-14z" fill="none" stroke="#F2D592" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#F2D592"/>';
  }
  A['g-Songket'] = svg('<rect width="400" height="300" fill="#3A1E2E"/>' +
    '<path d="M30 20h20v280H30zM350 20h20v280h-20z" fill="#8A5A2B"/><path d="M20 30h360" stroke="#5E3B1C" stroke-width="10"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(function (i) { return '<path d="M' + (66 + i * 18) + ' 34v40" stroke="#F2D592" stroke-width="1.2" opacity=".6"/>'; }).join('') +
    clothPanel(60, 70, 280, 230, '#7A1E3A', songket + '<path d="M0 200h280" stroke="#F2D592" stroke-width="8"/><path d="M0 214h280" stroke="#F2D592" stroke-width="2"/>'), '#3A1E2E');

  var pua = '';
  for (var py = 0; py < 5; py++) for (var px = 0; px < 5; px++) {
    var x0 = 30 + px * 52, y0 = 30 + py * 52;
    pua += '<path d="M' + x0 + ' ' + (y0 + 22) + 'l22-22 22 22-22 22z" fill="none" stroke="#F3E2C8" stroke-width="4"/><path d="M' + (x0 + 22) + ' ' + (y0 + 8) + 'v28M' + (x0 + 8) + ' ' + (y0 + 22) + 'h28" stroke="#1E1A1A" stroke-width="3"/>' +
      '<path d="M' + (x0 + 22) + ' ' + (y0 + 8) + 'q8 0 8 8M' + (x0 + 22) + ' ' + (y0 + 36) + 'q-8 0-8-8" stroke="#F3E2C8" stroke-width="2.4" fill="none"/>';
  }
  A['g-Pua Kumbu'] = svg('<rect width="400" height="300" fill="#E9DCC6"/>' + clothPanel(60, 10, 290, 280, '#8E3A22', pua + '<rect width="290" height="280" fill="none" stroke="#1E1A1A" stroke-width="8"/>') +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { return '<path d="M' + (66 + i * 24) + ' 290v8" stroke="#8E3A22" stroke-width="3"/>'; }).join(''), '#E9DCC6');

  A['g-Wau'] = svg('<rect width="400" height="300" fill="#BFDDF2"/><circle cx="70" cy="60" r="24" fill="#FFF1B8"/>' +
    '<path d="M20 240q40-20 80-6M260 250q40-20 100-4" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity=".7"/>' +
    '<g transform="translate(210 140)">' +
    '<path d="M0-110v200" stroke="#8A5A2B" stroke-width="3"/>' +
    '<path d="M0-96q-90-10-110 20q50-6 110 10q60-16 110-10q-20-30-110-20z" fill="#C8243A"/>' +
    '<path d="M0-60q-40 0-60 30q30-6 60 10q30-16 60-10q-20-30-60-30z" fill="#F5C542"/>' +
    '<path d="M0 0q-70-4-96 40q30 10 50-6q20 30 46 30q26 0 46-30q20 16 50 6q-26-44-96-40z" fill="#2F7D4F"/>' +
    '<path d="M-80 34q40-24 80-24t80 24" stroke="#F5C542" stroke-width="3" fill="none"/>' +
    '<circle cx="0" cy="-70" r="8" fill="#1E3557"/><circle cx="0" cy="24" r="10" fill="#F5C542"/>' +
    '<path d="M-110-76q-14-6-20 6M110-76q14-6 20 6" stroke="#1E3557" stroke-width="3" fill="none"/></g>' +
    '<path d="M210 230q-60 30-150 70" stroke="#5E3B1C" stroke-width="1.5" fill="none"/>', '#BFDDF2');

  var hammer = '';
  for (var hi = 0; hi < 18; hi++) hammer += '<circle cx="' + (-24 + (hi % 6) * 10) + '" cy="' + (-60 + Math.floor(hi / 6) * 18) + '" r="3" fill="#fff" opacity=".35"/>';
  A['g-Pewter'] = svg('<rect width="400" height="300" fill="#E4E2DD"/><rect y="220" width="400" height="80" fill="#8A6A4A"/><path d="M0 222h400" stroke="#6B4E33" stroke-width="3"/>' +
    '<g transform="translate(150 232)"><path d="M-34-110h68l-4 110h-60z" fill="#B9BEC2"/><path d="M-34-110h68" stroke="#8E959A" stroke-width="6"/><path d="M34-90q30 0 30 30t-34 30" stroke="#A8AEB3" stroke-width="10" fill="none"/>' + hammer + '<path d="M-20-110v110" stroke="#fff" stroke-width="5" opacity=".35"/></g>' +
    '<g transform="translate(262 232)"><path d="M-24-60h48l-6 60h-36z" fill="#C4C9CC"/><path d="M-24-60h48" stroke="#8E959A" stroke-width="5"/><path d="M-12-60v60" stroke="#fff" stroke-width="4" opacity=".35"/></g>' +
    '<g transform="translate(330 232)"><ellipse cx="0" cy="-8" rx="34" ry="8" fill="#B0B6BA"/><ellipse cx="0" cy="-10" rx="24" ry="4" fill="#D4D8DB"/></g>', '#E4E2DD');

  A['g-Manik Nyonya'] = svg('<rect width="400" height="300" fill="#F6E7EC"/>' + diamonds('#E05A7A', .15) +
    '<g transform="translate(200 170)"><path d="M-140 40q0-40 40-50l120-14q60 0 100 30q10 30-20 40l-200 14q-40 0-40-20z" fill="#F0C9A0"/>' +
    '<path d="M-60 26q-10-60 60-76q80-14 120 36q-50 30-180 40z" fill="#1E3557"/>' +
    (function () {
      var b = '';
      [[0, -14, '#E05A7A'], [44, -6, '#F5C542'], [-30, 8, '#7FC4B8']].forEach(function (f) {
        b += [0, 60, 120, 180, 240, 300].map(function (r) { var rr = r * Math.PI / 180; return '<circle cx="' + (f[0] + Math.cos(rr) * 10).toFixed(1) + '" cy="' + (f[1] + Math.sin(rr) * 10).toFixed(1) + '" r="4" fill="' + f[2] + '"/>'; }).join('') + '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="4" fill="#fff"/>';
      });
      for (var i = 0; i < 14; i++) b += '<circle cx="' + (-50 + i * 12) + '" cy="' + (24 - Math.abs(i - 7) * 1.5) + '" r="2.6" fill="#F5C542"/>';
      return b;
    })() + '</g>', '#F6E7EC');

  window.CULTURE_ART = A;
})();
