/* キャンパス・マレーシア：オリジナルのイラスト（実在の建物・校章は描いていません） */
(function () {
  const W = 400, H = 250;
  const ACC = ['#E8772E', '#2A9D8F', '#D64550', '#F2B134', '#6C5CE7', '#3A86C8', '#C2569B', '#5BAA47'];
  const SKIN = ['#F3C9A0', '#D9A47A', '#B9805A', '#8D5A3B'];

  const svg = (body) =>
    `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="presentation" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

  function sky(top, bottom, id) {
    return `<defs><linearGradient id="sk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#sk${id})"/>`;
  }
  const cloud = (x, y, s) =>
    `<g fill="#fff" opacity=".9" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="26" ry="11"/><ellipse cx="18" cy="-7" rx="16" ry="12"/><ellipse cx="-14" cy="-4" rx="13" ry="9"/></g>`;
  const sun = (x, y) => `<circle cx="${x}" cy="${y}" r="16" fill="#FFD36B"/><circle cx="${x}" cy="${y}" r="24" fill="#FFD36B" opacity=".25"/>`;

  function palm(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M0 0 C 2 -20, -2 -40, 4 -60" stroke="#8A5A33" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g fill="#2F8F4E"><path d="M4 -60 C -10 -70, -26 -66, -34 -54 C -20 -60, -8 -58, 4 -60Z"/><path d="M4 -60 C 18 -72, 34 -68, 40 -56 C 26 -62, 14 -60, 4 -60Z"/>
      <path d="M4 -60 C -4 -78, -20 -82, -28 -78 C -14 -74, -4 -68, 4 -60Z"/><path d="M4 -60 C 12 -80, 28 -84, 34 -78 C 20 -74, 10 -68, 4 -60Z"/></g></g>`;
  }
  function roundTree(x, y, s, c) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-22" width="6" height="22" fill="#7A4E2D"/>
      <circle cx="0" cy="-34" r="20" fill="${c || '#3E9B57'}"/><circle cx="-12" cy="-26" r="12" fill="${c || '#3E9B57'}"/><circle cx="12" cy="-26" r="12" fill="${c || '#3E9B57'}"/>
      <circle cx="-6" cy="-40" r="7" fill="#fff" opacity=".15"/></g>`;
  }

  /* ---- 背景（エリア別） ---- */
  function backdrop(area, i) {
    const id = 'b' + i;
    switch (area) {
      case 'kl':
        return sky('#8FD0F2', '#DFF3FB', id) + sun(330, 44) + cloud(90, 50, 1) + cloud(250, 34, .7) +
          `<g fill="#A9C4DA">
            <rect x="20" y="88" width="26" height="80"/><rect x="52" y="70" width="20" height="98"/><rect x="78" y="100" width="30" height="68"/>
            <rect x="290" y="82" width="24" height="86"/><rect x="318" y="60" width="18" height="108"/><path d="M327 60 l0 -16" stroke="#A9C4DA" stroke-width="3"/>
            <rect x="342" y="96" width="34" height="72"/><rect x="380" y="110" width="20" height="58"/></g>
          <g fill="#C5D8E8"><rect x="0" y="120" width="400" height="48"/></g>`;
      case 'north':
        return sky('#7FC8EE', '#E4F5FC', id) + sun(70, 46) + cloud(300, 44, .9) +
          `<path d="M0 132 C 60 92, 130 96, 190 128 L190 170 L0 170Z" fill="#7DB98A"/>
           <path d="M150 140 C 230 110, 320 118, 400 140 L400 170 L150 170Z" fill="#94C9A0"/>
           <rect x="0" y="150" width="400" height="22" fill="#5DB3D9"/><path d="M20 158 h24 M120 162 h30 M260 157 h22 M340 163 h26" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
      case 'south':
        return sky('#F7C995', '#FCEBD3', id) + sun(320, 70) + cloud(100, 46, .8) +
          `<rect x="0" y="136" width="400" height="34" fill="#6FB7D6"/>
           <path d="M30 146 h28 M150 152 h34 M280 144 h22" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>
           <path d="M250 140 l18 -10 l18 10 Z" fill="#fff"/><rect x="266" y="122" width="2" height="12" fill="#5A6B7B"/>
           <g fill="#B8C9D6" opacity=".8"><rect x="350" y="112" width="12" height="26"/><rect x="366" y="102" width="10" height="36"/><rect x="380" y="118" width="14" height="20"/></g>`;
      case 'borneo':
        return sky('#9AD8E8', '#E9F8F4', id) + cloud(80, 40, .9) + cloud(320, 56, .6) +
          `<path d="M120 150 L170 96 L182 108 L196 78 L208 92 L220 70 L236 98 L250 90 L300 150Z" fill="#6E8FA6"/>
           <path d="M196 78 L208 92 L220 70 L228 86 L214 88 L206 100Z" fill="#fff" opacity=".7"/>
           <path d="M0 150 C 40 124, 80 130, 120 142 C 170 126, 220 132, 260 144 C 310 126, 360 130, 400 146 L400 172 L0 172Z" fill="#2F7D4A"/>
           <g fill="#3F9A5A">${[20, 60, 100, 300, 340, 380].map((x, k) => `<circle cx="${x}" cy="${150 - (k % 2) * 6}" r="${14 + (k % 3) * 3}"/>`).join('')}</g>`;
      default: /* selangor（郊外） */
        return sky('#94D6F0', '#E6F7FB', id) + sun(64, 42) + cloud(240, 42, 1) + cloud(360, 70, .6) +
          `<path d="M0 140 C 70 110, 150 118, 220 138 C 280 116, 350 112, 400 132 L400 172 L0 172Z" fill="#8CC79A"/>
           <path d="M0 156 C 90 140, 200 146, 400 152 L400 172 L0 172Z" fill="#74B784"/>`;
    }
  }

  /* ---- 建物（種類別） ---- */
  function windows(x, y, cols, rows, w, h, gx, gy, c) {
    let s = '';
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++)
      s += `<rect x="${x + k * (w + gx)}" y="${y + r * (h + gy)}" width="${w}" height="${h}" rx="1.5" fill="${c}"/>`;
    return s;
  }

  function publicBuilding(acc, v) {
    const wall = '#FBF4E6', trim = '#E3D3B4';
    if (v === 0) { /* 中央にドームのある本館 */
      return `<rect x="90" y="120" width="220" height="62" fill="${wall}"/><rect x="90" y="116" width="220" height="8" fill="${trim}"/>
        <rect x="165" y="96" width="70" height="86" fill="${wall}"/><rect x="161" y="92" width="78" height="8" fill="${trim}"/>
        <path d="M172 92 C 172 58, 228 58, 228 92Z" fill="${acc}"/><rect x="198" y="48" width="4" height="14" fill="${acc}"/><circle cx="200" cy="46" r="4" fill="#F2C14E"/>
        ${windows(102, 132, 5, 2, 9, 14, 8, 10, '#8EC3E6')}${windows(248, 132, 3, 2, 9, 14, 8, 10, '#8EC3E6')}
        <path d="M184 182 v-30 a16 16 0 0 1 32 0 v30Z" fill="#6B4A2F"/>
        ${[172, 190, 210, 228].map((x) => `<rect x="${x - 2}" y="104" width="4" height="40" fill="${trim}"/>`).join('')}`;
    }
    if (v === 1) { /* 反り屋根（マレー風）の講堂 */
      return `<rect x="96" y="124" width="208" height="58" fill="${wall}"/>
        <path d="M84 126 L120 92 L200 80 L280 92 L316 126Z" fill="${acc}"/>
        <path d="M84 126 C 76 116, 74 108, 78 100 M316 126 C 324 116, 326 108, 322 100" stroke="${acc}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M150 90 L200 58 L250 90Z" fill="${acc}" opacity=".85"/><path d="M150 90 C 144 80, 144 74, 148 66 M250 90 C 256 80, 256 74, 252 66" stroke="${acc}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M120 106 h160" stroke="#fff" stroke-width="2" opacity=".5"/>
        ${windows(108, 136, 4, 2, 12, 14, 10, 10, '#8EC3E6')}${windows(226, 136, 3, 2, 12, 14, 10, 10, '#8EC3E6')}
        <rect x="186" y="146" width="28" height="36" rx="3" fill="#6B4A2F"/>`;
    }
    /* 時計塔のある学舎 */
    return `<rect x="70" y="122" width="260" height="60" fill="${wall}"/><rect x="70" y="118" width="260" height="7" fill="${trim}"/>
      <rect x="182" y="66" width="36" height="116" fill="${wall}"/><path d="M178 70 L200 44 L222 70Z" fill="${acc}"/>
      <circle cx="200" cy="88" r="11" fill="#fff" stroke="${acc}" stroke-width="3"/><path d="M200 88 v-7 M200 88 h5" stroke="#18202B" stroke-width="2" stroke-linecap="round"/>
      ${windows(82, 134, 5, 2, 10, 13, 10, 10, '#8EC3E6')}${windows(236, 134, 4, 2, 10, 13, 10, 10, '#8EC3E6')}
      <rect x="189" y="150" width="22" height="32" rx="2" fill="#6B4A2F"/>`;
  }

  function privateBuilding(acc, v) {
    const glass = '#BFE3F5', frame = '#6E8AA3';
    const a = `<rect x="110" y="64" width="76" height="118" rx="4" fill="${glass}"/>${windows(116, 70, 4, 7, 14, 11, 4, 5, '#9DD0EC')}
      <rect x="110" y="64" width="76" height="6" fill="${frame}"/>`;
    const b = v % 2 === 0
      ? `<path d="M196 182 V96 C 240 84, 280 92, 300 110 V182Z" fill="#E8F1F8"/>
         ${windows(204, 106, 4, 5, 16, 10, 6, 6, '#9DD0EC')}<path d="M196 96 C 240 84, 280 92, 300 110" stroke="${acc}" stroke-width="6" fill="none"/>`
      : `<rect x="196" y="90" width="104" height="92" rx="4" fill="#E8F1F8"/>${windows(204, 98, 5, 5, 14, 10, 6, 6, '#9DD0EC')}
         <rect x="196" y="86" width="104" height="8" rx="2" fill="${acc}"/>`;
    return `<rect x="90" y="148" width="230" height="34" fill="#F4F6F9"/>${a}${b}
      <rect x="110" y="120" width="8" height="62" fill="${acc}" opacity=".9"/>
      <rect x="150" y="158" width="60" height="24" fill="#9DD0EC" stroke="${frame}" stroke-width="2"/><path d="M180 158 v24" stroke="${frame}" stroke-width="2"/>
      <path d="M140 156 h80" stroke="${acc}" stroke-width="4" stroke-linecap="round"/>`;
  }

  function branchBuilding(acc, v) {
    const brick = v % 2 ? '#B85C38' : '#C96B43', stone = '#F1E3CF';
    return `<rect x="80" y="112" width="240" height="70" fill="${brick}"/>
      <path d="M80 112 h240" stroke="${stone}" stroke-width="5"/>
      ${[0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M${96 + k * 32} 128 v18 a6 6 0 0 1 12 0 v-18 a6 6 0 0 0 -12 0Z" fill="#9FD3EC" stroke="${stone}" stroke-width="2"/>`).join('')}
      ${[0, 1, 2, 3, 4, 5, 6].map((k) => `<rect x="${96 + k * 32}" y="156" width="12" height="14" fill="#9FD3EC" stroke="${stone}" stroke-width="2"/>`).join('')}
      <path d="M160 112 L200 80 L240 112Z" fill="${brick}" stroke="${stone}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="200" cy="100" r="7" fill="${stone}"/>
      <rect x="186" y="150" width="28" height="32" rx="2" fill="#5A3A24"/><path d="M186 150 a14 14 0 0 1 28 0" fill="${stone}"/>
      <rect x="300" y="70" width="28" height="112" fill="${brick}"/><path d="M296 72 L314 48 L332 72Z" fill="${acc}"/>
      <circle cx="314" cy="90" r="8" fill="${stone}"/><path d="M314 90 v-5 M314 90 h4" stroke="#18202B" stroke-width="1.6"/>`;
  }

  /* ---- 学生 ---- */
  function student(x, y, s, k) {
    const skin = SKIN[k % SKIN.length], top = ACC[(k * 3 + 1) % ACC.length], hair = k % 3 === 1 ? '#5B3A22' : '#2B2320';
    const tudung = k % 4 === 2;
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-7" y="-6" width="5" height="18" rx="2" fill="#2F3E55"/><rect x="2" y="-6" width="5" height="18" rx="2" fill="#2F3E55"/>
      <path d="M-11 -30 Q0 -36 11 -30 L9 -4 L-9 -4Z" fill="${top}"/>
      <rect x="6" y="-28" width="9" height="13" rx="2" fill="#5C6B7E"/>
      ${tudung ? `<path d="M-10 -38 a10 11 0 0 1 20 0 v8 l-10 4 l-10 -4Z" fill="${ACC[(k + 5) % ACC.length]}"/><circle cx="0" cy="-40" r="7" fill="${skin}"/>`
        : `<circle cx="0" cy="-40" r="8" fill="${skin}"/><path d="M-8 -42 a8 8 0 0 1 16 0 q-8 -4 -16 0Z" fill="${hair}"/>`}
    </g>`;
  }

  function ground(i) {
    return `<rect x="0" y="178" width="${W}" height="${H - 178}" fill="#7CC47F"/>
      <path d="M0 190 C 120 182, 280 196, 400 186" stroke="#6AB46E" stroke-width="3" fill="none"/>
      <path d="M170 ${H} L190 182 L210 182 L250 ${H}Z" fill="#EADFC8"/>
      ${i % 2 ? '' : `<g fill="#F2C14E">${[40, 70, 330, 360].map((x) => `<circle cx="${x}" cy="${222 + (x % 3) * 4}" r="3"/>`).join('')}</g>`}`;
  }

  function campus(u, i) {
    const acc = ACC[i % ACC.length];
    const area = (u.areas && u.areas[0]) || 'selangor';
    const v = i % 3;
    const bld = u.type === 'private' ? privateBuilding(acc, v) : u.type === 'branch' ? branchBuilding(acc, v) : publicBuilding(acc, v);
    const trees = area === 'borneo' || area === 'south' || area === 'north'
      ? palm(46, 186, 1.1) + palm(360, 188, .95)
      : roundTree(44, 186, 1.1) + roundTree(362, 188, 1);
    return svg(backdrop(area, i) + bld + ground(i) + trees +
      student(150, 218, 1, i) + student(176, 222, 1, i + 1) + student(282, 228, 1.05, i + 2));
  }

  function hero() {
    return svg(sky('#8FD3F2', '#E8F8FC', 'h') + sun(340, 46) + cloud(80, 44, 1.1) + cloud(230, 30, .7) +
      `<path d="M0 132 C 80 104, 170 112, 240 130 C 300 112, 360 108, 400 122 L400 180 L0 180Z" fill="#9AD0A6"/>` +
      publicBuilding("#1B6B4F", 0) +
      ground(0) + palm(40, 190, 1.15) + roundTree(370, 188, 1.05, '#4BA865') +
      `<g transform="translate(60 0)">` + student(40, 214, 1.1, 0) + `</g>` +
      student(140, 222, 1.15, 1) + student(166, 226, 1.15, 2) + student(262, 230, 1.2, 3) + student(292, 226, 1.15, 5) +
      `<g transform="translate(320 120) rotate(-12)"><path d="M0 0 L22 -8 L44 0 L22 8Z" fill="#1B3A6B"/><path d="M22 8 v8" stroke="#1B3A6B" stroke-width="2"/><path d="M44 0 v12" stroke="#F2C14E" stroke-width="2"/><circle cx="44" cy="13" r="2.5" fill="#F2C14E"/></g>`);
  }

  window.UNI_ART = { campus, hero };
})();
