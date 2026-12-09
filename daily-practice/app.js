'use strict';
(function () {
  var BANK = window.DailyPracticeBank;
  if (!BANK) return;

  var PAGE_ID = 'daily-practice';
  var STORE_KEY = 'daily-practice-v1';
  var qMap = {};
  BANK.questions.forEach(function (q) { qMap[q.id] = q; });

  function defaultDayIndex() {
    var d = new Date();
    return ((d.getDate() - 1) % BANK.dailyPlans.length) + 1;
  }

  function loadState() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        return {
          solved: raw.solved || {},
          misses: raw.misses || {},
          checkedDays: raw.checkedDays || {},
          wrongBook: raw.wrongBook || {},
          lastDay: raw.lastDay || defaultDayIndex()
        };
      }
    } catch (e) {}
    return { solved: {}, misses: {}, checkedDays: {}, wrongBook: {}, lastDay: defaultDayIndex() };
  }

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  var state = loadState();
  var activeTab = 'today'; // today | calc | struct | unit | geo | word | formula | wrong
  var activeDay = Math.min(Math.max(1, Number(state.lastDay) || 1), BANK.dailyPlans.length);
  var activeSub = {
    calc: 'mixed',
    struct: 'tree',
    unit: 'len',
    geo: 'all',
    word: 'all',
    formula: 'read',
    wrong: 'pending' // pending | mastered | all
  };
  var activePage = { calc: 0, struct: 0, unit: 0, geo: 0, word: 0, wrong: 0 };
  var dotSelection = {}; // qid -> [r, c]

  function $(id) { return document.getElementById(id); }
  function report() { return window.KejianReport; }

  function normNum(raw) {
    var s = String(raw == null ? '' : raw)
      .replace(/[\uFF10-\uFF19]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0); })
      .trim();
    if (/^\d+$/.test(s) && s.length > 1) s = s.replace(/^0+(?=\d)/, '');
    return s;
  }

  function normExpr(raw) {
    var s = String(raw == null ? '' : raw)
      .replace(/[\uFF10-\uFF19]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0); })
      .replace(/（/g, '(').replace(/）/g, ')')
      .replace(/\*|x|X/g, '×')
      .replace(/\//g, '÷')
      .replace(/＋/g, '+')
      .replace(/－|—|–/g, '-')
      .replace(/\s+/g, '');
    var eqIdx = s.indexOf('=');
    if (eqIdx > 0) s = s.slice(0, eqIdx);
    return s;
  }

  function safeEvalExpr(expr) {
    var js = normExpr(expr).replace(/×/g, '*').replace(/÷/g, '/');
    if (!/^[0-9+\-*/()]+$/.test(js)) return null;
    try {
      var val = Function('"use strict"; return (' + js + ');')();
      if (typeof val === 'number' && isFinite(val)) return val;
    } catch (e) {}
    return null;
  }

  // === SVG Generators ===
  function renderTreeSVG(t) {
    var isL = (t.pos === 'L');
    var topCx = isL ? 210 : 120;
    var sideX = isL ? 95 : 235;
    var botCx = 165;
    return (
      '<svg viewBox="0 0 330 165" width="330" role="img" aria-label="树杈综合运算图">' +
        '<rect x="' + (topCx - 66) + '" y="10" width="46" height="32" rx="8" fill="#FFFDF8" stroke="#1E2B45" stroke-width="2"/>' +
        '<text x="' + (topCx - 43) + '" y="32" text-anchor="middle" font-size="16" font-weight="800" fill="#1E2B45">' + t.tL + '</text>' +
        '<text x="' + topCx + '" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#B57A25">' + t.op1 + '</text>' +
        '<rect x="' + (topCx + 20) + '" y="10" width="46" height="32" rx="8" fill="#FFFDF8" stroke="#1E2B45" stroke-width="2"/>' +
        '<text x="' + (topCx + 43) + '" y="32" text-anchor="middle" font-size="16" font-weight="800" fill="#1E2B45">' + t.tR + '</text>' +
        '<line x1="' + (topCx - 43) + '" y1="42" x2="' + topCx + '" y2="70" stroke="#8C6226" stroke-width="2.2"/>' +
        '<line x1="' + (topCx + 43) + '" y1="42" x2="' + topCx + '" y2="70" stroke="#8C6226" stroke-width="2.2"/>' +
        '<rect x="' + (topCx - 24) + '" y="70" width="48" height="32" rx="8" fill="#FDF3DC" stroke="#B57A25" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<text x="' + topCx + '" y="91" text-anchor="middle" font-size="15" font-weight="800" fill="#8A540E">?</text>' +
        '<rect x="' + (sideX - 24) + '" y="70" width="48" height="32" rx="8" fill="#FFFDF8" stroke="#1E2B45" stroke-width="2"/>' +
        '<text x="' + sideX + '" y="91" text-anchor="middle" font-size="16" font-weight="800" fill="#1E2B45">' + t.side + '</text>' +
        '<text x="' + botCx + '" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#2B6CB0">' + t.op2 + '</text>' +
        '<line x1="' + sideX + '" y1="102" x2="' + botCx + '" y2="126" stroke="#2B6CB0" stroke-width="2.2"/>' +
        '<line x1="' + topCx + '" y1="102" x2="' + botCx + '" y2="126" stroke="#2B6CB0" stroke-width="2.2"/>' +
        '<rect x="' + (botCx - 26) + '" y="126" width="52" height="32" rx="8" fill="#EEF5FC" stroke="#2B6CB0" stroke-width="2"/>' +
        '<text x="' + botCx + '" y="147" text-anchor="middle" font-size="15" font-weight="800" fill="#2B6CB0">得数</text>' +
      '</svg>'
    );
  }

  function renderPicSVG(kind, d) {
    if (kind === 'two_groups') {
      return '<svg viewBox="0 0 340 120" width="340">' +
        '<rect x="14" y="18" width="144" height="54" rx="10" fill="#FDF3DC" stroke="#B57A25" stroke-width="2"/>' +
        '<text x="86" y="40" text-anchor="middle" font-size="14" font-weight="800" fill="#1E2B45">' + d.g1Name + ' × ' + d.g1Count + ' 个</text>' +
        '<text x="86" y="61" text-anchor="middle" font-size="13" fill="#7D4C0C">' + d.g1Unit + '</text>' +
        '<rect x="182" y="18" width="144" height="54" rx="10" fill="#EEF5FC" stroke="#2B6CB0" stroke-width="2"/>' +
        '<text x="254" y="40" text-anchor="middle" font-size="14" font-weight="800" fill="#1E2B45">' + d.g2Name + ' × ' + d.g2Count + ' 个</text>' +
        '<text x="254" y="61" text-anchor="middle" font-size="13" fill="#1D4E85">' + d.g2Unit + '</text>' +
        '<path d="M 20 82 Q 170 104 320 82" fill="none" stroke="#1E2B45" stroke-width="2"/>' +
        '<text x="170" y="112" text-anchor="middle" font-size="14.5" font-weight="800" fill="#C2410C">' + d.totalLabel + '</text>' +
      '</svg>';
    }
    if (kind === 'total_minus_group' || kind === 'part_plus_group') {
      return '<svg viewBox="0 0 340 116" width="340">' +
        '<rect x="16" y="28" width="150" height="44" rx="8" fill="#FDF3DC" stroke="#B57A25" stroke-width="2"/>' +
        '<text x="91" y="55" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1E2B45">' + d.part1 + '</text>' +
        '<rect x="172" y="28" width="152" height="44" rx="8" fill="#EEF5FC" stroke="#2B6CB0" stroke-width="2"/>' +
        '<text x="248" y="55" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1E2B45">' + d.part2 + '</text>' +
        '<path d="M 18 80 Q 170 100 322 80" fill="none" stroke="#1E2B45" stroke-width="2"/>' +
        '<text x="170" y="108" text-anchor="middle" font-size="14.5" font-weight="800" fill="#C2410C">' + d.total + '</text>' +
      '</svg>';
    }
    if (kind === 'equal_remainder') {
      var n = d.equalCount || 2;
      var boxes = '';
      var xStart = 152, totalW = 172, eachW = totalW / n;
      for (var i = 0; i < n; i++) {
        boxes += '<rect x="' + (xStart + i * eachW) + '" y="26" width="' + (eachW - 4) + '" height="44" rx="7" fill="#EEF5FC" stroke="#2B6CB0" stroke-width="2"/>' +
                 '<text x="' + (xStart + i * eachW + eachW / 2 - 2) + '" y="53" text-anchor="middle" font-size="13" font-weight="800" fill="#1D4E85">? 元</text>';
      }
      return '<svg viewBox="0 0 340 118" width="340">' +
        '<rect x="14" y="26" width="132" height="44" rx="8" fill="#FDF3DC" stroke="#B57A25" stroke-width="2"/>' +
        '<text x="80" y="53" text-anchor="middle" font-size="13" font-weight="800" fill="#1E2B45">' + d.known + '</text>' +
        boxes +
        '<text x="238" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#2B6CB0">' + d.equalLabel + '</text>' +
        '<path d="M 16 78 Q 170 98 322 78" fill="none" stroke="#1E2B45" stroke-width="2"/>' +
        '<text x="170" y="109" text-anchor="middle" font-size="14.5" font-weight="800" fill="#C2410C">' + d.total + '</text>' +
      '</svg>';
    }
    if (kind === 'price_compare') {
      return '<svg viewBox="0 0 340 116" width="340">' +
        '<rect x="16" y="16" width="144" height="42" rx="9" fill="#FDF3DC" stroke="#B57A25" stroke-width="2"/>' +
        '<text x="88" y="42" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1E2B45">' + d.item1 + '</text>' +
        '<rect x="174" y="16" width="150" height="42" rx="9" fill="#EEF5FC" stroke="#2B6CB0" stroke-width="2"/>' +
        '<text x="249" y="42" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1E2B45">' + d.item2 + '</text>' +
        '<rect x="46" y="72" width="248" height="32" rx="16" fill="#FFF3E8" stroke="#C2410C" stroke-width="1.5"/>' +
        '<text x="170" y="93" text-anchor="middle" font-size="13.8" font-weight="800" fill="#A84312">' + d.ask + '</text>' +
      '</svg>';
    }
    if (kind === 'multi_bar') {
      return '<svg viewBox="0 0 340 120" width="340">' +
        '<rect x="16" y="12" width="100" height="26" rx="6" fill="#FDF3DC" stroke="#B57A25" stroke-width="1.8"/>' +
        '<text x="66" y="30" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1E2B45">' + d.b1 + '</text>' +
        '<rect x="16" y="46" width="200" height="26" rx="6" fill="#EEF5FC" stroke="#2B6CB0" stroke-width="1.8"/>' +
        '<line x1="116" y1="46" x2="116" y2="72" stroke="#2B6CB0" stroke-dasharray="4 3" stroke-width="1.5"/>' +
        '<text x="116" y="64" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1E2B45">' + d.b2 + '</text>' +
        '<rect x="16" y="80" width="256" height="26" rx="6" fill="#EBF7F0" stroke="#1F6F46" stroke-width="1.8"/>' +
        '<line x1="216" y1="80" x2="216" y2="106" stroke="#1F6F46" stroke-dasharray="4 3" stroke-width="1.5"/>' +
        '<text x="144" y="98" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1F6F46">' + d.b3 + '</text>' +
      '</svg>';
    }
    return '';
  }

  function renderGeoSVG(q) {
    var k = q.svgKind, d = q.svgData || {};
    if (k === 'line_types') {
      var labels = ['①', '②', '③', '④'];
      var out = '<svg viewBox="0 0 340 105" width="340">';
      d.items.forEach(function (it, idx) {
        var gx = 10 + idx * 82;
        out += '<rect x="' + gx + '" y="8" width="76" height="86" rx="10" fill="#FFFDF8" stroke="#DFCCA8" stroke-width="1.4"/>';
        out += '<text x="' + (gx + 38) + '" y="26" text-anchor="middle" font-size="13" font-weight="800" fill="#8A540E">' + labels[idx] + '</text>';
        if (it === 'seg') {
          out += '<line x1="' + (gx + 14) + '" y1="62" x2="' + (gx + 62) + '" y2="62" stroke="#1E2B45" stroke-width="2.6"/>' +
                 '<circle cx="' + (gx + 14) + '" cy="62" r="4" fill="#C2410C"/><circle cx="' + (gx + 62) + '" cy="62" r="4" fill="#C2410C"/>';
        } else if (it === 'ray') {
          out += '<line x1="' + (gx + 14) + '" y1="62" x2="' + (gx + 66) + '" y2="62" stroke="#1E2B45" stroke-width="2.6"/>' +
                 '<circle cx="' + (gx + 14) + '" cy="62" r="4" fill="#C2410C"/>';
        } else if (it === 'line') {
          out += '<line x1="' + (gx + 8) + '" y1="62" x2="' + (gx + 68) + '" y2="62" stroke="#1E2B45" stroke-width="2.6"/>';
        } else {
          out += '<path d="M ' + (gx + 12) + ' 68 Q ' + (gx + 30) + ' 38 ' + (gx + 42) + ' 62 T ' + (gx + 66) + ' 54" fill="none" stroke="#1E2B45" stroke-width="2.6"/>';
        }
      });
      return out + '</svg>';
    }
    if (k === 'compass_cmp') {
      var ab = d.ab || 110, cd = d.cd || 145;
      return '<svg viewBox="0 0 340 110" width="340">' +
        '<text x="20" y="28" font-size="13" font-weight="800" fill="#1E2B45">A</text>' +
        '<line x1="36" y1="24" x2="' + (36 + ab) + '" y2="24" stroke="#1E2B45" stroke-width="3"/>' +
        '<circle cx="36" cy="24" r="3.5" fill="#C2410C"/><circle cx="' + (36 + ab) + '" cy="24" r="3.5" fill="#C2410C"/>' +
        '<text x="' + (44 + ab) + '" y="28" font-size="13" font-weight="800" fill="#1E2B45">B</text>' +
        '<text x="20" y="78" font-size="13" font-weight="800" fill="#2B6CB0">C</text>' +
        '<line x1="36" y1="74" x2="' + (36 + cd) + '" y2="74" stroke="#2B6CB0" stroke-width="3"/>' +
        '<circle cx="36" cy="74" r="3.5" fill="#2B6CB0"/><circle cx="' + (36 + cd) + '" cy="74" r="3.5" fill="#2B6CB0"/>' +
        '<text x="' + (44 + cd) + '" y="78" font-size="13" font-weight="800" fill="#2B6CB0">D</text>' +
        '<path d="M ' + (36 + ab - 6) + ' 56 Q ' + (36 + ab + 6) + ' 74 ' + (36 + ab - 6) + ' 92" fill="none" stroke="#C2410C" stroke-width="2.2" stroke-dasharray="4 2"/>' +
        '<text x="' + (36 + ab) + '" y="103" text-anchor="middle" font-size="11.5" font-weight="700" fill="#C2410C">圆规搬来的 AB 弧</text>' +
      '</svg>';
    }
    if (k === 'count_seg') {
      var lbls = d.labels || ['A', 'B', 'C'];
      var n = lbls.length;
      var x1 = 36, x2 = 304, step = (x2 - x1) / (n - 1);
      var out = '<svg viewBox="0 0 340 72" width="340"><line x1="16" y1="36" x2="324" y2="36" stroke="#1E2B45" stroke-width="2.6"/>';
      lbls.forEach(function (ch, idx) {
        var px = x1 + idx * step;
        out += '<circle cx="' + px.toFixed(1) + '" cy="36" r="5" fill="#C2410C"/>' +
               '<text x="' + px.toFixed(1) + '" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="#1E2B45">' + ch + '</text>';
      });
      return out + '</svg>';
    }
    if (k === 'poly_seg') {
      return '<svg viewBox="0 0 240 130" width="240">' +
        '<polygon points="120,16 55,62 185,62" fill="#FDF3DC" stroke="#1E2B45" stroke-width="2.6"/>' +
        '<rect x="55" y="62" width="130" height="54" fill="#EEF5FC" stroke="#1E2B45" stroke-width="2.6"/>' +
      '</svg>';
    }
    if (k === 'angle_valid') {
      return '<svg viewBox="0 0 340 96" width="340">' +
        '<g><text x="42" y="18" text-anchor="middle" font-size="13" font-weight="800" fill="#8A540E">①</text><path d="M 65 32 Q 32 42 20 78 Q 48 64 70 76" fill="none" stroke="#1E2B45" stroke-width="2.5"/></g>' +
        '<g><text x="128" y="18" text-anchor="middle" font-size="13" font-weight="800" fill="#8A540E">②</text><line x1="104" y1="74" x2="152" y2="74" stroke="#1E2B45" stroke-width="2.5"/><line x1="112" y1="62" x2="148" y2="32" stroke="#1E2B45" stroke-width="2.5"/></g>' +
        '<g><text x="214" y="18" text-anchor="middle" font-size="13" font-weight="800" fill="#8A540E">③</text><line x1="190" y1="74" x2="246" y2="74" stroke="#1E2B45" stroke-width="2.5"/><line x1="190" y1="74" x2="232" y2="30" stroke="#1E2B45" stroke-width="2.5"/><circle cx="190" cy="74" r="3.5" fill="#C2410C"/></g>' +
        '<g><text x="298" y="18" text-anchor="middle" font-size="13" font-weight="800" fill="#8A540E">④</text><line x1="270" y1="54" x2="326" y2="54" stroke="#1E2B45" stroke-width="2.5"/></g>' +
      '</svg>';
    }
    if (k === 'count_angle') {
      var rays = d.rays || 4;
      var ox = 52, oy = 112, r = 92;
      var out = '<svg viewBox="0 0 240 128" width="240">';
      for (var i = 0; i < rays; i++) {
        var deg = (i * 80) / (rays - 1);
        var rad = deg * Math.PI / 180;
        var x2 = ox + r * Math.cos(rad), y2 = oy - r * Math.sin(rad);
        out += '<line x1="' + ox + '" y1="' + oy + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#1E2B45" stroke-width="2.5"/>';
      }
      out += '<circle cx="' + ox + '" cy="' + oy + '" r="4" fill="#C2410C"/></svg>';
      return out;
    }
    if (k === 'clock_angle') {
      return '<svg viewBox="0 0 140 140" width="130">' +
        '<circle cx="70" cy="70" r="56" fill="#FFFDF8" stroke="#1E2B45" stroke-width="3"/>' +
        '<text x="70" y="28" text-anchor="middle" font-size="13" font-weight="800">12</text>' +
        '<text x="114" y="75" text-anchor="middle" font-size="13" font-weight="800">3</text>' +
        '<text x="70" y="119" text-anchor="middle" font-size="13" font-weight="800">6</text>' +
        '<text x="26" y="75" text-anchor="middle" font-size="13" font-weight="800">9</text>' +
        '<line x1="70" y1="70" x2="70" y2="34" stroke="#2B6CB0" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="70" y1="70" x2="104" y2="70" stroke="#C2410C" stroke-width="4" stroke-linecap="round"/>' +
        '<rect x="70" y="58" width="12" height="12" fill="none" stroke="#1F6F46" stroke-width="1.8"/>' +
        '<circle cx="70" cy="70" r="4" fill="#1E2B45"/>' +
      '</svg>';
    }
    if (k === 'count_right') {
      if (d.shape === 'rect_vert_line') {
        return '<svg viewBox="0 0 240 112" width="240">' +
          '<rect x="30" y="18" width="180" height="76" fill="#FDF3DC" stroke="#1E2B45" stroke-width="2.6"/>' +
          '<line x1="120" y1="18" x2="120" y2="94" stroke="#C2410C" stroke-width="2.6"/>' +
        '</svg>';
      }
      if (d.shape === 'right_trap') {
        return '<svg viewBox="0 0 240 112" width="240">' +
          '<polygon points="40,18 145,18 205,94 40,94" fill="#EEF5FC" stroke="#1E2B45" stroke-width="2.6"/>' +
        '</svg>';
      }
      return '<svg viewBox="0 0 240 120" width="240">' +
        '<polygon points="50,14 115,14 115,62 195,62 195,106 50,106" fill="#FDF3DC" stroke="#1E2B45" stroke-width="2.6"/>' +
      '</svg>';
    }
    if (k === 'three_angles') {
      return '<svg viewBox="0 0 340 100" width="340">' +
        '<g><line x1="24" y1="78" x2="92" y2="78" stroke="#1E2B45" stroke-width="2.6"/><line x1="24" y1="78" x2="72" y2="30" stroke="#1E2B45" stroke-width="2.6"/><text x="54" y="95" text-anchor="middle" font-size="13" font-weight="800" fill="#8A540E">∠1</text></g>' +
        '<g><line x1="142" y1="78" x2="206" y2="78" stroke="#1E2B45" stroke-width="2.6"/><line x1="142" y1="78" x2="142" y2="20" stroke="#1E2B45" stroke-width="2.6"/><rect x="142" y="66" width="12" height="12" fill="none" stroke="#1F6F46" stroke-width="1.6"/><text x="172" y="95" text-anchor="middle" font-size="13" font-weight="800" fill="#8A540E">∠2</text></g>' +
        '<g><line x1="268" y1="78" x2="330" y2="78" stroke="#1E2B45" stroke-width="2.6"/><line x1="268" y1="78" x2="232" y2="30" stroke="#1E2B45" stroke-width="2.6"/><text x="278" y="95" text-anchor="middle" font-size="13" font-weight="800" fill="#8A540E">∠3</text></g>' +
      '</svg>';
    }
    if (k === 'tangram_info') {
      return '<svg viewBox="0 0 260 112" width="250">' +
        '<polygon points="30,86 105,86 135,28 60,28" fill="#FDF3DC" stroke="#B57A25" stroke-width="2.4"/>' +
        '<text x="82" y="62" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1E2B45">平行四边形</text>' +
        '<polygon points="165,86 235,86 165,24" fill="#EEF5FC" stroke="#2B6CB0" stroke-width="2.4"/>' +
        '<rect x="165" y="75" width="11" height="11" fill="none" stroke="#1F6F46" stroke-width="1.6"/>' +
        '<text x="195" y="76" text-anchor="middle" font-size="12" font-weight="800" fill="#1D4E85">三角形</text>' +
      '</svg>';
    }
    if (k === 'rect_diag') {
      return '<svg viewBox="0 0 240 112" width="240">' +
        '<rect x="34" y="18" width="172" height="76" fill="#FDF3DC" stroke="#1E2B45" stroke-width="2.6"/>' +
        '<line x1="34" y1="18" x2="206" y2="94" stroke="#C2410C" stroke-width="2.6"/>' +
      '</svg>';
    }
    if (k === 'unlock_pattern') {
      return '<svg viewBox="0 0 340 105" width="340">' +
        '<g><text x="54" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="#8A540E">图案 A</text><polyline points="24,30 84,30 24,84 84,84" fill="none" stroke="#1E2B45" stroke-width="2.6"/></g>' +
        '<g><text x="170" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="#8A540E">图案 B</text><polyline points="140,30 140,84 200,84 166,38 200,38" fill="none" stroke="#2B6CB0" stroke-width="2.8"/><rect x="140" y="74" width="10" height="10" fill="none" stroke="#1F6F46" stroke-width="1.6"/></g>' +
        '<g><text x="286" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="#8A540E">图案 C</text><polyline points="256,34 276,66 306,84 326,64" fill="none" stroke="#1E2B45" stroke-width="2.6"/></g>' +
      '</svg>';
    }
    return '';
  }

  function renderWordSVG(q) {
    var k = q.svgKind, d = q.svgData || {};
    if (k === 'truck_table') {
      return '<table class="mini-table"><tr><th>水果</th><th>苹果</th><th>梨</th><th>皇帝柑</th><th>香蕉</th><th>柚子</th></tr><tr><th>千克</th><td>650</td><td>540</td><td>210</td><td>700</td><td>450</td></tr></table>';
    }
    if (k === 'bar_unitary') {
      return '<svg viewBox="0 0 340 84" width="340">' +
        '<rect x="16" y="10" width="168" height="26" rx="6" fill="#FDF3DC" stroke="#B57A25" stroke-width="1.8"/>' +
        '<text x="100" y="28" text-anchor="middle" font-size="13" font-weight="800" fill="#1E2B45">' + d.a + '</text>' +
        '<rect x="16" y="46" width="280" height="26" rx="6" fill="#EEF5FC" stroke="#2B6CB0" stroke-width="1.8"/>' +
        '<text x="156" y="64" text-anchor="middle" font-size="13" font-weight="800" fill="#1D4E85">' + d.b + '</text>' +
      '</svg>';
    }
    if (k === 'bar_total') {
      return '<svg viewBox="0 0 340 84" width="340">' +
        '<rect x="20" y="10" width="300" height="26" rx="6" fill="#FDF3DC" stroke="#B57A25" stroke-width="1.8"/>' +
        '<text x="170" y="28" text-anchor="middle" font-size="13" font-weight="800" fill="#1E2B45">' + d.top + '</text>' +
        '<rect x="20" y="46" width="300" height="26" rx="6" fill="#EBF7F0" stroke="#1F6F46" stroke-width="1.8"/>' +
        '<text x="170" y="64" text-anchor="middle" font-size="13" font-weight="800" fill="#1F6F46">' + d.bot + '</text>' +
      '</svg>';
    }
    if (k === 'venn') {
      return '<svg viewBox="0 0 320 116" width="310">' +
        '<circle cx="122" cy="58" r="46" fill="#F6B84C" fill-opacity="0.35" stroke="#B57A25" stroke-width="2.2"/>' +
        '<circle cx="198" cy="58" r="46" fill="#5BA5E8" fill-opacity="0.35" stroke="#2B6CB0" stroke-width="2.2"/>' +
        '<text x="98" y="62" text-anchor="middle" font-size="12.5" font-weight="800" fill="#5C3607">' + d.aName + '</text>' +
        '<text x="222" y="62" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1D4E85">' + d.bName + '</text>' +
        '<text x="160" y="62" text-anchor="middle" font-size="12" font-weight="800" fill="#C2410C">' + d.both + '</text>' +
      '</svg>';
    }
    if (k === 'crate_bottles') {
      return '<svg viewBox="0 0 340 96" width="340">' +
        '<rect x="14" y="14" width="146" height="68" rx="10" fill="#FDF3DC" stroke="#B57A25" stroke-width="2"/>' +
        '<text x="87" y="42" text-anchor="middle" font-size="14" font-weight="800" fill="#1E2B45">📦 ＋ 🍾🍾🍾</text>' +
        '<text x="87" y="68" text-anchor="middle" font-size="13.5" font-weight="800" fill="#8A540E">共重 7 千克</text>' +
        '<rect x="180" y="14" width="146" height="68" rx="10" fill="#EEF5FC" stroke="#2B6CB0" stroke-width="2"/>' +
        '<text x="253" y="42" text-anchor="middle" font-size="14" font-weight="800" fill="#1E2B45">📦 ＋ 🍾🍾🍾🍾</text>' +
        '<text x="253" y="68" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1D4E85">共重 9 千克</text>' +
      '</svg>';
    }
    return '';
  }

  // === Interactive Dot-Grid Angle Widget ===
  function renderDotAngleSVG(q) {
    var v = q.vertex, p1 = q.p1, p2 = dotSelection[q.id];
    var step = 38, pad = 24;
    var rows = 5, cols = 6;
    var W = pad * 2 + (cols - 1) * step;
    var H = pad * 2 + (rows - 1) * step;
    var vx = pad + v[1] * step, vy = pad + v[0] * step;
    var p1x = pad + p1[1] * step, p1y = pad + p1[0] * step;
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" data-dotgrid="' + q.id + '">';
    for (var r = 0; r < rows; r++) {
      out += '<line x1="' + pad + '" y1="' + (pad + r * step) + '" x2="' + (W - pad) + '" y2="' + (pad + r * step) + '" stroke="#EFE4CE" stroke-width="1"/>';
    }
    for (var c = 0; c < cols; c++) {
      out += '<line x1="' + (pad + c * step) + '" y1="' + pad + '" x2="' + (pad + c * step) + '" y2="' + (H - pad) + '" stroke="#EFE4CE" stroke-width="1"/>';
    }
    out += '<line x1="' + vx + '" y1="' + vy + '" x2="' + p1x + '" y2="' + p1y + '" stroke="#1E2B45" stroke-width="3.2" stroke-linecap="round"/>';
    if (p2) {
      var p2x = pad + p2[1] * step, p2y = pad + p2[0] * step;
      out += '<line x1="' + vx + '" y1="' + vy + '" x2="' + p2x + '" y2="' + p2y + '" stroke="#2B6CB0" stroke-width="3.2" stroke-linecap="round"/>';
    }
    for (var r2 = 0; r2 < rows; r2++) {
      for (var c2 = 0; c2 < cols; c2++) {
        var cx = pad + c2 * step, cy = pad + r2 * step;
        var isV = (r2 === v[0] && c2 === v[1]);
        var isP1 = (r2 === p1[0] && c2 === p1[1]);
        var isP2 = (p2 && r2 === p2[0] && c2 === p2[1]);
        var fill = isV ? '#C2410C' : (isP2 ? '#2B6CB0' : (isP1 ? '#1E2B45' : '#9C8B74'));
        var rad = (isV || isP2) ? 6.5 : 4.2;
        out += '<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="transparent" data-dot-q="' + q.id + '" data-r="' + r2 + '" data-c="' + c2 + '"/>';
        out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="' + fill + '" pointer-events="none"/>';
      }
    }
    out += '<text x="' + (vx - 12) + '" y="' + (vy + 16) + '" font-size="13" font-weight="800" fill="#C2410C">O</text>';
    out += '</svg>';
    return out;
  }

  function classifyDotAngle(q, p2) {
    var v = q.vertex, p1 = q.p1;
    var dx1 = p1[1] - v[1], dy1 = p1[0] - v[0];
    var dx2 = p2[1] - v[1], dy2 = p2[0] - v[0];
    if (dx2 === 0 && dy2 === 0) return 'zero';
    var cross = dx1 * dy2 - dy1 * dx2;
    var dot = dx1 * dx2 + dy1 * dy2;
    if (cross === 0) return dot > 0 ? 'zero' : 'straight';
    if (dot === 0) return 'right';
    return dot > 0 ? 'acute' : 'obtuse';
  }

  function buildVerticalDraft(expr) {
    var parts = expr.match(/\d+|[+-]/g);
    if (!parts || parts.length < 3) return '';
    var a = Number(parts[0]), op1 = parts[1], b = Number(parts[2]);
    var lines = ['第 1 步竖式对齐：', '   ' + String(a).padStart(4, ' '), ' ' + op1 + ' ' + String(b).padStart(4, ' '), ' ------', '   （从个位算起）'];
    if (parts.length >= 5) {
      lines.push('第 2 步：用第 1 步算出的结果 ' + parts[3] + ' ' + parts[4] + '，同样相同数位对齐从个位算起！');
    }
    return lines.join('\n');
  }

  function buildCardHTML(q, displayIdx, inWrongBook) {
    var wb = state.wrongBook[q.id];
    var isSolved = inWrongBook ? !!(wb && wb.mastered) : !!state.solved[q.id];
    var catLabelMap = {
      calc: { mixed: '混合运算口算', vertical: '三位数加减', addsub3: '三位数加减混合' },
      struct: { tree: '树杈型综合算式', combine: '二合一合并算式', table: '表格型综合算式', picture: '看图列算式' },
      unit: { len: '长度换算', mass: '质量换算', time: '时间换算', mix: '跨单位加减' },
      geo: { line: '线与圆规', count: '数线段与数角', angle: '认识角与分类', right: '认识直角', draw: '点子图画角' },
      word: { est: '估算与运载', unitary: '归一归总', frac: '分数应用', logic: '重叠与推理' }
    };
    var tagTxt = (catLabelMap[q.cat] && catLabelMap[q.cat][q.sub]) || q.cat;

    var wrongMeta = '';
    if (inWrongBook && wb) {
      wrongMeta = '<div class="wrong-meta">' +
        '<span class="wrong-pill' + (wb.mastered ? ' mastered' : '') + '">' + (wb.mastered ? '✓ 已攻克' : '待攻克 · 曾错 ' + wb.count + ' 次') + '</span>' +
        (wb.lastWrong ? '<span>上次误答：' + wb.lastWrong + '</span>' : '') +
      '</div>';
    }

    var body = '';
    if (q.cat === 'calc') {
      body += '<div class="q-expr-big"><span>' + q.expr + ' ＝</span>' +
              '<input type="text" class="num-inp" data-inp="' + q.id + '" inputmode="numeric" autocomplete="off" aria-label="' + q.expr + '的得数" value="' + (isSolved ? q.answer : '') + '"></div>';
      if (q.sub === 'vertical' || q.sub === 'addsub3') {
        body += '<div class="vertical-draft" id="draft-' + q.id + '">' + buildVerticalDraft(q.expr) + '</div>';
      }
    } else if (q.cat === 'struct') {
      body += '<p class="q-prompt">' + q.prompt + '</p>';
      if (q.sub === 'tree') {
        body += '<div class="svg-box">' + renderTreeSVG(q.tree) + '</div>';
      } else if (q.sub === 'combine') {
        body += '<div class="steps-box"><span>① ' + q.steps[0] + '</span><span>② ' + q.steps[1] + '</span></div>';
      } else if (q.sub === 'table') {
        var tr = q.tableRow;
        body += '<table class="mini-table"><tr><th>' + tr.h1 + '</th><th>' + tr.h2 + '</th></tr><tr><td>' + tr.v1 + '</td><td>' + tr.v2 + '</td></tr></table>';
      } else if (q.sub === 'picture') {
        body += '<div class="svg-box">' + renderPicSVG(q.svgKind, q.svgData) + '</div>';
      }
      body += '<div class="expr-row"><span>综合算式：</span>' +
              '<input type="text" class="expr-inp" data-expr="' + q.id + '" placeholder="如 (72-18)÷6" autocomplete="off" value="' + (isSolved ? q.canonical : '') + '">' +
              '<span>＝</span>' +
              '<input type="text" class="num-inp" style="width:4.2em;" data-ans="' + q.id + '" inputmode="numeric" placeholder="得数" autocomplete="off" value="' + (isSolved ? q.answer : '') + '"></div>' +
              '<div class="sym-bar" data-symbar="' + q.id + '">' +
              ['(', ')', '+', '-', '×', '÷'].map(function (ch) {
                return '<button type="button" class="sym-btn" data-ins="' + ch + '" data-target="' + q.id + '">' + ch + '</button>';
              }).join('') +
              '</div>';
    } else if (q.type === 'multi_num') {
      if (q.svgKind) {
        body += '<div class="svg-box">' + (q.cat === 'geo' ? renderGeoSVG(q) : renderWordSVG(q)) + '</div>';
      }
      var idxCount = 0;
      var lineHtml = q.prompt.replace(/\(\s*\)/g, function () {
        var cur = idxCount++;
        var val = isSolved ? q.answers[cur] : '';
        return '<input type="text" class="num-inp inline" data-mnum="' + q.id + '" data-mi="' + cur + '" inputmode="numeric" autocomplete="off" value="' + val + '">';
      });
      body += '<div class="inline-unit-line">' + lineHtml + '</div>';
    } else if (q.type === 'choice') {
      body += '<p class="q-prompt">' + q.prompt + '</p>';
      if (q.svgKind) {
        var svgHtml = q.cat === 'geo' ? renderGeoSVG(q) : renderWordSVG(q);
        if (svgHtml) body += '<div class="svg-box">' + svgHtml + '</div>';
      }
      body += '<div class="choice-list">';
      q.choices.forEach(function (cTxt, ci) {
        var checked = isSolved && String(ci) === String(q.answer) ? ' checked' : '';
        body += '<label class="choice-item"><input type="radio" name="rad-' + q.id + '" value="' + ci + '"' + checked + '><span>' + cTxt + '</span></label>';
      });
      body += '</div>';
    } else if (q.type === 'dot_angle') {
      body += '<p class="q-prompt">' + q.prompt + '</p>';
      body += '<div class="svg-box"><div class="dot-board" id="dotbox-' + q.id + '">' + renderDotAngleSVG(q) + '</div>' +
              '<div id="dotmsg-' + q.id + '" style="margin-top:6px;font-size:13.8px;font-weight:700;color:#2B6CB0;">点击网格中任意一点作为第二条边，再点「核对」</div></div>';
    } else {
      body += '<p class="q-prompt">' + q.prompt + '</p>';
      if (q.svgKind) {
        var sHtml = q.cat === 'geo' ? renderGeoSVG(q) : renderWordSVG(q);
        if (sHtml) body += '<div class="svg-box">' + sHtml + '</div>';
      }
      body += '<div class="expr-row"><span>答案：</span>' +
              '<input type="text" class="num-inp" data-inp="' + q.id + '" inputmode="numeric" autocomplete="off" value="' + (isSolved ? q.answer : '') + '">' +
              (q.unit ? '<span>' + q.unit + '</span>' : '') + '</div>';
    }

    var extraBtn = (q.cat === 'calc' && (q.sub === 'vertical' || q.sub === 'addsub3'))
      ? '<button type="button" class="btn soft" data-draft="' + q.id + '">竖式对齐草稿</button>' : '';
    var removeBtn = inWrongBook
      ? '<button type="button" class="btn soft danger" data-remove-wrong="' + q.id + '">移出错题本</button>' : '';

    var showExp = !inWrongBook && (state.misses[q.id] || 0) >= 2;
    var fbText = isSolved ? (inWrongBook ? '✦ 这道错题已攻克！' : '✦ 做对了！') : '';

    return (
      '<article class="qcard' + (isSolved ? ' done' : '') + '" id="card-' + q.id + '">' +
        '<div class="q-head">' +
          '<span class="q-num">第 ' + displayIdx + ' 题' + (isSolved ? ' ✓' : '') + '</span>' +
          '<span class="q-tag">' + tagTxt + '</span>' +
        '</div>' +
        wrongMeta +
        body +
        '<div class="q-actions">' +
          '<button type="button" class="btn primary" data-check="' + q.id + '">核对</button>' +
          extraBtn +
          '<button type="button" class="btn soft" data-reset="' + q.id + '">重置</button>' +
          removeBtn +
        '</div>' +
        '<p class="q-fb" id="fb-' + q.id + '" aria-live="polite">' + fbText + '</p>' +
        '<div class="q-explain' + (showExp ? ' show' : '') + '" id="exp-' + q.id + '"><strong>讲解：</strong>' + q.explain + '</div>' +
      '</article>'
    );
  }

  // === Check Question Logic (Fixed: accepts q object OR qid string!) ===
  function setFb(qid, text, isErr) {
    var el = $('fb-' + qid);
    if (!el) return;
    el.textContent = text;
    el.classList.toggle('err', !!isErr);
  }

  function handleMiss(qOrId, recorded, customHint) {
    var q = (typeof qOrId === 'string') ? qMap[qOrId] : qOrId;
    if (!q) return;
    state.misses[q.id] = (state.misses[q.id] || 0) + 1;
    // Auto-record into Wrong Book
    var wb = state.wrongBook[q.id] || { count: 0, lastWrong: '', mastered: false };
    wb.count += 1;
    wb.lastWrong = String(recorded || '');
    wb.mastered = false;
    wb.updatedAt = new Date().toISOString().slice(0, 10);
    state.wrongBook[q.id] = wb;
    saveState();

    var r = report();
    if (r && r.miss) r.miss(q.id, recorded);
    if (state.misses[q.id] >= 2) {
      setFb(q.id, '已展开讲解（并自动收进「我的错题本」），看看关键点在哪里，再改一次试试！', true);
      var expEl = $('exp-' + q.id);
      if (expEl) expEl.classList.add('show');
    } else {
      setFb(q.id, customHint || q.hint, true);
    }
    updateHeaderStats();
  }

  function handlePass(qOrId, recorded, msg) {
    var q = (typeof qOrId === 'string') ? qMap[qOrId] : qOrId;
    if (!q) return;
    state.solved[q.id] = true;
    if (state.wrongBook[q.id]) {
      state.wrongBook[q.id].mastered = true;
    }
    saveState();

    var card = $('card-' + q.id);
    if (card) {
      card.classList.add('done');
      var numEl = card.querySelector('.q-num');
      if (numEl && numEl.textContent.indexOf('✓') < 0) numEl.textContent += ' ✓';
      var wp = card.querySelector('.wrong-pill');
      if (wp) {
        wp.classList.add('mastered');
        wp.textContent = '✓ 已攻克';
      }
    }
    setFb(q.id, msg || (activeTab === 'wrong' ? '✦ 太棒了，这道错题已攻克！' : '✦ 做对了，思路很清楚！'), false);
    var r = report();
    if (r && r.pass) r.pass(q.id, recorded);
    updateHeaderStats();
  }

  function isAlreadyDoneOnCurrentTab(qid) {
    if (activeTab === 'wrong') {
      return !!(state.wrongBook[qid] && state.wrongBook[qid].mastered);
    }
    return !!state.solved[qid];
  }

  function checkQuestion(qid, silentIfBlank) {
    var q = qMap[qid];
    if (!q || isAlreadyDoneOnCurrentTab(qid)) return false;

    if (q.cat === 'struct') {
      var eInp = document.querySelector('[data-expr="' + qid + '"]');
      var aInp = document.querySelector('[data-ans="' + qid + '"]');
      var rawE = eInp ? normExpr(eInp.value) : '';
      var rawA = aInp ? normNum(aInp.value) : '';
      if (!rawE || !rawA) {
        if (!silentIfBlank) setFb(qid, '请把「综合算式」和「得数」两个空都填好再核对哦（空白不算错）。', false);
        return false;
      }
      if (!/^\d+$/.test(rawA)) {
        if (!silentIfBlank) setFb(qid, '得数栏请填阿拉伯数字哦（本次不算错）。', false);
        return false;
      }
      var accepted = (q.acceptExprs || [q.canonical]).map(normExpr);
      var exprOk = accepted.indexOf(rawE) >= 0;
      if (!exprOk) {
        var ev = safeEvalExpr(rawE);
        if (ev !== null && Math.abs(ev - Number(q.answer)) < 1e-9 && rawE.length >= 5) {
          var canonNums = (q.canonical.match(/\d+/g) || []).slice().sort().join(',');
          var userNums = (rawE.match(/\d+/g) || []).slice().sort().join(',');
          if (canonNums === userNums) exprOk = true;
        }
      }
      var ansOk = (rawA === String(q.answer));
      if (exprOk && ansOk) {
        handlePass(q, rawE + '=' + rawA);
      } else if (!exprOk && ansOk) {
        handleMiss(q, rawE + '=' + rawA, '得数算对了！但综合算式的运算顺序或小括号还没写准，再检查一下括号位置。');
      } else if (exprOk && !ansOk) {
        handleMiss(q, rawE + '=' + rawA, '综合算式列对了！再仔细复算一遍最后得数吧。');
      } else {
        handleMiss(q, rawE + '=' + rawA);
      }
      return true;
    }

    if (q.type === 'multi_num') {
      var inps = Array.prototype.slice.call(document.querySelectorAll('[data-mnum="' + qid + '"]'));
      var vals = inps.map(function (el) { return normNum(el.value); });
      if (vals.some(function (v) { return v === ''; })) {
        if (!silentIfBlank) setFb(qid, '请把每个空都填完再来核对哦（空白不算错）。', false);
        return false;
      }
      if (vals.some(function (v) { return !/^\d+$/.test(v); })) {
        if (!silentIfBlank) setFb(qid, '请在空里填阿拉伯数字哦（本次不算错）。', false);
        return false;
      }
      var rec = vals.join(',');
      if (rec === q.answer) handlePass(q, rec);
      else handleMiss(q, rec);
      return true;
    }

    if (q.type === 'choice') {
      var hit = document.querySelector('input[name="rad-' + qid + '"]:checked');
      if (!hit) {
        if (!silentIfBlank) setFb(qid, '先选一个答案再来核对哦（空白不算错）。', false);
        return false;
      }
      if (hit.value === String(q.answer)) handlePass(q, hit.value);
      else handleMiss(q, hit.value);
      return true;
    }

    if (q.type === 'dot_angle') {
      var p2 = dotSelection[qid];
      if (!p2) {
        if (!silentIfBlank) setFb(qid, '先在点子图上点击一个点画出第二条边，再来核对哦（没画不算错）。', false);
        return false;
      }
      var kind = classifyDotAngle(q, p2);
      var nameMap = { right: '直角', acute: '锐角', obtuse: '钝角', straight: '一条直线（平角）', zero: '重合在一起' };
      if (kind === q.targetAngle) {
        handlePass(q, kind, '✦ 画得太准了！你画出的正是标准' + nameMap[kind] + '！');
      } else {
        handleMiss(q, kind, '你现在画出来的是「' + (nameMap[kind] || kind) + '」，题目要求画的是「' + nameMap[q.targetAngle] + '」，再换个点试试！');
      }
      return true;
    }

    var inp = document.querySelector('[data-inp="' + qid + '"]');
    var val = inp ? normNum(inp.value) : '';
    if (val === '') {
      if (!silentIfBlank) setFb(qid, '先填上得数再来核对哦（空白不算错）。', false);
      return false;
    }
    if (!/^\d+$/.test(val)) {
      if (!silentIfBlank) setFb(qid, '请填写阿拉伯数字哦（本次不算错）。', false);
      return false;
    }
    if (val === String(q.answer)) handlePass(q, val);
    else handleMiss(q, val);
    return true;
  }

  function batchCheckVisible() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('#dpContent .qcard'));
    var checked = 0;
    cards.forEach(function (card) {
      var qid = card.id.replace('card-', '');
      if (checkQuestion(qid, true)) checked++;
    });
    var msgEl = $('batchMsg');
    if (msgEl) {
      msgEl.textContent = checked > 0
        ? ('本次批量核对了 ' + checked + ' 道已填题目（空白题已自动跳过，不计错）。')
        : '本页暂时没有新填好且未核对的题目（空白题不计错）。';
    }
  }

  function resetQuestion(qid) {
    if (activeTab === 'wrong' && state.wrongBook[qid]) {
      state.wrongBook[qid].mastered = false;
      state.misses[qid] = 0;
    } else {
      delete state.solved[qid];
      delete state.misses[qid];
    }
    delete dotSelection[qid];
    saveState();
    renderMain();
  }

  function removeWrongQuestion(qid) {
    delete state.wrongBook[qid];
    saveState();
    renderMain();
  }

  function pendingWrongCount() {
    return Object.keys(state.wrongBook).filter(function (id) {
      return qMap[id] && !state.wrongBook[id].mastered;
    }).length;
  }

  // === Header Stats & Daily Stamp ===
  function updateHeaderStats() {
    var checkedCount = Object.keys(state.checkedDays).length;
    var totalSolved = Object.keys(state.solved).length;
    var pendingW = pendingWrongCount();

    if ($('dpStreak')) {
      $('dpStreak').textContent = '🏅 已打卡 ' + checkedCount + ' / ' + BANK.dailyPlans.length + ' 天 · 累计做对 ' + totalSolved + ' 题';
    }
    var wBadge = $('wrongTabCount');
    if (wBadge) {
      wBadge.textContent = String(pendingW);
      wBadge.style.display = pendingW > 0 ? 'inline-block' : 'none';
    }

    if (activeTab === 'today') {
      var plan = BANK.dailyPlans[activeDay - 1];
      var doneToday = plan.ids.filter(function (id) { return state.solved[id]; }).length;
      if ($('todayProg')) $('todayProg').textContent = '本日完成：' + doneToday + ' / ' + plan.ids.length + ' 题';
      if (doneToday === plan.ids.length && !state.checkedDays['day-' + activeDay]) {
        state.checkedDays['day-' + activeDay] = new Date().toISOString().slice(0, 10);
        saveState();
        if ($('dpStreak')) {
          $('dpStreak').textContent = '🏅 已打卡 ' + Object.keys(state.checkedDays).length + ' / ' + BANK.dailyPlans.length + ' 天 · 累计做对 ' + Object.keys(state.solved).length + ' 题';
        }
      }
      var banner = $('stampBanner');
      if (banner) banner.classList.toggle('show', doneToday === plan.ids.length);
    }
  }

  // === Views ===
  function renderTodayView() {
    var plan = BANK.dailyPlans[activeDay - 1];
    var fDay = BANK.formulas[plan.formulaDay - 1];
    var doneToday = plan.ids.filter(function (id) { return state.solved[id]; }).length;

    var dayOpts = BANK.dailyPlans.map(function (p) {
      var mark = state.checkedDays['day-' + p.day] ? ' ✓已打卡' : '';
      return '<option value="' + p.day + '"' + (p.day === activeDay ? ' selected' : '') + '>第 ' + p.day + ' 天完整训练（18 题）' + mark + '</option>';
    }).join('');

    var calCells = BANK.dailyPlans.map(function (p) {
      var cls = 'cal-cell' + (state.checkedDays['day-' + p.day] ? ' checked' : '') + (p.day === activeDay ? ' active' : '');
      return '<button type="button" class="' + cls + '" data-calday="' + p.day + '" title="切换到第' + p.day + '天">' + (state.checkedDays['day-' + p.day] ? '✓' : '') + p.day + '</button>';
    }).join('');

    var html =
      '<div class="dp-toolbar">' +
        '<div class="dp-subpills">' +
          '<label for="dayPicker" style="font-weight:800;color:#1E2B45;">选择打卡天：</label>' +
          '<select id="dayPicker" class="dp-select">' + dayOpts + '</select>' +
          '<button type="button" class="btn batch" id="batchCheckBtn">✅ 核对本页已填题</button>' +
        '</div>' +
        '<span class="dp-stat-badge" id="todayProg">本日完成：' + doneToday + ' / ' + plan.ids.length + ' 题</span>' +
        '<div id="batchMsg" style="width:100%;font-size:13.5px;font-weight:700;color:#1F6F46;"></div>' +
      '</div>' +
      '<details class="dp-cal-box">' +
        '<summary>🗓️ 60 天打卡总览（已点亮 ' + Object.keys(state.checkedDays).length + ' / 60 天，点数字可直达任意一天）</summary>' +
        '<div class="dp-cal-grid">' + calCells + '</div>' +
      '</details>' +
      '<div class="dp-stamp-banner' + (doneToday === plan.ids.length ? ' show' : '') + '" id="stampBanner">' +
        '<div><strong>🎉 太棒了！第 ' + activeDay + ' 天完整训练 18 题全部通关！</strong><div style="font-size:13.8px;opacity:0.92;">今天覆盖了口算、竖式、综合算式、单位换算、线与角和解决问题全部 5 大板块。</div></div>' +
        '<button type="button" class="btn" id="nextDayBtn" style="background:#FFF8E8;border-color:#FFF8E8;">挑战下一天 →</button>' +
      '</div>' +
      '<details class="dp-morning-box">' +
        '<summary>🌅 今日热身 · ' + fDay.title + '（点开读 30 秒再动笔）</summary>' +
        '<ul class="dp-morning-list">' + fDay.items.map(function (it) { return '<li>' + it.full + '</li>'; }).join('') + '</ul>' +
      '</details>';

    var groups = [
      { title: '一、混合运算口算（6 题 · 先想清楚运算顺序再直接写得数）', slice: [0, 6], compact: true },
      { title: '二、三位数加减与两步竖式（4 题 · 注意进位与退位对齐）', slice: [6, 10], compact: true },
      { title: '三、混合运算结构（2 题 · 树杈 / 二合一 / 表格 / 看图列综合算式）', slice: [10, 12], compact: false },
      { title: '四、单位换算（3 题 · 先统一单位再换算）', slice: [12, 15], compact: false },
      { title: '五、线与角（1 题 · 概念辨析、图形数角或点子图画角）', slice: [15, 16], compact: false },
      { title: '六、解决问题（2 题 · 读清条件，分步列式）', slice: [16, 18], compact: false }
    ];

    var counter = 1;
    groups.forEach(function (g) {
      html += '<h3 class="dp-group-title">' + g.title + '</h3>';
      html += '<div class="q-grid' + (g.compact ? ' compact-2' : '') + '">';
      plan.ids.slice(g.slice[0], g.slice[1]).forEach(function (qid) {
        html += buildCardHTML(qMap[qid], counter++, false);
      });
      html += '</div>';
    });
    return html;
  }

  function renderCategoryView(catId) {
    var subDefs = {
      calc: [
        { k: 'mixed', label: '混合运算口算 (360)' },
        { k: 'vertical', label: '三位数加减竖式 (120)' },
        { k: 'addsub3', label: '三位数加减混合 (120)' }
      ],
      struct: [
        { k: 'tree', label: '树杈型 (30)' },
        { k: 'combine', label: '二合一 (36)' },
        { k: 'table', label: '表格型 (24)' },
        { k: 'picture', label: '看图列算式 (30)' }
      ],
      unit: [
        { k: 'len', label: '长度换算 (40)' },
        { k: 'mass', label: '质量换算 (40)' },
        { k: 'time', label: '时间换算 (40)' },
        { k: 'mix', label: '跨单位加减 (40)' }
      ],
      geo: [
        { k: 'all', label: '全部 11 考点 (40)' },
        { k: 'line', label: '线与圆规 (10)' },
        { k: 'count', label: '数线段与数角 (11)' },
        { k: 'right', label: '认识与数直角 (8)' },
        { k: 'angle', label: '角与分类 (5)' },
        { k: 'draw', label: '点子图画角 (6)' }
      ],
      word: [
        { k: 'all', label: '全部应用题 (40)' },
        { k: 'est', label: '估算与运载 (8)' },
        { k: 'unitary', label: '归一归总 (10)' },
        { k: 'frac', label: '分数应用 (10)' },
        { k: 'logic', label: '重叠与推理 (12)' }
      ]
    };

    var curSub = activeSub[catId];
    var list = BANK.questions.filter(function (q) {
      return q.cat === catId && (curSub === 'all' || q.sub === curSub);
    });

    var pageSize = (catId === 'calc') ? 15 : 10;
    var totalPages = Math.max(1, Math.ceil(list.length / pageSize));
    var curPage = Math.min(activePage[catId] || 0, totalPages - 1);
    activePage[catId] = curPage;
    var slice = list.slice(curPage * pageSize, (curPage + 1) * pageSize);
    var doneInList = list.filter(function (q) { return state.solved[q.id]; }).length;

    var pillsHtml = subDefs[catId].map(function (s) {
      return '<button type="button" class="dp-pill' + (s.k === curSub ? ' active' : '') + '" data-sub="' + s.k + '">' + s.label + '</button>';
    }).join('');

    var pagerHtml = '';
    if (totalPages > 1) {
      var opts = '';
      for (var p = 0; p < totalPages; p++) {
        opts += '<option value="' + p + '"' + (p === curPage ? ' selected' : '') + '>第 ' + (p + 1) + ' 组（第 ' + (p * pageSize + 1) + '–' + Math.min((p + 1) * pageSize, list.length) + ' 题）</option>';
      }
      pagerHtml = '<div class="dp-subpills" style="margin-top:6px;width:100%;justify-content:space-between;">' +
        '<div class="dp-subpills">' +
          '<button type="button" class="dp-pill" id="prevPageBtn"' + (curPage === 0 ? ' disabled' : '') + '>← 上一组</button>' +
          '<select id="pageSelect" class="dp-select">' + opts + '</select>' +
          '<button type="button" class="dp-pill" id="nextPageBtn"' + (curPage >= totalPages - 1 ? ' disabled' : '') + '>下一组 →</button>' +
        '</div>' +
        '<button type="button" class="btn batch" id="batchCheckBtn">✅ 核对本页已填题</button>' +
      '</div>';
    } else {
      pagerHtml = '<div class="dp-subpills" style="margin-top:6px;width:100%;justify-content:flex-end;">' +
        '<button type="button" class="btn batch" id="batchCheckBtn">✅ 核对本页已填题</button>' +
      '</div>';
    }

    var compact = (catId === 'calc');
    var html =
      '<div class="dp-toolbar">' +
        '<div class="dp-subpills">' + pillsHtml + '</div>' +
        '<span class="dp-stat-badge">本栏已完成：' + doneInList + ' / ' + list.length + ' 题</span>' +
        pagerHtml +
        '<div id="batchMsg" style="width:100%;font-size:13.5px;font-weight:700;color:#1F6F46;"></div>' +
      '</div>' +
      '<div class="q-grid' + (compact ? ' compact-2' : '') + '">';

    slice.forEach(function (q, i) {
      html += buildCardHTML(q, curPage * pageSize + i + 1, false);
    });
    html += '</div>';
    return html;
  }

  function renderWrongView() {
    var mode = activeSub.wrong || 'pending';
    var allWrongIds = Object.keys(state.wrongBook).filter(function (id) { return !!qMap[id]; });
    var pendingIds = allWrongIds.filter(function (id) { return !state.wrongBook[id].mastered; });
    var masteredIds = allWrongIds.filter(function (id) { return !!state.wrongBook[id].mastered; });

    var showIds = mode === 'pending' ? pendingIds : (mode === 'mastered' ? masteredIds : allWrongIds);

    var html =
      '<div class="dp-toolbar">' +
        '<div class="dp-subpills">' +
          '<button type="button" class="dp-pill' + (mode === 'pending' ? ' active' : '') + '" data-sub="pending">待攻克 (' + pendingIds.length + ')</button>' +
          '<button type="button" class="dp-pill' + (mode === 'mastered' ? ' active' : '') + '" data-sub="mastered">已攻克 (' + masteredIds.length + ')</button>' +
          '<button type="button" class="dp-pill' + (mode === 'all' ? ' active' : '') + '" data-sub="all">全部记录 (' + allWrongIds.length + ')</button>' +
        '</div>' +
        '<div class="dp-subpills">' +
          (showIds.length ? '<button type="button" class="btn batch" id="batchCheckBtn">✅ 核对本页已填题</button>' : '') +
          (masteredIds.length ? '<button type="button" class="btn soft danger" id="clearMasteredBtn">清理已攻克错题</button>' : '') +
        '</div>' +
        '<div id="batchMsg" style="width:100%;font-size:13.5px;font-weight:700;color:#1F6F46;"></div>' +
      '</div>';

    if (!showIds.length) {
      html += '<div class="dp-empty">' +
        (mode === 'pending'
          ? '🎉 太棒了！目前没有待攻克的错题。平时做错的任何题目都会自动收集到这里，方便周末集中重刷。'
          : '这里暂时还没有错题记录。') +
        '</div>';
      return html;
    }

    html += '<div class="q-grid">';
    showIds.forEach(function (qid, idx) {
      html += buildCardHTML(qMap[qid], idx + 1, true);
    });
    html += '</div>';
    return html;
  }

  function renderFormulaView() {
    var mode = activeSub.formula || 'read';
    var html =
      '<div class="dp-toolbar">' +
        '<div class="dp-subpills">' +
          '<button type="button" class="dp-pill' + (mode === 'read' ? ' active' : '') + '" data-fmode="read">📖 晨读背一背（完整版）</button>' +
          '<button type="button" class="dp-pill' + (mode === 'dict' ? ' active' : '') + '" data-fmode="dict">✍️ 晚默填一填（点空自测）</button>' +
        '</div>' +
        '<span class="dp-stat-badge">共 6 天完整公式（已校对除号并补齐第 4 天）</span>' +
      '</div>';

    BANK.formulas.forEach(function (f) {
      html += '<section class="formula-card"><h3>' + f.title + '</h3>';
      f.items.forEach(function (it) {
        if (mode === 'read') {
          html += '<div class="formula-row">' + it.full + '</div>';
        } else {
          var blankHtml = it.blank.replace(/\[([^\]]+)\]/g, function (_, ans) {
            return '<span class="blank-chip" role="button" tabindex="0" title="点击显示答案">' + ans + '</span>';
          });
          html += '<div class="formula-row">' + blankHtml + '</div>';
        }
      });
      html += '</section>';
    });
    return html;
  }

  function renderMain() {
    var host = $('dpContent');
    if (!host) return;
    if (activeTab === 'today') host.innerHTML = renderTodayView();
    else if (activeTab === 'formula') host.innerHTML = renderFormulaView();
    else if (activeTab === 'wrong') host.innerHTML = renderWrongView();
    else host.innerHTML = renderCategoryView(activeTab);

    document.querySelectorAll('.dp-tab').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.tab === activeTab);
    });
    bindDynamicEvents();
    updateHeaderStats();
  }

  function bindDynamicEvents() {
    var host = $('dpContent');
    if (!host) return;

    var picker = $('dayPicker');
    if (picker) {
      picker.addEventListener('change', function () {
        activeDay = Number(picker.value) || 1;
        state.lastDay = activeDay;
        saveState();
        renderMain();
      });
    }
    host.querySelectorAll('[data-calday]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeDay = Number(btn.getAttribute('data-calday')) || 1;
        state.lastDay = activeDay;
        saveState();
        renderMain();
      });
    });

    var nextBtn = $('nextDayBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        activeDay = (activeDay % BANK.dailyPlans.length) + 1;
        state.lastDay = activeDay;
        saveState();
        renderMain();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    var batchBtn = $('batchCheckBtn');
    if (batchBtn) batchBtn.addEventListener('click', batchCheckVisible);

    var clearMBtn = $('clearMasteredBtn');
    if (clearMBtn) {
      clearMBtn.addEventListener('click', function () {
        Object.keys(state.wrongBook).forEach(function (id) {
          if (state.wrongBook[id] && state.wrongBook[id].mastered) delete state.wrongBook[id];
        });
        saveState();
        renderMain();
      });
    }

    host.querySelectorAll('[data-sub]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeSub[activeTab] = btn.getAttribute('data-sub');
        activePage[activeTab] = 0;
        renderMain();
      });
    });

    var pageSel = $('pageSelect');
    if (pageSel) {
      pageSel.addEventListener('change', function () {
        activePage[activeTab] = Number(pageSel.value) || 0;
        renderMain();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    var prevP = $('prevPageBtn');
    if (prevP) {
      prevP.addEventListener('click', function () {
        if ((activePage[activeTab] || 0) > 0) {
          activePage[activeTab]--;
          renderMain();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
    var nextP = $('nextPageBtn');
    if (nextP) {
      nextP.addEventListener('click', function () {
        activePage[activeTab] = (activePage[activeTab] || 0) + 1;
        renderMain();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    host.querySelectorAll('[data-fmode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeSub.formula = btn.getAttribute('data-fmode');
        renderMain();
      });
    });
    host.querySelectorAll('.blank-chip').forEach(function (chip) {
      chip.addEventListener('click', function () { chip.classList.toggle('revealed'); });
    });

    host.querySelectorAll('[data-ins]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var qid = btn.getAttribute('data-target');
        var ch = btn.getAttribute('data-ins');
        var inp = host.querySelector('[data-expr="' + qid + '"]');
        if (!inp) return;
        var s = inp.selectionStart || inp.value.length;
        var e = inp.selectionEnd || inp.value.length;
        inp.value = inp.value.slice(0, s) + ch + inp.value.slice(e);
        inp.focus();
        inp.setSelectionRange(s + ch.length, s + ch.length);
      });
    });

    host.querySelectorAll('[data-draft]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var el = $('draft-' + btn.getAttribute('data-draft'));
        if (el) el.classList.toggle('show');
      });
    });

    host.querySelectorAll('[data-check]').forEach(function (btn) {
      btn.addEventListener('click', function () { checkQuestion(btn.getAttribute('data-check'), false); });
    });
    host.querySelectorAll('[data-reset]').forEach(function (btn) {
      btn.addEventListener('click', function () { resetQuestion(btn.getAttribute('data-reset')); });
    });
    host.querySelectorAll('[data-remove-wrong]').forEach(function (btn) {
      btn.addEventListener('click', function () { removeWrongQuestion(btn.getAttribute('data-remove-wrong')); });
    });

    host.querySelectorAll('input[type="text"]').forEach(function (inp) {
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          var card = inp.closest('.qcard');
          if (card) checkQuestion(card.id.replace('card-', ''), false);
        }
      });
    });

    host.querySelectorAll('[data-dot-q]').forEach(function (circle) {
      circle.addEventListener('click', function () {
        var qid = circle.getAttribute('data-dot-q');
        if (isAlreadyDoneOnCurrentTab(qid)) return;
        var r = Number(circle.getAttribute('data-r'));
        var c = Number(circle.getAttribute('data-c'));
        var q = qMap[qid];
        if (!q || (r === q.vertex[0] && c === q.vertex[1])) return;
        dotSelection[qid] = [r, c];
        var box = $('dotbox-' + qid);
        if (box) {
          box.innerHTML = renderDotAngleSVG(q);
          bindDotClicksFor(qid);
        }
        var kind = classifyDotAngle(q, [r, c]);
        var names = { right: '直角', acute: '锐角', obtuse: '钝角', straight: '一条直线', zero: '重合' };
        var msg = $('dotmsg-' + qid);
        if (msg) msg.textContent = '已连好第二条边（当前像：' + (names[kind] || '') + '），点击「核对」验证！';
      });
    });
  }

  function bindDotClicksFor(qid) {
    var box = $('dotbox-' + qid);
    if (!box) return;
    box.querySelectorAll('[data-dot-q]').forEach(function (circle) {
      circle.addEventListener('click', function () {
        if (isAlreadyDoneOnCurrentTab(qid)) return;
        var r = Number(circle.getAttribute('data-r'));
        var c = Number(circle.getAttribute('data-c'));
        var q = qMap[qid];
        if (!q || (r === q.vertex[0] && c === q.vertex[1])) return;
        dotSelection[qid] = [r, c];
        box.innerHTML = renderDotAngleSVG(q);
        bindDotClicksFor(qid);
        var kind = classifyDotAngle(q, [r, c]);
        var names = { right: '直角', acute: '锐角', obtuse: '钝角', straight: '一条直线', zero: '重合' };
        var msg = $('dotmsg-' + qid);
        if (msg) msg.textContent = '已连好第二条边（当前像：' + (names[kind] || '') + '），点击「核对」验证！';
      });
    });
  }

  function syncFromHash() {
    var h = (location.hash || '').replace('#', '').trim();
    if (['today', 'calc', 'struct', 'unit', 'geo', 'word', 'formula', 'wrong'].indexOf(h) >= 0) {
      activeTab = h;
    }
  }
  document.querySelectorAll('.dp-tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeTab = btn.dataset.tab;
      try { history.replaceState(null, '', '#' + activeTab); } catch (e) {}
      renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
  window.addEventListener('hashchange', function () {
    syncFromHash();
    renderMain();
  });

  if ($('submitWorkBtn')) {
    $('submitWorkBtn').addEventListener('click', function () {
      if (report() && report().submit) report().submit();
    });
  }

  function progressText() {
    var plan = BANK.dailyPlans[activeDay - 1];
    var doneToday = plan.ids.filter(function (id) { return state.solved[id]; }).length;
    return '第' + activeDay + '天 ' + doneToday + '/' + plan.ids.length;
  }

  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '每日一练',
      pageId: PAGE_ID,
      reportId: PAGE_ID,
      report: true,
      total: 18,
      progress: progressText,
      dir: '../index.html'
    });
  }

  var KR = report();
  if (KR && KR.mount) {
    var reportQs = BANK.questions.map(function (q) {
      return { id: q.id, brief: (q.expr || q.prompt || '').slice(0, 48), tag: q.cat + '/' + q.sub, answer: q.answer };
    });
    KR.mount({
      id: PAGE_ID,
      name: '三年级上册数学每日一练',
      questions: reportQs,
      noButton: true
    });
  }

  syncFromHash();
  renderMain();
})();
