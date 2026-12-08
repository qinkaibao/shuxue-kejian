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

  function drawCardFrame(svg, w, h, title) {
    svg.appendChild(el('rect', { width: w, height: h, rx: 14, fill: '#eef6ee' }));
    svg.appendChild(el('rect', { x: 8, y: 8, width: w - 16, height: h - 16, rx: 10, fill: '#fffef9', stroke: '#b8d7bf', 'stroke-width': 2 }));
    if (title) {
      svg.appendChild(el('text', {
        x: w / 2, y: 34, 'text-anchor': 'middle', 'font-family': FONT,
        'font-size': 15, 'font-weight': 700, fill: '#18372a'
      }, title));
    }
  }

  /* 1. Story Ch1: Equal vs unequal 4-part herb tray + reading/writing 1/4 */
  function mountEqualSplit(root) {
    var svg = root.querySelector('svg');
    var ctrl = root.querySelector('[data-controls]');
    var status = root.querySelector('[data-status]');
    var equalMode = false;
    var active = 1;

    function render() {
      clear(svg);
      var title = equalMode ? '拉齐粉笔线：平均分成 4 格' : '歪掉的粉笔线：4 格大小不一样';
      drawCardFrame(svg, 390, 260, title);

      var x0 = 35, y0 = 64, totalW = 320, h = 92;
      var widths = equalMode ? [80, 80, 80, 80] : [118, 42, 60, 100];
      var names = ['迷迭香', '百里香', '鼠尾草', '罗勒'];
      var curX = x0;

      widths.forEach(function (w, idx) {
        var isHit = idx === active;
        var g = el('g', { style: 'cursor:pointer' });
        g.appendChild(el('rect', {
          x: curX, y: y0, width: w, height: h,
          fill: isHit ? (equalMode ? '#86efac' : '#fdba74') : '#f4f8f2',
          stroke: '#1d4d38', 'stroke-width': 2.5
        }));
        g.appendChild(el('text', {
          x: curX + w / 2, y: y0 + 38, 'text-anchor': 'middle',
          'font-family': FONT, 'font-size': w < 52 ? 12 : 14, 'font-weight': 700, fill: '#18372a'
        }, names[idx]));
        g.appendChild(el('text', {
          x: curX + w / 2, y: y0 + 68, 'text-anchor': 'middle',
          'font-family': FONT, 'font-size': 13, 'font-weight': 700,
          fill: isHit ? '#14532d' : '#557263'
        }, equalMode ? '1/4' : ('宽 ' + Math.round(w / 2) + 'cm')));
        g.addEventListener('click', function () { active = idx; render(); });
        svg.appendChild(g);
        curX += w;
      });

      // Bottom reading/writing sign
      svg.appendChild(el('rect', {
        x: 35, y: 176, width: 320, height: 60, rx: 10,
        fill: equalMode ? '#e6f6ea' : '#fff3e0',
        stroke: equalMode ? '#2f855a' : '#d97706', 'stroke-width': 2
      }));
      if (equalMode) {
        svg.appendChild(el('text', {
          x: 195, y: 201, 'text-anchor': 'middle', 'font-family': FONT,
          'font-size': 15, 'font-weight': 700, fill: '#14532d'
        }, '每 1 格都是整个育苗盘的 四分之一'));
        svg.appendChild(el('text', {
          x: 195, y: 224, 'text-anchor': 'middle', 'font-family': FONT,
          'font-size': 14, 'font-weight': 700, fill: '#1a6347'
        }, '读作（写汉字）：四分之一　　写作：1/4'));
        status.textContent = '已平均分成 4 格，选中的「' + names[active] + '」占整个育苗盘的四分之一（1/4）。记住：读作写汉字“四分之一”，不能混写阿拉伯数字。';
      } else {
        svg.appendChild(el('text', {
          x: 195, y: 201, 'text-anchor': 'middle', 'font-family': FONT,
          'font-size': 15, 'font-weight': 700, fill: '#9a3412'
        }, '大小不一样，不是平均分！'));
        svg.appendChild(el('text', {
          x: 195, y: 224, 'text-anchor': 'middle', 'font-family': FONT,
          'font-size': 14, 'font-weight': 600, fill: '#9a3412'
        }, '不能说其中 1 格是整体的四分之一'));
        status.textContent = '现在虽然画出了 4 格，但「' + names[active] + '」和其他格宽窄不同，没有平均分，不能用 1/4 表示。点「拉齐成平均 4 格」看看变化！';
      }

      if (ctrl) {
        Array.prototype.forEach.call(ctrl.querySelectorAll('[data-eq]'), function (b) {
          b.setAttribute('aria-pressed', (b.getAttribute('data-eq') === '1') === equalMode ? 'true' : 'false');
        });
      }
    }

    if (ctrl) {
      clear(ctrl);
      var row = document.createElement('div');
      row.className = 'rowbtns';
      [
        ['0', '看歪掉的 4 格'],
        ['1', '拉齐成平均 4 格']
      ].forEach(function (item) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-eq', item[0]);
        b.textContent = item[1];
        b.onclick = function () { equalMode = (item[0] === '1'); render(); };
        row.appendChild(b);
      });
      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.textContent = '换一格高亮';
      nextBtn.onclick = function () { active = (active + 1) % 4; render(); };
      row.appendChild(nextBtn);
      ctrl.appendChild(row);
    }

    root.tabIndex = 0;
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); active = (active + 1) % 4; render(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); active = (active + 3) % 4; render(); }
    });
    render();
  }

  /* 2. Story Ch2: 5-cell mint strip + 5-segment rope length invariance */
  function mountStripAndRope(root) {
    var svg = root.querySelector('svg');
    var ctrl = root.querySelector('[data-controls]');
    var status = root.querySelector('[data-status]');
    var tab = 'strip'; // 'strip' or 'rope'
    var counted = [true, false, false, false, false];
    var ropeMeters = 1; // 1, 2, 3

    function render() {
      clear(svg);
      if (tab === 'strip') {
        var cnt = counted.filter(Boolean).length;
        drawCardFrame(svg, 390, 260, '5 块同样大的长方格：点一点逐格数齐');
        var x0 = 35, y0 = 72, cellW = 64, cellH = 96;
        for (var i = 0; i < 5; i++) {
          (function (idx) {
            var isMint = idx === 2;
            var isNum = counted[idx];
            var g = el('g', { style: 'cursor:pointer' });
            g.appendChild(el('rect', {
              x: x0 + idx * cellW, y: y0, width: cellW, height: cellH,
              fill: isMint ? '#6ee7b7' : (isNum ? '#fef3c7' : '#f4f8f2'),
              stroke: '#1d4d38', 'stroke-width': 2.5
            }));
            if (isMint) {
              g.appendChild(el('text', {
                x: x0 + idx * cellW + cellW / 2, y: y0 + 36, 'text-anchor': 'middle',
                'font-family': FONT, 'font-size': 14, 'font-weight': 700, fill: '#14532d'
              }, '薄荷'));
            }
            g.appendChild(el('text', {
              x: x0 + idx * cellW + cellW / 2, y: y0 + 70, 'text-anchor': 'middle',
              'font-family': FONT, 'font-size': 15, 'font-weight': 700,
              fill: isNum ? '#b45309' : '#6c8577'
            }, isNum ? ('第 ' + (idx + 1) + ' 块') : '点我'));
            g.addEventListener('click', function () {
              counted[idx] = !counted[idx];
              render();
            });
            svg.appendChild(g);
          })(i);
        }
        svg.appendChild(el('text', {
          x: 195, y: 204, 'text-anchor': 'middle', 'font-family': FONT,
          'font-size': 15, 'font-weight': 700, fill: '#18372a'
        }, cnt === 5 ? '连中间薄荷块算进去，一共 5 块 → 涂色占 1/5' : ('已点亮编号 ' + cnt + ' 块（别忘了把薄荷那块也数进去！）')));
        svg.appendChild(el('text', {
          x: 195, y: 230, 'text-anchor': 'middle', 'font-family': FONT,
          'font-size': 14, 'font-weight': 600, fill: '#557263'
        }, '旁边空白有 4 块，加上中间 1 块薄荷 ＝ 总共 5 块'));
        status.textContent = cnt === 5
          ? '5 块大小完全相同，薄荷占其中 1 块，所以是整个图形的 1/5（不是只数空白 4 块写 1/4）。'
          : '点图上每一块长方形给它编上号，看看连涂色的薄荷块算进去一共有几块。';
      } else {
        drawCardFrame(svg, 390, 260, '彩带长 ' + ropeMeters + ' 米，平均剪成 5 段');
        var totalLen = ropeMeters === 1 ? 210 : (ropeMeters === 2 ? 270 : 320);
        var rx0 = Math.round((390 - totalLen) / 2);
        var ry = 108;
        var segW = totalLen / 5;
        for (var s = 0; s < 5; s++) {
          svg.appendChild(el('rect', {
            x: rx0 + s * segW, y: ry, width: segW, height: 34, rx: 4,
            fill: s === 0 ? '#f59e0b' : '#bbf7d0',
            stroke: '#1d4d38', 'stroke-width': 2.2
          }));
          svg.appendChild(el('text', {
            x: rx0 + s * segW + segW / 2, y: ry + 22, 'text-anchor': 'middle',
            'font-family': FONT, 'font-size': 13, 'font-weight': 700,
            fill: s === 0 ? '#fff' : '#14532d'
          }, '1/5'));
        }
        svg.appendChild(el('text', {
          x: 195, y: 82, 'text-anchor': 'middle', 'font-family': FONT,
          'font-size': 15, 'font-weight': 700, fill: '#1a6347'
        }, '整根彩带长 ' + ropeMeters + ' 米（' + (ropeMeters * 100) + ' 厘米）'));
        svg.appendChild(el('text', {
          x: 195, y: 178, 'text-anchor': 'middle', 'font-family': FONT,
          'font-size': 15, 'font-weight': 700, fill: '#9a3412'
        }, '每 1 段长 ' + (ropeMeters * 20) + ' 厘米，但都占整根彩带的 1/5'));
        svg.appendChild(el('text', {
          x: 195, y: 208, 'text-anchor': 'middle', 'font-family': FONT,
          'font-size': 14, 'font-weight': 600, fill: '#445c50'
        }, '平均分成 5 段 → 无论总长多少米，每段都是它的五分之一'));
        status.textContent = '把 ' + ropeMeters + ' 米彩带平均分成 5 段，虽然每段长 ' + (ropeMeters * 20) + ' 厘米会变，但“每段是整根彩带的几分之几”只看平均分了几段，始终是 1/5。';
      }

      if (ctrl) {
        Array.prototype.forEach.call(ctrl.querySelectorAll('[data-tab]'), function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-tab') === tab ? 'true' : 'false');
        });
        Array.prototype.forEach.call(ctrl.querySelectorAll('[data-len]'), function (b) {
          b.style.display = tab === 'rope' ? 'inline-block' : 'none';
          b.setAttribute('aria-pressed', Number(b.getAttribute('data-len')) === ropeMeters ? 'true' : 'false');
        });
        var allBtn = ctrl.querySelector('[data-count-all]');
        if (allBtn) allBtn.style.display = tab === 'strip' ? 'inline-block' : 'none';
      }
    }

    if (ctrl) {
      clear(ctrl);
      var row = document.createElement('div');
      row.className = 'rowbtns';
      [
        ['strip', '看 5 块薄荷拼格'],
        ['rope', '看不同长度彩带']
      ].forEach(function (item) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-tab', item[0]);
        b.textContent = item[1];
        b.onclick = function () { tab = item[0]; render(); };
        row.appendChild(b);
      });
      var allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.setAttribute('data-count-all', '1');
      allBtn.textContent = '一键编齐 5 块';
      allBtn.onclick = function () { counted = [true, true, true, true, true]; render(); };
      row.appendChild(allBtn);
      [1, 2, 3].forEach(function (m) {
        var lb = document.createElement('button');
        lb.type = 'button';
        lb.setAttribute('data-len', String(m));
        lb.textContent = m + ' 米彩带';
        lb.onclick = function () { ropeMeters = m; render(); };
        row.appendChild(lb);
      });
      ctrl.appendChild(row);
    }

    root.tabIndex = 0;
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (tab === 'rope') { ropeMeters = ropeMeters % 3 + 1; }
        else { tab = 'rope'; }
        render();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (tab === 'rope' && ropeMeters > 1) { ropeMeters--; }
        else { tab = 'strip'; }
        render();
      }
    });
    render();
  }

  /* 3. Story Ch3: Square planter with 1/2, 1/4, and two 1/8s + equal-grid overlay */
  function mountSquareSubdivide(root) {
    var svg = root.querySelector('svg');
    var ctrl = root.querySelector('[data-controls]');
    var status = root.querySelector('[data-status]');
    var focus = 'succulent'; // 'strawberry' (1/2), 'tomato' (1/4), 'succulent' (1/8)
    var showGrid = false;

    var meta = {
      strawberry: { label: '草莓（左半边）', denom: 2, desc: '左半边和右半边大小一模一样，铺满整箱只要 2 块，所以草莓占整箱的 1/2。' },
      tomato: { label: '小番茄（右上块）', denom: 4, desc: '按小番茄这么大去铺整箱，左边能铺 2 块、右边能铺 2 块，一共 4 块，所以小番茄占整箱的 1/4。' },
      succulent: { label: '多肉（右下小格）', denom: 8, desc: '把整箱都按多肉这一小格切齐：每个 1/4 都能切出 2 小格，4×2＝8 小格，所以多肉占整箱的 1/8！' }
    };

    function render() {
      clear(svg);
      var m = meta[focus];
      var sx = 95, sy = 56, side = 200;
      var title = showGrid
        ? ('按「' + m.label + '」铺满整箱：一共 ' + m.denom + ' 等份')
        : ('大正方形育苗箱：点选一块再铺辅助线');
      drawCardFrame(svg, 390, 290, title);

      // Regions:
      // strawberry: x:95..195, y:56..256
      // tomato: x:195..295, y:56..156
      // succulent: x:195..245, y:156..256
      // scallion: x:245..295, y:156..256
      var regions = [
        { id: 'strawberry', x: sx, y: sy, w: 100, h: 200, fill: '#fecdd3', activeFill: '#fb7185', text: '草莓', sub: '一整半' },
        { id: 'tomato', x: sx + 100, y: sy, w: 100, h: 100, fill: '#fed7aa', activeFill: '#fb923c', text: '小番茄', sub: '半边的一半' },
        { id: 'succulent', x: sx + 100, y: sy + 100, w: 50, h: 100, fill: '#bbf7d0', activeFill: '#34d399', text: '多肉', sub: '' },
        { id: 'scallion', x: sx + 150, y: sy + 100, w: 50, h: 100, fill: '#d9f99d', activeFill: '#a3e635', text: '小葱', sub: '' }
      ];

      regions.forEach(function (r) {
        var isHit = (r.id === focus) || (focus === 'succulent' && r.id === 'succulent');
        var g = el('g', { style: 'cursor:pointer' });
        g.appendChild(el('rect', {
          x: r.x, y: r.y, width: r.w, height: r.h,
          fill: isHit ? r.activeFill : r.fill,
          stroke: '#18372a', 'stroke-width': 2.5
        }));
        var baseY = (r.id === 'strawberry') ? (r.y + 52) : (r.y + r.h / 2 + (r.sub ? -2 : 6));
        g.appendChild(el('text', {
          x: r.x + r.w / 2, y: baseY, 'text-anchor': 'middle',
          'font-family': FONT, 'font-size': r.w < 60 ? 14 : 16, 'font-weight': 700,
          fill: isHit ? '#fff' : '#18372a'
        }, r.text));
        if (r.sub) {
          g.appendChild(el('text', {
            x: r.x + r.w / 2, y: baseY + 22, 'text-anchor': 'middle',
            'font-family': FONT, 'font-size': 13, 'font-weight': 600,
            fill: isHit ? '#fffef9' : '#4a6054'
          }, r.sub));
        }
        g.addEventListener('click', function () {
          focus = (r.id === 'scallion') ? 'succulent' : r.id;
          render();
        });
        svg.appendChild(g);
      });

      // Overlay equal-part dashed lines
      if (showGrid) {
        var dash = { stroke: '#1d4ed8', 'stroke-width': 2.6, 'stroke-dasharray': '6 4' };
        if (m.denom >= 2) {
          svg.appendChild(el('line', Object.assign({ x1: sx + 100, y1: sy, x2: sx + 100, y2: sy + side }, dash)));
        }
        if (m.denom >= 4) {
          svg.appendChild(el('line', Object.assign({ x1: sx, y1: sy + 100, x2: sx + side, y2: sy + 100 }, dash)));
        }
        if (m.denom === 8) {
          svg.appendChild(el('line', Object.assign({ x1: sx + 50, y1: sy, x2: sx + 50, y2: sy + side }, dash)));
          svg.appendChild(el('line', Object.assign({ x1: sx + 150, y1: sy, x2: sx + 150, y2: sy + side }, dash)));
        }
        // Small cell numbers in top-left of each equal cell
        var cols = m.denom === 2 ? 2 : (m.denom === 4 ? 2 : 4);
        var rows = m.denom === 2 ? 1 : 2;
        var cw = side / cols, ch = side / rows;
        var num = 1;
        for (var rowIdx = 0; rowIdx < rows; rowIdx++) {
          for (var colIdx = 0; colIdx < cols; colIdx++) {
            svg.appendChild(el('circle', {
              cx: sx + colIdx * cw + 14, cy: sy + rowIdx * ch + 14, r: 10,
              fill: '#1d4ed8'
            }));
            svg.appendChild(el('text', {
              x: sx + colIdx * cw + 14, y: sy + rowIdx * ch + 18, 'text-anchor': 'middle',
              'font-family': FONT, 'font-size': 12, 'font-weight': 700, fill: '#fff'
            }, String(num++)));
          }
        }
      }

      svg.appendChild(el('text', {
        x: 195, y: 277, 'text-anchor': 'middle', 'font-family': FONT,
        'font-size': 13, 'font-weight': 700, fill: showGrid ? '#1d4ed8' : '#4a6054'
      }, showGrid ? ('铺满整箱一共 ' + m.denom + ' 块同样大 → 每块是整箱的 1/' + m.denom) : '点击「铺上等分虚线」看看整箱能铺满几块'));

      status.textContent = showGrid ? m.desc : ('当前选中「' + m.label + '」。点「铺上等分虚线」把整箱按同样大小切齐看看！');

      if (ctrl) {
        Array.prototype.forEach.call(ctrl.querySelectorAll('[data-focus]'), function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-focus') === focus ? 'true' : 'false');
        });
        var gb = ctrl.querySelector('[data-grid]');
        if (gb) gb.setAttribute('aria-pressed', showGrid ? 'true' : 'false');
      }
    }

    if (ctrl) {
      clear(ctrl);
      var row = document.createElement('div');
      row.className = 'rowbtns';
      [
        ['strawberry', '看草莓'],
        ['tomato', '看小番茄'],
        ['succulent', '看多肉']
      ].forEach(function (item) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-focus', item[0]);
        b.textContent = item[1];
        b.onclick = function () { focus = item[0]; render(); };
        row.appendChild(b);
      });
      var gridBtn = document.createElement('button');
      gridBtn.type = 'button';
      gridBtn.className = 'accent';
      gridBtn.setAttribute('data-grid', '1');
      gridBtn.textContent = '铺上等分虚线';
      gridBtn.onclick = function () { showGrid = !showGrid; render(); };
      row.appendChild(gridBtn);
      ctrl.appendChild(row);
    }

    root.tabIndex = 0;
    root.addEventListener('keydown', function (e) {
      var order = ['strawberry', 'tomato', 'succulent'];
      var idx = order.indexOf(focus);
      if (e.key === 'ArrowRight') { e.preventDefault(); focus = order[(idx + 1) % 3]; render(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); focus = order[(idx + 2) % 3]; render(); }
    });
    render();
  }

  /* 4. Story Ch4: Different cuts of the same square (1/4 horizontal, 1/4 cross, 1/4 diag, 1/6 half+thirds) */
  function mountShapeCompare(root) {
    var svg = root.querySelector('svg');
    var ctrl = root.querySelector('[data-controls]');
    var status = root.querySelector('[data-status]');
    var mode = 0;
    var showGuide = true;

    var modes = [
      { name: '横切 4 长条', denom: 4, text: '横着平均切 4 条，涂色 1 条占整张正方形的 1/4。' },
      { name: '十字切 4 小方', denom: 4, text: '十字平均切 4 块，形状变了，但铺满整张仍是 4 块，涂色还是 1/4。' },
      { name: '斜切 4 三角', denom: 4, text: '两条对角线平均切出 4 个完全一样的三角形，涂色 1 个仍是 1/4！' },
      { name: '半边再分 3 条', denom: 6, text: '右半边平均分 3 条，把左半边也用虚线分 3 条：3＋3＝6 条，每条是整张的 1/6！' }
    ];

    function render() {
      clear(svg);
      var m = modes[mode];
      var sx = 105, sy = 54, s = 180;
      drawCardFrame(svg, 390, 280, m.name + '（涂色占整体的 1/' + m.denom + '）');

      svg.appendChild(el('rect', { x: sx, y: sy, width: s, height: s, fill: '#f4f8f2', stroke: '#18372a', 'stroke-width': 2.5 }));

      if (mode === 0) {
        svg.appendChild(el('rect', { x: sx, y: sy, width: s, height: s / 4, fill: '#6ee7b7', stroke: '#18372a', 'stroke-width': 2 }));
        for (var i = 1; i < 4; i++) {
          svg.appendChild(el('line', { x1: sx, y1: sy + i * (s / 4), x2: sx + s, y2: sy + i * (s / 4), stroke: '#18372a', 'stroke-width': 2 }));
        }
      } else if (mode === 1) {
        svg.appendChild(el('rect', { x: sx, y: sy, width: s / 2, height: s / 2, fill: '#6ee7b7', stroke: '#18372a', 'stroke-width': 2 }));
        svg.appendChild(el('line', { x1: sx + s / 2, y1: sy, x2: sx + s / 2, y2: sy + s, stroke: '#18372a', 'stroke-width': 2 }));
        svg.appendChild(el('line', { x1: sx, y1: sy + s / 2, x2: sx + s, y2: sy + s / 2, stroke: '#18372a', 'stroke-width': 2 }));
      } else if (mode === 2) {
        svg.appendChild(el('polygon', {
          points: sx + ',' + sy + ' ' + (sx + s) + ',' + sy + ' ' + (sx + s / 2) + ',' + (sy + s / 2),
          fill: '#6ee7b7', stroke: '#18372a', 'stroke-width': 2
        }));
        svg.appendChild(el('line', { x1: sx, y1: sy, x2: sx + s, y2: sy + s, stroke: '#18372a', 'stroke-width': 2 }));
        svg.appendChild(el('line', { x1: sx + s, y1: sy, x2: sx, y2: sy + s, stroke: '#18372a', 'stroke-width': 2 }));
      } else {
        svg.appendChild(el('rect', { x: sx + s / 2, y: sy, width: s / 2, height: s / 3, fill: '#6ee7b7', stroke: '#18372a', 'stroke-width': 2 }));
        svg.appendChild(el('line', { x1: sx + s / 2, y1: sy, x2: sx + s / 2, y2: sy + s, stroke: '#18372a', 'stroke-width': 2.5 }));
        svg.appendChild(el('line', { x1: sx + s / 2, y1: sy + s / 3, x2: sx + s, y2: sy + s / 3, stroke: '#18372a', 'stroke-width': 2 }));
        svg.appendChild(el('line', { x1: sx + s / 2, y1: sy + 2 * s / 3, x2: sx + s, y2: sy + 2 * s / 3, stroke: '#18372a', 'stroke-width': 2 }));
        if (showGuide) {
          svg.appendChild(el('line', { x1: sx, y1: sy + s / 3, x2: sx + s / 2, y2: sy + s / 3, stroke: '#1d4ed8', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }));
          svg.appendChild(el('line', { x1: sx, y1: sy + 2 * s / 3, x2: sx + s / 2, y2: sy + 2 * s / 3, stroke: '#1d4ed8', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }));
        }
      }

      svg.appendChild(el('text', {
        x: 195, y: 260, 'text-anchor': 'middle', 'font-family': FONT,
        'font-size': 14, 'font-weight': 700, fill: '#1a6347'
      }, '铺满整张一共 ' + m.denom + ' 块同样大 → 涂色是 1/' + m.denom));
      status.textContent = m.text;

      if (ctrl) {
        Array.prototype.forEach.call(ctrl.querySelectorAll('[data-cmode]'), function (b) {
          b.setAttribute('aria-pressed', Number(b.getAttribute('data-cmode')) === mode ? 'true' : 'false');
        });
        var gb = ctrl.querySelector('[data-cguide]');
        if (gb) {
          gb.style.display = mode === 3 ? 'inline-block' : 'none';
          gb.setAttribute('aria-pressed', showGuide ? 'true' : 'false');
        }
      }
    }

    if (ctrl) {
      clear(ctrl);
      var row = document.createElement('div');
      row.className = 'rowbtns';
      modes.forEach(function (item, idx) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-cmode', String(idx));
        b.textContent = item.name;
        b.onclick = function () { mode = idx; render(); };
        row.appendChild(b);
      });
      var gb = document.createElement('button');
      gb.type = 'button';
      gb.className = 'accent';
      gb.setAttribute('data-cguide', '1');
      gb.textContent = '补齐左边虚线';
      gb.onclick = function () { showGuide = !showGuide; render(); };
      row.appendChild(gb);
      ctrl.appendChild(row);
    }

    root.tabIndex = 0;
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); mode = (mode + 1) % modes.length; render(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); mode = (mode + modes.length - 1) % modes.length; render(); }
    });
    render();
  }

  /* 5. Practice q1: 4 figures to pick which represent 1/4 (synced with checkboxes) */
  function mountQuarterPicker(root, onToggle) {
    var svg = root.querySelector('svg');
    var status = root.querySelector('[data-status]');
    var picked = {};

    function setPickedMap(map) {
      picked = Object.assign({}, map || {});
      render();
    }

    function toggle(val) {
      picked[val] = !picked[val];
      if (onToggle) onToggle(val, !!picked[val]);
      render();
    }

    function render() {
      clear(svg);
      drawCardFrame(svg, 390, 290, '点一点图形：哪些涂色部分能用 1/4 表示？');

      var cards = [
        { id: '1', x: 24, y: 50, w: 164, h: 105, title: '① 4 格（宽窄不同）' },
        { id: '2', x: 202, y: 50, w: 164, h: 105, title: '② 4 等份长条' },
        { id: '3', x: 24, y: 168, w: 164, h: 105, title: '③ 十字 4 等份' },
        { id: '4', x: 202, y: 168, w: 164, h: 105, title: '④ 平均 3 等份' }
      ];

      cards.forEach(function (c) {
        var on = !!picked[c.id];
        var g = el('g', { style: 'cursor:pointer', 'data-fig-card': c.id });
        g.appendChild(el('rect', {
          x: c.x, y: c.y, width: c.w, height: c.h, rx: 10,
          fill: on ? '#e4f6ea' : '#fff',
          stroke: on ? '#1a6347' : '#c4d8c8', 'stroke-width': on ? 3 : 1.8
        }));
        g.appendChild(el('text', {
          x: c.x + c.w / 2, y: c.y + 20, 'text-anchor': 'middle',
          'font-family': FONT, 'font-size': 13, 'font-weight': 700, fill: '#18372a'
        }, c.title));

        if (c.id === '1') {
          // Unequal 4 parts inside 120x56 box
          var bx = c.x + 22, by = c.y + 32, bh = 54;
          var ws = [20, 48, 18, 34];
          var cx = bx;
          ws.forEach(function (w, idx) {
            g.appendChild(el('rect', {
              x: cx, y: by, width: w, height: bh,
              fill: idx === 0 ? '#fb923c' : '#f4f8f2', stroke: '#18372a', 'stroke-width': 2
            }));
            cx += w;
          });
        } else if (c.id === '2') {
          var bx2 = c.x + 22, by2 = c.y + 32, bh2 = 54;
          for (var i = 0; i < 4; i++) {
            g.appendChild(el('rect', {
              x: bx2 + i * 30, y: by2, width: 30, height: bh2,
              fill: i === 2 ? '#34d399' : '#f4f8f2', stroke: '#18372a', 'stroke-width': 2
            }));
          }
        } else if (c.id === '3') {
          var sx = c.x + 50, sy = c.y + 30, ss = 64;
          g.appendChild(el('rect', { x: sx, y: sy, width: ss, height: ss, fill: '#f4f8f2', stroke: '#18372a', 'stroke-width': 2 }));
          g.appendChild(el('rect', { x: sx + ss / 2, y: sy + ss / 2, width: ss / 2, height: ss / 2, fill: '#34d399', stroke: '#18372a', 'stroke-width': 2 }));
          g.appendChild(el('line', { x1: sx + ss / 2, y1: sy, x2: sx + ss / 2, y2: sy + ss, stroke: '#18372a', 'stroke-width': 2 }));
          g.appendChild(el('line', { x1: sx, y1: sy + ss / 2, x2: sx + ss, y2: sy + ss / 2, stroke: '#18372a', 'stroke-width': 2 }));
        } else {
          var bx4 = c.x + 22, by4 = c.y + 32, bh4 = 54;
          for (var k = 0; k < 3; k++) {
            g.appendChild(el('rect', {
              x: bx4 + k * 40, y: by4, width: 40, height: bh4,
              fill: k === 1 ? '#34d399' : '#f4f8f2', stroke: '#18372a', 'stroke-width': 2
            }));
          }
        }

        if (on) {
          g.appendChild(el('circle', { cx: c.x + c.w - 14, cy: c.y + 14, r: 9, fill: '#1a6347' }));
          g.appendChild(el('text', {
            x: c.x + c.w - 14, y: c.y + 18, 'text-anchor': 'middle',
            'font-family': FONT, 'font-size': 12, 'font-weight': 700, fill: '#fff'
          }, '✓'));
        }
        g.addEventListener('click', function () { toggle(c.id); });
        svg.appendChild(g);
      });

      var chosen = Object.keys(picked).filter(function (k) { return picked[k]; }).sort();
      if (status) {
        status.textContent = chosen.length
          ? ('已勾出图形：' + chosen.map(function (k) { return '①②③④'[Number(k) - 1]; }).join('、') + '（可再点取消）。')
          : '点上方图形或下方复选框，把所有能用 1/4 表示的图形都勾出来。';
      }
    }

    render();
    return { setPickedMap: setPickedMap };
  }

  /* 6. Practice q3: Interactive 7-cell strip to tap & count without leaking total */
  function mountCountStrip(root, opts) {
    opts = opts || {};
    var total = opts.total || 7;
    var shaded = opts.shaded != null ? opts.shaded : 3;
    var svg = root.querySelector('svg');
    var ctrl = root.querySelector('[data-controls]');
    var status = root.querySelector('[data-status]');
    var marks = [];

    function toggleCell(idx) {
      var pos = marks.indexOf(idx);
      if (pos >= 0) marks.splice(pos, 1);
      else marks.push(idx);
      render();
    }

    function render() {
      clear(svg);
      drawCardFrame(svg, 390, 210, '点一点格子给它们贴号，数清一共几块');
      var pad = 25, w = (390 - pad * 2) / total, y0 = 64, h = 92;
      for (var i = 0; i < total; i++) {
        (function (idx) {
          var order = marks.indexOf(idx);
          var isShaded = idx === shaded;
          var g = el('g', { style: 'cursor:pointer', 'data-strip-cell': String(idx) });
          g.appendChild(el('rect', {
            x: pad + idx * w, y: y0, width: w, height: h,
            fill: isShaded ? '#6ee7b7' : (order >= 0 ? '#fef3c7' : '#f4f8f2'),
            stroke: '#18372a', 'stroke-width': 2.2
          }));
          if (order >= 0) {
            g.appendChild(el('circle', {
              cx: pad + idx * w + w / 2, cy: y0 + 46, r: 14,
              fill: isShaded ? '#14532d' : '#b45309'
            }));
            g.appendChild(el('text', {
              x: pad + idx * w + w / 2, y: y0 + 51, 'text-anchor': 'middle',
              'font-family': FONT, 'font-size': 14, 'font-weight': 700, fill: '#fff'
            }, String(order + 1)));
          } else {
            g.appendChild(el('text', {
              x: pad + idx * w + w / 2, y: y0 + 50, 'text-anchor': 'middle',
              'font-family': FONT, 'font-size': 12, 'font-weight': 600, fill: '#557263'
            }, isShaded ? '涂色' : '点'));
          }
          g.addEventListener('click', function () { toggleCell(idx); });
          svg.appendChild(g);
        })(i);
      }
      svg.appendChild(el('text', {
        x: 195, y: 184, 'text-anchor': 'middle', 'font-family': FONT,
        'font-size': 14, 'font-weight': 600, fill: '#445c50'
      }, marks.length ? ('你已经给 ' + marks.length + ' 块贴上了号（记得检查有没有漏掉涂色块）') : '每一块大小完全相同，点格子逐一数一数'));
      if (status) {
        status.textContent = marks.length
          ? ('当前已贴号 ' + marks.length + ' 块。再看看所有格子是不是都数到了？')
          : '直接点图上的每一块格子，或点下方按钮清空重数。';
      }
    }

    if (ctrl) {
      clear(ctrl);
      var row = document.createElement('div');
      row.className = 'rowbtns';
      var clr = document.createElement('button');
      clr.type = 'button';
      clr.textContent = '清空编号重数';
      clr.onclick = function () { marks = []; render(); };
      row.appendChild(clr);
      ctrl.appendChild(row);
    }
    render();
  }

  /* 7. Practice q5: Square with left 1/2 and right split into 3 equal strips (guide lines without leaking 6) */
  function mountHalfThirdGrid(root) {
    var svg = root.querySelector('svg');
    var ctrl = root.querySelector('[data-controls]');
    var status = root.querySelector('[data-status]');
    var focus = 'strip'; // 'half' or 'strip'
    var showLines = false;

    function render() {
      clear(svg);
      var sx = 105, sy = 52, s = 180;
      drawCardFrame(svg, 390, 274, '正方形花坛：左边一整半，右边平分 3 小条');

      // Left half
      var leftG = el('g', { style: 'cursor:pointer' });
      leftG.appendChild(el('rect', {
        x: sx, y: sy, width: s / 2, height: s,
        fill: focus === 'half' ? '#fb7185' : '#fecdd3',
        stroke: '#18372a', 'stroke-width': 2.5
      }));
      leftG.appendChild(el('text', {
        x: sx + s / 4, y: sy + s / 2 + 5, 'text-anchor': 'middle',
        'font-family': FONT, 'font-size': 16, 'font-weight': 700,
        fill: focus === 'half' ? '#fff' : '#18372a'
      }, '月季'));
      leftG.addEventListener('click', function () { focus = 'half'; render(); });
      svg.appendChild(leftG);

      // Right 3 equal strips
      var rNames = ['小雏菊', '薰衣草', '满天星'];
      for (var i = 0; i < 3; i++) {
        (function (idx) {
          var isHit = focus === 'strip' && idx === 0;
          var g = el('g', { style: 'cursor:pointer' });
          g.appendChild(el('rect', {
            x: sx + s / 2, y: sy + idx * (s / 3), width: s / 2, height: s / 3,
            fill: isHit ? '#34d399' : '#dcfce7',
            stroke: '#18372a', 'stroke-width': 2.2
          }));
          g.appendChild(el('text', {
            x: sx + 3 * s / 4, y: sy + idx * (s / 3) + s / 6 + 5, 'text-anchor': 'middle',
            'font-family': FONT, 'font-size': 14, 'font-weight': 700,
            fill: isHit ? '#fff' : '#18372a'
          }, rNames[idx]));
          g.addEventListener('click', function () { focus = 'strip'; render(); });
          svg.appendChild(g);
        })(i);
      }

      if (showLines) {
        svg.appendChild(el('line', {
          x1: sx, y1: sy + s / 3, x2: sx + s / 2, y2: sy + s / 3,
          stroke: '#1d4ed8', 'stroke-width': 2.8, 'stroke-dasharray': '6 4'
        }));
        svg.appendChild(el('line', {
          x1: sx, y1: sy + 2 * s / 3, x2: sx + s / 2, y2: sy + 2 * s / 3,
          stroke: '#1d4ed8', 'stroke-width': 2.8, 'stroke-dasharray': '6 4'
        }));
      }

      svg.appendChild(el('text', {
        x: 195, y: 256, 'text-anchor': 'middle', 'font-family': FONT,
        'font-size': 13, 'font-weight': 700, fill: showLines ? '#1d4ed8' : '#4a6054'
      }, showLines ? '左半边也已切齐，数一数整块一共有几小条' : '点「把虚线补齐到左边」帮眼睛看清总份数'));

      status.textContent = showLines
        ? '现在整块花坛都被切成了和小雏菊一样大的小条。自己数一数，铺满整块花坛一共要几小条？'
        : (focus === 'half'
          ? '月季占了整块正方形的左半边。想一想，右边整块合起来和左边一样大吗？'
          : '小雏菊是右半边平分出来的 3 小条中的 1 条。点「把虚线补齐到左边」看看整块能分几条。');

      if (ctrl) {
        Array.prototype.forEach.call(ctrl.querySelectorAll('[data-hfocus]'), function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-hfocus') === focus ? 'true' : 'false');
        });
        var lb = ctrl.querySelector('[data-hlines]');
        if (lb) lb.setAttribute('aria-pressed', showLines ? 'true' : 'false');
      }
    }

    if (ctrl) {
      clear(ctrl);
      var row = document.createElement('div');
      row.className = 'rowbtns';
      [
        ['half', '看左边月季'],
        ['strip', '看右边小雏菊']
      ].forEach(function (item) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-hfocus', item[0]);
        b.textContent = item[1];
        b.onclick = function () { focus = item[0]; render(); };
        row.appendChild(b);
      });
      var lb = document.createElement('button');
      lb.type = 'button';
      lb.className = 'accent';
      lb.setAttribute('data-hlines', '1');
      lb.textContent = '把虚线补齐到左边';
      lb.onclick = function () { showLines = !showLines; render(); };
      row.appendChild(lb);
      ctrl.appendChild(row);
    }

    root.tabIndex = 0;
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        focus = (focus === 'half') ? 'strip' : 'half';
        render();
      }
    });
    render();
  }

  window.GlassGardenFig = {
    mountEqualSplit: mountEqualSplit,
    mountStripAndRope: mountStripAndRope,
    mountSquareSubdivide: mountSquareSubdivide,
    mountShapeCompare: mountShapeCompare,
    mountQuarterPicker: mountQuarterPicker,
    mountCountStrip: mountCountStrip,
    mountHalfThirdGrid: mountHalfThirdGrid
  };
})();
