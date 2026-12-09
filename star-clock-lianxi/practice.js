'use strict';
(function () {
  var pageId = 'star-clock-lianxi';
  var questions = (typeof StarClockQuestions !== 'undefined') ? StarClockQuestions : [];
  var byId = {};
  questions.forEach(function (q) { byId[q.id] = q; });

  function $(id) { return document.getElementById(id); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function report() { return window.KejianReport; }

  var solved = {};
  var misses = {};

  // === Q5 Interactive 4x4 Grid State (1/5 -> 5 connected cells) ===
  var Q5_ROWS = 4, Q5_COLS = 4;
  var Q5_FIXED = '1,1';
  var Q5_CRATE = '1,2';
  var q5Placed = new Set([Q5_FIXED]);
  var q5Demos = [
    ['1,1', '2,1', '3,1', '3,2', '3,3'], // L-shape around crate
    ['1,1', '0,1', '0,2', '0,3', '1,3'], // Arch over crate
    ['1,1', '2,1', '2,2', '2,3', '3,2'], // T-branch under crate
    ['1,1', '1,0', '2,0', '2,1', '2,2']  // Staircase
  ];
  var q5DemoIdx = 0;

  function isConnectedGrid(keySet) {
    var arr = Array.from(keySet);
    if (!arr.length) return false;
    var visited = new Set([arr[0]]);
    var queue = [arr[0]];
    while (queue.length) {
      var parts = queue.shift().split(',').map(Number);
      var r = parts[0], c = parts[1];
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nk = (r + d[0]) + ',' + (c + d[1]);
        if (keySet.has(nk) && !visited.has(nk)) {
          visited.add(nk);
          queue.push(nk);
        }
      });
    }
    return visited.size === keySet.size;
  }

  function serializeQ5() {
    return Array.from(q5Placed).sort().join('|');
  }

  function isValidQ5(keySet) {
    if (!keySet || keySet.size !== 5) return false;
    if (!keySet.has(Q5_FIXED) || keySet.has(Q5_CRATE)) return false;
    var okBounds = true;
    keySet.forEach(function (k) {
      var p = k.split(',').map(Number);
      if (p.length !== 2 || isNaN(p[0]) || isNaN(p[1]) || p[0] < 0 || p[0] >= Q5_ROWS || p[1] < 0 || p[1] >= Q5_COLS) {
        okBounds = false;
      }
    });
    return okBounds && isConnectedGrid(keySet);
  }

  function fb(id, text, isErr) {
    var el = $('fb-' + id);
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('err', !!isErr);
  }

  function showExplain(id, on) {
    var box = $('ans-' + id);
    if (!box) return;
    var q = byId[id];
    if (on && q && !box.getAttribute('data-filled')) {
      var body = box.querySelector('p.ans-body');
      if (!body) {
        body = document.createElement('p');
        body.className = 'ans-body';
        box.appendChild(body);
      }
      body.textContent = q.explain || '';
      box.setAttribute('data-filled', '1');
    }
    box.hidden = !on;
    if (on) box.open = true;
    if (id === 'q5' && $('q5DemoBtn')) {
      $('q5DemoBtn').hidden = !on;
    }
  }

  function progress() {
    var n = questions.filter(function (q) { return solved[q.id]; }).length;
    var t = '已做对 ' + n + ' / ' + questions.length + ' 题';
    ['prog', 'snProg', 'progress'].forEach(function (id) {
      if ($(id)) $(id).textContent = t;
    });
    return t;
  }

  function normalizeNum(raw) {
    var s = String(raw == null ? '' : raw)
      .replace(/[\uFF10-\uFF19]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0); })
      .trim();
    if (/^\d+$/.test(s) && s.length > 1) {
      s = s.replace(/^0+(?=\d)/, '');
    }
    return s;
  }

  function fieldsets(id) {
    var box = $('box-' + id);
    if (!box) return [];
    return qsa('fieldset[data-q="' + id + '"]', box);
  }

  function readQ(id) {
    return fieldsets(id).map(function (set) {
      var kind = set.getAttribute('data-type') || 'radio';
      if (kind === 'grid') {
        return q5Placed.size <= 1 ? '' : serializeQ5();
      }
      if (kind === 'num') {
        var inp = set.querySelector('input');
        return inp ? normalizeNum(inp.value) : '';
      }
      if (kind === 'multi') {
        var checked = qsa('input[type=checkbox]:checked', set).map(function (el) { return el.value; }).sort();
        return checked.join('+');
      }
      var hit = set.querySelector('input[type=radio]:checked');
      return hit ? hit.value : '';
    });
  }

  function isBlank(id) {
    var vals = readQ(id);
    return vals.length === 0 || vals.some(function (x) { return x === ''; });
  }

  function hasInvalidNum(id, vals) {
    var sets = fieldsets(id);
    for (var i = 0; i < sets.length; i++) {
      if (sets[i].getAttribute('data-type') === 'num') {
        var v = vals[i];
        if (v !== '' && !/^\d+$/.test(v)) return true;
      }
    }
    return false;
  }

  function recordExtras() {
    var r = report();
    if (r && r.updatePageExtras) {
      var extras = { values: {} };
      questions.forEach(function (q) { extras.values[q.id] = readQ(q.id); });
      r.updatePageExtras(extras);
    }
  }

  function mark(q) {
    solved[q.id] = true;
    var box = $('box-' + q.id);
    if (box) box.classList.add('done');
    if (!($('fb-' + q.id) && $('fb-' + q.id).textContent)) {
      fb(q.id, '做对了，思路很清楚！', false);
    }
    progress();
  }

  function paint() { progress(); }

  function markMiss(id, rec, customHint) {
    misses[id] = (misses[id] || 0) + 1;
    var r = report();
    if (r && r.miss) r.miss(id, rec);
    var q = byId[id];
    if (misses[id] >= 2) {
      fb(id, '已展开讲解，看看关键点在哪里，再改一次试试。', true);
      showExplain(id, true);
    } else {
      fb(id, customHint || (q && q.hint) || '再想一想题目里的平均分关系哦。', true);
    }
    recordExtras();
  }

  function markPass(id, rec, msg) {
    solved[id] = true;
    fb(id, msg || '做对了，思路很清楚！', false);
    var box = $('box-' + id);
    if (box) box.classList.add('done');
    var r = report();
    if (r && r.pass) r.pass(id, rec);
    progress();
    recordExtras();
  }

  function check(id) {
    if (solved[id]) return;
    if (id === 'q5') {
      if (q5Placed.size <= 1) {
        fb('q5', '先在方格图上点亮几块和起点相连的蓝砖，再来核对哦（还没动手不算错）。', false);
        return;
      }
      var rec5 = serializeQ5();
      if (isValidQ5(q5Placed)) {
        markPass('q5', rec5, '拼对啦！5 块同样大的蓝砖手拉手连成一整块，金色起点砖稳稳占着整体的 1/5！');
      } else {
        var custom5 = '';
        if (q5Placed.size < 5) {
          custom5 = '现在一共铺了 ' + q5Placed.size + ' 块蓝砖。起点那 1 块要是整体的 1/5，整块一共需要几块？再多铺 ' + (5 - q5Placed.size) + ' 块连在一起试试！';
        } else if (q5Placed.size > 5) {
          custom5 = '现在铺了 ' + q5Placed.size + ' 块蓝砖，这样起点那 1 块就变成 1/' + q5Placed.size + ' 啦！点掉 ' + (q5Placed.size - 5) + ' 块试试。';
        } else {
          custom5 = '块数正好是 5 块，但有几块没有边靠边连在一起！把 5 块蓝砖手拉手连成一整块星光板吧。';
        }
        markMiss('q5', rec5, custom5);
      }
      return;
    }

    var v = readQ(id);
    if (v.length === 0 || v.some(function (x) { return x === ''; })) {
      fb(id, '先把这一题填选完整，再来核对哦（空白不算错）。', false);
      return;
    }
    if (hasInvalidNum(id, v)) {
      fb(id, '数字空里请填写阿拉伯数字哦（本次不算错）。', false);
      return;
    }
    var q = byId[id];
    var rec = v.join(',');
    if (q && rec === String(q.answer)) markPass(id, rec);
    else markMiss(id, rec);
  }

  function resetQ(id) {
    solved[id] = false;
    misses[id] = 0;
    fb(id, '', false);
    showExplain(id, false);
    var box = $('box-' + id);
    if (box) {
      box.classList.remove('done');
      qsa('input[type=radio], input[type=checkbox]', box).forEach(function (el) { el.checked = false; });
      qsa('input[type=text]', box).forEach(function (el) { el.value = ''; });
    }
    if (id === 'q5') {
      q5Placed.clear();
      q5Placed.add(Q5_FIXED);
      renderQ5Board();
    }
    recordExtras();
    progress();
  }

  function restoreValues(extras) {
    if (!extras) return;
    questions.forEach(function (q) {
      var vals = extras.values && extras.values[q.id];
      if (!vals) return;
      fieldsets(q.id).forEach(function (set, gi) {
        var want = String(vals[gi] == null ? '' : vals[gi]);
        var kind = set.getAttribute('data-type') || 'radio';
        if (kind === 'grid') {
          q5Placed.clear();
          q5Placed.add(Q5_FIXED);
          if (want) {
            want.split('|').forEach(function (k) {
              if (k && k !== Q5_CRATE) q5Placed.add(k);
            });
          }
          renderQ5Board();
        } else if (kind === 'num') {
          var inp = set.querySelector('input');
          if (inp) inp.value = want;
        } else if (kind === 'multi') {
          var picked = want ? want.split('+') : [];
          qsa('input[type=checkbox]', set).forEach(function (el) {
            el.checked = picked.indexOf(el.value) >= 0;
          });
        } else {
          qsa('input[type=radio]', set).forEach(function (el) {
            el.checked = el.value === want && want !== '';
          });
        }
      });
    });
  }

  function restore() {
    var r = report();
    if (r && r.restorePractice) {
      r.restorePractice({
        pageId: pageId,
        questions: questions,
        solved: solved,
        misses: misses,
        mark: mark,
        paint: paint
      });
    }
    questions.forEach(function (q) {
      if (Number(misses[q.id] || 0) >= 2) showExplain(q.id, true);
    });
    try {
      var saved = JSON.parse(window.localStorage.getItem('kejian-report-v1:' + pageId));
      if (saved && saved.pageExtras) {
        restoreValues(saved.pageExtras);
      } else {
        q5Placed.clear();
        q5Placed.add(Q5_FIXED);
        renderQ5Board();
      }
    } catch (e) {
      renderQ5Board();
    }
    progress();
  }

  // =========================================================
  // INTERACTIVE FIGURES (Q1 ~ Q5)
  // =========================================================

  // --- Fig Q1: 5-cell stained glass strip ---
  var q1State = [true, true, true, true, false];
  function renderQ1Fig() {
    var host = $('q1Strip');
    var status = $('q1Status');
    if (!host) return;
    host.innerHTML = '';
    var litCount = 0;
    q1State.forEach(function (lit, idx) {
      if (lit) litCount++;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'strip-cell ' + (lit ? 'lit' : 'dark');
      btn.setAttribute('aria-pressed', String(lit));
      btn.setAttribute('aria-label', '第' + (idx + 1) + '格，' + (lit ? '亮着' : '暗着'));
      btn.textContent = lit ? '1/5' : '暗格';
      btn.addEventListener('click', function () {
        q1State[idx] = !q1State[idx];
        renderQ1Fig();
      });
      host.appendChild(btn);
    });
    if (status) {
      if (litCount === 5) {
        status.textContent = '现在 5 格全部亮满：5 个 1/5 ＝ 5/5 ＝ 1（完整的一整条）！';
      } else {
        status.textContent = '整条平均分成 5 格：现在亮着 ' + litCount + ' 格，暗着 ' + (5 - litCount) + ' 格。';
      }
    }
  }
  if ($('q1AllLit')) {
    $('q1AllLit').addEventListener('click', function () {
      q1State = [true, true, true, true, true];
      renderQ1Fig();
    });
  }
  if ($('q1ResetFig')) {
    $('q1ResetFig').addEventListener('click', function () {
      q1State = [true, true, true, true, false];
      renderQ1Fig();
    });
  }

  // --- Fig Q2: 6-part hexagon star plate (5 colored, 1 blank) ---
  function renderQ2Fig(mode) {
    var svg = $('q2Svg');
    var status = $('q2Status');
    if (!svg) return;
    var cx = 130, cy = 110, r = 86;
    var pts = [];
    for (var i = 0; i < 6; i++) {
      var a = (i * 60 - 90) * Math.PI / 180;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    var html = '';
    for (var k = 0; k < 6; k++) {
      var p1 = pts[k], p2 = pts[(k + 1) % 6];
      var isBlankSlice = (k === 2); // right-lower slice is blank
      var fill = isBlankSlice ? '#FFFDF8' : '#F4B94B';
      var opacity = '1';
      var stroke = '#8B5B17';
      var sw = '2';
      if (mode === 'colored') {
        if (isBlankSlice) { opacity = '0.28'; }
        else { fill = '#F6B12D'; stroke = '#7A4608'; sw = '2.6'; }
      } else if (mode === 'blank') {
        if (!isBlankSlice) { opacity = '0.25'; }
        else { fill = '#E5F1FC'; stroke = '#2A6BB0'; sw = '3'; }
      }
      var mx = (cx + p1[0] + p2[0]) / 3;
      var my = (cy + p1[1] + p2[1]) / 3;
      html += '<polygon points="' + cx + ',' + cy + ' ' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1) + '" fill="' + fill + '" fill-opacity="' + opacity + '" stroke="' + stroke + '" stroke-width="' + sw + '" />';
      var lbl = isBlankSlice ? '留白' : String(k < 2 ? k + 1 : k);
      if (mode === 'all') lbl = isBlankSlice ? '空' : '★';
      html += '<text x="' + mx.toFixed(1) + '" y="' + (my + 5).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="800" fill="' + (isBlankSlice ? '#2A5A8E' : '#5B3507') + '" opacity="' + opacity + '">' + lbl + '</text>';
    }
    svg.innerHTML = html;
    if (status) {
      if (mode === 'colored') status.textContent = '数一数高亮的金色部分：一共 5 份，每份是 1/6！';
      else if (mode === 'blank') status.textContent = '高亮的空白部分只有 1 份，它才占整块的 1/6。';
      else status.textContent = '正六边形星盘平均分成 6 份：涂成暖金色的有 5 份，空白的有 1 份。';
    }
    [['q2ShowAll', 'all'], ['q2ShowColored', 'colored'], ['q2ShowBlank', 'blank']].forEach(function (pair) {
      if ($(pair[0])) $(pair[0]).setAttribute('aria-pressed', String(pair[1] === mode));
    });
  }
  if ($('q2ShowAll')) $('q2ShowAll').addEventListener('click', function () { renderQ2Fig('all'); });
  if ($('q2ShowColored')) $('q2ShowColored').addEventListener('click', function () { renderQ2Fig('colored'); });
  if ($('q2ShowBlank')) $('q2ShowBlank').addEventListener('click', function () { renderQ2Fig('blank'); });

  // --- Fig Q3: Dual identical pie comparator with stack toggle ---
  var q3Pair = ['1/3', '1/6'];
  var q3Stacked = false;
  function parseFrac(str) {
    var p = str.split('/').map(Number);
    return { num: p[0], den: p[1] };
  }
  function pieSVG(cx, cy, r, num, den, fill, stroke, op) {
    op = op == null ? 1 : op;
    var out = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FFF6DF" fill-opacity="' + op + '" stroke="#B87E2A" stroke-width="1.8" />';
    if (num >= den) {
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + stroke + '" stroke-width="1.8" />';
    } else if (num > 0) {
      var ang = (2 * Math.PI * num) / den;
      var x1 = cx, y1 = cy - r;
      var x2 = cx + r * Math.sin(ang), y2 = cy - r * Math.cos(ang);
      var large = ang > Math.PI ? 1 : 0;
      out += '<path d="M ' + cx + ' ' + cy + ' L ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' Z" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + stroke + '" stroke-width="1.8" />';
    }
    if (den > 1) {
      for (var i = 0; i < den; i++) {
        var a = (2 * Math.PI * i) / den;
        out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r * Math.sin(a)).toFixed(1) + '" y2="' + (cy - r * Math.cos(a)).toFixed(1) + '" stroke="#9E6A1E" stroke-width="1.2" opacity="0.8" />';
      }
    }
    return out;
  }
  function renderQ3Fig() {
    var svg = $('q3Svg');
    var status = $('q3Status');
    if (!svg) return;
    var f1 = parseFrac(q3Pair[0]), f2 = parseFrac(q3Pair[1]);
    var label1 = f1.den === 1 ? '1' : q3Pair[0];
    var label2 = f2.den === 1 ? '1' : q3Pair[1];
    if (!q3Stacked) {
      svg.innerHTML =
        pieSVG(88, 66, 50, f1.num, f1.den, '#F6B84C', '#9B6215', 1) +
        '<text x="88" y="136" text-anchor="middle" font-size="14" font-weight="800" fill="#1E2B45">左：' + label1 + '</text>' +
        '<text x="170" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#8A540E">VS</text>' +
        pieSVG(252, 66, 50, f2.num, f2.den, '#5BA5E8', '#1F5388', 1) +
        '<text x="252" y="136" text-anchor="middle" font-size="14" font-weight="800" fill="#1E2B45">右：' + label2 + '</text>';
      if (status) {
        status.textContent = '当前对比：左饼 ' + label1 + ' 与 右饼 ' + label2 + '（点「叠在一起比」直接看大小）。';
      }
    } else {
      var v1 = f1.num / f1.den, v2 = f2.num / f2.den;
      var bigFirst = v1 >= v2;
      var layerA = bigFirst
        ? pieSVG(170, 66, 54, f1.num, f1.den, '#F6B84C', '#9B6215', 0.9)
        : pieSVG(170, 66, 54, f2.num, f2.den, '#5BA5E8', '#1F5388', 0.9);
      var layerB = bigFirst
        ? pieSVG(170, 66, 54, f2.num, f2.den, '#5BA5E8', '#1F5388', 0.55)
        : pieSVG(170, 66, 54, f1.num, f1.den, '#F6B84C', '#9B6215', 0.55);
      svg.innerHTML = layerA + layerB +
        '<text x="170" y="138" text-anchor="middle" font-size="14" font-weight="800" fill="#1E2B45">金色 ' + label1 + ' 与 蓝色 ' + label2 + ' 叠在一起</text>';
      if (status) {
        var rel = Math.abs(v1 - v2) < 1e-9 ? '一样大（＝）' : (v1 > v2 ? ('左边的 ' + label1 + ' 更大（＞）') : ('右边的 ' + label2 + ' 更大（＜）'));
        status.textContent = '叠放结果：' + rel + '！再回去核对下面五个式子吧。';
      }
    }
  }
  qsa('#q3PresetBtns [data-pair]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      q3Pair = btn.getAttribute('data-pair').split(',');
      qsa('#q3PresetBtns [data-pair]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      btn.setAttribute('aria-pressed', 'true');
      renderQ3Fig();
    });
  });
  if ($('q3StackToggle')) {
    $('q3StackToggle').addEventListener('click', function () {
      q3Stacked = !q3Stacked;
      $('q3StackToggle').setAttribute('aria-pressed', String(q3Stacked));
      $('q3StackToggle').textContent = q3Stacked ? '↔ 并排分开看' : '🔍 叠在一起比';
      renderQ3Fig();
    });
  }

  // --- Fig Q4: 1/3 split in half with optional helper dashed lines ---
  var q4ShowDashed = false;
  function renderQ4Fig() {
    var svg = $('q4Svg');
    var status = $('q4Status');
    if (!svg) return;
    var x0 = 20, y0 = 22, w = 300, h = 62;
    var oneThird = w / 3;
    var oneSixth = w / 6;
    var html =
      '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="8" fill="#F8E7C8" stroke="#6E4623" stroke-width="2.4" />' +
      // Highlight rightmost 1/6 piece
      '<rect x="' + (x0 + 5 * oneSixth) + '" y="' + y0 + '" width="' + oneSixth + '" height="' + h + '" fill="#E69B38" stroke="#6E4623" stroke-width="2" />' +
      // Solid 1/3 lines
      '<line x1="' + (x0 + oneThird) + '" y1="' + y0 + '" x2="' + (x0 + oneThird) + '" y2="' + (y0 + h) + '" stroke="#5A3618" stroke-width="2.4" />' +
      '<line x1="' + (x0 + 2 * oneThird) + '" y1="' + y0 + '" x2="' + (x0 + 2 * oneThird) + '" y2="' + (y0 + h) + '" stroke="#5A3618" stroke-width="2.4" />' +
      // Solid half-cut inside 3rd third
      '<line x1="' + (x0 + 5 * oneSixth) + '" y1="' + y0 + '" x2="' + (x0 + 5 * oneSixth) + '" y2="' + (y0 + h) + '" stroke="#5A3618" stroke-width="2.2" />';

    if (q4ShowDashed) {
      [1, 3].forEach(function (m) {
        var lx = x0 + m * oneSixth;
        html += '<line x1="' + lx + '" y1="' + (y0 - 6) + '" x2="' + lx + '" y2="' + (y0 + h + 6) + '" stroke="#2F74BC" stroke-width="2.2" stroke-dasharray="5 4" />';
      });
      for (var i = 0; i < 6; i++) {
        html += '<text x="' + (x0 + (i + 0.5) * oneSixth) + '" y="' + (y0 + 38) + '" text-anchor="middle" font-size="14" font-weight="800" fill="' + (i === 5 ? '#FFF' : '#234C7A') + '">' + (i + 1) + '</text>';
      }
      if (status) status.textContent = '补齐蓝色等分虚线后，3 大块每块都平分成 2 小块，整根正好有 6 小块！';
    } else {
      html +=
        '<text x="' + (x0 + 0.5 * oneThird) + '" y="' + (y0 + 38) + '" text-anchor="middle" font-size="13.5" font-weight="700" fill="#6E4623">1 大块</text>' +
        '<text x="' + (x0 + 1.5 * oneThird) + '" y="' + (y0 + 38) + '" text-anchor="middle" font-size="13.5" font-weight="700" fill="#6E4623">1 大块</text>' +
        '<text x="' + (x0 + 5.5 * oneSixth) + '" y="' + (y0 + 38) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#FFF">这1小块</text>';
      if (status) status.textContent = '先平均分成 3 大块，再把右边 1 大块对半切开。试着点「补齐等分虚线」数数总数！';
    }
    html += '<text x="170" y="106" text-anchor="middle" font-size="12.5" fill="#6C5E50">长条巧克力示意图</text>';
    svg.innerHTML = html;
  }
  if ($('q4SplitBtn')) {
    $('q4SplitBtn').addEventListener('click', function () {
      q4ShowDashed = !q4ShowDashed;
      $('q4SplitBtn').setAttribute('aria-pressed', String(q4ShowDashed));
      $('q4SplitBtn').textContent = q4ShowDashed ? '收起等分虚线' : '补齐等分虚线';
      renderQ4Fig();
    });
  }

  // --- Fig Q5: 4x4 Interactive Grid ---
  function renderQ5Board() {
    var board = $('q5Board');
    var status = $('q5Status');
    if (!board) return;
    board.innerHTML = '';
    for (var r = 0; r < Q5_ROWS; r++) {
      for (var c = 0; c < Q5_COLS; c++) {
        (function (row, col) {
          var key = row + ',' + col;
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tile-cell';
          if (key === Q5_CRATE) {
            btn.classList.add('crate');
            btn.disabled = true;
            btn.innerHTML = '📦<br>木箱';
            btn.setAttribute('aria-label', '第' + (row + 1) + '行第' + (col + 1) + '列，木箱挡住了');
          } else if (key === Q5_FIXED) {
            btn.classList.add('fixed');
            btn.innerHTML = '✦<br>1/5';
            btn.setAttribute('aria-label', '第' + (row + 1) + '行第' + (col + 1) + '列，起点蓝砖，占整块的1/5');
          } else {
            var on = q5Placed.has(key);
            if (on) {
              btn.classList.add('placed');
              btn.textContent = '✦';
            } else {
              btn.textContent = '+';
            }
            btn.setAttribute('aria-pressed', String(on));
            btn.setAttribute('aria-label', '第' + (row + 1) + '行第' + (col + 1) + '列，' + (on ? '已铺蓝砖' : '空方格'));
            btn.addEventListener('click', function () {
              if (solved.q5) return;
              if (q5Placed.has(key)) q5Placed.delete(key);
              else q5Placed.add(key);
              renderQ5Board();
              recordExtras();
            });
          }
          board.appendChild(btn);
        })(r, c);
      }
    }
    if (status) {
      var n = q5Placed.size;
      status.textContent = '当前已铺亮 ' + n + ' 块蓝砖（包含起点那 1 块，记得绕开木箱并连成一整块）。';
    }
  }
  if ($('q5DemoBtn')) {
    $('q5DemoBtn').addEventListener('click', function () {
      if (solved.q5) return;
      q5Placed.clear();
      q5Demos[q5DemoIdx].forEach(function (k) { q5Placed.add(k); });
      q5DemoIdx = (q5DemoIdx + 1) % q5Demos.length;
      renderQ5Board();
      recordExtras();
      fb('q5', '这是一种 5 块相连的参考拼法，你可以直接核对，或者挪动几块拼出你自己的新形状！', false);
    });
  }

  // === Bindings ===
  function bind() {
    questions.forEach(function (q) {
      var box = $('box-' + q.id);
      if (!box) return;
      qsa('input[type=radio], input[type=checkbox]', box).forEach(function (el) {
        el.addEventListener('change', function () {
          if (!solved[q.id]) recordExtras();
        });
      });
      qsa('input[type=text]', box).forEach(function (el) {
        el.addEventListener('input', function () {
          if (!solved[q.id]) recordExtras();
        });
        el.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            check(q.id);
            progress();
          }
        });
      });
    });
    qsa('[data-check]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        check(btn.getAttribute('data-check'));
        progress();
      });
    });
    qsa('[data-reset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        resetQ(btn.getAttribute('data-reset'));
      });
    });
    if ($('submit-work')) {
      $('submit-work').onclick = function () {
        if (report() && report().submit) report().submit();
      };
    }
  }

  bind();
  renderQ1Fig();
  renderQ2Fig('all');
  renderQ3Fig();
  renderQ4Fig();
  renderQ5Board();

  if (window.SiteNav && SiteNav.mount) {
    SiteNav.mount({
      title: '碎星拼图配套练习',
      pageId: pageId,
      reportId: pageId,
      report: true,
      total: questions.length,
      progress: progress,
      dir: '../index.html'
    });
  }
  window.addEventListener('kejian-progress-synced', function (e) {
    if (e.detail && e.detail.pageId === pageId) restore();
  });

  var KR = report();
  var mounted = KR && KR.mount ? KR.mount({
    id: pageId,
    name: '发条钟塔的碎星拼图配套练习',
    questions: questions,
    noButton: true
  }) : null;
  if (mounted && typeof mounted.then === 'function') mounted.then(restore);
  else restore();
  paint();

  window.StarClockPractice = {
    pageId: pageId,
    total: questions.length,
    reportId: pageId,
    check: check,
    resetQ: resetQ,
    isBlank: isBlank,
    readQ: readQ,
    normalizeNum: normalizeNum,
    isValidQ5: isValidQ5,
    isConnectedGrid: isConnectedGrid,
    q5Placed: q5Placed
  };
})();
