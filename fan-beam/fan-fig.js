'use strict';
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var FONT = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';

  function el(tag, attrs, text) {
    var node = document.createElementNS(NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    if (text != null) node.textContent = text;
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function pt(cx, cy, r, deg) {
    var rad = deg * Math.PI / 180;
    return { x: +(cx + r * Math.cos(rad)).toFixed(1), y: +(cy - r * Math.sin(rad)).toFixed(1) };
  }

  function wedgePath(cx, cy, r, deg1, deg2) {
    var lo = Math.min(deg1, deg2);
    var hi = Math.max(deg1, deg2);
    var p1 = pt(cx, cy, r, hi);
    var p2 = pt(cx, cy, r, lo);
    var large = (hi - lo) > 180 ? 1 : 0;
    return 'M ' + cx + ' ' + cy + ' L ' + p1.x + ' ' + p1.y +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + p2.x + ' ' + p2.y + ' Z';
  }

  function arcPath(cx, cy, r, deg1, deg2) {
    var lo = Math.min(deg1, deg2);
    var hi = Math.max(deg1, deg2);
    var p1 = pt(cx, cy, r, hi);
    var p2 = pt(cx, cy, r, lo);
    var large = (hi - lo) > 180 ? 1 : 0;
    return 'M ' + p1.x + ' ' + p1.y + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + p2.x + ' ' + p2.y;
  }

  function buildRays(n) {
    var names = ['A', 'B', 'C', 'D', 'E'];
    var spans = {
      3: [148, 90, 32],
      4: [152, 112, 70, 28],
      5: [156, 124, 92, 60, 24]
    };
    var degs = spans[n] || spans[4];
    var out = [];
    for (var i = 0; i < degs.length; i++) {
      out.push({ idx: i, name: names[i], label: 'O' + names[i], deg: degs[i] });
    }
    return out;
  }

  function allPairs(rays) {
    var pairs = [];
    for (var span = 1; span < rays.length; span++) {
      for (var i = 0; i + span < rays.length; i++) {
        var j = i + span;
        pairs.push({
          key: rays[i].name + 'O' + rays[j].name,
          i: i,
          j: j,
          span: span,
          name: '∠' + rays[i].name + 'O' + rays[j].name
        });
      }
    }
    return pairs;
  }

  function drawStageBackdrop(svg, cx, cy, subtitle) {
    svg.appendChild(el('rect', { width: 390, height: 295, rx: 14, fill: '#182b27' }));
    svg.appendChild(el('rect', { x: 10, y: 10, width: 370, height: 275, rx: 10, fill: '#1f3630', stroke: '#4c6d60', 'stroke-width': 2 }));
    // Subtle pine silhouettes at corners
    svg.appendChild(el('polygon', { points: '18,282 36,228 54,282', fill: '#152722' }));
    svg.appendChild(el('polygon', { points: '336,282 354,232 372,282', fill: '#152722' }));
    // Small stars
    [[56, 36], [116, 26], [286, 30], [342, 46]].forEach(function (s) {
      svg.appendChild(el('circle', { cx: s[0], cy: s[1], r: 2, fill: '#f8e3a3', opacity: 0.7 }));
    });
    if (subtitle) {
      svg.appendChild(el('text', {
        x: 195, y: 34, 'text-anchor': 'middle', 'font-family': FONT,
        'font-size': 15, 'font-weight': 700, fill: '#f7e5b7'
      }, subtitle));
    }
    // Base fan rim guide
    svg.appendChild(el('path', {
      d: arcPath(cx, cy, 136, 162, 18),
      fill: 'none', stroke: '#3a594f', 'stroke-width': 2, 'stroke-dasharray': '5 5'
    }));
  }

  function drawRaysAndVertex(svg, cx, cy, rays, activeSet, onPickRay) {
    var R = 136;
    rays.forEach(function (ray) {
      var end = pt(cx, cy, R, ray.deg);
      var lbl = pt(cx, cy, R + 22, ray.deg);
      var isLit = activeSet && activeSet.indexOf(ray.idx) >= 0;
      var line = el('line', {
        x1: cx, y1: cy, x2: end.x, y2: end.y,
        stroke: isLit ? '#ffd166' : '#c9d7ce',
        'stroke-width': isLit ? 5 : 3.2,
        'stroke-linecap': 'round'
      });
      svg.appendChild(line);
      // Arrowhead along ray
      var a1 = pt(end.x, end.y, 10, ray.deg + 150);
      var a2 = pt(end.x, end.y, 10, ray.deg - 150);
      svg.appendChild(el('path', {
        d: 'M ' + a1.x + ' ' + a1.y + ' L ' + end.x + ' ' + end.y + ' L ' + a2.x + ' ' + a2.y,
        fill: 'none', stroke: isLit ? '#ffd166' : '#c9d7ce', 'stroke-width': isLit ? 3.2 : 2.5, 'stroke-linecap': 'round'
      }));
      var hitG = el('g', { style: onPickRay ? 'cursor:pointer' : '' });
      hitG.appendChild(el('circle', {
        cx: lbl.x, cy: lbl.y, r: 15,
        fill: isLit ? '#f59e0b' : '#29463e',
        stroke: isLit ? '#fff7d6' : '#8fb3a5',
        'stroke-width': 2
      }));
      hitG.appendChild(el('text', {
        x: lbl.x, y: lbl.y + 5.5, 'text-anchor': 'middle',
        'font-family': FONT, 'font-size': 15, 'font-weight': 700,
        fill: isLit ? '#1a2822' : '#f4f8f5'
      }, ray.name));
      if (onPickRay) {
        hitG.addEventListener('click', function () { onPickRay(ray.idx); });
      }
      svg.appendChild(hitG);
    });
    // Lamp vertex O
    svg.appendChild(el('circle', { cx: cx, cy: cy, r: 11, fill: '#f59e0b', stroke: '#fff3c4', 'stroke-width': 2.5 }));
    svg.appendChild(el('text', {
      x: cx, y: cy + 25, 'text-anchor': 'middle', 'font-family': FONT,
      'font-size': 15, 'font-weight': 700, fill: '#ffd166'
    }, '灯芯 O'));
  }

  /* 1. Explorer: pick any 2 rays on 4-ray fan, collect all 6 angles */
  function mountExplorer(root, opts) {
    opts = opts || {};
    var n = opts.rays || 4;
    var hideTotal = !!opts.hideTotal;
    var rays = buildRays(n);
    var pairs = allPairs(rays);
    var svg = root.querySelector('svg');
    var ctrl = root.querySelector('[data-controls]');
    var status = root.querySelector('[data-status]');
    var tray = root.querySelector('[data-tray]');
    var selected = [0, 1];
    var found = {};
    found[rays[0].name + 'O' + rays[1].name] = true;
    var pairIdx = 0;

    function selectPair(i, j) {
      if (i === j) return;
      var a = Math.min(i, j), b = Math.max(i, j);
      selected = [a, b];
      var key = rays[a].name + 'O' + rays[b].name;
      found[key] = true;
      for (var k = 0; k < pairs.length; k++) {
        if (pairs[k].key === key) { pairIdx = k; break; }
      }
      render();
    }

    function pickRay(idx) {
      if (selected.length === 2) {
        selected = [idx];
        render();
      } else if (selected.length === 1) {
        if (selected[0] === idx) {
          status.textContent = '同一根竹骨 O' + rays[idx].name + ' 围不出角，请再点另一根不同的竹骨。';
          return;
        }
        selectPair(selected[0], idx);
      }
    }

    function render() {
      var cx = 195, cy = 228;
      clear(svg);
      var cnt = Object.keys(found).length;
      drawStageBackdrop(svg, cx, cy, hideTotal
        ? ('已点亮 ' + cnt + ' 种不同光角')
        : ('已点亮 ' + cnt + ' / ' + pairs.length + ' 种不同光角'));

      // Show faint base slots
      for (var s = 0; s < rays.length - 1; s++) {
        svg.appendChild(el('path', {
          d: wedgePath(cx, cy, 132, rays[s].deg, rays[s + 1].deg),
          fill: '#fff3c4', 'fill-opacity': 0.08, stroke: '#55786c', 'stroke-width': 1
        }));
      }

      if (selected.length === 2) {
        var r1 = rays[selected[0]], r2 = rays[selected[1]];
        var span = selected[1] - selected[0];
        var colors = ['#ffd166', '#6ee7b7', '#93c5fd', '#fca5a5'];
        var fillCol = colors[(span - 1) % colors.length];
        svg.appendChild(el('path', {
          d: wedgePath(cx, cy, 134, r1.deg, r2.deg),
          fill: fillCol, 'fill-opacity': 0.42
        }));
        var arcR = 40 + span * 13;
        svg.appendChild(el('path', {
          d: arcPath(cx, cy, arcR, r1.deg, r2.deg),
          fill: 'none', stroke: fillCol, 'stroke-width': 4
        }));
        var mid = pt(cx, cy, arcR + 18, (r1.deg + r2.deg) / 2);
        svg.appendChild(el('text', {
          x: mid.x, y: mid.y + 5, 'text-anchor': 'middle',
          'font-family': FONT, 'font-size': 16, 'font-weight': 700, fill: '#fffdf8'
        }, '∠' + r1.name + 'O' + r2.name));
        var spanText = span === 1 ? '1 格窄光' : (span + ' 格拼合光');
        if (hideTotal) {
          status.textContent = '拉开 O' + r1.name + ' 和 O' + r2.name + '：点亮了 ∠' + r1.name + 'O' + r2.name +
            '（' + spanText + '）。目前已点亮 ' + cnt + ' 种不同光角。试着跨过中间竹骨，确认有没有漏掉的角。';
        } else {
          status.textContent = '拉开 O' + r1.name + ' 和 O' + r2.name + '：点亮了 ∠' + r1.name + 'O' + r2.name +
            '（' + spanText + '）。目前已集齐 ' + cnt + ' / ' + pairs.length + ' 种。' +
            (cnt === pairs.length ? '全部 6 种光角都亮齐啦！' : '试着跨过中间竹骨，点两根隔开的竹骨看看。');
        }
      } else if (selected.length === 1) {
        status.textContent = '已选定第一根竹骨 O' + rays[selected[0]].name + '，再点另一根竹骨拉开光束。';
      }

      drawRaysAndVertex(svg, cx, cy, rays, selected, pickRay);

      if (tray) {
        clear(tray);
        pairs.forEach(function (p) {
          if (hideTotal && !found[p.key]) return;
          var chip = document.createElement('span');
          chip.className = 'angle-chip' + (found[p.key] ? ' lit' : '');
          chip.textContent = found[p.key] ? p.name : '？';
          tray.appendChild(chip);
        });
      }
      if (ctrl) {
        Array.prototype.forEach.call(ctrl.querySelectorAll('[data-ray-btn]'), function (btn) {
          var idx = Number(btn.getAttribute('data-ray-btn'));
          btn.setAttribute('aria-pressed', selected.indexOf(idx) >= 0 ? 'true' : 'false');
        });
      }
    }

    if (ctrl) {
      clear(ctrl);
      var row = document.createElement('div');
      row.className = 'rowbtns';
      rays.forEach(function (r) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-ray-btn', String(r.idx));
        b.textContent = '点竹骨 O' + r.name;
        b.onclick = function () { pickRay(r.idx); };
        row.appendChild(b);
      });
      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.textContent = '下一束光';
      nextBtn.onclick = function () {
        pairIdx = (pairIdx + 1) % pairs.length;
        selectPair(pairs[pairIdx].i, pairs[pairIdx].j);
      };
      row.appendChild(nextBtn);
      var resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.textContent = '清空灯牌';
      resetBtn.onclick = function () {
        found = {};
        selected = [];
        status.textContent = '灯牌已清空。任点两根竹骨，逐一集齐全部光角。';
        render();
      };
      row.appendChild(resetBtn);
      ctrl.appendChild(row);
    }

    root.tabIndex = 0;
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        pairIdx = (pairIdx + 1) % pairs.length;
        selectPair(pairs[pairIdx].i, pairs[pairIdx].j);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        pairIdx = (pairIdx - 1 + pairs.length) % pairs.length;
        selectPair(pairs[pairIdx].i, pairs[pairIdx].j);
      }
    });

    render();
  }

  /* 2. Group-by-span viewer (1-slot, 2-slot, 3-slot, plus reverse-order check) */
  function mountSpanGroups(root) {
    var rays = buildRays(4);
    var pairs = allPairs(rays);
    var svg = root.querySelector('svg');
    var ctrl = root.querySelector('[data-controls]');
    var status = root.querySelector('[data-status]');
    var mode = '1'; // '1', '2', '3', 'all', 'same'
    var step = 0;

    function currentList() {
      if (mode === 'all') return pairs;
      if (mode === 'same') return [pairs[0]];
      var sp = Number(mode);
      return pairs.filter(function (p) { return p.span === sp; });
    }

    function render() {
      var cx = 195, cy = 228;
      clear(svg);
      var list = currentList();
      if (step >= list.length) step = 0;
      var subtitle = mode === 'same'
        ? '∠AOB 和 ∠BOA 是同一个角'
        : (mode === 'all' ? '三队合起来：3 ＋ 2 ＋ 1 ＝ 6 个角'
          : '第 ' + mode + ' 队（' + mode + ' 格宽）：共 ' + list.length + ' 个角');
      drawStageBackdrop(svg, cx, cy, subtitle);

      var colors = { 1: '#ffd166', 2: '#6ee7b7', 3: '#93c5fd' };
      var activeRays = [];

      if (mode === 'all') {
        list.forEach(function (p, idx) {
          var r = 40 + p.span * 22 + (idx % 2) * 7;
          svg.appendChild(el('path', {
            d: arcPath(cx, cy, r, rays[p.i].deg, rays[p.j].deg),
            fill: 'none', stroke: colors[p.span], 'stroke-width': 3.5, opacity: 0.9
          }));
        });
        svg.appendChild(el('text', { x: 52, y: 277, 'font-family': FONT, 'font-size': 13, fill: '#ffd166', 'font-weight': 700 }, '● 1格: 3个'));
        svg.appendChild(el('text', { x: 155, y: 277, 'font-family': FONT, 'font-size': 13, fill: '#6ee7b7', 'font-weight': 700 }, '● 2格: 2个'));
        svg.appendChild(el('text', { x: 258, y: 277, 'font-family': FONT, 'font-size': 13, fill: '#93c5fd', 'font-weight': 700 }, '● 3格: 1个'));
        status.textContent = '按格数排好队：1 格窄光 3 个（∠AOB、∠BOC、∠COD）＋ 2 格中光 2 个（∠AOC、∠BOD）＋ 3 格宽光 1 个（∠AOD）＝ 6 个角。';
      } else if (mode === 'same') {
        var p0 = pairs[0];
        activeRays = [p0.i, p0.j];
        svg.appendChild(el('path', {
          d: wedgePath(cx, cy, 132, rays[p0.i].deg, rays[p0.j].deg),
          fill: '#ffd166', 'fill-opacity': 0.42
        }));
        svg.appendChild(el('path', { d: arcPath(cx, cy, 56, rays[p0.i].deg, rays[p0.j].deg), fill: 'none', stroke: '#ffd166', 'stroke-width': 4 }));
        svg.appendChild(el('path', { d: arcPath(cx, cy, 68, rays[p0.i].deg, rays[p0.j].deg), fill: 'none', stroke: '#fca5a5', 'stroke-width': 3, 'stroke-dasharray': '5 4' }));
        var m = pt(cx, cy, 94, (rays[p0.i].deg + rays[p0.j].deg) / 2);
        svg.appendChild(el('text', { x: m.x, y: m.y, 'text-anchor': 'middle', 'font-family': FONT, 'font-size': 15, 'font-weight': 700, fill: '#fffdf8' }, '∠AOB = ∠BOA'));
        status.textContent = '无论先念 OA 还是先念 OB，夹出来的都是同一块光、同一个开口，只能算 1 个角，不能重复数成 2 个。';
      } else {
        var cur = list[step];
        activeRays = [cur.i, cur.j];
        list.forEach(function (p, idx) {
          var isCur = idx === step;
          svg.appendChild(el('path', {
            d: wedgePath(cx, cy, 134, rays[p.i].deg, rays[p.j].deg),
            fill: colors[p.span], 'fill-opacity': isCur ? 0.45 : 0.1
          }));
          if (isCur) {
            var ar = 44 + p.span * 16;
            svg.appendChild(el('path', {
              d: arcPath(cx, cy, ar, rays[p.i].deg, rays[p.j].deg),
              fill: 'none', stroke: colors[p.span], 'stroke-width': 4
            }));
            var mid = pt(cx, cy, ar + 18, (rays[p.i].deg + rays[p.j].deg) / 2);
            svg.appendChild(el('text', {
              x: mid.x, y: mid.y + 4, 'text-anchor': 'middle',
              'font-family': FONT, 'font-size': 16, 'font-weight': 700, fill: '#fffdf8'
            }, p.name));
          }
        });
        var names = list.map(function (p) { return p.name; }).join('、');
        status.textContent = mode + ' 格宽的光角共 ' + list.length + ' 个（' + names + '），当前高亮第 ' + (step + 1) + ' 个：' + cur.name + '。';
      }

      drawRaysAndVertex(svg, cx, cy, rays, activeRays, null);

      if (ctrl) {
        Array.prototype.forEach.call(ctrl.querySelectorAll('[data-mode]'), function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-mode') === mode ? 'true' : 'false');
        });
        var nxt = ctrl.querySelector('[data-next-step]');
        if (nxt) nxt.disabled = (mode === 'all' || mode === 'same' || list.length <= 1);
      }
    }

    if (ctrl) {
      clear(ctrl);
      var row = document.createElement('div');
      row.className = 'rowbtns';
      [
        ['1', '1 格窄光（3 个）'],
        ['2', '2 格中光（2 个）'],
        ['3', '3 格宽光（1 个）'],
        ['all', '三队合看（6 个）'],
        ['same', '对比 ∠AOB 与 ∠BOA']
      ].forEach(function (item) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-mode', item[0]);
        b.textContent = item[1];
        b.onclick = function () { mode = item[0]; step = 0; render(); };
        row.appendChild(b);
      });
      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.setAttribute('data-next-step', '1');
      nextBtn.textContent = '本队下一个';
      nextBtn.onclick = function () {
        var list = currentList();
        if (list.length > 1) { step = (step + 1) % list.length; render(); }
      };
      row.appendChild(nextBtn);
      ctrl.appendChild(row);
    }

    root.tabIndex = 0;
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        var list = currentList();
        if (list.length > 1) { step = (step + 1) % list.length; render(); }
      }
    });
    render();
  }

  /* 3. Leader-ray pairing + curved vine counterexample */
  function mountLeaderAndVine(root, opts) {
    opts = opts || {};
    var practiceMode = !!opts.practiceMode;
    var rays = buildRays(4);
    var svg = root.querySelector('svg');
    var ctrl = root.querySelector('[data-controls]');
    var status = root.querySelector('[data-status]');
    var leader = 0; // 0=OA, 1=OB, 2=OC
    var showVine = false;

    function render() {
      var cx = 195, cy = 228;
      clear(svg);
      var count = 3 - leader;
      var subtitle;
      if (showVine) {
        subtitle = practiceMode ? '弯藤条一头挨着 O，但它是一条弯弧' : '弯藤条不是直边，不能和竹骨围成角';
      } else if (practiceMode) {
        subtitle = '由 O' + rays[leader].name + ' 带头向右找搭档';
      } else {
        subtitle = '由 O' + rays[leader].name + ' 带头向右找搭档：找到 ' + count + ' 个角';
      }
      drawStageBackdrop(svg, cx, cy, subtitle);

      var partnerNames = [];
      for (var j = leader + 1; j < rays.length; j++) {
        partnerNames.push('∠' + rays[leader].name + 'O' + rays[j].name);
        var r = 42 + (j - leader) * 23;
        svg.appendChild(el('path', {
          d: wedgePath(cx, cy, 132, rays[leader].deg, rays[j].deg),
          fill: '#6ee7b7', 'fill-opacity': 0.16
        }));
        svg.appendChild(el('path', {
          d: arcPath(cx, cy, r, rays[leader].deg, rays[j].deg),
          fill: 'none', stroke: '#ffd166', 'stroke-width': 3.5
        }));
      }

      // Draw curved vine counterexample if toggled
      if (showVine) {
        svg.appendChild(el('path', {
          d: 'M ' + cx + ' ' + cy + ' Q ' + (cx + 12) + ' ' + (cy - 70) + ' ' + (cx + 54) + ' ' + (cy - 120),
          fill: 'none', stroke: '#fb923c', 'stroke-width': 5, 'stroke-dasharray': '7 4', 'stroke-linecap': 'round'
        }));
        svg.appendChild(el('text', {
          x: cx + 68, y: cy - 120, 'font-family': FONT, 'font-size': 13, 'font-weight': 700, fill: '#fdba74'
        }, '弯藤条(非直边)'));
      }

      var lit = [leader];
      for (var k = leader + 1; k < rays.length; k++) lit.push(k);
      drawRaysAndVertex(svg, cx, cy, rays, lit, null);

      if (showVine) {
        status.textContent = practiceMode
          ? '观察这根弯藤条：它一头挨着灯芯 O，但线条是弯的、不是直射线。想一想，它能不能和直竹骨围出角？'
          : '弯藤条虽然也挨着灯芯 O，但它是弯的、不是直射线。角必须由两条直边组成，所以它一个新角也带不来，总数仍是 6 个。';
      } else {
        var pastText = leader === 0 ? '还没放手任何竹骨。' : ('前面 ' + rays.slice(0, leader).map(function (r) { return 'O' + r.name; }).join('、') + ' 的搭档都点过名了，不再回头重数。');
        status.textContent = practiceMode
          ? ('O' + rays[leader].name + ' 带头，向右配出：' + partnerNames.join('、') + '。' + pastText + '再点「挂上弯藤条试试」观察变化。')
          : ('O' + rays[leader].name + ' 带头，向右配出 ' + count + ' 个角：' + partnerNames.join('、') + '。' + pastText + '三轮合起来：3 ＋ 2 ＋ 1 ＝ 6。');
      }

      if (ctrl) {
        Array.prototype.forEach.call(ctrl.querySelectorAll('[data-leader]'), function (b) {
          b.setAttribute('aria-pressed', Number(b.getAttribute('data-leader')) === leader ? 'true' : 'false');
        });
        var vb = ctrl.querySelector('[data-vine]');
        if (vb) vb.setAttribute('aria-pressed', showVine ? 'true' : 'false');
      }
    }

    if (ctrl) {
      clear(ctrl);
      var row = document.createElement('div');
      row.className = 'rowbtns';
      var labels = practiceMode
        ? [[0, 'OA 带头'], [1, 'OB 带头'], [2, 'OC 带头']]
        : [[0, 'OA 带头（配 3 个）'], [1, 'OB 带头（配 2 个）'], [2, 'OC 带头（配 1 个）']];
      labels.forEach(function (item) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-leader', String(item[0]));
        b.textContent = item[1];
        b.onclick = function () { leader = item[0]; render(); };
        row.appendChild(b);
      });
      var vineBtn = document.createElement('button');
      vineBtn.type = 'button';
      vineBtn.className = 'warn';
      vineBtn.setAttribute('data-vine', '1');
      vineBtn.textContent = '挂上弯藤条试试';
      vineBtn.onclick = function () { showVine = !showVine; render(); };
      row.appendChild(vineBtn);
      ctrl.appendChild(row);
    }

    root.tabIndex = 0;
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); leader = (leader + 1) % 3; render(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); leader = (leader + 2) % 3; render(); }
    });
    render();
  }

  /* 4. Growth lab: 3 -> 4 -> 5 rays, highlight newly added angles */
  function mountGrowthLab(root, opts) {
    opts = opts || {};
    var n = opts.initialRays || 4;
    var svg = root.querySelector('svg');
    var ctrl = root.querySelector('[data-controls]');
    var status = root.querySelector('[data-status]');
    var tray = root.querySelector('[data-tray]');

    function render() {
      var rays = buildRays(n);
      var pairs = allPairs(rays);
      var cx = 195, cy = 228;
      clear(svg);
      var newestIdx = n - 1;
      var newPairs = pairs.filter(function (p) { return p.j === newestIdx; });
      var oldPairs = pairs.filter(function (p) { return p.j !== newestIdx; });
      var sumExpr = [];
      for (var k = n - 1; k >= 1; k--) sumExpr.push(k);

      drawStageBackdrop(svg, cx, cy, n + ' 根竹骨：' + sumExpr.join('＋') + ' ＝ ' + pairs.length + ' 个角');

      oldPairs.forEach(function (p, idx) {
        var r = 36 + p.span * 17 + (idx % 2) * 5;
        svg.appendChild(el('path', {
          d: arcPath(cx, cy, r, rays[p.i].deg, rays[p.j].deg),
          fill: 'none', stroke: '#ffd166', 'stroke-width': 2.6, opacity: 0.72
        }));
      });

      newPairs.forEach(function (p, idx) {
        var r = 46 + idx * 18;
        svg.appendChild(el('path', {
          d: wedgePath(cx, cy, 134, rays[p.i].deg, rays[p.j].deg),
          fill: '#fb923c', 'fill-opacity': 0.14
        }));
        svg.appendChild(el('path', {
          d: arcPath(cx, cy, r, rays[p.i].deg, rays[p.j].deg),
          fill: 'none', stroke: '#fb923c', 'stroke-width': 3.6
        }));
      });

      drawRaysAndVertex(svg, cx, cy, rays, [newestIdx], null);

      svg.appendChild(el('text', { x: 40, y: 277, 'font-family': FONT, 'font-size': 13, fill: '#ffd166', 'font-weight': 700 }, '● 原有: ' + oldPairs.length + ' 个'));
      svg.appendChild(el('text', { x: 175, y: 277, 'font-family': FONT, 'font-size': 13, fill: '#fb923c', 'font-weight': 700 }, '● 新增 O' + rays[newestIdx].name + ' 带来: ＋' + newPairs.length + ' 个'));

      status.textContent = n + ' 根竹骨时，最新一根 O' + rays[newestIdx].name + ' 与前面 ' + (n - 1) + ' 根各配出 1 个新角（新增 ' + newPairs.length + ' 个），总数：' +
        oldPairs.length + ' ＋ ' + newPairs.length + ' ＝ ' + pairs.length + ' 个角（' + sumExpr.join('＋') + '）。';

      if (tray) {
        clear(tray);
        pairs.forEach(function (p) {
          var chip = document.createElement('span');
          chip.className = 'angle-chip ' + (p.j === newestIdx ? 'is-new' : 'lit');
          chip.textContent = p.name;
          tray.appendChild(chip);
        });
      }
      if (ctrl) {
        Array.prototype.forEach.call(ctrl.querySelectorAll('[data-n]'), function (b) {
          b.setAttribute('aria-pressed', Number(b.getAttribute('data-n')) === n ? 'true' : 'false');
        });
      }
    }

    if (ctrl) {
      clear(ctrl);
      var row = document.createElement('div');
      row.className = 'rowbtns';
      [3, 4, 5].forEach(function (val) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-n', String(val));
        b.textContent = val + ' 根竹骨';
        b.onclick = function () { n = val; render(); };
        row.appendChild(b);
      });
      ctrl.appendChild(row);
    }

    root.tabIndex = 0;
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' && n < 5) { e.preventDefault(); n++; render(); }
      else if (e.key === 'ArrowLeft' && n > 3) { e.preventDefault(); n--; render(); }
    });
    render();
  }

  /* 5. Collinear 4-point line/ray/segment explorer (review widget) */
  function mountLinePoints(root) {
    var pts = [
      { idx: 0, name: 'A', x: 76 },
      { idx: 1, name: 'B', x: 156 },
      { idx: 2, name: 'C', x: 234 },
      { idx: 3, name: 'D', x: 314 }
    ];
    var y = 148;
    var svg = root.querySelector('svg');
    var ctrl = root.querySelector('[data-controls]');
    var status = root.querySelector('[data-status]');
    var tray = root.querySelector('[data-tray]');
    var mode = 'line'; // 'line', 'ray', 'seg'
    var rayIdx = 0;
    var segSel = [];
    var foundSegs = {};

    function segKey(a, b) {
      var lo = Math.min(a, b), hi = Math.max(a, b);
      return pts[lo].name + pts[hi].name;
    }

    function pickPoint(idx) {
      if (mode === 'line') {
        mode = 'ray';
        rayIdx = idx;
      } else if (mode === 'ray') {
        rayIdx = idx;
      } else if (mode === 'seg') {
        if (segSel.length === 2 || segSel.length === 0) {
          segSel = [idx];
        } else if (segSel[0] === idx) {
          status.textContent = '同一个点 ' + pts[idx].name + ' 连不成线段，请再点另一个不同的点。';
          return;
        } else {
          var a = Math.min(segSel[0], idx), b = Math.max(segSel[0], idx);
          segSel = [a, b];
          foundSegs[segKey(a, b)] = true;
        }
      }
      render();
    }

    function drawArrow(x1, y1, x2, y2, color, width, dash) {
      var attrs = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, 'stroke-width': width, 'stroke-linecap': 'round' };
      if (dash) attrs['stroke-dasharray'] = dash;
      svg.appendChild(el('line', attrs));
    }

    function render() {
      clear(svg);
      svg.appendChild(el('rect', { width: 390, height: 250, rx: 14, fill: '#182b27' }));
      svg.appendChild(el('rect', { x: 10, y: 10, width: 370, height: 230, rx: 10, fill: '#1f3630', stroke: '#4c6d60', 'stroke-width': 2 }));
      svg.appendChild(el('polygon', { points: '18,238 36,192 54,238', fill: '#152722' }));
      svg.appendChild(el('polygon', { points: '336,238 354,196 372,238', fill: '#152722' }));
      [[56, 34], [116, 26], [286, 28], [342, 42]].forEach(function (s) {
        svg.appendChild(el('circle', { cx: s[0], cy: s[1], r: 2, fill: '#f8e3a3', opacity: 0.7 }));
      });

      var cntSeg = Object.keys(foundSegs).length;
      var subtitle = mode === 'line'
        ? '一条直线向两端无限延伸'
        : (mode === 'ray'
          ? ('从点 ' + pts[rayIdx].name + ' 向左右各引出 1 条射线')
          : ('已点亮 ' + cntSeg + ' 条不同线段'));
      svg.appendChild(el('text', {
        x: 195, y: 36, 'text-anchor': 'middle', 'font-family': FONT,
        'font-size': 15, 'font-weight': 700, fill: '#f7e5b7'
      }, subtitle));

      if (mode === 'line') {
        drawArrow(24, y, 366, y, '#ffd166', 4.5);
        svg.appendChild(el('path', { d: 'M 35 141 L 24 148 L 35 155', fill: 'none', stroke: '#ffd166', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
        svg.appendChild(el('path', { d: 'M 355 141 L 366 148 L 355 155', fill: 'none', stroke: '#ffd166', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
        status.textContent = 'A、B、C、D 四个点都在这一条直线上。直线向左右两端无限延伸，没有端点。';
      } else if (mode === 'ray') {
        var px = pts[rayIdx].x;
        drawArrow(24, y, 366, y, '#55786c', 2.5, '5 5');
        drawArrow(px, y, 24, y, '#ffd166', 5);
        svg.appendChild(el('path', { d: 'M 35 141 L 24 148 L 35 155', fill: 'none', stroke: '#ffd166', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
        drawArrow(px, y, 366, y, '#6ee7b7', 5);
        svg.appendChild(el('path', { d: 'M 355 141 L 366 148 L 355 155', fill: 'none', stroke: '#6ee7b7', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
        svg.appendChild(el('text', { x: 115, y: 224, 'text-anchor': 'middle', 'font-family': FONT, 'font-size': 13, 'font-weight': 700, fill: '#ffd166' }, '● 金色：向左延伸'));
        svg.appendChild(el('text', { x: 275, y: 224, 'text-anchor': 'middle', 'font-family': FONT, 'font-size': 13, 'font-weight': 700, fill: '#6ee7b7' }, '● 绿色：向右延伸'));
        status.textContent = '以点 ' + pts[rayIdx].name + ' 为端点，向左右两个方向各引出 1 条射线。换点别的点看看，每个点都能引出几条射线？';
      } else {
        drawArrow(24, y, 366, y, '#55786c', 2.5);
        if (segSel.length === 2) {
          var p1 = pts[segSel[0]], p2 = pts[segSel[1]];
          drawArrow(p1.x, y, p2.x, y, '#ffd166', 6);
          svg.appendChild(el('text', {
            x: (p1.x + p2.x) / 2, y: 116, 'text-anchor': 'middle',
            'font-family': FONT, 'font-size': 15, 'font-weight': 700, fill: '#fffdf8'
          }, '线段 ' + p1.name + p2.name));
          status.textContent = '连出线段 ' + p1.name + p2.name + '（两端都有端点）。目前已点亮 ' + cntSeg + ' 条不同线段，记得也要试试隔着中间点连一连。';
        } else if (segSel.length === 1) {
          status.textContent = '已选定端点 ' + pts[segSel[0]].name + '，再点另一个不同的点连成线段。';
        } else {
          status.textContent = '任点两个不同的点，连出一条线段（目前已点亮 ' + cntSeg + ' 条）。';
        }
      }

      pts.forEach(function (p) {
        var active = (mode === 'ray' && rayIdx === p.idx) || (mode === 'seg' && segSel.indexOf(p.idx) >= 0);
        var g = el('g', { style: 'cursor:pointer' });
        g.appendChild(el('circle', { cx: p.x, cy: y, r: 22, fill: '#fff', 'fill-opacity': 0.01 }));
        g.appendChild(el('circle', {
          cx: p.x, cy: y, r: active ? 9 : 7,
          fill: active ? '#f59e0b' : '#fffdf8',
          stroke: active ? '#fff7d6' : '#182b27',
          'stroke-width': 2.5
        }));
        g.appendChild(el('text', {
          x: p.x, y: 186, 'text-anchor': 'middle', 'font-family': FONT,
          'font-size': 16, 'font-weight': 700, fill: active ? '#ffd166' : '#f4f8f5'
        }, p.name));
        g.addEventListener('click', function () { pickPoint(p.idx); });
        svg.appendChild(g);
      });

      if (tray) {
        clear(tray);
        Object.keys(foundSegs).sort().forEach(function (key) {
          var chip = document.createElement('span');
          chip.className = 'angle-chip lit';
          chip.textContent = '线段 ' + key;
          tray.appendChild(chip);
        });
      }
      if (ctrl) {
        Array.prototype.forEach.call(ctrl.querySelectorAll('[data-lmode]'), function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-lmode') === mode ? 'true' : 'false');
        });
        var ptRow = ctrl.querySelector('[data-pt-row]');
        if (ptRow) {
          ptRow.style.display = mode === 'line' ? 'none' : 'flex';
          Array.prototype.forEach.call(ptRow.querySelectorAll('[data-pt-btn]'), function (b) {
            var idx = Number(b.getAttribute('data-pt-btn'));
            var active = (mode === 'ray' && rayIdx === idx) || (mode === 'seg' && segSel.indexOf(idx) >= 0);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          var clrBtn = ptRow.querySelector('[data-clear-seg]');
          if (clrBtn) clrBtn.style.display = mode === 'seg' ? 'inline-block' : 'none';
        }
      }
    }

    if (ctrl) {
      clear(ctrl);
      var row = document.createElement('div');
      row.className = 'rowbtns';
      [
        ['line', '看整条直线'],
        ['ray', '点一点看射线'],
        ['seg', '连两点看线段']
      ].forEach(function (item) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-lmode', item[0]);
        b.textContent = item[1];
        b.onclick = function () { mode = item[0]; render(); };
        row.appendChild(b);
      });
      ctrl.appendChild(row);

      var ptRow = document.createElement('div');
      ptRow.className = 'rowbtns';
      ptRow.setAttribute('data-pt-row', '1');
      pts.forEach(function (p) {
        var pb = document.createElement('button');
        pb.type = 'button';
        pb.setAttribute('data-pt-btn', String(p.idx));
        pb.textContent = '点 ' + p.name;
        pb.onclick = function () { pickPoint(p.idx); };
        ptRow.appendChild(pb);
      });
      var clr = document.createElement('button');
      clr.type = 'button';
      clr.setAttribute('data-clear-seg', '1');
      clr.textContent = '清空已点线段';
      clr.onclick = function () { foundSegs = {}; segSel = []; render(); };
      ptRow.appendChild(clr);
      ctrl.appendChild(ptRow);
    }

    root.tabIndex = 0;
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (mode === 'ray') { rayIdx = (rayIdx + 1) % pts.length; render(); }
        else {
          var modes = ['line', 'ray', 'seg'];
          mode = modes[(modes.indexOf(mode) + 1) % modes.length];
          render();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (mode === 'ray') { rayIdx = (rayIdx + pts.length - 1) % pts.length; render(); }
        else {
          var modes2 = ['line', 'ray', 'seg'];
          mode = modes2[(modes2.indexOf(mode) + modes2.length - 1) % modes2.length];
          render();
        }
      }
    });
    render();
  }

  /* 6. Right-angle set-square comparator (review widget) */
  function mountRightAngleCompare(root) {
    var rays = [
      { idx: 0, name: 'A', label: 'OA', deg: 155 },
      { idx: 1, name: 'B', label: 'OB', deg: 120 },
      { idx: 2, name: 'C', label: 'OC', deg: 65 },
      { idx: 3, name: 'D', label: 'OD', deg: 20 }
    ];
    var targets = [
      { endIdx: 1, name: '∠AOB', arcR: 46, labelDeg: 137.5, labelR: 102, color: '#ffd166', cmp: '另一条边 OB 落在直角尺里面（开口比直角尺的直角小）。' },
      { endIdx: 2, name: '∠AOC', arcR: 58, labelDeg: 92.5, labelR: 106, color: '#6ee7b7', cmp: 'OA 和 OC 正好分别贴齐直角尺的两条直角边（开口和直角尺的直角一样大）。' },
      { endIdx: 3, name: '∠AOD', arcR: 72, labelDeg: 92.5, labelR: 106, color: '#fca5a5', cmp: '另一条边 OD 越过了直角尺外面（开口张得比直角尺的直角大）。' }
    ];
    var svg = root.querySelector('svg');
    var ctrl = root.querySelector('[data-controls]');
    var status = root.querySelector('[data-status]');
    var targetIdx = 0;
    var showSquare = true;

    function pickRay(idx) {
      if (idx === 0) {
        status.textContent = 'OA 是这几个角的公共起始边，请点 B、C 或 D 切换要比较的角。';
        return;
      }
      targetIdx = idx - 1;
      render();
    }

    function render() {
      var cx = 195, cy = 228;
      clear(svg);
      var t = targets[targetIdx];
      drawStageBackdrop(svg, cx, cy, '比较 ' + t.name + ' 的开口大小');

      var r1 = rays[0], r2 = rays[t.endIdx];
      svg.appendChild(el('path', {
        d: wedgePath(cx, cy, 134, r1.deg, r2.deg),
        fill: t.color, 'fill-opacity': 0.28
      }));
      svg.appendChild(el('path', {
        d: arcPath(cx, cy, t.arcR, r1.deg, r2.deg),
        fill: 'none', stroke: t.color, 'stroke-width': 4
      }));

      if (showSquare) {
        var pA = pt(cx, cy, 112, 155);
        var pC = pt(cx, cy, 112, 65);
        svg.appendChild(el('polygon', {
          points: cx + ',' + cy + ' ' + pA.x + ',' + pA.y + ' ' + pC.x + ',' + pC.y,
          fill: '#93c5fd', 'fill-opacity': 0.22,
          stroke: '#60a5fa', 'stroke-width': 2.5, 'stroke-dasharray': '6 4'
        }));
        var p1 = pt(cx, cy, 16, 155);
        var p2 = pt(cx, cy, 16, 65);
        var pCorner = { x: +(p1.x + p2.x - cx).toFixed(1), y: +(p1.y + p2.y - cy).toFixed(1) };
        svg.appendChild(el('path', {
          d: 'M ' + p1.x + ' ' + p1.y + ' L ' + pCorner.x + ' ' + pCorner.y + ' L ' + p2.x + ' ' + p2.y,
          fill: 'none', stroke: '#bfdbfe', 'stroke-width': 2.5
        }));
        var sqLbl = pt(cx, cy, 52, 92.5);
        svg.appendChild(el('text', {
          x: sqLbl.x, y: sqLbl.y + 4, 'text-anchor': 'middle',
          'font-family': FONT, 'font-size': 13, 'font-weight': 700, fill: '#bfdbfe'
        }, '直角尺'));
      }

      var lblPos = pt(cx, cy, t.labelR, t.labelDeg);
      svg.appendChild(el('rect', {
        x: lblPos.x - 28, y: lblPos.y - 14, width: 56, height: 24, rx: 8,
        fill: '#182b27', 'fill-opacity': 0.85
      }));
      svg.appendChild(el('text', {
        x: lblPos.x, y: lblPos.y + 4, 'text-anchor': 'middle',
        'font-family': FONT, 'font-size': 15, 'font-weight': 700, fill: '#fffdf8'
      }, t.name));

      drawRaysAndVertex(svg, cx, cy, rays, [0, t.endIdx], pickRay);

      status.textContent = showSquare
        ? ('看 ' + t.name + '：OA 贴齐直角尺一条直角边，' + t.cmp)
        : ('当前已隐藏直角尺，正高亮 ' + t.name + '。点「放上直角尺比一比」用直尺对照开口大小。');

      if (ctrl) {
        Array.prototype.forEach.call(ctrl.querySelectorAll('[data-target]'), function (b) {
          b.setAttribute('aria-pressed', Number(b.getAttribute('data-target')) === targetIdx ? 'true' : 'false');
        });
        var sqBtn = ctrl.querySelector('[data-square]');
        if (sqBtn) sqBtn.setAttribute('aria-pressed', showSquare ? 'true' : 'false');
      }
    }

    if (ctrl) {
      clear(ctrl);
      var row = document.createElement('div');
      row.className = 'rowbtns';
      targets.forEach(function (item, idx) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-target', String(idx));
        b.textContent = '看 ' + item.name;
        b.onclick = function () { targetIdx = idx; render(); };
        row.appendChild(b);
      });
      var sqBtn = document.createElement('button');
      sqBtn.type = 'button';
      sqBtn.setAttribute('data-square', '1');
      sqBtn.textContent = '放上直角尺比一比';
      sqBtn.onclick = function () { showSquare = !showSquare; render(); };
      row.appendChild(sqBtn);
      ctrl.appendChild(row);
    }

    root.tabIndex = 0;
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); targetIdx = (targetIdx + 1) % targets.length; render(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); targetIdx = (targetIdx + targets.length - 1) % targets.length; render(); }
    });
    render();
  }

  window.FanBeamFig = {
    mountExplorer: mountExplorer,
    mountSpanGroups: mountSpanGroups,
    mountLeaderAndVine: mountLeaderAndVine,
    mountGrowthLab: mountGrowthLab,
    mountLinePoints: mountLinePoints,
    mountRightAngleCompare: mountRightAngleCompare
  };
})();
