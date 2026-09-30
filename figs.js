/* ══════════════════════════════════════════════════════════════
   신재생에너지 마스터 — 그림 모음 (그림21 · 2026-09-30)
   공용 그리기 도우미 links/fig.js 를 쓴다. index.html(📚 개념)과 lesson.js(수업 슬라이드)가 함께 부른다.

   한 칸의 모양
     키: { cap:'캡션 한 줄', cards:['단원번호|섹션 제목'…], draw:function(){ … } }
       cards — concept_book.js 의 섹션 제목 앞에 단원 번호(gi)를 붙인 것. 제목이 같은 섹션이 두 곳이라
               (「점검의 종류와 주기」) 번호로 가른다. 그 섹션 카드 제목 아래에 그림이 붙는다.
     순서 = 한 섹션에 그림이 여럿이면 이 파일에 적힌 순서대로 나온다.

   ⚠️ 이 파일은 평문으로 커밋된다 — 교재 문장·문항·스캔 그림을 담지 않는다(lesson.js 와 같은 원칙).
      그림은 전부 직접 그렸고, 이름표와 수치는 개념 카드에 적힌 값만 쓴다.
      카드에 없는 모양(곡선의 생김새 등)은 개념만 그리고 수치를 붙이지 않는다.

   정답 이름표(ans:true) — 🙈 빈칸으로 가리기를 켜면 개념 화면이 labels:false 로 그려 ? 로 가린다.
   ══════════════════════════════════════════════════════════════ */
var FIGS = (function () {
  var F = window.FIG;
  if (!F) return {};
  var C = F.C;
  var t = F.t, box = F.box, line = F.line, arrow = F.arrow, callout = F.callout, path = F.path, poly = F.poly;

  /* ── 작은 도우미 ─────────────────────────────── */
  function r1(v) { return Math.round(v * 10) / 10; }
  function dot(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 3) + '" fill="' + (c || C.ink) + '"/>'; }
  function ell(cx, cy, rx, ry, o) {
    o = o || {};
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + (o.fill || 'none') +
      '" stroke="' + (o.c || C.ink) + '" stroke-width="' + (o.w || 1.6) + '"' +
      (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>';
  }
  function d(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + r1(p[0]) + ',' + r1(p[1]); }).join(' '); }
  /* 파형 — kind: sine | abs(전파정류) | ripple(평활) | flat */
  function wave(x0, y0, w, amp, cyc, kind) {
    var p = [], k = 60;
    for (var i = 0; i <= k; i++) {
      var x = x0 + w * i / k, a = 2 * Math.PI * cyc * i / k, y;
      if (kind === 'abs') y = y0 - amp * Math.abs(Math.sin(a));
      else if (kind === 'ripple') y = y0 - amp * (0.82 + 0.18 * Math.abs(Math.cos(a)));
      else if (kind === 'flat') y = y0 - amp * 0.82;
      else y = y0 - amp * Math.sin(a);
      p.push([x, y]);
    }
    return d(p);
  }
  /* 저항(지그재그) — 가로(x1→x2, y) */
  function resH(x1, x2, y, o) {
    o = o || {};
    var m = (x1 + x2) / 2, L = o.len || 40, a = m - L / 2, s = L / 6, h = 7, p = [[x1, y], [a, y]];
    for (var i = 0; i < 6; i++) p.push([a + s * (i + 0.5), y + (i % 2 ? h : -h)]);
    p.push([a + L, y], [x2, y]);
    return poly(p, { c: o.c, w: o.w || 1.8 });
  }
  function resV(x, y1, y2, o) {
    o = o || {};
    var m = (y1 + y2) / 2, L = o.len || 40, a = m - L / 2, s = L / 6, h = 7, p = [[x, y1], [x, a]];
    for (var i = 0; i < 6; i++) p.push([x + (i % 2 ? h : -h), a + s * (i + 0.5)]);
    p.push([x, a + L], [x, y2]);
    return poly(p, { c: o.c, w: o.w || 1.8 });
  }
  /* 전지 — 세로로 놓인 극판(긴 쪽이 +). 가로 도선 가운데(x,y)에 끼운다 */
  function batH(x, y, o) {
    o = o || {};
    var flip = o.flip ? -1 : 1;
    return line(x - 5 * flip, y - 16, x - 5 * flip, y + 16, { w: 2.4 }) + line(x + 5 * flip, y - 9, x + 5 * flip, y + 9, { w: 4 }) +
      (o.pm === false ? '' : t(x - 14 * flip, y - 22, '+', { a: 'm', size: 15, b: 1, halo: false }) + t(x + 14 * flip, y - 22, '−', { a: 'm', size: 15, b: 1, halo: false }));
  }
  function batV(x, y, o) {
    o = o || {};
    var f = o.flip ? -1 : 1;
    return line(x - 16, y - 5 * f, x + 16, y - 5 * f, { w: 2.4 }) + line(x - 9, y + 5 * f, x + 9, y + 5 * f, { w: 4 }) +
      (o.pm === false ? '' : t(x + 24, y - 8, '+', { size: 15, b: 1, halo: false }) + t(x + 24, y + 10, '−', { size: 15, b: 1, halo: false }));
  }
  function meter(cx, cy, s, o) {
    o = o || {};
    return F.circle(cx, cy, 15, { fill: o.fill || '#fff', c: o.c || C.ink, w: 1.8 }) +
      t(cx, cy + 1, s, { a: 'm', b: 1, size: 16, c: o.c || C.ink, halo: false });
  }
  function lamp(cx, cy, o) {
    o = o || {};
    var r = 13, k = r * 0.7;
    return F.circle(cx, cy, r, { fill: o.fill || C.yellowL, w: 1.8 }) +
      line(cx - k, cy - k, cx + k, cy + k, { w: 1.4 }) + line(cx - k, cy + k, cx + k, cy - k, { w: 1.4 });
  }
  /* 다이오드 기호 — 가로, 화살 끝(x2 쪽)이 음극 */
  function diodeH(x1, x2, y, o) {
    o = o || {};
    var m = (x1 + x2) / 2, s = o.s || 11, c = o.c || C.ink;
    return line(x1, y, m - s, y, { c: c, w: 1.8 }) + line(m + s, y, x2, y, { c: c, w: 1.8 }) +
      poly([[m - s, y - s], [m - s, y + s], [m + s, y]], { close: 1, fill: o.fill || c, c: c, w: 1.4 }) +
      line(m + s, y - s, m + s, y + s, { c: c, w: 2.4 });
  }
  function diodeV(x, y1, y2, o) { /* 위(y1) → 아래(y2) 방향 */
    o = o || {};
    var m = (y1 + y2) / 2, s = o.s || 11, c = o.c || C.ink;
    return line(x, y1, x, m - s, { c: c, w: 1.8 }) + line(x, m + s, x, y2, { c: c, w: 1.8 }) +
      poly([[x - s, m - s], [x + s, m - s], [x, m + s]], { close: 1, fill: o.fill || c, c: c, w: 1.4 }) +
      line(x - s, m + s, x + s, m + s, { c: c, w: 2.4 });
  }
  function diodeU(x, yTop, yBot, o) { /* 아래(yBot) → 위(yTop) 방향 */
    o = o || {};
    var m = (yTop + yBot) / 2, s = o.s || 9, c = o.c || C.ink;
    return line(x, yBot, x, m + s, { c: c, w: 1.6 }) + line(x, m - s, x, yTop, { c: c, w: 1.6 }) +
      poly([[x - s, m + s], [x + s, m + s], [x, m - s]], { close: 1, fill: o.fill || c, c: c, w: 1.2 }) +
      line(x - s, m - s, x + s, m - s, { c: c, w: 2.2 });
  }
  function xfmr(cx, cy, k, o) { /* 변압기 — 코일 두 개, k = 크기 배율 */
    o = o || {};
    var g = '', r = 5 * k, n = 3;
    for (var i = 0; i < n; i++) {
      g += F.path('M' + r1(cx - 3 * k) + ',' + r1(cy - n * r + i * 2 * r) + ' a' + r + ',' + r + ' 0 0,0 0,' + 2 * r, { w: 1.6, c: o.c });
      g += F.path('M' + r1(cx + 3 * k) + ',' + r1(cy - n * r + i * 2 * r) + ' a' + r + ',' + r + ' 0 0,1 0,' + 2 * r, { w: 1.6, c: o.c });
    }
    return g;
  }
  function earthSym(x, y, o) { /* 접지 기호 — (x,y) 가 선 끝 */
    o = o || {};
    var c = o.c || C.ink;
    return line(x, y, x, y + 8, { c: c, w: 1.6 }) + line(x - 12, y + 8, x + 12, y + 8, { c: c, w: 2 }) +
      line(x - 8, y + 13, x + 8, y + 13, { c: c, w: 2 }) + line(x - 4, y + 18, x + 4, y + 18, { c: c, w: 2 });
  }
  function bolt(x, y, s) { /* 번개 — 위 끝 (x,y) */
    s = s || 1;
    return poly([[x, y], [x - 16 * s, y + 40 * s], [x - 4 * s, y + 40 * s], [x - 14 * s, y + 78 * s], [x + 14 * s, y + 30 * s], [x + 2 * s, y + 30 * s], [x + 12 * s, y]],
      { close: 1, fill: C.yellowL, c: C.orange, w: 1.8 });
  }
  function sun(cx, cy, r) {
    var s = F.circle(cx, cy, r, { fill: C.orangeL, c: C.orange, w: 1.8 });
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      s += line(cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5), cx + Math.cos(a) * (r + 12), cy + Math.sin(a) * (r + 12), { c: C.orange, w: 2 });
    }
    return s;
  }
  function elec(x, y, o) { o = o || {}; return F.circle(x, y, o.r || 9, { fill: C.blueL, c: C.blue, w: 1.4 }) + t(x, y, '−', { a: 'm', size: 15, b: 1, c: C.blue, halo: false }); }
  function hole(x, y, o) { o = o || {}; return F.circle(x, y, o.r || 9, { fill: '#fff', c: C.red, w: 1.6 }) + t(x, y + 1, '+', { a: 'm', size: 15, b: 1, c: C.red, halo: false }); }
  function gen(cx, cy, r) { return F.circle(cx, cy, r || 16, { fill: '#fff', w: 1.8 }) + t(cx, cy + 1, 'G', { a: 'm', b: 1, size: 16, halo: false }); }
  function divider(x, y1, y2) { return line(x, y1, x, y2, { c: C.grayM, w: 1.4, dash: '6 5' }); }
  function hdiv(y, x1, x2) { return line(x1, y, x2, y, { c: C.grayM, w: 1.4, dash: '6 5' }); }
  /* 모듈 한 장 — 셀 격자 */
  function panel(x, y, w, h, cols, rows, o) {
    o = o || {};
    var s = box(x, y, w, h, { fill: o.fill || '#1e3a8a', c: o.c || C.ink, r: 3, w: 1.6 });
    for (var i = 1; i < cols; i++) s += line(x + w * i / cols, y + 1, x + w * i / cols, y + h - 1, { c: '#93c5fd', w: 0.8 });
    for (var j = 1; j < rows; j++) s += line(x + 1, y + h * j / rows, x + w - 1, y + h * j / rows, { c: '#93c5fd', w: 0.8 });
    return s;
  }
  /* 가로 흐름 상자 한 줄 (그림 속 작은 단계 띠) */
  function steps(x, y, w, h, gap, labels, o) {
    o = o || {};
    var s = '';
    for (var i = 0; i < labels.length; i++) {
      var xx = x + i * (w + gap), hi = o.hi === i;
      s += box(xx, y, w, h, { fill: hi ? C.orangeL : C.grayL, c: hi ? C.orange : C.line, w: 1.4, r: 7 });
      s += t(xx + w / 2, y + h / 2, labels[i], { a: 'm', size: o.size || 14, b: 1, halo: false, ans: o.ans === true || o.ans === i, c: hi ? C.orange : C.ink });
      if (i < labels.length - 1) s += arrow(xx + w + 2, y + h / 2, xx + w + gap - 2, y + h / 2, { w: 1.4, head: 8 });
    }
    return s;
  }

  return {

  /* ═══════════ 01 신재생에너지의 개요 ═══════════ */

  pvcell: { cards: ['0|태양광발전의 원리'],
    cap: '태양전지 — 빛을 받으면 전자는 N형으로, 정공은 P형으로 갈라져 바깥 회로로 전류가 흐른다',
    draw: function () {
      var s = '', x0 = 44, x1 = 300;
      /* 빛 */
      s += sun(62, 40, 15);
      s += arrow(92, 50, 128, 82, { c: C.orange, w: 2 }) + arrow(150, 34, 176, 80, { c: C.orange, w: 2 }) + arrow(214, 34, 234, 80, { c: C.orange, w: 2 });
      s += t(250, 30, '빛', { b: 1, c: C.orange });
      /* 층 */
      s += box(x0, 96, x1 - x0, 30, { fill: C.blueL, c: C.blue, r: 2, w: 1.4 });
      s += box(x0, 126, x1 - x0, 84, { fill: C.redL, c: C.red, r: 2, w: 1.4 });
      for (var i = 0; i < 5; i++) s += box(x0 + 18 + i * 52, 89, 14, 7, { fill: C.ink, c: C.ink, r: 1, w: 1 });
      s += box(x0, 210, x1 - x0, 9, { fill: C.grayM, c: C.ink, r: 2, w: 1.2 });
      s += t(x0 + 10, 111, 'N형', { b: 1, c: C.blue, halo: false });
      s += t(x0 + 10, 196, 'P형', { b: 1, c: C.red, halo: false });
      s += callout(x1 - 30, 126, 322, 176, 'PN 접합', { ans: 1 });
      /* 전자·정공 한 쌍이 갈라진다 */
      [[140, 170], [220, 176]].forEach(function (p) {
        s += arrow(p[0], p[1] - 12, p[0], 112, { c: C.blue, w: 1.8, head: 9 }) + elec(p[0], p[1] - 12);
        s += arrow(p[0] + 20, p[1] - 4, p[0] + 20, 200, { c: C.red, w: 1.8, head: 9 }) + hole(p[0] + 20, p[1] - 4);
      });
      /* 바깥 회로 */
      s += F.poly([[x1 - 18, 89], [x1 - 18, 70], [446, 70], [446, 132]], { w: 1.8 });
      s += lamp(446, 146) + F.poly([[446, 159], [446, 226], [x1 - 18, 226], [x1 - 18, 219]], { w: 1.8 });
      s += arrow(350, 70, 400, 70, { c: C.green, w: 2.4 }) + t(428, 146, '부하', { a: 'e', b: 1 });
      s += t(375, 56, '전류', { a: 'm', size: 14, c: C.green, b: 1 });
      /* 발전 순서 */
      s += steps(16, 248, 100, 34, 16, ['① 광흡수', '② 전하생성', '③ 전하분리', '④ 전하수집'], { ans: true, size: 14 });
      return F.svg(480, 296, s);
    } },

  windparts: { cards: ['0|풍력발전'],
    cap: '풍력발전기 — 회전날개가 받은 힘을 증속기가 빠르게 바꿔 발전기를 돌린다',
    draw: function () {
      var s = '', X = 50;
      /* 바람 */
      for (var i = 0; i < 3; i++) s += arrow(14, 110 + i * 30, 64, 110 + i * 30, { c: C.sub, w: 1.8, head: 9 });
      s += t(38, 92, '바람', { a: 'm', size: 14, c: C.sub, b: 1 });
      /* 타워 */
      s += poly([[276 + X, 132], [292 + X, 132], [300 + X, 276], [268 + X, 276]], { close: 1, fill: C.grayL, w: 1.6 });
      /* 나셀 */
      s += box(170 + X, 72, 236, 60, { fill: '#fff', r: 14, w: 2 });
      /* 날개 */
      s += poly([[132 + X, 100], [118 + X, 18], [134 + X, 12], [146 + X, 94]], { close: 1, fill: C.blueL, c: C.blue, w: 1.6 });
      s += poly([[132 + X, 108], [118 + X, 196], [134 + X, 202], [146 + X, 114]], { close: 1, fill: C.blueL, c: C.blue, w: 1.6 });
      s += F.circle(146 + X, 104, 15, { fill: C.blue, c: C.blue });
      s += line(160 + X, 104, 214 + X, 104, { w: 4, c: C.ink });
      s += box(214 + X, 84, 72, 40, { fill: C.orangeL, c: C.orange, label: '증속기', size: 15 });
      s += line(286 + X, 104, 306 + X, 104, { w: 3 });
      s += box(306 + X, 84, 84, 40, { fill: C.greenL, c: C.green, label: '발전기', size: 15 });
      s += callout(174, 24, 132, 20, '회전날개', { a: 'e', b: 1 });
      s += callout(196, 118, 110, 236, '회전자 (날개 + 허브 + 축)', { a: 'm' });
      /* yaw — 타워 위에서 방향을 튼다 */
      s += ell(334, 150, 40, 9, { c: C.purple, w: 1.8, dash: '5 4' });
      s += arrow(368, 155, 380, 150, { c: C.purple, w: 1.8, head: 9 });
      s += t(388, 172, 'yaw\n방향 맞춤', { size: 14, c: C.purple, b: 1 });
      /* pitch — 날개 각도 */
      s += F.path('M160,58 C144,62 144,76 162,80', { c: C.purple, w: 1.8 }) + arrow(158, 79, 166, 80, { c: C.purple, w: 1.8, head: 9 });
      s += t(16, 56, 'pitch\n날개 경사각', { size: 14, c: C.purple, b: 1 });
      return F.svg(480, 290, s);
    } },

  windcurve: { cards: ['0|풍력발전'],
    cap: '풍속과 출력 — 3m/s 부터 발전, 13~15m/s 가 최적, 25m/s 이상이면 멈춘다 (곡선 모양은 개념)',
    draw: function () {
      var s = '', ox = 56, oy = 226, W = 390, H = 150, vmax = 30;
      function X(v) { return ox + W * v / vmax; }
      s += box(X(13), oy - H - 6, X(15) - X(13), H + 6, { fill: C.greenL, c: C.greenL, r: 0, w: 0 });
      s += arrow(ox, oy, ox + W + 12, oy, { w: 1.6, head: 9 }) + arrow(ox, oy, ox, oy - H - 28, { w: 1.6, head: 9 });
      s += t(ox + W + 8, oy - 14, '풍속 (m/s)', { a: 'e', size: 14, c: C.sub });
      s += t(ox - 8, oy - H - 26, '출력', { a: 'e', size: 14, c: C.sub });
      var p = [[ox, oy], [X(3), oy]];
      for (var v = 3; v <= 13; v += 0.5) p.push([X(v), oy - H * Math.pow((v - 3) / 10, 2.2)]);
      p.push([X(25), oy - H], [X(25), oy], [X(29), oy]);
      s += poly(p, { c: C.blue, w: 3 });
      [[3, '3', C.ink], [13, '13', C.green], [15, '15', C.green], [25, '25', C.red]].forEach(function (a) {
        s += line(X(a[0]), oy, X(a[0]), oy + 6, { w: 1.4 }) + t(X(a[0]), oy + 18, a[1], { a: 'm', size: 14, b: 1, c: a[2], ans: a[0] === 25 });
      });
      s += callout(X(3), oy - 2, X(3) + 6, oy - 58, '발전 시작 3', { a: 's', size: 14, ans: 1 });
      s += t((X(13) + X(15)) / 2, oy - H - 18, '최적', { a: 'm', size: 15, b: 1, c: C.green });
      s += callout(X(25), oy - H + 30, X(25) + 12, oy - H + 60, '정지', { a: 's', c: C.red, tc: C.red, b: 1 });
      s += t(ox + 12, 30, '효율 — 이론 최대 59.3 % · 실제 20~40 %', { size: 14, b: 1, ans: 1 });
      return F.svg(480, 262, s);
    } },

  hydro: { cards: ['0|수력발전'],
    cap: '수력발전 — 유효낙차 H 에서 유량 Q 가 수차를 돌린다. 출력 P = 9.8·Q·H·η (kW)',
    draw: function () {
      var s = '';
      /* 저수지 */
      s += poly([[16, 60], [150, 60], [150, 230], [16, 230]], { close: 1, fill: C.blueL, c: C.blueL, w: 1 });
      s += line(16, 60, 150, 60, { c: C.blue, w: 2 });
      s += t(70, 100, '저수지', { a: 'm', b: 1, c: C.blue, halo: false });
      /* 댐 */
      s += poly([[150, 40], [176, 40], [214, 230], [150, 230]], { close: 1, fill: C.grayM, w: 1.8 });
      /* 수압관 */
      s += F.path('M140,196 L220,196 L330,196', { c: C.blue, w: 12 }) + F.path('M140,196 L330,196', { c: C.blueL, w: 7 });
      s += arrow(236, 196, 290, 196, { c: C.blue, w: 2.4, head: 10 });
      s += t(262, 178, '유량 Q', { a: 'm', b: 1, c: C.blue });
      /* 수차 · 발전기 */
      s += F.circle(346, 196, 18, { fill: '#fff', w: 2 }) + line(334, 184, 358, 208, { w: 1.6 }) + line(334, 208, 358, 184, { w: 1.6 });
      s += line(346, 178, 346, 150, { w: 3 }) + gen(346, 132, 17);
      s += t(378, 200, '수차', { b: 1 }) + t(372, 132, '발전기', { b: 1 });
      /* 방수로 */
      s += poly([[364, 214], [464, 214], [464, 230], [364, 230]], { close: 1, fill: C.blueL, c: C.blueL, w: 1 });
      s += line(364, 214, 464, 214, { c: C.blue, w: 2 });
      /* 낙차 */
      s += line(16, 60, 440, 60, { c: C.sub, w: 1, dash: '4 4' }) + line(420, 214, 460, 214, { c: C.sub, w: 1 });
      s += arrow(440, 62, 440, 212, { c: C.red, w: 1.6, both: true, head: 9 });
      s += t(432, 110, '유효낙차 H', { a: 'e', b: 1, c: C.red });
      s += t(240, 258, 'P = 9.8 · Q · H · ηt · ηG  (kW)', { a: 'm', size: 16, b: 1 });
      return F.svg(480, 280, s);
    } },

  fuelcell: { cards: ['0|연료전지'],
    cap: '연료전지 한 장 — 수소와 산소가 만나 물이 되면서 전기와 열이 나온다 (이산화탄소는 없다 · 수소이온형 기준)',
    draw: function () {
      var s = '';
      s += box(120, 70, 42, 150, { fill: C.blueL, c: C.blue, r: 3 });
      s += box(162, 70, 58, 150, { fill: C.grayL, c: C.line, r: 0, w: 1.2 });
      s += box(220, 70, 42, 150, { fill: C.redL, c: C.red, r: 3 });
      s += t(141, 236, '연료극', { a: 'm', b: 1, size: 14, c: C.blue });
      s += t(191, 236, '전해질', { a: 'm', b: 1, size: 14, c: C.sub });
      s += t(241, 236, '공기극', { a: 'm', b: 1, size: 14, c: C.red });
      /* 들어가는 것 */
      s += arrow(26, 110, 116, 110, { c: C.blue, w: 2.4 }) + t(24, 92, '수소 H₂', { b: 1, c: C.blue });
      s += arrow(454, 110, 266, 110, { c: C.red, w: 2.4 }) + t(456, 92, '산소(공기) O₂', { a: 'e', b: 1, c: C.red });
      /* 수소이온 */
      for (var i = 0; i < 3; i++) s += arrow(168, 130 + i * 24, 214, 130 + i * 24, { c: C.purple, w: 1.6, head: 8 });
      s += t(191, 204, 'H⁺', { a: 'm', size: 15, b: 1, c: C.purple });
      /* 나오는 것 */
      s += arrow(266, 188, 360, 188, { c: C.sub, w: 2.2 }) + t(366, 188, '물 H₂O', { b: 1 });
      s += F.path('M300,160 q6,-8 0,-16 q-6,-8 0,-16', { c: C.orange, w: 2 }) + F.path('M316,160 q6,-8 0,-16 q-6,-8 0,-16', { c: C.orange, w: 2 });
      s += t(330, 142, '열', { b: 1, c: C.orange });
      /* 바깥 회로 */
      s += F.poly([[141, 70], [141, 36], [178, 36]], { w: 1.8 }) + lamp(191, 36) + F.poly([[204, 36], [241, 36], [241, 70]], { w: 1.8 });
      s += arrow(150, 22, 180, 22, { c: C.green, w: 2, head: 9 }) + t(118, 22, '전자', { a: 'e', size: 14, c: C.green, b: 1 });
      s += t(214, 16, '전기', { size: 15, b: 1, c: C.green });
      s += t(240, 266, 'H₂ + ½O₂ → H₂O + 전기 + 열', { a: 'm', size: 16, b: 1 });
      return F.svg(480, 284, s);
    } },

  fcsys: { cards: ['0|연료전지'],
    cap: '연료전지 발전 — 개질기가 수소를 만들고, 단위전지를 직렬로 쌓은 스택이 직류를 낸다',
    draw: function () {
      var s = '';
      s += t(16, 34, '천연가스 · 메탄올 · 석유', { size: 14, c: C.sub, b: 1 });
      s += arrow(60, 48, 60, 80, { w: 1.8 });
      s += box(16, 82, 88, 56, { fill: C.orangeL, c: C.orange, label: '개질기', size: 16 });
      s += arrow(106, 110, 150, 110, { c: C.blue, w: 2 }) + t(128, 94, 'H₂', { a: 'm', size: 15, b: 1, c: C.blue });
      /* 스택 */
      for (var i = 0; i < 7; i++) s += box(154 + i * 12, 78, 10, 64, { fill: i % 2 ? C.blueL : '#fff', c: C.blue, r: 1, w: 1.2 });
      s += box(150, 72, 92, 76, { fill: 'none', c: C.ink, r: 6, w: 2 });
      s += t(196, 164, '스택 (직렬로 쌓음)', { a: 'm', size: 14, b: 1 });
      s += arrow(244, 110, 296, 110, { w: 2 }) + t(270, 94, '직류', { a: 'm', size: 14, b: 1, c: C.sub });
      s += box(298, 82, 92, 56, { fill: C.greenL, c: C.green, label: '전력변환기', size: 15 });
      s += arrow(392, 110, 440, 110, { w: 2 }) + t(416, 94, '교류', { a: 'm', size: 14, b: 1, c: C.sub });
      s += lamp(452, 110);
      s += box(150, 196, 240, 36, { fill: C.grayL, c: C.line, label: '주변보조기기 BOP — 펌프 · blower · 센서', size: 14, b: 0 });
      s += line(196, 196, 196, 178, { c: C.line, w: 1.4, dash: '4 3' }) + line(344, 196, 344, 140, { c: C.line, w: 1.4, dash: '4 3' });
      return F.svg(480, 250, s);
    } },

  igcc: { cards: ['0|수소에너지 · 석탄가스화 · 바이오'],
    cap: '석탄가스화 복합발전(IGCC) — 가스로 가스터빈을 한 번, 배기열로 증기터빈을 또 한 번 돌린다',
    draw: function () {
      var s = '';
      s += t(18, 30, '석탄', { b: 1 });
      s += arrow(36, 44, 36, 70, { w: 1.8 });
      s += box(14, 72, 60, 96, { fill: C.grayL, r: 20, label: '가스화', size: 15 });
      s += t(44, 186, '고온·고압', { a: 'm', size: 13, c: C.sub });
      s += arrow(76, 100, 118, 100, { w: 2 }) + box(120, 80, 58, 40, { fill: '#fff', label: '정제', size: 15 });
      s += arrow(180, 100, 212, 100, { c: C.blue, w: 2 });
      /* 가스터빈 */
      s += poly([[214, 80], [262, 70], [262, 130], [214, 120]], { close: 1, fill: C.blueL, c: C.blue, w: 1.8 });
      s += line(262, 100, 282, 100, { w: 3 }) + gen(298, 100, 16);
      s += t(238, 52, '① 가스터빈', { a: 'm', b: 1, c: C.blue });
      /* 배기가스 → 보일러 */
      s += F.route([[238, 124], [238, 176], [214, 176]], { c: C.orange, w: 2 });
      s += t(232, 146, '배기가스 열', { a: 'e', size: 13, c: C.orange, b: 1 });
      s += box(120, 156, 92, 46, { fill: C.orangeL, c: C.orange, label: '보일러', size: 15 });
      s += F.route([[166, 204], [166, 232], [348, 232], [348, 212]], { c: C.sub, w: 2 });
      s += t(248, 222, '증기', { a: 'm', size: 14, b: 1, c: C.sub });
      /* 증기터빈 */
      s += poly([[330, 150], [378, 140], [378, 210], [330, 200]], { close: 1, fill: C.greenL, c: C.green, w: 1.8 });
      s += line(378, 176, 398, 176, { w: 3 }) + gen(414, 176, 16);
      s += t(470, 126, '② 증기터빈', { a: 'e', b: 1, c: C.green });
      s += t(320, 100, '전기', { size: 14, b: 1 }) + t(414, 208, '전기', { a: 'm', size: 14, b: 1 });
      return F.svg(480, 250, s);
    } },

  oceangeo: { cards: ['0|지열 · 해양 · 태양열'],
    cap: '온도차 — 바다는 표층과 심층의 온도차(17℃)를, 땅속은 깊어질수록 오르는 온도를 쓴다',
    draw: function () {
      var s = '';
      s += t(120, 28, '해양 온도차발전', { a: 'm', b: 1, size: 17 });
      s += box(20, 48, 200, 40, { fill: C.orangeL, c: C.orangeL, r: 0, w: 0 });
      s += box(20, 88, 200, 150, { fill: C.blueL, c: C.blueL, r: 0, w: 0 });
      s += line(20, 48, 220, 48, { c: C.blue, w: 2 });
      s += t(30, 68, '표층 25~30℃', { b: 1, c: C.orange, halo: false });
      s += t(30, 214, '심층 500~1,000m', { size: 14, c: C.blue, halo: false, b: 1 });
      s += t(30, 232, '5~7℃', { size: 14, c: C.blue, halo: false, b: 1 });
      s += arrow(186, 70, 186, 218, { c: C.red, w: 1.8, both: true, head: 9 });
      s += t(176, 146, '온도차\n17℃', { a: 'e', b: 1, c: C.red, size: 15, ans: 1 });
      s += divider(240, 20, 250);
      s += t(360, 28, '지열', { a: 'm', b: 1, size: 17 });
      s += box(260, 48, 200, 190, { fill: '#f5ecdf', c: '#f5ecdf', r: 0, w: 0 });
      s += line(260, 48, 460, 48, { c: C.ink, w: 2 });
      [[0, '지표'], [1, '100 m'], [2, '200 m']].forEach(function (a) {
        var y = 58 + a[0] * 76;
        s += line(270, y, 290, y, { w: 1.4 }) + t(296, y, a[1], { size: 14, b: 1, halo: false });
      });
      s += arrow(420, 62, 420, 220, { c: C.red, w: 2.4 });
      s += t(412, 96, '+2.5℃', { a: 'e', b: 1, c: C.red, halo: false, ans: 1 });
      s += t(412, 172, '+2.5℃', { a: 'e', b: 1, c: C.red, halo: false });
      s += t(360, 246, '깊을수록 뜨겁다', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 262, s);
    } },

  plancycle: { cards: ['0|정책 · 계획 · 발전설비 비중'],
    cap: '「주기」와 「계획기간」 — 기본계획은 5년마다 새로 세우고 한 번에 10년 앞을 본다',
    draw: function () {
      var s = '', ox = 30, W = 420, Y = 16;
      function X(y) { return ox + W * y / Y; }
      for (var y = 0; y <= Y; y += 2) s += line(X(y), 236, X(y), 242, { w: 1.2 }) + t(X(y), 254, String(y), { a: 'm', size: 13, c: C.sub });
      s += line(ox, 236, ox + W, 236, { w: 1.4 }) + t(ox + W, 222, '년', { a: 'e', size: 13, c: C.sub });
      s += t(ox, 26, '신재생에너지 기본계획', { b: 1, c: C.blue });
      [0, 5, 10].forEach(function (a, i) {
        var yy = 44 + i * 22, w = Math.min(10, Y - a);
        s += box(X(a), yy, X(a + w) - X(a), 16, { fill: i ? '#fff' : C.blueL, c: C.blue, r: 4, w: 1.4, dash: i ? '4 3' : '' });
        s += F.circle(X(a), yy + 8, 5, { fill: C.blue, c: C.blue });
      });
      s += t(X(10) + 6, 52, '계획기간 10년 이상', { size: 14, b: 1, c: C.blue, ans: 1 });
      s += t(X(5) + 6, 118, '▲ 5년마다 새로 세운다', { size: 14, b: 1, c: C.blue });
      s += t(ox, 140, '전력수급기본계획', { b: 1, c: C.green });
      [0, 2, 4].forEach(function (a, i) {
        var yy = 156 + i * 20, w = Math.min(15, Y - a);
        s += box(X(a), yy, X(a + w) - X(a), 14, { fill: i ? '#fff' : C.greenL, c: C.green, r: 4, w: 1.4 });
        s += F.circle(X(a), yy + 7, 5, { fill: C.green, c: C.green });
      });
      s += t(X(15) - 4, 146, '15년 이상 · 2년마다', { a: 'e', size: 14, b: 1, c: C.green });
      return F.svg(480, 270, s);
    } },

  share: { cards: ['0|정책 · 계획 · 발전설비 비중'],
    cap: '발전 설비용량 비중 — LNG > 석탄 > 신재생에너지 > 원자력 > 기타',
    draw: function () {
      var s = '', rows = [['LNG', 30], ['석탄', 28], ['신재생에너지', 22], ['원자력', 18], ['기타', 2]];
      rows.forEach(function (r, i) {
        var y = 30 + i * 40, hi = i === 2, w = r[1] * 9.5;
        s += t(130, y + 14, r[0], { a: 'e', b: 1, c: hi ? C.green : C.ink });
        s += box(140, y, w, 28, { fill: hi ? C.green : C.grayM, c: hi ? C.green : C.grayM, r: 4, w: 1 });
        s += t(146 + w, y + 14, r[1] + ' %', { b: 1, size: 15, c: hi ? C.green : C.ink });
      });
      return F.svg(480, 234, s);
    } },

  wire4r: { cards: ['0|전기의 기초 — 전하 · 전류 · 저항'],
    cap: '전선의 저항 R = ρ·l/A — 부피가 같은 채로 길이를 2배로 늘이면 단면적이 ½ 이 되어 저항은 4배',
    draw: function () {
      var s = '';
      function rod(x, y, L, r, fill, c) {
        return box(x, y - r, L, 2 * r, { fill: fill, c: c, r: 0, w: 1.6 }) + ell(x, y, r * 0.45, r, { fill: '#fff', c: c }) + ell(x + L, y, r * 0.45, r, { fill: fill, c: c });
      }
      s += t(20, 32, '처음', { b: 1, size: 15, c: C.sub });
      s += rod(80, 70, 170, 22, C.blueL, C.blue);
      s += F.dim(80, 70, 250, 70, '길이 l', { off: 36 });
      s += callout(80, 88, 34, 116, '단면적 A', { a: 's' });
      s += t(276, 70, '저항 R', { b: 1, c: C.blue, size: 17 });
      s += arrow(160, 118, 160, 142, { w: 1.8 }) + t(172, 130, '같은 부피로 잡아 늘이면', { size: 14, c: C.sub });
      s += t(20, 160, '나중', { b: 1, size: 15, c: C.sub });
      s += rod(40, 200, 340, 11, C.redL, C.red);
      s += F.dim(40, 200, 380, 200, '길이 2l', { off: 28 });
      s += callout(40, 208, 30, 236, '단면적 A/2', { a: 's' });
      s += t(396, 200, '4R', { b: 1, c: C.red, size: 20, ans: 1 });
      s += t(470, 32, 'R = ρ · l / A', { a: 'e', b: 1, size: 16 });
      return F.svg(480, 262, s);
    } },

  kirchhoff: { cards: ['0|옴의 법칙 · 키르히호프 · 합성저항'],
    cap: '키르히호프 — 한 점에 들어온 전류 = 나간 전류(KCL) · 한 바퀴의 기전력 = 전압강하의 합(KVL)',
    draw: function () {
      var s = '';
      s += t(116, 28, '제1법칙 (전류)', { a: 'm', b: 1, size: 16 });
      s += dot(116, 124, 6);
      s += arrow(30, 70, 110, 120, { c: C.blue, w: 2 }) + t(40, 64, 'I₁', { b: 1, c: C.blue });
      s += arrow(30, 184, 110, 130, { c: C.blue, w: 2 }) + t(40, 196, 'I₂', { b: 1, c: C.blue });
      s += arrow(122, 124, 206, 124, { c: C.red, w: 2 }) + t(190, 108, 'I₃', { b: 1, c: C.red });
      s += t(116, 230, 'I₁ + I₂ = I₃', { a: 'm', b: 1, size: 17 });
      s += divider(234, 20, 250);
      s += t(350, 22, '제2법칙 (전압)', { a: 'm', b: 1, size: 16 });
      s += F.poly([[270, 136], [270, 60], [430, 60], [430, 196], [270, 196], [270, 156]], { w: 1.8 });
      s += box(254, 128, 32, 36, { fill: '#fff', c: '#fff', w: 0, r: 0 }) + batV(270, 146, { pm: false });
      s += t(250, 146, 'E', { a: 'e', b: 1, size: 17 });
      s += box(320, 50, 64, 20, { fill: '#fff', c: '#fff', r: 0, w: 0 }) + resH(310, 390, 60);
      s += t(350, 42, 'V₁', { a: 'm', b: 1, c: C.red });
      s += box(420, 100, 20, 60, { fill: '#fff', c: '#fff', r: 0, w: 0 }) + resV(430, 100, 160);
      s += t(446, 130, 'V₂', { b: 1, c: C.red });
      s += F.path('M310,110 A40,40 0 1,1 320,160', { c: C.green, w: 1.8 }) + arrow(324, 162, 312, 156, { c: C.green, w: 1.8, head: 9 });
      s += t(350, 230, 'E = V₁ + V₂', { a: 'm', b: 1, size: 17 });
      return F.svg(480, 254, s);
    } },

  bridge: { cards: ['0|옴의 법칙 · 키르히호프 · 합성저항'],
    cap: '브리지 평형 — 마주 보는 변의 곱이 같으면(RP = QX) 가운데 검류계에 전류가 흐르지 않는다',
    draw: function () {
      var s = '', A = [120, 140], B = [240, 50], Cc = [360, 140], D = [240, 230];
      function arm(p, q, lab, lx, ly, col) {
        var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
        return line(p[0], p[1], q[0], q[1], { w: 1.8 }) +
          '<g transform="rotate(' + r1(ang) + ' ' + mx + ' ' + my + ')">' + box(mx - 24, my - 10, 48, 20, { fill: '#fff', c: col || C.ink, r: 2, w: 1.8 }) + '</g>' +
          t(lx, ly, lab, { a: 'm', b: 1, size: 18, c: col || C.ink });
      }
      s += arm(A, B, 'P', 160, 76, C.blue) + arm(B, Cc, 'Q', 320, 76, C.orange) + arm(A, D, 'X', 160, 206, C.orange) + arm(D, Cc, 'R', 320, 206, C.blue);
      s += line(B[0], B[1], B[0], 122, { w: 1.6 }) + line(B[0], 158, D[0], D[1], { w: 1.6 }) + meter(240, 140, 'G');
      s += t(262, 140, '전류 0', { b: 1, c: C.green, size: 15 });
      [A, B, Cc, D].forEach(function (p) { s += dot(p[0], p[1], 4); });
      s += F.poly([[A[0], A[1]], [40, 140], [40, 262], [440, 262], [440, 140], [Cc[0], Cc[1]]], { w: 1.6 });
      s += box(226, 246, 28, 32, { fill: '#fff', c: '#fff', r: 0, w: 0 }) + batH(240, 262, { pm: false });
      s += t(456, 30, 'R · P = Q · X', { a: 'e', b: 1, size: 17, ans: 1 });
      s += t(24, 30, '파랑끼리 · 주황끼리 곱', { size: 13, c: C.sub });
      return F.svg(480, 290, s);
    } },

  meters: { cards: ['0|옴의 법칙 · 키르히호프 · 합성저항'],
    cap: '전압계는 부하와 병렬, 전류계는 직렬 · 같은 저항 4개는 직렬 4R(최대) ↔ 병렬 R/4(최소)',
    draw: function () {
      var s = '';
      s += t(116, 26, '계기 연결', { a: 'm', b: 1, size: 16 });
      s += F.poly([[40, 150], [40, 60], [100, 60]], { w: 1.8 }) + meter(116, 60, 'A', { c: C.red, fill: C.redL });
      s += F.poly([[131, 60], [190, 60], [190, 100]], { w: 1.8 }) + resV(190, 100, 160) + F.poly([[190, 160], [190, 200], [40, 200], [40, 170]], { w: 1.8 });
      s += box(24, 148, 32, 26, { fill: '#fff', c: '#fff', r: 0, w: 0 }) + batV(40, 160, { pm: false });
      s += F.poly([[190, 90], [150, 90], [150, 116]], { c: C.blue, w: 1.6 }) + meter(150, 130, 'V', { c: C.blue, fill: C.blueL }) + F.poly([[150, 145], [150, 172], [190, 172]], { c: C.blue, w: 1.6 });
      s += t(80, 226, '전류계 — 직렬', { a: 'm', size: 14, b: 1, c: C.red, ans: 1 });
      s += t(80, 246, '전압계 — 병렬', { a: 'm', size: 14, b: 1, c: C.blue, ans: 1 });
      s += t(212, 130, '부하', { size: 14, b: 1 });
      s += divider(250, 20, 256);
      s += t(366, 26, '저항 4개', { a: 'm', b: 1, size: 16 });
      s += line(270, 64, 284, 64, { w: 1.6 });
      for (var i = 0; i < 4; i++) s += resH(284 + i * 40, 324 + i * 40, 64, { len: 28 });
      s += t(366, 92, '직렬 4R — 최대', { a: 'm', size: 14, b: 1 });
      [128, 150, 172, 194].forEach(function (y) { s += resH(310, 420, y, { len: 32 }); });
      s += line(310, 128, 310, 194, { w: 1.6 }) + line(420, 128, 420, 194, { w: 1.6 }) + line(280, 161, 310, 161, { w: 1.6 }) + line(420, 161, 450, 161, { w: 1.6 });
      s += t(366, 218, '병렬 R/4 — 최소', { a: 'm', size: 14, b: 1 });
      s += t(366, 244, '최대 ÷ 최소 = 16배', { a: 'm', size: 15, b: 1, c: C.orange, ans: 1 });
      return F.svg(480, 262, s);
    } },

  powertri: { cards: ['0|전력 · 전력량 · 3상'],
    cap: '전력 삼각형 — 피상전력(VA)이 빗변, 유효전력(W)이 밑변. 역률 cosθ = 유효 ÷ 피상',
    draw: function () {
      var s = '', O = [70, 200], P = [350, 200], Q = [350, 60];
      s += poly([O, P, Q], { close: 1, fill: C.grayL, w: 1.4 });
      s += line(O[0], O[1], P[0], P[1], { c: C.blue, w: 4 }) + line(P[0], P[1], Q[0], Q[1], { c: C.orange, w: 4 }) + line(O[0], O[1], Q[0], Q[1], { c: C.red, w: 4 });
      s += poly([[P[0] - 16, P[1]], [P[0] - 16, P[1] - 16], [P[0], P[1] - 16]], { w: 1.2 });
      s += F.path('M120,200 A50,50 0 0,0 116,182', { w: 1.6 }) + t(128, 186, 'θ', { b: 1, size: 17 });
      s += t(210, 224, '유효전력 P  [W]', { a: 'm', b: 1, c: C.blue });
      s += t(362, 130, '무효전력 Q\n[Var]', { b: 1, c: C.orange });
      s += t(170, 112, '피상전력 S  [VA]', { a: 'm', b: 1, c: C.red });
      s += t(240, 262, '역률 cosθ = P ÷ S', { a: 'm', b: 1, size: 17 });
      return F.svg(480, 286, s);
    } },

  yconn: { cards: ['0|전력 · 전력량 · 3상'],
    cap: 'Y 결선 — 선간전압은 상전압의 √3 배 (선간 380V 면 상전압 약 219V)',
    draw: function () {
      var s = '', N = [150, 150], R = 92, pts = [], names = ['a', 'b', 'c'];
      for (var i = 0; i < 3; i++) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / 3, x = N[0] + R * Math.cos(a), y = N[1] + R * Math.sin(a);
        pts.push([x, y]);
        var mx = N[0] + R * 0.55 * Math.cos(a), my = N[1] + R * 0.55 * Math.sin(a);
        s += line(N[0], N[1], x, y, { w: 1.8 });
        s += '<g transform="rotate(' + r1(a * 180 / Math.PI) + ' ' + r1(mx) + ' ' + r1(my) + ')">' +
          F.path('M' + r1(mx - 18) + ',' + r1(my) + ' c4,-10 8,-10 12,0 c4,-10 8,-10 12,0 c4,-10 8,-10 12,0', { w: 2, fill: '#fff' }) + '</g>';
        s += dot(x, y, 5) + t(x + (i === 0 ? 12 : (i === 1 ? 10 : -10)), y + (i === 0 ? 0 : 12), names[i], { a: i === 2 ? 'e' : 's', b: 1, size: 17 });
      }
      s += dot(N[0], N[1], 5) + t(N[0] - 14, N[1] + 2, 'N', { a: 'e', b: 1 });
      s += F.path('M' + N[0] + ',' + N[1] + ' L' + pts[0][0] + ',' + pts[0][1], { c: C.blue, w: 4, op: 0.55 });
      s += t(N[0] - 16, 96, '상전압 Vp', { a: 'e', b: 1, c: C.blue, size: 15 });
      s += F.path('M' + pts[0][0] + ',' + pts[0][1] + ' L' + pts[1][0] + ',' + pts[1][1], { c: C.red, w: 3, dash: '6 4' });
      s += t(236, 96, '선간전압 Vl', { b: 1, c: C.red, size: 15 });
      s += t(300, 170, 'Vl = √3 · Vp', { b: 1, size: 20, ans: 1 });
      s += t(300, 204, '380V ÷ √3 ≒ 219V', { size: 15, c: C.sub, b: 1 });
      return F.svg(480, 276, s);
    } },

  seebeck: { cards: ['0|전기 현상과 법칙'],
    cap: '제베크 효과(온도차 → 전류) ↔ 펠티에 효과(전류 → 한쪽은 흡열, 한쪽은 발열) — 방향이 반대다',
    draw: function () {
      var s = '';
      function loop(x) {
        return F.path('M' + (x + 20) + ',70 L' + (x + 180) + ',70', { c: C.blue, w: 5 }) +
          F.path('M' + (x + 20) + ',170 L' + (x + 180) + ',170', { c: C.orange, w: 5 }) +
          F.path('M' + (x + 20) + ',70 C' + (x - 4) + ',100 ' + (x - 4) + ',140 ' + (x + 20) + ',170', { c: C.orange, w: 5 }) +
          F.path('M' + (x + 180) + ',70 C' + (x + 204) + ',100 ' + (x + 204) + ',140 ' + (x + 180) + ',170', { c: C.orange, w: 5 });
      }
      s += t(120, 28, '제베크 효과', { a: 'm', b: 1, size: 17 });
      s += loop(20);
      s += F.circle(28, 120, 16, { fill: C.redL, c: C.red, label: '고온', size: 13, lc: C.red }) + F.circle(212, 120, 16, { fill: C.blueL, c: C.blue, label: '저온', size: 13, lc: C.blue });
      s += arrow(96, 70, 146, 70, { c: C.green, w: 2.4 });
      s += t(120, 200, '온도차 → 전류가 흐른다', { a: 'm', b: 1, size: 15, c: C.green });
      s += t(120, 104, '금속 A', { a: 'm', size: 13, c: C.blue, halo: false }) + t(120, 150, '금속 B', { a: 'm', size: 13, c: C.orange, halo: false });
      s += divider(240, 20, 240);
      s += t(360, 28, '펠티에 효과', { a: 'm', b: 1, size: 17 });
      s += loop(260);
      s += box(340, 156, 40, 28, { fill: '#fff', c: '#fff', r: 0, w: 0 }) + batH(360, 170, { pm: false });
      s += arrow(336, 70, 386, 70, { c: C.green, w: 2.4 });
      s += F.circle(268, 120, 16, { fill: C.blueL, c: C.blue, label: '흡열', size: 13, lc: C.blue }) + F.circle(452, 120, 16, { fill: C.redL, c: C.red, label: '발열', size: 13, lc: C.red });
      s += t(360, 214, '전류 → 열을 흡수·발생', { a: 'm', b: 1, size: 15, c: C.green });
      return F.svg(480, 236, s);
    } },

  doping: { cards: ['0|반도체와 다이오드', '1|반도체 — 도핑 · 억셉터 · 도너 · 공핍층'],
    cap: '도핑 — 실리콘(4가)에 5가를 넣으면 전자가 남아 N형, 3가를 넣으면 정공이 생겨 P형',
    draw: function () {
      var s = '';
      function lattice(ox, center, col, fill) {
        var g = '', sp = 58;
        for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
          var x = ox + j * sp, y = 60 + i * sp;
          if (j < 2) g += line(x + 16, y - 4, x + sp - 16, y - 4, { c: C.line, w: 1.4 }) + line(x + 16, y + 4, x + sp - 16, y + 4, { c: C.line, w: 1.4 });
          if (i < 2) g += line(x - 4, y + 16, x - 4, y + sp - 16, { c: C.line, w: 1.4 }) + line(x + 4, y + 16, x + 4, y + sp - 16, { c: C.line, w: 1.4 });
        }
        for (var i2 = 0; i2 < 3; i2++) for (var j2 = 0; j2 < 3; j2++) {
          var cx = ox + j2 * sp, cy = 60 + i2 * sp, mid = i2 === 1 && j2 === 1;
          g += F.circle(cx, cy, 16, { fill: mid ? fill : C.grayL, c: mid ? col : C.line, w: mid ? 2.2 : 1.4 }) +
            t(cx, cy + 1, mid ? center : 'Si', { a: 'm', size: mid ? 15 : 13, b: 1, c: mid ? col : C.sub, halo: false });
        }
        return g;
      }
      s += lattice(44, 'P', C.blue, C.blueL);
      s += elec(128, 100, { r: 8 });
      s += callout(136, 96, 186, 30, '남는 전자', { a: 's', c: C.blue, tc: C.blue, b: 1, size: 14 });
      s += t(102, 212, '5가 — 인 · 비소 · 안티몬', { a: 'm', size: 13, b: 1 });
      s += t(102, 240, 'N형 · 도너', { a: 'm', size: 17, b: 1, c: C.blue, ans: 1 });
      s += divider(240, 20, 256);
      s += lattice(300, 'B', C.red, C.redL);
      s += F.circle(329, 118, 8, { fill: '#fff', c: C.red, w: 1.6, dash: '3 2' }) + t(329, 119, '+', { a: 'm', size: 13, b: 1, c: C.red, halo: false });
      s += callout(333, 111, 420, 30, '정공', { a: 's', c: C.red, tc: C.red, b: 1, size: 14 });
      s += t(358, 212, '3가 — 붕소 · 알루미늄 · 갈륨 · 인듐', { a: 'm', size: 13, b: 1 });
      s += t(358, 240, 'P형 · 억셉터', { a: 'm', size: 17, b: 1, c: C.red, ans: 1 });
      return F.svg(480, 262, s);
    } },

  diodebias: { cards: ['0|반도체와 다이오드'],
    cap: '다이오드 — 양극(+)에서 음극으로 걸면 순방향으로 잘 흐르고, 거꾸로 걸면 거의 흐르지 않는다',
    draw: function () {
      var s = '';
      function panel2(x, fwd) {
        var g = '';
        g += F.poly([[x + 20, 150], [x + 20, 70], [x + 60, 70]], { w: 1.8 }) + diodeH(x + 60, x + 150, 70, { c: fwd ? C.green : C.red, fill: fwd ? C.green : C.red });
        g += F.poly([[x + 150, 70], [x + 196, 70], [x + 196, 190], [x + 20, 190], [x + 20, 170]], { w: 1.8 });
        g += box(x + 4, 146, 32, 30, { fill: '#fff', c: '#fff', r: 0, w: 0 }) + batV(x + 20, 160, { pm: false, flip: !fwd });
        g += t(fwd ? x + 44 : x + 44, fwd ? 150 : 170, '+', { a: 'm', b: 1, size: 17, halo: false }) + t(x + 44, fwd ? 170 : 150, '−', { a: 'm', b: 1, size: 17, halo: false });
        g += t(x + 84, 46, '양극', { a: 'm', size: 13, c: C.sub }) + t(x + 128, 46, '음극', { a: 'm', size: 13, c: C.sub });
        return g;
      }
      s += t(118, 24, '순방향', { a: 'm', b: 1, size: 17, c: C.green });
      s += panel2(10, true);
      s += arrow(160, 104, 186, 104, { c: C.green, w: 4, head: 13 }) + t(150, 128, '잘 흐른다', { a: 'm', b: 1, size: 15, c: C.green, ans: 1 });
      s += divider(240, 16, 230);
      s += t(360, 24, '역방향', { a: 'm', b: 1, size: 17, c: C.red });
      s += panel2(250, false);
      s += arrow(404, 110, 422, 110, { c: C.red, w: 1, head: 7 }) + t(366, 128, '누설 전류만 조금', { a: 'm', b: 1, size: 14, c: C.red });
      s += t(240, 222, '대표 작용 = 정류작용 (한 방향으로만)', { a: 'm', b: 1, size: 15 });
      return F.svg(480, 240, s);
    } },

  trsym: { cards: ['0|트랜지스터 · FET · SCR'],
    cap: '기호로 보는 세 소자 — 트랜지스터는 베이스로, FET 는 게이트 전기장으로, SCR 은 게이트로 제어한다',
    draw: function () {
      var s = '';
      function bjt(cx, cy, npn, col) {
        var g = F.circle(cx, cy, 30, { fill: '#fff', w: 1.6 });
        g += line(cx - 44, cy, cx - 10, cy, { w: 1.8 }) + line(cx - 10, cy - 18, cx - 10, cy + 18, { w: 3 });
        g += line(cx - 10, cy - 8, cx + 14, cy - 26, { w: 1.8 }) + line(cx + 14, cy - 26, cx + 14, cy - 50, { w: 1.8 });
        g += line(cx - 10, cy + 8, cx + 14, cy + 26, { w: 1.8 }) + line(cx + 14, cy + 26, cx + 14, cy + 50, { w: 1.8 });
        g += npn ? arrow(cx - 4, cy + 12.5, cx + 10, cy + 23, { w: 1.6, head: 10 }) : arrow(cx + 10, cy + 23, cx - 6, cy + 11, { w: 1.6, head: 10 });
        g += t(cx - 50, cy, 'B', { a: 'e', b: 1, size: 15 }) + t(cx + 22, cy - 46, 'C', { b: 1, size: 15 }) + t(cx + 22, cy + 46, 'E', { b: 1, size: 15 });
        g += npn ? arrow(cx + 40, cy - 40, cx + 40, cy + 40, { c: col, w: 2.4 }) : arrow(cx + 40, cy + 40, cx + 40, cy - 40, { c: col, w: 2.4 });
        return g;
      }
      s += t(84, 24, 'NPN', { a: 'm', b: 1, size: 17 }) + bjt(78, 104, true, C.green);
      s += t(84, 176, '컬렉터 → 이미터', { a: 'm', size: 13, b: 1, c: C.green });
      s += t(236, 24, 'PNP', { a: 'm', b: 1, size: 17 }) + bjt(230, 104, false, C.orange);
      s += t(236, 176, '이미터 → 컬렉터', { a: 'm', size: 13, b: 1, c: C.orange, ans: 1 });
      s += divider(310, 16, 250);
      /* FET */
      s += t(394, 24, 'FET', { a: 'm', b: 1, size: 17 });
      s += line(380, 50, 380, 94, { w: 3 }) + line(354, 88, 372, 88, { w: 1.8 }) + line(372, 60, 372, 88, { w: 1.8 });
      s += line(380, 58, 410, 58, { w: 1.8 }) + line(380, 86, 410, 86, { w: 1.8 }) + line(410, 58, 410, 40, { w: 1.8 }) + line(410, 86, 410, 104, { w: 1.8 });
      s += t(348, 88, 'G', { a: 'e', b: 1, size: 15, c: C.blue }) + t(418, 42, 'D', { b: 1, size: 15 }) + t(418, 104, 'S', { b: 1, size: 15 });
      /* SCR */
      s += t(394, 140, 'SCR', { a: 'm', b: 1, size: 17 });
      s += diodeV(394, 156, 232, { s: 12 });
      s += line(406, 206, 432, 226, { c: C.blue, w: 1.8 }) + t(438, 230, 'G', { b: 1, size: 15, c: C.blue });
      s += t(378, 160, 'A', { a: 'e', b: 1, size: 14 }) + t(378, 232, 'K', { a: 'e', b: 1, size: 14 });
      s += t(160, 222, '베이스 전류로 컬렉터 전류를 증폭', { a: 'm', size: 14, b: 1 });
      return F.svg(480, 252, s);
    } },

  psu: { cards: ['0|직류 전원회로 · 스위칭 · 연산증폭기'],
    cap: '직류 전원회로 — 변압 → 정류 → 평활 → 정전압, 단계마다 파형이 직류에 가까워진다',
    draw: function () {
      var s = '', x = 14, w = 102, g = 12, names = ['변압', '정류', '평활', '정전압'], kinds = ['sine', 'abs', 'ripple', 'flat'];
      s += t(16, 22, '교류 입력 →', { size: 13, c: C.sub, b: 1 });
      for (var i = 0; i < 4; i++) {
        var xx = x + i * (w + g);
        s += line(xx, 66, xx + w - 4, 66, { c: C.grayM, w: 1 });
        s += F.path(wave(xx + 4, 66, w - 12, i === 0 ? 12 : 30, 2, kinds[i]), { c: i === 3 ? C.green : C.blue, w: 2.4 });
        s += box(xx, 118, w, 44, { fill: i === 3 ? C.greenL : C.blueL, c: i === 3 ? C.green : C.blue, label: names[i], size: 16, ans: i === 2 });
        s += arrow(xx + w / 2, 104, xx + w / 2, 116, { c: C.sub, w: 1, head: 7 });
        if (i < 3) s += arrow(xx + w + 1, 140, xx + w + g - 1, 140, { w: 1.4, head: 7 });
      }
      s += t(14 + w / 2, 186, '전압을 낮춘다', { a: 'm', size: 13, c: C.sub });
      s += t(14 + (w + g) + w / 2, 186, '한 방향 맥류', { a: 'm', size: 13, c: C.sub });
      s += t(14 + 2 * (w + g) + w / 2, 186, '맥류·잡음 제거', { a: 'm', size: 13, c: C.sub });
      s += t(14 + 3 * (w + g) + w / 2, 186, '일정한 직류', { a: 'm', size: 13, c: C.green, b: 1 });
      return F.svg(480, 206, s);
    } },

  pwm: { cards: ['0|직류 전원회로 · 스위칭 · 연산증폭기'],
    cap: '스위칭 방식 — PWM 은 폭, PAM 은 높이, PFM 은 주파수(간격)를 바꿔 출력을 조절한다',
    draw: function () {
      var s = '';
      function train(y, pulses, col) {
        var p = [[130, y]];
        pulses.forEach(function (q) { p.push([q[0], y], [q[0], y - q[2]], [q[0] + q[1], y - q[2]], [q[0] + q[1], y]); });
        p.push([466, y]);
        return poly(p, { c: col, w: 2.2 });
      }
      var P = 64;
      s += t(20, 50, 'PWM', { b: 1, size: 17, c: C.blue }) + t(20, 72, '폭을 바꾼다', { size: 13, c: C.sub, b: 1, ans: 1 });
      s += train(76, [[140, 10, 40], [140 + P, 22, 40], [140 + 2 * P, 38, 40], [140 + 3 * P, 22, 40], [140 + 4 * P, 10, 40]], C.blue);
      s += t(20, 132, 'PAM', { b: 1, size: 17, c: C.orange }) + t(20, 154, '높이를 바꾼다', { size: 13, c: C.sub, b: 1 });
      s += train(158, [[140, 22, 16], [140 + P, 22, 30], [140 + 2 * P, 22, 44], [140 + 3 * P, 22, 30], [140 + 4 * P, 22, 16]], C.orange);
      s += t(20, 214, 'PFM', { b: 1, size: 17, c: C.green }) + t(20, 236, '간격(주파수)', { size: 13, c: C.sub, b: 1 });
      s += train(240, [[140, 16, 40], [196, 16, 40], [236, 16, 40], [264, 16, 40], [300, 16, 40], [352, 16, 40], [420, 16, 40]], C.green);
      for (var i = 0; i <= 5; i++) s += line(140 + i * P, 84, 140 + i * P, 90, { c: C.sub, w: 1 });
      s += t(300, 100, '주기는 같다', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 258, s);
    } },

  /* ═══════════ 02 태양광발전시스템의 개요 ═══════════ */

  scale: { cards: ['1|셀 · 모듈 · 스트링 · 어레이'],
    cap: '셀 → 모듈 → 스트링 → 어레이 — 셀 한 장은 0.5~0.6V 뿐이라 여러 장을 이어 키운다',
    draw: function () {
      var s = '';
      /* 셀 */
      s += box(22, 88, 46, 46, { fill: '#1e3a8a', c: C.ink, r: 2, w: 1.6 });
      s += line(22, 111, 68, 111, { c: '#93c5fd', w: 0.8 }) + line(45, 88, 45, 134, { c: '#93c5fd', w: 0.8 });
      s += t(45, 64, '셀', { a: 'm', b: 1, size: 17, ans: 1 }) + t(45, 156, '0.5~0.6V', { a: 'm', size: 13, b: 1, c: C.blue, ans: 1 });
      s += arrow(76, 111, 100, 111, { w: 1.6, head: 9 });
      /* 모듈 */
      s += panel(106, 76, 64, 96, 4, 6);
      s += t(138, 52, '모듈', { a: 'm', b: 1, size: 17, ans: 1 });
      s += t(138, 190, '셀을 봉입', { a: 'm', size: 13, c: C.sub, b: 1 });
      s += arrow(178, 111, 200, 111, { w: 1.6, head: 9 });
      /* 스트링 — 모듈 직렬 */
      s += t(246, 52, '스트링', { a: 'm', b: 1, size: 17 });
      for (var i = 0; i < 3; i++) s += panel(208, 70 + i * 36, 38, 30, 3, 3);
      s += F.path('M246,85 H258 V121 H246 M246,121 H258 V157 H246', { c: C.red, w: 1.6 });
      s += t(246, 190, '직렬로 이음', { a: 'm', size: 13, c: C.sub, b: 1 });
      s += arrow(270, 111, 292, 111, { w: 1.6, head: 9 });
      /* 어레이 */
      s += t(384, 52, '어레이', { a: 'm', b: 1, size: 17, ans: 1 });
      s += poly([[300, 176], [466, 176]], { w: 1.4, c: C.sub });
      for (var j = 0; j < 4; j++) s += F.g(panel(0, 0, 36, 62, 2, 4), { x: 306 + j * 40, y: 88 });
      s += line(318, 150, 318, 176, { w: 2 }) + line(446, 150, 446, 176, { w: 2 }) + line(382, 150, 382, 176, { w: 2 });
      s += t(384, 204, '거치대 위 · 경사각·방위각', { a: 'm', size: 13, c: C.sub, b: 1 });
      return F.svg(480, 226, s);
    } },

  serpar: { cards: ['1|셀 · 모듈 · 스트링 · 어레이'],
    cap: '직렬로 이으면 전압이 더해지고, 병렬로 이으면 전류가 더해진다',
    draw: function () {
      var s = '';
      function cell(x, y) { return box(x, y, 34, 34, { fill: '#1e3a8a', r: 2, w: 1.4 }) + t(x + 17, y + 17, '0.5V', { a: 'm', size: 11, c: '#fff', halo: false, b: 1 }); }
      s += t(116, 28, '직렬', { a: 'm', b: 1, size: 17, c: C.red });
      for (var i = 0; i < 4; i++) { s += cell(26 + i * 50, 70); if (i < 3) s += line(60 + i * 50, 87, 76 + i * 50, 87, { c: C.red, w: 2 }); }
      s += t(116, 138, '전압 0.5 × 4 = 2V', { a: 'm', b: 1, c: C.red, size: 15 });
      s += t(116, 164, '전류는 그대로', { a: 'm', size: 14, c: C.sub });
      s += t(116, 200, '전압이 올라간다', { a: 'm', b: 1, size: 16, ans: 1 });
      s += divider(240, 16, 226);
      s += t(360, 28, '병렬', { a: 'm', b: 1, size: 17, c: C.blue });
      for (var k = 0; k < 3; k++) s += cell(343, 40 + k * 38);
      s += line(320, 57, 320, 133, { c: C.blue, w: 2 }) + line(400, 57, 400, 133, { c: C.blue, w: 2 });
      for (var m = 0; m < 3; m++) s += line(320, 57 + m * 38, 343, 57 + m * 38, { c: C.blue, w: 2 }) + line(377, 57 + m * 38, 400, 57 + m * 38, { c: C.blue, w: 2 });
      s += t(360, 170, '전압은 그대로 · 전류 3배', { a: 'm', size: 14, c: C.sub });
      s += t(360, 200, '전류가 올라간다', { a: 'm', b: 1, size: 16, ans: 1 });
      return F.svg(480, 226, s);
    } },

  photo2: { cards: ['1|광전효과와 광기전력 효과'],
    cap: '광전효과는 금속에서 전자가 튀어나오고, 광기전력 효과는 반도체에 전위차가 생긴다 — 태양전지는 광기전력',
    draw: function () {
      var s = '';
      s += t(120, 22, '광전효과', { a: 'm', b: 1, size: 17 });
      s += box(30, 150, 180, 44, { fill: C.grayM, c: C.ink, r: 3, label: '금속', size: 16, ans: 1 });
      s += F.path('M40,72 q8,-8 16,0 t16,0 t16,0 t16,0', { c: C.purple, w: 2 }) + arrow(104, 72, 118, 144, { c: C.purple, w: 2 });
      s += t(30, 50, '진동수 높은 빛', { size: 13, c: C.purple, b: 1 });
      s += arrow(140, 146, 186, 76, { c: C.blue, w: 2 }) + elec(192, 68);
      s += t(150, 220, '전자가 밖으로 튀어나온다', { a: 'm', size: 14, b: 1 });
      s += divider(240, 16, 236);
      s += t(360, 28, '광기전력 효과', { a: 'm', b: 1, size: 17, c: C.blue });
      s += box(270, 110, 180, 30, { fill: C.blueL, c: C.blue, r: 2, label: 'N형', size: 14, lc: C.blue });
      s += box(270, 140, 180, 54, { fill: C.redL, c: C.red, r: 2, label: 'P형', size: 14, lc: C.red });
      s += arrow(330, 50, 350, 104, { c: C.orange, w: 2 }) + arrow(370, 50, 390, 104, { c: C.orange, w: 2 }) + t(300, 56, '빛', { a: 'e', b: 1, c: C.orange });
      s += line(460, 112, 460, 192, { c: C.green, w: 1.4 }) + t(466, 152, 'V', { b: 1, c: C.green });
      s += t(360, 220, '빛 쪽과 반대쪽에 전위차', { a: 'm', size: 14, b: 1 });
      return F.svg(480, 240, s);
    } },

  depletion: { cards: ['1|반도체 — 도핑 · 억셉터 · 도너 · 공핍층', '0|태양광발전의 원리'],
    cap: '공핍층 — P형과 N형을 붙이면 접합면에서 정공과 전자가 만나 사라져, 캐리어가 없는 층이 생긴다',
    draw: function () {
      var s = '', y = 60, h = 130;
      s += box(30, y, 190, h, { fill: C.redL, c: C.red, r: 3, w: 1.6 });
      s += box(260, y, 190, h, { fill: C.blueL, c: C.blue, r: 3, w: 1.6 });
      s += box(200, y, 80, h, { fill: '#fff', c: C.orange, r: 0, w: 2, dash: '5 4' });
      s += t(125, 40, 'P형', { a: 'm', b: 1, size: 18, c: C.red });
      s += t(355, 40, 'N형', { a: 'm', b: 1, size: 18, c: C.blue });
      [[60, 90], [110, 130], [160, 100], [70, 160], [150, 165]].forEach(function (p) { s += hole(p[0], p[1]); });
      [[300, 95], [350, 140], [410, 100], [320, 165], [420, 160]].forEach(function (p) { s += elec(p[0], p[1]); });
      s += t(240, 110, '캐리어', { a: 'm', size: 14, c: C.orange, b: 1, halo: false }) + t(240, 130, '없음', { a: 'm', size: 14, c: C.orange, b: 1, halo: false });
      s += arrow(268, 170, 212, 170, { c: C.green, w: 1.8, head: 9 }) + t(240, 184, '전기장', { a: 'm', size: 13, c: C.green, b: 1, halo: false });
      s += t(240, 220, '공핍층', { a: 'm', b: 1, size: 18, c: C.orange, ans: 1 });
      return F.svg(480, 240, s);
    } },

  chain: { cards: ['1|태양광 산업의 가치사슬'],
    cap: '태양광 가치사슬 — 폴리실리콘 → 잉곳 → 웨이퍼 → 셀 → 모듈 → 발전소',
    draw: function () {
      var s = '', X = [42, 118, 194, 270, 346, 426], lab = ['폴리실리콘', '잉곳', '웨이퍼', '셀', '모듈', '발전소'];
      /* 폴리실리콘 알갱이 */
      [[30, 92], [44, 86], [56, 94], [36, 104], [50, 104], [42, 96]].forEach(function (p) { s += F.circle(p[0], p[1], 7, { fill: C.grayM, w: 1.2 }); });
      /* 잉곳 */
      s += box(100, 66, 36, 54, { fill: C.grayL, r: 4, w: 1.6 }) + ell(118, 66, 18, 6, { fill: '#fff' });
      /* 웨이퍼 */
      for (var i = 0; i < 3; i++) s += F.g(box(0, 0, 36, 36, { fill: C.grayL, r: 2, w: 1.4 }), { x: 172 + i * 7, y: 72 + i * 6 });
      /* 셀 */
      s += box(252, 76, 38, 38, { fill: '#1e3a8a', r: 2, w: 1.4 }) + line(252, 95, 290, 95, { c: '#93c5fd', w: 0.8 }) + line(271, 76, 271, 114, { c: '#93c5fd', w: 0.8 });
      /* 모듈 */
      s += panel(326, 64, 40, 60, 3, 5);
      /* 발전소 */
      for (var j = 0; j < 3; j++) s += F.g(panel(0, 0, 18, 26, 1, 2), { x: 400 + j * 20, y: 80 - j * 0 }) ;
      s += line(398, 110, 462, 110, { w: 1.4 });
      lab.forEach(function (l, k) {
        s += t(X[k], 150, l, { a: 'm', b: 1, size: k ? 15 : 14, ans: k === 0 });
        if (k < 5) s += arrow(X[k] + 26, 95, X[k + 1] - 26, 95, { w: 1.4, head: 8 });
      });
      s += t(240, 190, '앞쪽 = 소재 산업  ·  뒤쪽 = 시공·운영', { a: 'm', size: 13, c: C.sub, b: 1 });
      return F.svg(480, 210, s);
    } },

  layers: { cards: ['1|모듈의 구조와 재료', '2|모듈의 구조'],
    cap: '결정형 모듈 단면 — 앞에서부터 유리 / EVA / 셀 / EVA / 백시트',
    draw: function () {
      var s = '', x = 70, w = 250, ys = [50, 80, 100, 124, 144, 168];
      s += arrow(24, 26, 60, 46, { c: C.orange, w: 2 }) + t(20, 20, '빛', { b: 1, c: C.orange });
      s += box(x, 50, w, 30, { fill: '#e0f2fe', c: C.blue, r: 2, w: 1.4 });
      s += box(x, 80, w, 20, { fill: C.yellowL, c: C.line, r: 0, w: 1 });
      s += box(x, 100, w, 24, { fill: C.yellowL, c: C.line, r: 0, w: 1 });
      for (var i = 0; i < 5; i++) s += box(x + 8 + i * 48, 103, 42, 18, { fill: '#1e3a8a', c: '#1e3a8a', r: 1, w: 1 });
      s += box(x, 124, w, 20, { fill: C.yellowL, c: C.line, r: 0, w: 1 });
      s += box(x, 144, w, 18, { fill: C.grayM, c: C.ink, r: 0, w: 1.2 });
      s += box(x - 10, 44, 10, 124, { fill: C.sub, c: C.ink, r: 2, w: 1 }) + box(x + w, 44, 10, 124, { fill: C.sub, c: C.ink, r: 2, w: 1 });
      var lab = [['유리(저철분)', 65], ['EVA', 90], ['셀', 112], ['EVA', 134], ['백시트', 153]];
      lab.forEach(function (l, k) { s += callout(x + w - 20, l[1], 344, 34 + k * 34, l[0], { b: k === 2 || k === 4, ans: k !== 2 }); });
      s += callout(x - 5, 160, 40, 196, '프레임', { a: 'm' });
      s += t(240, 212, '셀 두께는 약 100μm 면 충분', { a: 'm', size: 13, c: C.sub, b: 1 });
      return F.svg(480, 228, s);
    } },

  am: { cards: ['1|태양광 스펙트럼과 대기질량정수(AM)'],
    cap: '대기질량정수 — 해가 천정이면 AM1.0, 비스듬할수록 지나는 공기층이 두꺼워진다. 시험 기준은 AM1.5',
    draw: function () {
      var s = '';
      s += path('M10,200 Q240,120 470,200', { c: C.blueL, w: 60, op: 0.7 });
      s += box(10, 200, 460, 40, { fill: '#f5ecdf', c: '#f5ecdf', r: 0, w: 0 }) + line(10, 200, 470, 200, { w: 2 });
      s += t(420, 222, '지표면', { a: 'm', size: 13, c: C.sub, b: 1, halo: false });
      s += t(400, 156, '대기층', { size: 13, c: C.blue, b: 1 });
      s += sun(300, 34, 14) + arrow(300, 56, 300, 196, { c: C.orange, w: 2.4 });
      s += t(310, 110, 'AM 1.0 — 천정', { b: 1, size: 15, ans: 1 });
      s += sun(114, 34, 14) + arrow(128, 46, 296, 196, { c: C.red, w: 2.4 });
      s += t(40, 166, 'AM 1.5 — 기준값', { b: 1, size: 15, c: C.red, ans: 1 });
      s += F.path('M300,150 A46,46 0 0,0 266,165', { c: C.sub, w: 1.4 });
      s += t(236, 262, '비스듬할수록 공기층을 더 길게 지난다', { a: 'm', size: 14, b: 1 });
      return F.svg(480, 280, s);
    } },

  spectrum: { cards: ['1|태양광 스펙트럼과 대기질량정수(AM)'],
    cap: '파장대별 에너지 — 자외선 5 % · 가시광선 46 % · 적외선 49 % (적외선이 가장 많다)',
    draw: function () {
      var s = '', x = 30, W = 420, parts = [['자외선', 5, C.purpleL, C.purple], ['가시광선', 46, C.yellowL, C.orange], ['적외선', 49, C.redL, C.red]];
      var cx = x;
      parts.forEach(function (p, i) {
        var w = W * p[1] / 100;
        s += box(cx, 60, w, 56, { fill: p[2], c: p[3], r: 0, w: 1.6 });
        s += t(cx + w / 2, 88, p[1] + ' %', { a: 'm', b: 1, size: i ? 18 : 13, c: p[3], halo: false, ans: i === 2 });
        s += t(i ? cx + w / 2 : cx, 138, p[0], { a: i ? 'm' : 's', b: 1, size: 15, c: p[3] });
        cx += w;
      });
      s += arrow(x, 176, x + W, 176, { w: 1.4, head: 9 }) + t(x + W, 196, '파장이 길다', { a: 'e', size: 13, c: C.sub });
      s += t(x, 196, '짧다', { size: 13, c: C.sub });
      s += t(x, 36, '자외선(0.2~0.3μm)은 오존층, 가시광선·적외선은 대기층이 흡수', { size: 13, b: 1, c: C.sub });
      return F.svg(480, 214, s);
    } },

  standalone: { cards: ['1|시스템 구성 — 독립형과 계통연계형'],
    cap: '독립형 — 전력망과 떨어져 축전지에 모아 쓰고, 오래 흐릴 때를 대비해 비상발전기를 둔다',
    draw: function () {
      var s = '';
      s += panel(16, 60, 60, 44, 4, 3) + t(46, 40, '어레이', { a: 'm', b: 1, size: 15 });
      s += arrow(80, 82, 112, 82, { w: 1.8 });
      s += box(114, 58, 84, 48, { fill: C.grayL, label: '충방전\n제어기', size: 14 });
      s += arrow(200, 82, 236, 82, { w: 1.8 });
      s += box(238, 58, 84, 48, { fill: C.greenL, c: C.green, label: '인버터', size: 15 });
      s += arrow(324, 82, 380, 82, { w: 1.8 }) + t(352, 66, '교류', { a: 'm', size: 13, c: C.sub });
      s += box(382, 58, 80, 48, { fill: '#fff', label: '부하', size: 15 });
      s += arrow(156, 108, 156, 140, { c: C.blue, w: 1.8, both: true, head: 9 });
      s += box(108, 142, 96, 50, { fill: C.blueL, c: C.blue, label: '축전지', size: 16, ans: 1 });
      s += t(156, 212, '밤·흐린 날 대비', { a: 'm', size: 13, c: C.sub, b: 1 });
      s += box(330, 150, 110, 44, { fill: C.orangeL, c: C.orange, label: '비상발전기', size: 15, ans: 1 });
      s += F.route([[385, 150], [385, 132], [420, 132], [420, 108]], { c: C.orange, w: 1.6, dash: '5 4' });
      s += t(385, 214, '디젤 · 장기간 흐릴 때', { a: 'm', size: 13, c: C.sub, b: 1 });
      s += t(240, 244, '전력망에 연결하지 않는다 — 값과 유지비가 더 든다', { a: 'm', size: 14, b: 1 });
      return F.svg(480, 262, s);
    } },

  gridtie: { cards: ['1|시스템 구성 — 독립형과 계통연계형'],
    cap: '계통연계형 — 인버터(PCS)가 만든 교류를 한전 전력망과 이어 쓴다. 일반적인 방식',
    draw: function () {
      var s = '';
      s += panel(16, 70, 60, 44, 4, 3) + t(46, 50, '어레이', { a: 'm', b: 1, size: 15 });
      s += arrow(80, 92, 116, 92, { w: 1.8 }) + t(98, 76, '직류', { a: 'm', size: 13, c: C.sub });
      s += box(118, 62, 96, 60, { fill: C.greenL, c: C.green, label: 'PCS\n(인버터 등)', size: 14 });
      s += arrow(216, 92, 252, 92, { w: 1.8 }) + t(234, 76, '교류', { a: 'm', size: 13, c: C.sub });
      s += box(254, 66, 76, 52, { fill: C.grayL, label: '분전반', size: 15 });
      s += arrow(292, 120, 292, 160, { w: 1.8 }) + box(252, 162, 80, 40, { fill: '#fff', label: '부하', size: 15 });
      s += arrow(332, 92, 372, 92, { c: C.blue, w: 2, both: true });
      /* 송전탑 */
      s += poly([[410, 40], [390, 140], [430, 140]], { close: 1, fill: 'none', w: 1.8 }) + line(384, 62, 436, 62, { w: 1.8 }) + line(390, 84, 430, 84, { w: 1.8 });
      s += line(400, 108, 420, 128, { w: 1.2 }) + line(420, 108, 400, 128, { w: 1.2 });
      s += t(410, 162, '계통', { a: 'm', b: 1, size: 16, c: C.blue }) + t(410, 182, '(한전 전력망)', { a: 'm', size: 13, c: C.sub });
      s += t(240, 232, '축전지 없이도 된다 · 남으면 보내고 모자라면 받는다', { a: 'm', size: 14, b: 1 });
      return F.svg(480, 252, s);
    } },

  celltypes: { cards: ['1|태양전지의 종류'],
    cap: '태양전지의 갈래 — 다결정은 결정질이다(박막이 아니다). 박막은 결정질의 약 1/100 두께',
    draw: function () {
      var s = '';
      s += box(170, 16, 140, 36, { fill: C.grayL, label: '태양전지', size: 16 });
      s += F.poly([[240, 52], [240, 66], [110, 66], [110, 80]], { w: 1.6 }) + F.poly([[240, 66], [360, 66], [360, 80]], { w: 1.6 });
      s += box(46, 82, 128, 36, { fill: C.blueL, c: C.blue, label: '결정질', size: 16 });
      s += box(296, 82, 128, 36, { fill: C.orangeL, c: C.orange, label: '박막형', size: 16 });
      s += F.poly([[110, 118], [110, 128], [70, 128], [70, 140]], { w: 1.4 }) + F.poly([[110, 128], [150, 128], [150, 140]], { w: 1.4 });
      s += box(26, 142, 88, 32, { fill: '#fff', c: C.blue, label: '단결정', size: 14 });
      s += box(116, 142, 88, 32, { fill: '#fff', c: C.blue, label: '다결정', size: 14, ans: 1 });
      ['비정질 실리콘', 'CIGS', 'CdTe', '염료감응'].forEach(function (n, i) {
        var y = 132 + i * 22;
        s += line(300, 118, 300, y, { w: 1.2 }) + line(300, y, 312, y, { w: 1.2 }) + t(316, y, n, { size: 14, b: 1, c: C.orange });
      });
      /* 두께 비교 */
      s += t(24, 238, '두께', { size: 13, c: C.sub, b: 1 });
      s += box(64, 226, 120, 24, { fill: C.blueL, c: C.blue, r: 2, w: 1.2 }) + t(190, 238, '결정질', { size: 13, c: C.blue, b: 1 });
      s += box(256, 237, 120, 2, { fill: C.orange, c: C.orange, r: 0, w: 0.6 }) + t(382, 238, '박막 ≈ 1/100', { size: 13, c: C.orange, b: 1 });
      return F.svg(480, 266, s);
    } },

  stc: { cards: ['1|변환효율 계산'],
    cap: '표준시험조건(STC) — 방사조도 1,000W/m² · 온도 25℃ · AM1.5. 풍속은 조건에 없다',
    draw: function () {
      var s = '';
      function card(x, icon, big, small, col, fill, ans) {
        return box(x, 34, 104, 128, { fill: fill, c: col, r: 12, w: 1.6 }) + icon +
          t(x + 52, 118, big, { a: 'm', b: 1, size: 17, c: col, halo: false, ans: ans }) + t(x + 52, 142, small, { a: 'm', size: 13, c: C.sub, halo: false, b: 1 });
      }
      s += card(14, sun(66, 72, 13), '1,000', 'W/m²', C.orange, C.orangeL, 1);
      s += card(130, box(177, 52, 10, 36, { fill: '#fff', c: C.red, r: 5, w: 1.6 }) + F.circle(182, 92, 9, { fill: C.red, c: C.red }), '25℃', '셀 온도', C.red, C.redL, 1);
      s += card(246, F.path(wave(268, 74, 60, 12, 2, 'sine'), { c: C.blue, w: 2 }), 'AM 1.5', '스펙트럼', C.blue, C.blueL, 0);
      s += box(362, 34, 104, 128, { fill: C.grayL, c: C.line, r: 12, w: 1.6, dash: '5 4' });
      s += F.path('M384,70 h36 a8,8 0 1,0 -8,-8 M384,82 h48 a8,8 0 1,1 -8,8', { c: C.sub, w: 2 });
      s += line(378, 50, 450, 104, { c: C.red, w: 3 }) + line(450, 50, 378, 104, { c: C.red, w: 3 });
      s += t(414, 118, '풍속', { a: 'm', b: 1, size: 17, c: C.sub, halo: false }) + t(414, 142, '기준 없음', { a: 'm', size: 13, c: C.red, b: 1, halo: false });
      s += t(240, 196, '변환효율 η = 최대출력 Pm ÷ (면적 × 1,000 W/m²)', { a: 'm', size: 15, b: 1 });
      return F.svg(480, 218, s);
    } },

  iv: { cards: ['1|변환효율 계산', '2|모듈의 성능 지표', '5|검사 · 측정 · 공구'],
    cap: 'I–V 곡선 — 개방전압 Voc · 단락전류 Isc · 최대출력점 Pm(Vm×Im). 충진율 FF = Pm ÷ (Voc×Isc)',
    draw: function () {
      var s = '', ox = 60, oy = 220, W = 330, H = 160;
      function X(v) { return ox + W * v; } function Y(i) { return oy - H * i; }
      var p = [];
      for (var k = 0; k <= 50; k++) { var v = k / 50; p.push([X(v), Y(1 - Math.pow(v, 9))]); }
      var vm = 0.8, im = 1 - Math.pow(vm, 9);
      s += box(X(0), Y(im), X(vm) - X(0), Y(0) - Y(im), { fill: C.greenL, c: C.green, r: 0, w: 1, dash: '4 3' });
      s += box(X(0), Y(1), X(1) - X(0), Y(0) - Y(1), { fill: 'none', c: C.sub, r: 0, w: 1, dash: '3 4' });
      s += arrow(ox, oy, ox + W + 34, oy, { w: 1.6, head: 9 }) + arrow(ox, oy, ox, oy - H - 30, { w: 1.6, head: 9 });
      s += t(ox + W + 40, oy, 'V', { size: 13, c: C.sub }) + t(ox + 6, oy - H - 30, '전류 I', { size: 13, c: C.sub });
      s += poly(p, { c: C.blue, w: 3 });
      s += dot(X(vm), Y(im), 6, C.red) + t(X(vm) + 10, Y(im) - 14, '최대출력점 Pm', { b: 1, c: C.red, size: 15 });
      s += t(X(1), oy + 18, 'Voc', { a: 'm', b: 1, c: C.blue, ans: 1 }) + t(ox - 8, Y(1), 'Isc', { a: 'e', b: 1, c: C.blue, ans: 1 });
      s += t(X(vm), oy + 18, 'Vm', { a: 'm', b: 1, size: 14 }) + t(ox - 8, Y(im) + 14, 'Im', { a: 'e', b: 1, size: 14 });
      s += t(X(vm) / 2 + ox / 2, Y(im / 2), 'Pm = Vm × Im', { a: 'm', size: 14, b: 1, c: C.green, halo: false });
      s += t(240, 262, '충진율 FF = 초록 넓이 ÷ 점선 넓이', { a: 'm', size: 14, b: 1 });
      return F.svg(480, 280, s);
    } },

  strat: { cards: ['1|축전지'],
    cap: '전해액 층리화 — 진한 황산이 아래로 가라앉아 부식·황산화가 빨라진다. 전극이 높을수록 심하다 (개념)',
    draw: function () {
      var s = '';
      function cellBox(x, h, lab) {
        var g = '', y0 = 220 - h, steps2 = 6;
        for (var i = 0; i < steps2; i++) {
          var op = 0.12 + 0.13 * i;
          g += '<rect x="' + x + '" y="' + r1(y0 + h * i / steps2) + '" width="110" height="' + r1(h / steps2 + 0.5) + '" fill="' + C.blue + '" opacity="' + op.toFixed(2) + '"/>';
        }
        g += box(x, y0 - 14, 110, h + 14, { fill: 'none', w: 2, r: 4 });
        g += box(x + 24, y0 - 4, 12, h - 8, { fill: C.sub, c: C.ink, r: 1, w: 1 }) + box(x + 74, y0 - 4, 12, h - 8, { fill: C.sub, c: C.ink, r: 1, w: 1 });
        g += t(x + 55, 244, lab, { a: 'm', b: 1, size: 14 });
        return g;
      }
      s += cellBox(60, 90, '전극이 낮다');
      s += cellBox(250, 170, '전극이 높다 → 더 심하다');
      s += t(400, 60, '묽다', { size: 14, c: C.sub, b: 1 }) + t(400, 206, '진하다', { size: 14, c: C.blue, b: 1 });
      s += arrow(392, 72, 392, 196, { c: C.blue, w: 1.6, head: 9 });
      s += t(240, 24, '대안 — 밀폐형 납축전지 (전해액을 젤·유리섬유에)', { a: 'm', size: 14, b: 1, c: C.green });
      return F.svg(480, 262, s);
    } },

  interconnect: { cards: ['2|모듈의 구조'],
    cap: '인터 커넥트 — 한 셀의 앞면 전극을 이웃 셀의 뒷면 전극에 이어 셀을 직렬로 잇는다',
    draw: function () {
      var s = '', xs = [30, 176, 322];
      xs.forEach(function (x, i) {
        s += box(x, 96, 124, 18, { fill: '#1e3a8a', c: C.ink, r: 2, w: 1.4 });
        if (i < 2) s += F.path('M' + (x + 70) + ',96 V86 H' + (x + 136) + ' V122 H' + (x + 146 + 50) + ' V114', { c: C.orange, w: 3 });
      });
      s += t(92, 146, '셀', { a: 'm', b: 1 }) + t(238, 146, '셀', { a: 'm', b: 1 }) + t(384, 146, '셀', { a: 'm', b: 1 });
      s += callout(120, 86, 120, 48, '앞면 전극에서', { a: 'm', size: 14 });
      s += callout(210, 122, 250, 176, '이웃 셀 뒷면 전극으로', { a: 's', size: 14 });
      s += t(240, 24, '인터 커넥트 (금속 리본)', { a: 'm', b: 1, size: 16, c: C.orange, ans: 1 });
      s += t(240, 208, '= 셀을 직렬로 잇는다 → 전압이 쌓인다', { a: 'm', b: 1, size: 15 });
      return F.svg(480, 226, s);
    } },

  equiv: { cards: ['2|직렬저항 · 병렬저항'],
    cap: '태양전지 등가회로 — 직렬저항 Rs 는 작을수록, 병렬(누설)저항 Rsh 는 클수록 좋다. 손실은 병렬저항 쪽이 더 크다',
    draw: function () {
      var s = '', T = 60, B = 190;
      s += line(70, T, 300, T, { w: 1.8 }) + line(70, B, 440, B, { w: 1.8 });
      s += line(70, T, 70, 106, { w: 1.8 }) + F.circle(70, 125, 19, { fill: C.orangeL, c: C.orange, w: 1.8 }) + arrow(70, 138, 70, 112, { c: C.orange, w: 1.8, head: 9 }) + line(70, 144, 70, B, { w: 1.8 });
      s += diodeV(160, T, B, { s: 11 });
      s += resV(240, T, B, { c: C.blue, w: 2.2 });
      s += resH(300, 400, T, { c: C.red, w: 2.2 }) + line(400, T, 440, T, { w: 1.8 });
      [[70, T], [160, T], [240, T], [70, B], [160, B], [240, B]].forEach(function (p) { s += dot(p[0], p[1], 3.5); });
      s += F.circle(440, T, 5, { fill: '#fff', w: 1.8 }) + F.circle(440, B, 5, { fill: '#fff', w: 1.8 });
      s += t(452, T, '+', { b: 1, size: 17 }) + t(452, B, '−', { b: 1, size: 17 });
      s += t(70, 214, '광전류', { a: 'm', size: 14, b: 1, c: C.orange });
      s += t(160, 214, '다이오드', { a: 'm', size: 14, b: 1 });
      s += t(254, 110, 'Rsh', { b: 1, c: C.blue, size: 16 }) + t(254, 142, '병렬저항\n(누설)', { b: 1, c: C.blue, size: 13 });
      s += t(350, 36, '직렬저항 Rs', { a: 'm', b: 1, c: C.red, size: 15 }) + t(350, 86, '0.5Ω 이하', { a: 'm', size: 13, c: C.sub, b: 1 });
      s += t(240, 248, '출력 손실은 병렬저항 쪽이 더 크다', { a: 'm', size: 15, b: 1, ans: 1 });
      return F.svg(480, 266, s);
    } },

  ivtemp: { cards: ['2|종류별 모듈 특성'],
    cap: '결정질 모듈 — 방사조도가 바뀌면 전류가, 표면온도가 바뀌면 전압이 크게 변한다',
    draw: function () {
      var s = '';
      function axes(ox, title) {
        return t(ox + 90, 24, title, { a: 'm', b: 1, size: 16 }) +
          arrow(ox, 190, ox + 190, 190, { w: 1.4, head: 8 }) + arrow(ox, 190, ox, 46, { w: 1.4, head: 8 }) +
          t(ox + 190, 206, 'V', { a: 'e', size: 13, c: C.sub }) + t(ox + 6, 50, 'I', { size: 13, c: C.sub });
      }
      function curve(ox, isc, voc, col, dash) {
        var p = [];
        for (var k = 0; k <= 40; k++) { var v = k / 40; p.push([ox + voc * v, 190 - isc * (1 - Math.pow(v, 9))]); }
        return poly(p, { c: col, w: 2.6, dash: dash });
      }
      s += axes(30, '방사조도가 바뀌면');
      s += curve(30, 120, 160, C.orange) + curve(30, 60, 152, C.orange, '6 4');
      s += t(40, 64, '1,000 W/m²', { size: 13, b: 1, c: C.orange }) + t(40, 124, '약할 때', { size: 13, b: 1, c: C.orange });
      s += t(120, 232, '전류가 크게 변한다', { a: 'm', b: 1, size: 15, c: C.orange, ans: 1 });
      s += divider(242, 16, 244);
      s += axes(270, '표면온도가 바뀌면');
      s += curve(270, 110, 170, C.blue) + curve(270, 112, 128, C.red, '6 4');
      s += t(444, 150, '저온', { size: 13, b: 1, c: C.blue }) + t(366, 150, '고온', { a: 'e', size: 13, b: 1, c: C.red });
      s += t(360, 232, '전압이 변한다', { a: 'm', b: 1, size: 15, c: C.blue, ans: 1 });
      return F.svg(480, 250, s);
    } },

  diodepos: { cards: ['2|배선 · 극성 · 다이오드', '4|역류방지 소자'],
    cap: '다이오드 자리 — 바이패스는 모듈마다(우회로), 역류방지는 직렬군마다 접속함 안에(되돌아옴 차단)',
    draw: function () {
      var s = '', xs = [70, 160];
      xs.forEach(function (x, si) {
        for (var i = 0; i < 3; i++) {
          var y = 62 + i * 48;
          s += panel(x, y, 50, 36, 3, 2);
          if (i < 2) s += line(x + 25, y + 36, x + 25, y + 48, { w: 1.6 });
          s += line(x, y + 4, x - 12, y + 4, { w: 1.2, c: C.green }) + line(x, y + 32, x - 12, y + 32, { w: 1.2, c: C.green });
          s += diodeU(x - 12, y + 4, y + 32, { s: 6, c: C.green });
        }
        var yp = 36 + si * 24, yn = 232 - si * 12;
        s += F.poly([[x + 25, 62], [x + 25, yp], [252, yp]], { c: C.red, w: 1.8 });
        s += diodeH(252, 292, yp, { s: 6, c: C.purple }) + line(292, yp, 312, yp, { c: C.red, w: 1.8 });
        s += F.poly([[x + 25, 194], [x + 25, yn], [312, yn]], { c: C.blue, w: 1.8 });
      });
      s += line(312, 36, 312, 60, { c: C.red, w: 2.4 }) + line(312, 220, 312, 232, { c: C.blue, w: 2.4 });
      s += box(236, 18, 96, 228, { fill: 'none', c: C.sub, r: 8, w: 1.4, dash: '5 4' });
      s += t(284, 262, '접속함', { a: 'm', b: 1, size: 15, c: C.sub });
      s += F.poly([[312, 46], [400, 46], [400, 104]], { c: C.red, w: 1.8 }) + F.poly([[312, 226], [400, 226], [400, 170]], { c: C.blue, w: 1.8 });
      s += box(360, 104, 80, 66, { fill: C.greenL, c: C.green, label: '인버터', size: 15 });
      s += t(410, 30, '(+) 적색', { a: 'm', size: 13, b: 1, c: C.red }) + t(410, 244, '(−) 청색', { a: 'm', size: 13, b: 1, c: C.blue });
      s += callout(58, 204, 20, 262, '바이패스 — 모듈마다', { a: 's', c: C.green, tc: C.green, b: 1, size: 14, ans: 1 });
      s += callout(272, 66, 272, 92, '역류방지', { a: 'm', c: C.purple, tc: C.purple, b: 1, size: 14, ans: 1 });
      s += t(272, 110, '직렬군마다', { a: 'm', size: 13, c: C.purple, b: 1 });
      return F.svg(480, 280, s);
    } },

  bipv: { cards: ['2|설치유형과 수명'],
    cap: '건물일체형(BIPV)은 모듈이 곧 지붕·외벽 자재, 건물부착형(BAPV)은 지붕·외벽 위에 붙인다',
    draw: function () {
      var s = '';
      function house(x, integ) {
        var g = box(x + 20, 120, 160, 90, { fill: '#fff', r: 2, w: 1.8 }) + box(x + 88, 160, 26, 50, { fill: C.grayL, r: 2, w: 1.4 });
        if (integ) {
          g += poly([[x + 10, 122], [x + 100, 58], [x + 190, 122]], { close: 1, fill: '#1e3a8a', c: C.ink, w: 1.8 });
          for (var i = 1; i < 6; i++) g += line(x + 10 + i * 15, 122 - i * 10.7, x + 190 - i * 15, 122 - i * 10.7, { c: '#93c5fd', w: 0.8 });
          g += box(x + 130, 136, 36, 30, { fill: '#1e3a8a', c: C.ink, r: 1, w: 1.4 });
        } else {
          g += poly([[x + 10, 122], [x + 100, 58], [x + 190, 122]], { close: 1, fill: '#d6b99a', c: C.ink, w: 1.8 });
          g += F.g(poly([[0, 0], [58, -41], [66, -30], [8, 11]], { close: 1, fill: '#1e3a8a', c: C.ink, w: 1.4 }), { x: x + 40, y: 104 });
          g += line(x + 46, 110, x + 50, 104, { w: 1.4 }) + line(x + 96, 76, x + 100, 70, { w: 1.4 });
        }
        return g;
      }
      s += house(20, true) + house(260, false);
      s += t(120, 30, 'BIPV 건물일체형', { a: 'm', b: 1, size: 16, c: C.blue, ans: 1 });
      s += t(120, 234, '모듈이 지붕재·창호 역할까지', { a: 'm', size: 14, b: 1 });
      s += t(360, 30, 'BAPV 건물부착형', { a: 'm', b: 1, size: 16, c: C.orange, ans: 1 });
      s += t(360, 234, '지붕·외벽 위에 밀착해 붙인다', { a: 'm', size: 14, b: 1 });
      s += divider(240, 16, 250);
      return F.svg(480, 256, s);
    } },

  /* ═══════════ 04 태양광 인버터 ═══════════ */

  dcac: { cards: ['3|인버터란'],
    cap: '인버터 — 어레이의 직류를 스위칭(PWM)으로 잘게 끊어 교류로 바꾼다. 직류→교류는 「역변환」',
    draw: function () {
      var s = '';
      s += t(70, 30, '직류', { a: 'm', b: 1, size: 16, c: C.red });
      s += line(20, 100, 120, 100, { c: C.sub, w: 1 }) + line(20, 70, 120, 70, { c: C.red, w: 3 });
      s += arrow(128, 84, 162, 84, { w: 2 });
      s += box(166, 44, 148, 82, { fill: C.greenL, c: C.green, r: 12, w: 1.8 });
      s += t(240, 70, '인버터', { a: 'm', b: 1, size: 17, halo: false });
      s += t(240, 98, '역변환', { a: 'm', b: 1, size: 15, c: C.green, halo: false, ans: 1 });
      s += arrow(318, 84, 352, 84, { w: 2 });
      s += t(412, 30, '교류', { a: 'm', b: 1, size: 16, c: C.blue, ans: 1 });
      s += line(360, 84, 466, 84, { c: C.sub, w: 1 }) + F.path(wave(360, 84, 106, 30, 1.5, 'sine'), { c: C.blue, w: 3 });
      /* 스위칭 펄스 */
      var p = [[40, 200]], x = 40, ws = [4, 9, 14, 17, 14, 9, 4], P = 28;
      ws.forEach(function (w, i) { var xx = 40 + i * P + (P - w) / 2; p.push([xx, 200], [xx, 170], [xx + w, 170], [xx + w, 200]); });
      p.push([40 + 7 * P, 200]);
      s += poly(p, { c: C.orange, w: 1.8 });
      s += F.path(wave(40, 200, 7 * P, 30, 0.5, 'sine'), { c: C.blue, w: 1.6, dash: '5 4' });
      s += t(250, 176, 'PWM 스위칭 — 펄스 폭으로', { size: 14, b: 1, c: C.orange });
      s += t(250, 196, '사인파 모양을 만든다', { size: 14, b: 1, c: C.orange });
      s += t(240, 236, '소자 — 소용량 MOSFET · 중대용량 IGBT', { a: 'm', size: 14, b: 1 });
      return F.svg(480, 254, s);
    } },

  mppt: { cards: ['3|인버터란'],
    cap: 'MPPT(최대전력추종) — 일사량·온도가 바뀌어 곡선이 달라져도 꼭대기(최대전력점)를 따라간다',
    draw: function () {
      var s = '', ox = 60, oy = 210;
      function pv(sc, vmax) {
        var p = [];
        for (var k = 0; k <= 50; k++) { var v = k / 50, i = 1 - Math.pow(v, 9); p.push([ox + vmax * v, oy - sc * v * i * 1.55]); }
        return p;
      }
      var a = pv(150, 340), b = pv(80, 326);
      s += arrow(ox, oy, ox + 380, oy, { w: 1.6, head: 9 }) + arrow(ox, oy, ox, 30, { w: 1.6, head: 9 });
      s += t(ox + 380, oy + 18, '전압 V', { a: 'e', size: 13, c: C.sub }) + t(ox + 8, 34, '전력 P', { size: 13, c: C.sub });
      s += poly(a, { c: C.blue, w: 3 }) + poly(b, { c: C.blue, w: 2, dash: '6 4' });
      function peak(p) { var m = p[0]; p.forEach(function (q) { if (q[1] < m[1]) m = q; }); return m; }
      var pa = peak(a), pb = peak(b);
      s += dot(pa[0], pa[1], 7, C.red) + dot(pb[0], pb[1], 6, C.red);
      s += t(pa[0] - 10, pa[1] - 20, '최대전력점', { a: 'e', b: 1, c: C.red });
      s += t(pb[0] - 12, pb[1] - 16, '일사량 ↓', { a: 'e', b: 1, size: 14, c: C.sub });
      [[0.35, a], [0.5, a], [0.62, a]].forEach(function (z) {
        var q = z[1][Math.round(z[0] * 50)]; s += dot(q[0], q[1], 4, C.orange);
      });
      s += F.route([[a[20][0], a[20][1] - 14], [a[33][0], a[33][1] - 16], [pa[0] - 4, pa[1] - 8]], { c: C.orange, w: 1.8, head: 9 });
      s += t(ox + 20, 240, '인버터가 늘 이 점을 찾아 운전한다', { size: 14, b: 1 });
      return F.svg(480, 256, s);
    } },

  invckt: { cards: ['3|회로방식 3가지'],
    cap: '인버터 회로방식 — 변압기가 크면 안전하지만 무겁고, 변압기가 없으면 가볍고 효율이 높지만 절연이 불완전하다',
    draw: function () {
      var s = '';
      function blk(x, y, w, lab) { return box(x, y, w, 34, { fill: C.greenL, c: C.green, label: lab, size: 13 }); }
      [['상용주파 절연', 22], ['고주파 절연', 106], ['무변압기형', 190]].forEach(function (r) { s += t(16, r[1], r[0], { b: 1, size: 15, c: C.blue }); });
      /* 1 */
      s += blk(16, 44, 70, '인버터') + arrow(88, 61, 110, 61, { w: 1.4, head: 8 });
      s += box(112, 36, 70, 50, { fill: C.grayL, r: 6, w: 1.4 }) + xfmr(147, 61, 2.2);
      s += arrow(184, 61, 204, 61, { w: 1.4, head: 8 }) + t(208, 61, '계통', { size: 14, b: 1 });
      s += t(262, 52, '절연 · 안전 · 회로 간단', { size: 13, b: 1, c: C.green }) + t(262, 72, '무겁고 크다 → 중대용량', { size: 13, b: 1, c: C.red });
      /* 2 */
      s += blk(16, 126, 70, '인버터') + arrow(88, 143, 108, 143, { w: 1.4, head: 8 });
      s += box(110, 126, 40, 34, { fill: C.grayL, r: 6, w: 1.4 }) + xfmr(130, 143, 1.1);
      s += arrow(152, 143, 166, 143, { w: 1.4, head: 8 }) + blk(168, 126, 60, '인버터');
      s += t(130, 172, '고주파 변압기', { a: 'm', size: 12, c: C.sub, b: 1 });
      s += t(262, 134, '소형경량 · 절연은 된다', { size: 13, b: 1, c: C.green }) + t(262, 154, '2단 변환 → 효율↓ · 대용량 곤란', { size: 13, b: 1, c: C.red });
      /* 3 */
      s += blk(16, 210, 70, '인버터') + arrow(88, 227, 108, 227, { w: 1.4, head: 8 });
      s += box(110, 210, 70, 34, { fill: '#fff', c: C.grayM, r: 6, w: 1.4, dash: '5 4' }) + t(145, 227, '변압기 없음', { a: 'm', size: 12, c: C.sub, halo: false });
      s += arrow(182, 227, 204, 227, { w: 1.4, head: 8 }) + t(208, 227, '계통', { size: 14, b: 1 });
      s += t(262, 218, '가볍고 효율↑ · 값이 싸다', { size: 13, b: 1, c: C.green }) + t(262, 238, '상용전원과 절연 불완전', { size: 13, b: 1, c: C.red, ans: 1 });
      s += hdiv(92, 12, 468) + hdiv(180, 12, 468);
      return F.svg(480, 260, s);
    } },

  invset: { cards: ['3|설치 방식 4가지'],
    cap: '인버터 설치 방식 — 인버터를 모듈마다(AC 모듈) · 직렬군마다(스트링) · 절충(멀티스트링) · 전체에 하나(센트럴)',
    draw: function () {
      var s = '';
      function mods(x, y, n, rows) {
        var g = '';
        for (var r = 0; r < rows; r++) for (var i = 0; i < n; i++) g += panel(x + i * 26, y + r * 22, 22, 18, 2, 1);
        return g;
      }
      function inv(x, y, w, lab) { return box(x, y, w, 20, { fill: C.greenL, c: C.green, r: 4, w: 1.4, label: lab || '', size: 11 }); }
      function cell4(ox, oy, title, note, body) {
        return box(ox, oy, 226, 132, { fill: '#fff', c: C.edge, r: 10, w: 1.4 }) + t(ox + 12, oy + 20, title, { b: 1, size: 15, c: C.blue }) +
          t(ox + 12, oy + 118, note, { size: 13, b: 1, c: C.sub }) + body;
      }
      /* AC 모듈 */
      var b1 = mods(24, 46, 4, 1);
      for (var i = 0; i < 4; i++) b1 += line(35 + i * 26, 64, 35 + i * 26, 74, { w: 1.2 }) + inv(26 + i * 26, 74, 18);
      b1 += line(35, 94, 113, 94, { w: 1.4 }) + arrow(113, 94, 150, 94, { w: 1.4, head: 7 }) + t(154, 94, '교류', { size: 12, c: C.sub });
      s += cell4(12, 12, 'AC 모듈', '모듈마다 · 대용량은 비용↑', b1);
      /* 스트링 */
      var b2 = mods(262, 46, 3, 2);
      b2 += F.route([[340, 55], [360, 55]], { w: 1.2, head: 7 }) + F.route([[340, 77], [360, 77]], { w: 1.2, head: 7 });
      b2 += inv(362, 45, 44, 'DC/AC') + inv(362, 67, 44, 'DC/AC');
      s += cell4(250, 12, '스트링', '직렬군마다 · 그늘에 강함 · 중용량', b2);
      /* 멀티스트링 */
      var b3 = mods(24, 186, 3, 2);
      b3 += F.route([[102, 195], [114, 195]], { w: 1.2, head: 7 }) + F.route([[102, 217], [114, 217]], { w: 1.2, head: 7 });
      b3 += box(116, 186, 40, 18, { fill: C.orangeL, c: C.orange, r: 3, w: 1.2, label: 'DC/DC', size: 10 }) + box(116, 208, 40, 18, { fill: C.orangeL, c: C.orange, r: 3, w: 1.2, label: 'DC/DC', size: 10 });
      b3 += F.poly([[156, 195], [168, 195], [168, 217], [156, 217]], { w: 1.2 }) + arrow(168, 206, 180, 206, { w: 1.2, head: 7 }) + inv(182, 196, 44, '인버터');
      s += cell4(12, 152, '멀티스트링', '두 방식의 절충 · 2중 변환', b3);
      /* 센트럴 */
      var b4 = mods(262, 182, 3, 3);
      b4 += F.poly([[340, 191], [352, 191], [352, 235], [340, 235]], { w: 1.2 }) + line(340, 213, 352, 213, { w: 1.2 }) + arrow(352, 213, 364, 213, { w: 1.2, head: 7 });
      b4 += box(366, 196, 64, 34, { fill: C.greenL, c: C.green, r: 4, w: 1.6, label: '인버터 1대', size: 12 });
      s += cell4(250, 152, '센트럴', '대용량 · 고장 나면 전체 정지', b4);
      return F.svg(480, 296, s);
    } },

  island: { cards: ['3|인버터의 기능', '6|운영 방법과 조작 순서'],
    cap: '단독운전 방지 — 계통이 정전되면 인버터가 0.5초 안에 멈춰 배전선로로 전기를 보내지 않고, 복구 5분 뒤 다시 들어간다',
    draw: function () {
      var s = '';
      s += panel(16, 40, 52, 40, 3, 2);
      s += arrow(72, 60, 100, 60, { w: 1.6, head: 8 });
      s += box(102, 40, 80, 40, { fill: C.greenL, c: C.green, label: '인버터', size: 15 });
      s += line(184, 60, 226, 60, { w: 1.8 });
      /* 열린 개폐기 */
      s += dot(226, 60, 4) + line(226, 60, 252, 44, { c: C.red, w: 2.4 }) + dot(256, 60, 4);
      s += line(256, 60, 400, 60, { c: C.sub, w: 1.8, dash: '6 4' });
      s += poly([[430, 26], [414, 96], [446, 96]], { close: 1, fill: 'none', c: C.sub, w: 1.6 }) + line(410, 44, 450, 44, { c: C.sub, w: 1.6 });
      s += t(430, 112, '계통', { a: 'm', b: 1, size: 14, c: C.sub });
      s += line(318, 42, 342, 78, { c: C.red, w: 3 }) + line(342, 42, 318, 78, { c: C.red, w: 3 });
      s += t(330, 98, '정전', { a: 'm', b: 1, size: 15, c: C.red });
      s += t(239, 98, '분리', { a: 'm', b: 1, size: 14, c: C.red });
      s += t(142, 104, '단독운전 검출', { a: 'm', b: 1, size: 14, c: C.green });
      /* 시간 띠 */
      var y = 176;
      s += arrow(24, y, 464, y, { w: 1.6, head: 9 });
      [[40, '정전'], [110, '인버터 정지'], [260, '계통 복구'], [410, '재투입']].forEach(function (a) { s += line(a[0], y - 8, a[0], y + 8, { w: 2 }) + t(a[0], y + 24, a[1], { a: 'm', size: 13, b: 1 }); });
      s += F.dim(40, y - 20, 110, y - 20, '0.5초 이내', { size: 14, ans: 1 });
      s += F.dim(260, y - 20, 410, y - 20, '5분 뒤', { size: 14, ans: 1 });
      s += t(240, 238, '정전 때 배전선로로 역송하지 않게 막는 기능', { a: 'm', size: 13, c: C.sub, b: 1 });
      return F.svg(480, 256, s);
    } },

  /* ═══════════ 05 관련 기기 및 부품 ═══════════ */

  bypass: { cards: ['4|바이패스 소자'],
    cap: '바이패스 다이오드 — 그늘진 모듈은 저항이 커져 발열한다. 전류가 다이오드로 돌아가 스트링이 계속 발전한다',
    draw: function () {
      var s = '', xs = [30, 180, 330], y = 96;
      xs.forEach(function (x, i) {
        s += panel(x, y, 110, 60, 5, 3);
        s += line(x, y + 30, x - 10, y + 30, { w: 1.8 }) + line(x + 110, y + 30, x + 120, y + 30, { w: 1.8 });
        s += F.poly([[x + 4, y], [x + 4, 62]], { c: C.green, w: 1.4 }) + F.poly([[x + 106, 62], [x + 106, y]], { c: C.green, w: 1.4 });
        s += diodeH(x + 4, x + 106, 62, { s: 8, c: C.green });
      });
      /* 그늘 */
      s += box(180, y, 110, 60, { fill: '#000', c: '#000', r: 3, w: 1 }).replace('<rect', '<rect opacity="0.45"');
      s += t(235, 136, '그늘', { a: 'm', b: 1, c: '#fff', halo: false });
      /* 전류 길 */
      s += arrow(146, 44, 196, 44, { c: C.orange, w: 2.4, head: 10 }) + arrow(274, 44, 324, 44, { c: C.orange, w: 2.4, head: 10 });
      s += F.path('M196,44 Q235,34 274,44', { c: C.orange, w: 2.4 });
      s += t(235, 22, '전류가 다이오드(우회로)로 돌아간다', { a: 'm', b: 1, size: 14, c: C.orange, ans: 1 });
      s += callout(270, 62, 336, 186, '바이패스 다이오드', { a: 's', c: C.green, tc: C.green, b: 1, size: 14 });
      s += callout(210, 150, 150, 186, '저항 ↑ · 발열', { a: 'e', c: C.red, tc: C.red, b: 1, size: 14, ans: 1 });
      s += t(240, 222, '모듈마다 · 역내압은 스트링 최대출력 동작전압의 1.5배 이상', { a: 'm', size: 13, b: 1, c: C.sub });
      return F.svg(480, 240, s);
    } },

  spd: { cards: ['4|피뢰 소자 · 서지보호장치(SPD)'],
    cap: 'SPD(서지보호장치) 자리 — 스트링마다(접속함), 기기의 입·출력부. 접지까지 도체는 0.5m 이하로 짧게',
    draw: function () {
      var s = '', Y = 70;
      s += panel(14, 48, 50, 44, 3, 2);
      s += line(64, Y, 110, Y, { w: 2 });
      s += box(110, 36, 110, 150, { fill: 'none', c: C.sub, r: 8, w: 1.4, dash: '5 4' }) + t(165, 204, '접속함', { a: 'm', b: 1, size: 14, c: C.sub });
      s += line(110, Y, 250, Y, { w: 2 });
      s += box(250, 46, 84, 48, { fill: C.greenL, c: C.green, label: '인버터', size: 15 });
      s += line(334, Y, 400, Y, { w: 2 }) + box(400, 50, 66, 40, { fill: C.grayL, label: '분전반', size: 14 });
      function spdAt(x, lab) {
        return dot(x, Y, 4) + line(x, Y, x, 108, { w: 1.6 }) + box(x - 20, 108, 40, 30, { fill: C.orangeL, c: C.orange, label: 'SPD', size: 12 }) +
          line(x, 138, x, 156, { c: C.green, w: 1.8 }) + earthSym(x, 156, { c: C.green }) + (lab ? t(x, 196, lab, { a: 'm', size: 13, b: 1 }) : '');
      }
      s += spdAt(150, '') + spdAt(236, '입력부') + spdAt(362, '출력부');
      s += t(150, 22, '스트링마다', { a: 'm', size: 14, b: 1, c: C.orange, ans: 1 });
      s += F.dim(124, 108, 124, 166, '', {});
      s += t(118, 140, '0.5m 이하', { a: 'e', size: 13, b: 1, c: C.red, ans: 1 });
      s += t(240, 236, '갖출 것 — 동작전압 낮게 · 응답 빠르게 · 정전용량 작게 · 서지내량 크게', { a: 'm', size: 13, b: 1, c: C.sub });
      return F.svg(480, 256, s);
    } },

  lightning: { cards: ['4|피뢰 소자 · 서지보호장치(SPD)'],
    cap: '낙뢰 — 설비에 바로 떨어지는 직격뢰, 근처에 떨어져 전선에 서지전압을 만드는 유도뢰',
    draw: function () {
      var s = '';
      s += t(120, 26, '직격뢰', { a: 'm', b: 1, size: 17, c: C.red });
      s += box(70, 130, 100, 70, { fill: '#fff', r: 3, w: 1.8 }) + panel(76, 110, 88, 20, 4, 1);
      s += bolt(128, 38, 0.95);
      s += t(120, 222, '설비에 직접 — 거의 파괴된다', { a: 'm', size: 14, b: 1 });
      s += divider(240, 16, 236);
      s += t(360, 26, '유도뢰', { a: 'm', b: 1, size: 17, c: C.orange });
      s += bolt(300, 40, 0.9) + line(262, 118, 312, 118, { w: 2 }) + box(272, 118, 30, 82, { fill: C.grayL, r: 2, w: 1.4 });
      s += line(320, 160, 466, 160, { w: 2 });
      s += F.path(wave(334, 160, 70, 12, 2, 'sine'), { c: C.red, w: 2.4 });
      s += arrow(408, 150, 440, 150, { c: C.red, w: 1.8, head: 9 });
      s += t(368, 136, '서지전압', { a: 'm', size: 13, b: 1, c: C.red });
      s += box(430, 168, 38, 32, { fill: C.greenL, c: C.green, r: 4, w: 1.4, label: '기기', size: 12 });
      s += t(360, 222, '근처 낙뢰 → 전선에 유도', { a: 'm', size: 14, b: 1 });
      s += t(360, 72, '전자유도 · 정전유도', { size: 13, b: 1, c: C.sub });
      return F.svg(480, 240, s);
    } },

  dcside: { cards: ['4|개폐기 · 접속함 · 교류 측 기기', '5|배선 후 확인 · 배선공사 범위'],
    cap: '직류 측과 교류 측 — 어레이~인버터 입력은 직류, 인버터 출력~계통연계점은 교류. 분전반·적산전력량계는 교류 측',
    draw: function () {
      var s = '', Y = 120;
      s += panel(10, 98, 48, 44, 3, 2) + t(34, 162, '어레이', { a: 'm', size: 13, b: 1 });
      s += line(58, Y, 80, Y, { w: 2 });
      s += box(80, 92, 88, 56, { fill: C.grayL, label: '접속함', size: 15 });
      s += t(124, 170, '개폐기·SPD\n역류방지', { a: 'm', size: 12, c: C.sub, b: 1 });
      s += line(168, Y, 190, Y, { w: 2 });
      s += box(190, 92, 76, 56, { fill: C.greenL, c: C.green, label: '인버터', size: 15 });
      s += line(266, Y, 286, Y, { w: 2 });
      s += box(286, 92, 70, 56, { fill: C.blueL, c: C.blue, label: '분전반', size: 14, ans: 1 });
      s += line(356, Y, 370, Y, { w: 2 });
      s += box(370, 92, 60, 56, { fill: C.blueL, c: C.blue, label: '적산\n전력량계', size: 12, ans: 1 });
      s += arrow(430, Y, 466, Y, { w: 2 }) + t(448, 162, '계통', { a: 'm', size: 13, b: 1 });
      /* 괄호 */
      s += F.poly([[14, 70], [14, 60], [210, 60], [210, 70]], { c: C.red, w: 2 }) + t(112, 40, '직류 측', { a: 'm', b: 1, size: 16, c: C.red });
      s += F.poly([[246, 70], [246, 60], [462, 60], [462, 70]], { c: C.blue, w: 2 }) + t(354, 40, '교류 측', { a: 'm', b: 1, size: 16, c: C.blue });
      s += t(112, 212, '어레이 → 인버터 입력 측', { a: 'm', size: 13, b: 1, c: C.red });
      s += t(354, 212, '인버터 출력 측 → 계통연계점', { a: 'm', size: 13, b: 1, c: C.blue });
      return F.svg(480, 230, s);
    } },

  turns: { cards: ['4|변압기 — 권수비와 결선'],
    cap: '변압기 권수비 a = V1/V2 = N1/N2 = I2/I1 — 전압은 감은 수에 비례, 전류는 거꾸로(역수)',
    draw: function () {
      var s = '';
      s += box(150, 40, 180, 150, { fill: 'none', c: C.sub, r: 4, w: 14 }).replace('stroke="' + C.sub + '"', 'stroke="' + C.grayM + '"');
      function coil(x, n, dir) {
        var g = '', h = 100 / n;
        for (var i = 0; i < n; i++) g += F.path('M' + x + ',' + r1(65 + i * h) + ' c' + (dir * 22) + ',0 ' + (dir * 22) + ',' + r1(h) + ' 0,' + r1(h), { c: dir < 0 ? C.blue : C.orange, w: 2.4 });
        return g;
      }
      s += coil(150, 6, -1) + coil(330, 3, 1);
      s += line(150, 65, 70, 65, { c: C.blue, w: 1.8 }) + line(150, 165, 70, 165, { c: C.blue, w: 1.8 });
      s += line(330, 65, 410, 65, { c: C.orange, w: 1.8 }) + line(330, 165, 410, 165, { c: C.orange, w: 1.8 });
      s += arrow(64, 150, 64, 80, { c: C.blue, w: 1.6, head: 9 }) + t(56, 115, 'V1', { a: 'e', b: 1, c: C.blue, size: 17 });
      s += arrow(416, 150, 416, 80, { c: C.orange, w: 1.6, head: 9 }) + t(424, 115, 'V2', { b: 1, c: C.orange, size: 17 });
      s += arrow(84, 52, 120, 52, { c: C.blue, w: 1.6, head: 8 }) + t(102, 38, 'I1', { a: 'm', b: 1, c: C.blue });
      s += arrow(360, 52, 396, 52, { c: C.orange, w: 1.6, head: 8 }) + t(378, 38, 'I2', { a: 'm', b: 1, c: C.orange });
      s += t(198, 115, 'N1', { a: 'm', b: 1, size: 17, c: C.blue }) + t(282, 115, 'N2', { a: 'm', b: 1, size: 17, c: C.orange });
      s += t(240, 222, 'a = V1/V2 = N1/N2 = I2/I1', { a: 'm', b: 1, size: 18 });
      s += t(240, 250, '전류비는 권수비의 역수', { a: 'm', b: 1, size: 14, c: C.red, ans: 1 });
      return F.svg(480, 268, s);
    } },

  deltay: { cards: ['4|변압기 — 권수비와 결선'],
    cap: '결선 모양 — △는 제3고조파가 안을 돌고, Y는 중성점을 접지할 수 있고, V는 △에서 1대를 빼고 두 대로 3상을 보낸다',
    draw: function () {
      var s = '';
      function seg(a, b, col, dash) { return line(a[0], a[1], b[0], b[1], { c: col || C.ink, w: 3, dash: dash }); }
      /* △ */
      var A = [80, 50], B = [30, 140], Cc = [130, 140];
      s += seg(A, B) + seg(B, Cc) + seg(Cc, A);
      s += F.path('M80,82 A32,32 0 1,1 64,112', { c: C.purple, w: 1.6 }) + arrow(64, 112, 58, 104, { c: C.purple, w: 1.6, head: 8 });
      s += t(80, 26, '△ 결선', { a: 'm', b: 1, size: 16 });
      s += t(80, 170, '제3고조파가 순환', { a: 'm', size: 13, b: 1, c: C.purple });
      s += t(80, 190, '중성점 접지 불가', { a: 'm', size: 13, b: 1, c: C.red });
      /* Y */
      var N = [240, 100];
      [[240, 46], [196, 140], [284, 140]].forEach(function (p) { s += seg(N, p); });
      s += dot(240, 100, 5) + line(240, 100, 262, 118, { c: C.green, w: 1.4 }) + earthSym(262, 118, { c: C.green });
      s += t(240, 26, 'Y 결선', { a: 'm', b: 1, size: 16 });
      s += t(240, 170, '중성점 접지 가능', { a: 'm', size: 13, b: 1, c: C.green });
      s += t(240, 190, '제3고조파 통로 없음', { a: 'm', size: 13, b: 1, c: C.red });
      /* V */
      var P = [400, 50], Q = [350, 140], R = [450, 140];
      s += seg(P, Q) + seg(P, R) + seg(Q, R, C.grayM, '5 5');
      s += t(400, 26, 'V 결선', { a: 'm', b: 1, size: 16 });
      s += t(400, 170, '변압기 2대로 3상', { a: 'm', size: 13, b: 1 });
      s += t(400, 190, '출력비 약 57.7 %', { a: 'm', size: 13, b: 1, c: C.orange, ans: 1 });
      s += divider(160, 16, 200) + divider(320, 16, 200);
      s += t(240, 222, '△-Y 결선은 1·2차 선간전압에 30° 위상차', { a: 'm', size: 13, b: 1, c: C.sub });
      return F.svg(480, 240, s);
    } },

  peak: { cards: ['4|계통연계용 축전지'],
    cap: '부하평준화(피크 시프트) — 부하가 몰리는 때 태양전지와 축전지를 함께 써 받는 전력이 늘지 않게 한다 (개념)',
    draw: function () {
      var s = '', ox = 50, oy = 210, W = 400, H = 150;
      function X(h) { return ox + W * h / 24; }
      function load(h) { return 0.35 + 0.55 * Math.exp(-Math.pow((h - 14) / 4.2, 2)) + 0.12 * Math.exp(-Math.pow((h - 20) / 2, 2)); }
      var p = [], lim = 0.62, top = [], k;
      for (k = 0; k <= 48; k++) { var h = k / 2; p.push([X(h), oy - H * load(h)]); }
      for (k = 0; k <= 48; k++) { var hh = k / 2, v = load(hh); if (v > lim) top.push([X(hh), oy - H * v]); }
      s += poly([[p[0][0], oy]].concat(p).concat([[p[p.length - 1][0], oy]]), { close: 1, fill: C.grayL, c: C.grayL, w: 0 });
      if (top.length) s += poly([[top[0][0], oy - H * lim]].concat(top).concat([[top[top.length - 1][0], oy - H * lim]]), { close: 1, fill: C.orangeL, c: C.orange, w: 1.2 });
      s += poly(p, { c: C.ink, w: 2.4 });
      s += line(ox, oy - H * lim, ox + W, oy - H * lim, { c: C.red, w: 1.6, dash: '6 4' });
      s += t(ox + W, oy - H * lim - 12, '받는 전력 한도', { a: 'e', size: 13, b: 1, c: C.red });
      s += t(X(14), oy - H * 0.8, '축전지 + 태양전지', { a: 'm', size: 14, b: 1, c: C.orange });
      s += box(X(0), oy - 26, X(6) - X(0), 22, { fill: C.blueL, c: C.blue, r: 3, w: 1.2 });
      s += t(X(3), oy - 15, '야간 충전', { a: 'm', size: 12, b: 1, c: C.blue, halo: false });
      s += arrow(ox, oy, ox + W + 12, oy, { w: 1.4, head: 8 }) + arrow(ox, oy, ox, 40, { w: 1.4, head: 8 });
      [0, 6, 12, 18, 24].forEach(function (h) { s += t(X(h), oy + 16, h + '시', { a: 'm', size: 12, c: C.sub }); });
      s += t(ox + 6, 44, '부하', { size: 13, c: C.sub });
      return F.svg(480, 240, s);
    } },

  /* ═══════════ 06 태양광발전 시공 ═══════════ */

  azimuth: { cards: ['5|현장여건 분석 · 자재 검수 · 안전'],
    cap: '설치 방위각 — 정남향을 기준으로 ±45° 안. 그늘(음영)이 없는 자리를 고른다',
    draw: function () {
      var s = '', cx = 240, cy = 118, R = 92;
      var a0 = Math.PI / 2 - Math.PI / 4, a1 = Math.PI / 2 + Math.PI / 4;
      s += F.path('M' + cx + ',' + cy + ' L' + r1(cx + R * Math.cos(a0)) + ',' + r1(cy + R * Math.sin(a0)) + ' A' + R + ',' + R + ' 0 0,1 ' + r1(cx + R * Math.cos(a1)) + ',' + r1(cy + R * Math.sin(a1)) + ' Z', { fill: C.greenL, c: C.green, w: 1.6 });
      s += F.circle(cx, cy, R, { fill: 'none', c: C.sub, w: 1.4 });
      s += line(cx, cy - R, cx, cy + R, { c: C.sub, w: 1, dash: '4 4' }) + line(cx - R, cy, cx + R, cy, { c: C.sub, w: 1, dash: '4 4' });
      s += t(cx, cy - R - 12, '북', { a: 'm', b: 1 }) + t(cx + R + 10, cy, '동', { b: 1 }) + t(cx - R - 10, cy, '서', { a: 'e', b: 1 });
      s += t(cx, cy + R + 16, '남', { a: 'm', b: 1, c: C.green });
      s += arrow(cx, cy, cx, cy + R - 6, { c: C.green, w: 3 });
      s += F.g(panel(-24, -8, 48, 16, 3, 1), { x: cx, y: cy });
      s += t(cx + R + 6, cy + 70, '+45°', { b: 1, c: C.green, ans: 1 }) + t(cx - R - 6, cy + 70, '−45°', { a: 'e', b: 1, c: C.green, ans: 1 });
      s += t(16, 30, '정남향 ±45°', { b: 1, size: 18, c: C.green, ans: 1 });
      s += t(16, 56, '현장여건: 방위각·경사각\n음영 · 연계점', { size: 13, b: 1, c: C.sub, v: 'top' });
      return F.svg(480, 240, s);
    } },

  found: { cards: ['5|기초 · 설치장소 · 어레이 설계'],
    cap: '기초의 종류 — 파일(암반까지 박음) · 온통(두꺼운 판 하나) · 독립(기둥마다) · 연속(벽을 따라 길게)',
    draw: function () {
      var s = '';
      function ground(ox, oy) { return box(ox, oy, 200, 70, { fill: '#f5ecdf', c: '#f5ecdf', r: 0, w: 0 }) + line(ox, oy, ox + 200, oy, { w: 1.6 }); }
      function col(x, y, h) { return box(x - 6, y - h, 12, h, { fill: C.grayM, r: 1, w: 1.2 }); }
      function cell(ox, oy, title, note) { return t(ox + 100, oy - 60, title, { a: 'm', b: 1, size: 15, c: C.blue }) + t(ox + 100, oy + 84, note, { a: 'm', size: 12, b: 1, c: C.sub }); }
      /* 파일 */
      var ox = 20, oy = 80;
      s += ground(ox, oy) + box(ox, oy + 52, 200, 18, { fill: C.grayM, c: C.grayM, r: 0, w: 0 }) + F.hatch(ox, oy + 52, 200, 18, { gap: 8, c: C.sub });
      s += box(ox + 40, oy - 6, 120, 10, { fill: C.grayL, r: 1, w: 1.2 });
      [70, 130].forEach(function (x) { s += box(ox + x - 5, oy + 4, 10, 56, { fill: C.sub, r: 1, w: 1.2 }); });
      s += col(ox + 70, oy - 6, 34) + col(ox + 130, oy - 6, 34);
      s += t(ox + 196, oy + 44, '암반층', { a: 'e', size: 12, b: 1, c: C.ink }) + cell(ox, oy, '파일기초', '지내력이 약할 때 암반까지');
      /* 온통 */
      ox = 260;
      s += ground(ox, oy) + box(ox + 20, oy - 2, 160, 18, { fill: C.grayL, r: 1, w: 1.4 });
      [50, 100, 150].forEach(function (x) { s += col(ox + x, oy - 2, 34); });
      s += cell(ox, oy, '온통(매트)기초', '두꺼운 슬래브 하나로 전체를');
      /* 독립 */
      ox = 20; oy = 250;
      s += ground(ox, oy);
      [60, 140].forEach(function (x) { s += poly([[ox + x - 26, oy + 24], [ox + x + 26, oy + 24], [ox + x + 26, oy + 12], [ox + x + 8, oy], [ox + x - 8, oy], [ox + x - 26, oy + 12]], { close: 1, fill: C.grayL, w: 1.4 }) + col(ox + x, oy, 34); });
      s += cell(ox, oy, '독립기초', '기둥 하나하나를 따로');
      /* 연속 */
      ox = 260;
      s += ground(ox, oy);
      s += box(ox + 26, oy + 8, 150, 16, { fill: C.grayL, r: 0, w: 1.4 }) + poly([[ox + 26, oy + 8], [ox + 176, oy + 8], [ox + 190, oy], [ox + 40, oy]], { close: 1, fill: C.grayL, w: 1.4 }) +
        poly([[ox + 176, oy + 8], [ox + 190, oy], [ox + 190, oy + 16], [ox + 176, oy + 24]], { close: 1, fill: C.grayM, w: 1.4 });
      s += box(ox + 56, oy - 40, 110, 46, { fill: '#fff', r: 0, w: 1.4 }) + poly([[ox + 56, oy - 40], [ox + 166, oy - 40], [ox + 176, oy - 46], [ox + 66, oy - 46]], { close: 1, fill: C.grayL, w: 1.4 }) +
        poly([[ox + 166, oy - 40], [ox + 176, oy - 46], [ox + 176, oy], [ox + 166, oy + 6]], { close: 1, fill: C.grayM, w: 1.4 });
      s += t(ox + 111, oy - 18, '벽', { a: 'm', size: 13, c: C.sub, halo: false, b: 1 });
      s += cell(ox, oy, '연속(줄)기초', '벽 아래를 따라 길게');
      s += divider(240, 14, 342) + hdiv(176, 12, 468);
      return F.svg(480, 348, s);
    } },

  buried: { cards: ['5|인버터 설치 · 케이블 · 전압강하'],
    cap: '지중 배선 — 중량물 압력을 받는 곳은 1.0m 이상, 받지 않는 곳은 0.6m 이상 묻는다. 30m 를 넘으면 중간에 지중함',
    draw: function () {
      var s = '';
      function sec(ox, depth, lab, heavy) {
        var g = box(ox, 70, 200, 130, { fill: '#f5ecdf', c: '#f5ecdf', r: 0, w: 0 }) + line(ox, 70, ox + 200, 70, { w: 2 });
        var y = 70 + depth * 100;
        g += F.circle(ox + 120, y, 9, { fill: C.orangeL, c: C.orange, w: 1.8 });
        g += F.dim(ox + 60, 70, ox + 60, y, '', {}) + t(ox + 66, 70 + depth * 50, lab, { b: 1, size: 15, c: C.red, ans: 1 });
        if (heavy) {
          g += box(ox + 110, 34, 64, 26, { fill: C.blueL, c: C.blue, r: 4, w: 1.6 }) + box(ox + 90, 42, 24, 18, { fill: C.blueL, c: C.blue, r: 3, w: 1.6 });
          g += F.circle(ox + 104, 62, 7, { fill: C.ink, c: C.ink }) + F.circle(ox + 160, 62, 7, { fill: C.ink, c: C.ink });
        } else {
          for (var i = 0; i < 6; i++) g += F.path('M' + (ox + 100 + i * 12) + ',70 l4,-12 M' + (ox + 104 + i * 12) + ',70 l4,-8', { c: C.green, w: 1.4 });
        }
        return g;
      }
      s += sec(20, 1.0, '1.0m', true) + t(120, 26, '중량물 압력을 받는 곳', { a: 'm', size: 14, b: 1 });
      s += sec(260, 0.6, '0.6m', false) + t(360, 26, '압력 우려가 없는 곳', { a: 'm', size: 14, b: 1 });
      s += divider(240, 16, 206);
      /* 긴 배관 */
      var y = 234;
      s += line(20, y, 460, y, { c: C.orange, w: 4 });
      s += box(226, y - 16, 28, 32, { fill: C.grayL, r: 3, w: 1.6 });
      s += t(240, y + 28, '지중함', { a: 'm', size: 13, b: 1 });
      s += t(100, y - 14, '30m 를 넘으면', { a: 'm', size: 13, b: 1, c: C.sub });
      return F.svg(480, 276, s);
    } },

  earth: { cards: ['5|접지'],
    cap: '접지 — 모듈 프레임·지지대·접속함·인버터 외함 같은 금속 부분은 접지하고, 어레이~인버터 직류전로는 원칙적으로 접지하지 않는다',
    draw: function () {
      var s = '', G = 206;
      s += F.g(poly([[0, 0], [110, -40], [118, -26], [8, 14]], { close: 1, fill: '#1e3a8a', c: C.ink, w: 1.6 }), { x: 26, y: 96 });
      s += line(46, 104, 46, 150, { w: 2.4, c: C.sub }) + line(126, 76, 126, 150, { w: 2.4, c: C.sub });
      s += box(190, 80, 70, 70, { fill: C.grayL, label: '접속함', size: 14 });
      s += box(320, 76, 80, 76, { fill: C.greenL, c: C.green, label: '인버터', size: 15 });
      /* 직류전로 */
      s += F.poly([[128, 84], [160, 84], [160, 100], [190, 100]], { c: C.red, w: 1.8 }) + F.poly([[128, 94], [150, 94], [150, 124], [190, 124]], { c: C.blue, w: 1.8 });
      s += line(260, 100, 320, 100, { c: C.red, w: 1.8 }) + line(260, 124, 320, 124, { c: C.blue, w: 1.8 });
      s += t(290, 52, '직류전로 — 비접지', { a: 'm', b: 1, size: 14, c: C.red, ans: 1 });
      s += line(290, 60, 290, 96, { c: C.red, w: 1, dash: '3 3' });
      /* 접지선 */
      var pts = [[126, 150], [225, 150], [360, 152]];
      s += line(40, G, 380, G, { c: C.green, w: 2.4 });
      pts.forEach(function (p) { s += line(p[0], p[1], p[0], G, { c: C.green, w: 2 }) + dot(p[0], G, 4, C.green); });
      s += line(46, 150, 46, G, { c: C.green, w: 2 }) + dot(46, G, 4, C.green);
      s += earthSym(380, G, { c: C.green });
      s += t(20, 238, '프레임 · 지지대 · 외함 · 금속배관 → 접지', { size: 14, b: 1, c: C.green });
      s += t(470, 238, '구리 6mm² 이상', { a: 'e', size: 13, b: 1, c: C.sub });
      return F.svg(480, 256, s);
    } },

  /* ═══════════ 07 태양광발전시스템 운영 ═══════════ */

  kwruler: { cards: ['6|용량으로 갈리는 숫자들'],
    cap: '용량으로 갈리는 숫자 — 100 · 250 · 1,000 · 3,000 kW 에서 무엇이 바뀌는지 (눈금은 로그)',
    draw: function () {
      var s = '', ox = 40, W = 400;
      function X(kw) { return ox + W * (Math.log(kw) / Math.LN10 - 2) / 2; }
      s += line(ox, 130, ox + W, 130, { w: 3 });
      var ms = [
        [100, '100', ['연계전압', '미만 단상 220V', '이상 3상 22.9kV'], -1, C.blue],
        [250, '250', ['안전관리', '미만 개인대행자'], 1, C.purple],
        [1000, '1,000', ['이하 한전 직접거래', '이상 상주 안전관리자'], -1, C.green],
        [3000, '3,000', ['사업 허가', '초과 장관(전기위원회)', '이하 시·도지사'], 1, C.orange],
        [10000, '10,000', ['이상', '공사 전 인가'], -1, C.red]
      ];
      ms.forEach(function (m) {
        var x = X(m[0]), up = m[3] < 0;
        s += F.circle(x, 130, 7, { fill: m[4], c: m[4] });
        s += t(x, up ? 150 : 110, m[1], { a: 'm', b: 1, size: 15, c: m[4], ans: m[0] === 1000 || m[0] === 3000 });
        var y0 = up ? 176 : 22;
        m[2].forEach(function (l, i) { s += t(Math.min(Math.max(x, 60), 424), y0 + i * 18, l, { a: 'm', size: i ? 12 : 13, b: 1, c: i ? C.ink : m[4] }); });
      });
      return F.svg(480, 240, s);
    } },

  onoff: { cards: ['6|운영 방법과 조작 순서'],
    cap: '긴급 점검 순서 — 끌 때는 접속함 차단기 → 인버터, 켤 때는 거꾸로 인버터 → 차단기',
    draw: function () {
      var s = '';
      function st(x, y, lab, fill, c, n) { return box(x, y, 104, 40, { fill: fill, c: c, label: lab, size: 13 }) + F.num(x + 4, y + 2, n, { c: c, r: 10, size: 12 }); }
      s += t(20, 26, '끌 때 (off)', { b: 1, size: 15, c: C.red }) + t(460, 26, '켤 때 (on)', { a: 'e', b: 1, size: 15, c: C.green });
      s += st(16, 44, '접속함 차단기', C.redL, C.red, 1);
      s += st(76, 110, '인버터', C.redL, C.red, 2);
      s += box(188, 170, 104, 40, { fill: C.grayL, label: '점검', size: 15 });
      s += st(300, 110, '인버터', C.greenL, C.green, 3);
      s += st(360, 44, '접속함 차단기', C.greenL, C.green, 4);
      s += arrow(70, 86, 108, 108, { c: C.red, w: 1.8 }) + arrow(150, 152, 196, 170, { c: C.red, w: 1.8 });
      s += arrow(286, 170, 330, 152, { c: C.green, w: 1.8 }) + arrow(372, 108, 410, 86, { c: C.green, w: 1.8 });
      s += line(240, 40, 240, 160, { c: C.grayM, w: 1.2, dash: '4 4' }) + t(240, 30, '거울처럼 반대', { a: 'm', size: 13, b: 1, c: C.sub, ans: 1 });
      s += t(240, 236, '운전 시작: 교류 차단기 먼저 on → 직류 on → 5분 뒤 인버터 정상 확인', { a: 'm', size: 12, b: 1, c: C.sub });
      return F.svg(480, 252, s);
    } },

  megger: { cards: ['6|점검의 종류와 주기', '7|절연저항 · 측정 기준'],
    cap: '절연저항 측정 — 절연저항계(메거)로 DC 500V 를 걸어 모듈–접지 0.2MΩ 이상, 출력단자–접지 1MΩ 이상인지 본다',
    draw: function () {
      var s = '';
      s += F.g(poly([[0, 0], [130, -46], [138, -32], [8, 14]], { close: 1, fill: '#1e3a8a', c: C.ink, w: 1.6 }), { x: 24, y: 104 });
      s += box(20, 104, 150, 8, { fill: C.sub, c: C.ink, r: 2, w: 1 });
      s += line(40, 112, 40, 150, { w: 2, c: C.sub }) + line(150, 112, 150, 150, { w: 2, c: C.sub });
      s += line(20, 150, 180, 150, { w: 1.6 }) + earthSym(100, 150);
      /* 메거 */
      s += box(300, 40, 150, 100, { fill: C.grayL, r: 12, w: 1.8 });
      s += t(375, 58, '절연저항계', { a: 'm', b: 1, size: 15, halo: false });
      s += F.path('M339,112 A36,36 0 0,1 411,112', { c: C.ink, w: 1.6 }) + line(375, 112, 396, 86, { c: C.red, w: 2.2 }) + dot(375, 112, 4);
      s += t(375, 128, 'MΩ', { a: 'm', b: 1, size: 14, halo: false });
      s += F.circle(315, 150, 7, { fill: C.red, c: C.red }) + F.circle(435, 150, 7, { fill: C.ink, c: C.ink });
      s += t(327, 166, 'L', { b: 1 }) + t(447, 166, 'E', { b: 1 });
      s += F.poly([[315, 157], [315, 190], [214, 190], [214, 66], [164, 66]], { c: C.red, w: 1.8 });
      s += F.poly([[435, 157], [435, 212], [100, 212], [100, 168]], { c: C.ink, w: 1.8 });
      s += t(222, 120, '출력단자(L)', { size: 13, b: 1, c: C.red }) + t(270, 226, '접지(E)', { a: 'm', size: 13, b: 1 });
      s += t(20, 26, 'DC 500V', { b: 1, size: 16, c: C.orange });
      s += t(20, 252, '모듈–접지 0.2MΩ 이상', { size: 13, b: 1, c: C.blue, ans: 1 });
      s += t(250, 252, '출력단자–접지 1MΩ 이상', { size: 13, b: 1, c: C.blue, ans: 1 });
      return F.svg(480, 270, s);
    } },

  pyrano: { cards: ['6|계측기구와 표시장치'],
    cap: '일사계 — 유리 돔 안의 흑체 수광판이 빛을 거의 다 흡수해 열로 바꾸고, 열전대가 그 온도를 전기신호로 바꾼다',
    draw: function () {
      var s = '', cx = 190;
      s += F.path('M110,140 A80,80 0 0,1 270,140', { fill: '#e0f2fe', c: C.blue, w: 2 });
      s += box(140, 128, 100, 12, { fill: C.ink, c: C.ink, r: 2, w: 1 });
      for (var i = 0; i < 5; i++) s += F.path('M' + (150 + i * 20) + ',142 v12 l6,6 v10', { c: C.orange, w: 1.6 });
      s += box(90, 140, 200, 50, { fill: C.grayL, r: 6, w: 1.8 });
      s += line(290, 170, 340, 170, { w: 2 }) + line(340, 170, 340, 200, { w: 2 });
      s += arrow(210, 20, 196, 124, { c: C.orange, w: 2 }) + arrow(150, 26, 170, 124, { c: C.orange, w: 2 }) + t(236, 22, '빛', { b: 1, c: C.orange });
      s += callout(250, 88, 330, 60, '유리 돔', { a: 's', b: 1 });
      s += callout(236, 132, 330, 110, '흑체 수광판 → 열', { a: 's', b: 1, ans: 1 });
      s += callout(200, 160, 330, 146, '열전대 → 전기신호', { a: 's', b: 1, c: C.orange, tc: C.orange, ans: 1 });
      s += t(340, 220, '신호', { a: 'm', size: 13, c: C.sub, b: 1 });
      return F.svg(480, 236, s);
    } },

  measure: { cards: ['6|계측기구와 표시장치'],
    cap: '계측 시스템 — 검출기가 잡고, 신호변환기가 먼 곳으로 전송하고, 연산·기억·표시한다. 소규모일수록 항목을 줄인다',
    draw: function () {
      var s = '';
      s += sun(40, 60, 11) + box(30, 96, 20, 44, { fill: '#fff', c: C.red, r: 10, w: 1.6 }) + F.circle(40, 142, 9, { fill: C.red, c: C.red });
      s += box(14, 30, 70, 130, { fill: 'none', c: C.sub, r: 10, w: 1.4, dash: '4 3' });
      s += t(49, 180, '검출기', { a: 'm', b: 1, size: 14 }) + t(49, 198, '(센서)', { a: 'm', size: 12, c: C.sub });
      s += arrow(88, 96, 116, 96, { w: 1.8 });
      s += box(118, 70, 96, 52, { fill: C.orangeL, c: C.orange, label: '신호변환기', size: 14, ans: 1 });
      s += t(166, 140, '트랜스듀서', { a: 'm', size: 12, c: C.sub, b: 1 });
      s += arrow(216, 96, 262, 96, { c: C.orange, w: 2, flow: true }) + t(239, 80, '전송', { a: 'm', size: 13, b: 1, c: C.orange });
      s += box(264, 70, 76, 52, { fill: C.grayL, label: '연산장치', size: 13 });
      s += arrow(342, 86, 366, 64, { w: 1.4, head: 8 }) + arrow(342, 106, 366, 128, { w: 1.4, head: 8 });
      s += box(368, 40, 96, 40, { fill: C.blueL, c: C.blue, label: '기억장치', size: 13 });
      s += box(368, 112, 96, 40, { fill: C.blueL, c: C.blue, label: '표시장치', size: 13 });
      s += t(240, 226, '계측기는 24시간 전기를 쓴다 → 소규모는 항목을 최소한으로', { a: 'm', size: 13, b: 1 });
      return F.svg(480, 244, s);
    } },

  /* ═══════════ 08 유지보수 ═══════════ */

  stairs: { cards: ['7|점검의 종류와 주기'],
    cap: '정기점검 횟수 — 설비용량이 커질수록 한 달에 1 · 2 · 3 · 4회 이상으로 늘어난다',
    draw: function () {
      var s = '', ox = 60, oy = 200, rows = [['300kW 이하', 1], ['500kW 이하', 2], ['700kW 이하', 3], ['1,000kW 이하', 4]];
      rows.forEach(function (r, i) {
        var x = ox + i * 96, h = r[1] * 34;
        s += box(x, oy - h, 84, h, { fill: i === 0 ? C.blue : C.blueL, c: C.blue, r: 4, w: 1.4 });
        s += t(x + 42, oy - h - 14, '월 ' + r[1] + '회', { a: 'm', b: 1, size: 16, c: C.blue, ans: i < 2 });
        s += t(x + 42, oy + 18, r[0], { a: 'm', size: 13, b: 1 });
      });
      s += line(ox - 10, oy, ox + 390, oy, { w: 1.6 });
      s += t(20, 30, '일상점검 1개월 · 육안   정기검사 4년   임시점검 = 사고 때', { size: 13, b: 1, c: C.sub });
      return F.svg(480, 236, s);
    } },

  vocisc: { cards: ['7|고장진단 — 개방전압과 단락전류'],
    cap: '고장진단 — 개방전압은 직류전압계를 걸어서, 단락전류는 직류전류계로 단자를 이어서 잰다',
    draw: function () {
      var s = '';
      function string(x) { var g = ''; for (var i = 0; i < 3; i++) g += panel(x, 50 + i * 42, 56, 36, 3, 2); return g + line(x + 28, 86, x + 28, 92, { w: 1.4 }) + line(x + 28, 128, x + 28, 134, { w: 1.4 }); }
      s += t(120, 24, '개방전압 Voc', { a: 'm', b: 1, size: 16, c: C.blue, ans: 1 });
      s += string(40);
      s += F.poly([[68, 50], [68, 36], [170, 36], [170, 96]], { c: C.red, w: 1.8 }) + meter(170, 112, 'V', { c: C.blue, fill: C.blueL }) + F.poly([[170, 128], [170, 190], [68, 190], [68, 176]], { c: C.blue, w: 1.8 });
      s += t(120, 214, '직류전압계 (교류 ✕)', { a: 'm', size: 14, b: 1 });
      s += divider(240, 16, 232);
      s += t(360, 24, '단락전류 Isc', { a: 'm', b: 1, size: 16, c: C.orange });
      s += string(280);
      s += F.poly([[308, 50], [308, 36], [410, 36], [410, 96]], { c: C.red, w: 1.8 }) + meter(410, 112, 'A', { c: C.orange, fill: C.orangeL }) + F.poly([[410, 128], [410, 190], [308, 190], [308, 176]], { c: C.blue, w: 1.8 });
      s += t(360, 214, '직류전류계 → 모듈 이상 여부', { a: 'm', size: 14, b: 1 });
      s += t(240, 246, '재는 때 — 맑은 날, 해가 남쪽에 있을 때 전후 1시간', { a: 'm', size: 13, b: 1, c: C.sub });
      return F.svg(480, 262, s);
    } },

  /* ═══════════ 09 안전관리 ═══════════ */

  ppe: { cards: ['8|보호구와 방호구 — 7,000 vs 25,000'],
    cap: '보호구는 작업자 몸에(7,000V 이하), 방호구는 전로의 충전부에 씌운다(25,000V 이하)',
    draw: function () {
      var s = '';
      /* 사람 */
      var x = 110;
      s += F.path('M' + (x - 22) + ',58 a22,22 0 0,1 44,0 z', { fill: C.orange, c: C.orange, w: 1.6 }) + line(x - 28, 58, x + 28, 58, { c: C.orange, w: 3 });
      s += F.circle(x, 72, 14, { fill: '#fde2c8', w: 1.4 });
      s += box(x - 22, 88, 44, 70, { fill: C.blueL, c: C.blue, r: 8, w: 1.6 });
      s += line(x - 22, 98, x - 42, 140, { w: 6, c: C.blueL }) + line(x + 22, 98, x + 42, 140, { w: 6, c: C.blueL });
      s += F.circle(x - 44, 146, 9, { fill: C.orange, c: C.orange }) + F.circle(x + 44, 146, 9, { fill: C.orange, c: C.orange });
      s += line(x - 10, 158, x - 12, 200, { w: 8, c: C.sub }) + line(x + 10, 158, x + 12, 200, { w: 8, c: C.sub });
      s += box(x - 26, 196, 22, 16, { fill: C.orange, c: C.orange, r: 3, w: 1 }) + box(x + 4, 196, 22, 16, { fill: C.orange, c: C.orange, r: 3, w: 1 });
      s += callout(x + 20, 50, 160, 40, '안전모', { a: 's', size: 14, b: 1 });
      s += callout(x + 52, 146, 160, 120, '고무장갑', { a: 's', size: 14, b: 1 });
      s += callout(x + 26, 204, 160, 196, '고무절연장화', { a: 's', size: 14, b: 1 });
      s += t(110, 24, '절연용 보호구 — 몸에', { a: 'm', b: 1, size: 15, c: C.orange }) ;
      s += t(110, 250, '7,000V 이하', { a: 'm', b: 1, size: 16, c: C.orange, ans: 1 });
      s += divider(250, 16, 262);
      /* 전주 */
      var pole = line(370, 60, 370, 200, { w: 8, c: C.sub }) + line(300, 80, 440, 80, { w: 5, c: C.sub });
      [316, 424].forEach(function (xx) { pole += box(xx - 8, 62, 16, 18, { fill: C.greenL, c: C.green, r: 3, w: 1.6 }); });
      pole += line(262, 58, 470, 58, { w: 2 });
      pole += box(292, 50, 50, 16, { fill: C.greenL, c: C.green, r: 8, w: 1.6 }) + box(400, 50, 50, 16, { fill: C.greenL, c: C.green, r: 8, w: 1.6 });
      pole += callout(300, 66, 290, 104, '절연커버', { a: 'e', size: 13, b: 1, c: C.green });
      pole += callout(424, 76, 440, 110, '애자커버', { a: 'm', size: 13, b: 1, c: C.green });
      s += F.g(pole, { y: 18 });
      s += t(424, 176, '고무판 · 절연관\n절연시트', { a: 'm', size: 13, b: 1, c: C.green });
      s += t(370, 24, '절연용 방호구 — 충전부에', { a: 'm', b: 1, size: 15, c: C.green });
      s += t(370, 250, '25,000V 이하', { a: 'm', b: 1, size: 16, c: C.green, ans: 1 });
      return F.svg(480, 268, s);
    } },

  lockout: { cards: ['8|정전작업 5단계와 활선작업', '7|점검작업 시 주의사항'],
    cap: '정전작업 5단계 — 전원차단 → 투입방지 → 무전압 확인 → 단락접지 → 작업장소 보호',
    draw: function () {
      var s = '', X = [48, 140, 232, 324, 416], y = 70;
      /* ① 차단 */
      s += dot(30, y, 4) + line(30, y, 58, y - 18, { c: C.red, w: 2.6 }) + dot(66, y, 4);
      /* ② 투입방지 — 자물쇠 */
      s += F.path('M130,' + (y - 8) + ' v-10 a10,10 0 0,1 20,0 v10', { w: 2.4 }) + box(124, y - 8, 32, 26, { fill: C.orangeL, c: C.orange, r: 4, w: 1.6 });
      s += box(158, y + 6, 20, 14, { fill: C.yellowL, c: C.orange, r: 2, w: 1 });
      /* ③ 검전기 */
      s += F.g(box(-6, -30, 12, 58, { fill: C.grayL, r: 5, w: 1.6 }) + F.circle(0, -34, 6, { fill: C.greenL, c: C.green }), { x: 232, y: y + 4, r: 20 });
      s += line(206, y + 24, 258, y + 24, { w: 2 });
      /* ④ 단락접지 */
      s += line(300, y - 18, 300, y + 4, { w: 2 }) + line(324, y - 18, 324, y + 4, { w: 2 }) + line(348, y - 18, 348, y + 4, { w: 2 });
      s += line(300, y + 4, 348, y + 4, { c: C.green, w: 2.4 }) + line(324, y + 4, 324, y + 16, { c: C.green, w: 2.4 }) + earthSym(324, y + 16, { c: C.green });
      /* ⑤ 보호 — 방책 */
      s += line(392, y + 24, 392, y - 14, { w: 2 }) + line(440, y + 24, 440, y - 14, { w: 2 });
      s += box(388, y - 14, 56, 10, { fill: C.orange, c: C.orange, r: 2, w: 1 }) + box(388, y + 4, 56, 10, { fill: C.orange, c: C.orange, r: 2, w: 1 });
      var lab = ['전원차단', '투입방지', '무전압 확인', '단락접지', '작업장소 보호'];
      lab.forEach(function (l, i) {
        s += F.num(X[i], 128, i + 1, { c: C.blue });
        s += t(X[i], 156, l, { a: 'm', b: 1, size: 14, ans: 1 });
        if (i < 4) s += arrow(X[i] + 16, 128, X[i + 1] - 16, 128, { w: 1.4, head: 8 });
      });
      s += t(240, 190, '작업 후 설치한 접지선은 반드시 뗀다 — 5단계에는 없다', { a: 'm', size: 13, b: 1, c: C.sub });
      return F.svg(480, 208, s);
    } },

  /* ═══════════ 10 신재생에너지 관련 법규 ═══════════ */

  volt: { cards: ['9|전압의 구분'],
    cap: '전압의 구분 — 저압은 교류 1kV · 직류 1.5kV 이하, 특고압은 둘 다 7kV 초과',
    draw: function () {
      var s = '', ox = 70, k = 44;
      function bar(y, lo, name, col) {
        var g = t(ox - 10, y + 16, name, { a: 'e', b: 1, size: 16 });
        g += box(ox, y, lo * k, 32, { fill: C.greenL, c: C.green, r: 0, w: 1.4, label: '저압', size: 13 });
        g += box(ox + lo * k, y, (7 - lo) * k, 32, { fill: C.orangeL, c: C.orange, r: 0, w: 1.4, label: '고압', size: 14 });
        g += box(ox + 7 * k, y, 2 * k, 32, { fill: C.redL, c: C.red, r: 0, w: 1.4, label: '특고압', size: 13 });
        g += t(ox + lo * k, y - 10, lo + 'kV', { a: 'm', b: 1, size: 14, c: col, ans: 1 });
        return g;
      }
      s += bar(46, 1, '교류', C.green) + bar(126, 1.5, '직류', C.green);
      s += line(ox + 7 * k, 30, ox + 7 * k, 170, { c: C.red, w: 1.6, dash: '5 4' }) + t(ox + 7 * k, 186, '7kV', { a: 'm', b: 1, c: C.red, ans: 1 });
      s += t(240, 216, '경계 숫자는 1 · 1.5 · 7 셋뿐 (눈금 비율은 대략)', { a: 'm', size: 13, b: 1, c: C.sub });
      return F.svg(480, 234, s);
    } },

  market: { cards: ['9|전기사업법'],
    cap: '전력 거래 — 발전사업자는 전력시장을 거쳐 판매사업자에게 판다. 신재생 1,000kW 이하는 시장을 거치지 않고 거래할 수 있다',
    draw: function () {
      var s = '';
      s += box(14, 70, 100, 56, { fill: C.greenL, c: C.green, label: '발전사업자', size: 14 });
      s += arrow(116, 98, 162, 98, { w: 2 });
      s += box(164, 70, 110, 56, { fill: C.blueL, c: C.blue, label: '전력시장', size: 15 });
      s += t(219, 142, '(한국전력거래소)', { a: 'm', size: 12, c: C.sub });
      s += arrow(276, 98, 318, 98, { w: 2 });
      s += box(320, 70, 100, 56, { fill: C.grayL, label: '전기판매\n사업자', size: 14 });
      s += arrow(422, 98, 446, 98, { w: 2 }) + lamp(460, 98);
      s += F.route([[64, 128], [64, 188], [370, 188], [370, 130]], { c: C.orange, w: 2.2, dash: '6 4' });
      s += t(217, 206, '신재생 1,000kW 이하 — 시장을 거치지 않고 거래', { a: 'm', size: 14, b: 1, c: C.orange, ans: 1 });
      s += t(219, 44, '「발전사업」 = 전력시장을 통해 판매사업자에게 공급', { a: 'm', size: 13, b: 1 });
      s += t(240, 238, '시장에서 직접 사는 사용자 = 수전설비 30,000kVA 이상', { a: 'm', size: 13, b: 1, c: C.sub });
      return F.svg(480, 256, s);
    } },

  kecearth: { cards: ['9|KEC — 접지'],
    cap: 'KEC 접지극 — 지하 0.75m 이상에 묻고, 철주 곁이면 1m 이상 떼어 묻는다. 접지도체는 지하 0.75m ~ 지상 2m 를 합성수지관으로 덮는다',
    draw: function () {
      var s = '', G = 150, M = 40;   /* 지표면 y · 1m = 40 */
      s += box(10, G, 460, 120, { fill: '#f5ecdf', c: '#f5ecdf', r: 0, w: 0 }) + line(10, G, 470, G, { w: 2 });
      s += t(466, G - 10, '지표면', { a: 'e', size: 13, b: 1, c: C.sub });
      /* 철주 */
      s += box(150, 20, 16, G + 36 - 20, { fill: C.grayM, r: 2, w: 1.6 });
      /* 합성수지관 + 접지도체 */
      s += box(172, G - 2 * M, 12, 2 * M + 0.75 * M, { fill: C.grayL, c: C.sub, r: 3, w: 1.4 });
      s += F.poly([[178, 50], [178, G + 0.75 * M + 6], [178 + M, G + 0.75 * M + 6], [178 + M, G + 0.75 * M + 30]], { c: C.green, w: 2.4 });
      s += box(178 + M - 20, G + 0.75 * M + 30, 40, 10, { fill: C.green, c: C.green, r: 2, w: 1 });
      s += t(178 + M + 26, G + 0.75 * M + 36, '접지극', { b: 1, size: 14, c: C.green });
      /* 치수 */
      s += F.dim(120, G, 120, G + 0.75 * M + 30, '', {}) + t(114, G + 34, '0.75m 이상', { a: 'e', b: 1, size: 14, c: C.red, ans: 1 });
      s += F.dim(166, G + 0.75 * M + 58, 178 + M, G + 0.75 * M + 58, '', {}) + t(190, G + 0.75 * M + 76, '철주에서 1m 이상', { a: 'm', b: 1, size: 13, c: C.red, ans: 1 });
      s += F.dim(200, G - 2 * M, 200, G, '', {}) + t(206, G - M, '지상 2m', { b: 1, size: 13, c: C.blue });
      s += callout(184, G + 20, 290, G + 20, '합성수지관', { a: 's', size: 14, b: 1, c: C.blue, tc: C.blue }) + t(296, G + 40, '지하 0.75m ~ 지상 2m', { size: 12, b: 1, c: C.blue });
      s += t(250, 36, '금속 수도관로(3Ω 이하)도 접지극 가능', { size: 12, b: 1, c: C.sub });
      s += t(250, 76, '철주 밑 0.3m 이상 깊이에 묻으면\n떼지 않아도 된다', { size: 12, b: 1, c: C.sub });
      return F.svg(480, 270, s);
    } },

  };
})();
