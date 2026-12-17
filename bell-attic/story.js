(function () {
  'use strict';

  var PAGE_ID = 'bell-attic';
  var solved = { 1: false, 2: false, 3: false, 4: false };

  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '风铃阁的四把铜钥',
      pageId: PAGE_ID,
      reading: true,
      dir: '../index.html',
      progress: function () {
        var ids = ['ch1', 'ch2', 'ch3', 'ch4'];
        var idx = 0;
        ids.forEach(function (id, i) {
          var el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= 240) idx = i;
        });
        return '第 ' + (idx + 1) + ' / 4 章';
      }
    });
  }

  var fontBtn = document.getElementById('fontToggle');
  if (fontBtn) {
    fontBtn.setAttribute('aria-pressed', 'false');
    fontBtn.addEventListener('click', function () {
      var big = document.body.classList.toggle('large-text');
      fontBtn.setAttribute('aria-pressed', big ? 'true' : 'false');
      fontBtn.textContent = big ? '标准字号' : '大字阅读';
    });
  }

  var dots = Array.prototype.slice.call(document.querySelectorAll('.chap-dot'));
  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      var id = dot.getAttribute('data-jump');
      var target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  function syncChapterDots() {
    var ids = ['ch1', 'ch2', 'ch3', 'ch4'];
    var activeIdx = 0;
    ids.forEach(function (id, i) {
      var el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 240) activeIdx = i;
    });
    dots.forEach(function (d, i) {
      d.classList.toggle('current', i === activeIdx);
    });
  }
  window.addEventListener('scroll', syncChapterDots, { passive: true });
  window.addEventListener('load', syncChapterDots);

  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightboxImg');
  document.querySelectorAll('img[data-zoom="1"]').forEach(function (img) {
    img.addEventListener('click', function () {
      if (!lb || !lbImg) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt || '';
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
    });
  });
  if (lb) {
    lb.addEventListener('click', function () {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
    });
  }

  function markSolved(n) {
    if (solved[n]) return;
    solved[n] = true;
    var count = Object.keys(solved).filter(function (k) { return solved[k]; }).length;
    var el = document.getElementById('solvedCounter');
    if (el) el.textContent = '已解开铜锁：' + count + ' / 4';
    var badge = document.querySelector('.clue-badge[data-clue="' + n + '"]');
    if (badge) badge.classList.add('done');
  }

  function setBtnActive(ids, activeId) {
    ids.forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.classList.toggle('active', id === activeId);
    });
  }

  // ===== Widget 1: 双轨滑珠密码锁 =====
  function renderW1(step) {
    var stage = document.getElementById('w1Stage');
    var fb = document.getElementById('w1Fb');
    if (!stage) return;
    var svg = '<svg viewBox="0 0 600 220" width="100%" role="img" aria-label="两步加减双轨滑珠示意图">';
    svg += '<rect x="10" y="10" width="580" height="200" rx="14" fill="#fffaf2" stroke="#e4cfa8" stroke-width="2"/>';

    if (step === 0 || step === 1) {
      svg += '<text x="300" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">上轨指令：769 － 571 ＋ 164</text>';
      svg += '<line x1="60" y1="112" x2="540" y2="112" stroke="#d8b989" stroke-width="10" stroke-linecap="round"/>';
      // Start 769 -> Step1 198 -> Step2 362
      svg += '<circle cx="95" cy="112" r="16" fill="#6b8e6b"/><text x="95" y="117" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">769</text>';
      svg += '<path d="M 115 96 Q 200 58 275 96" fill="none" stroke="#c85a32" stroke-width="3" stroke-dasharray="5,4"/>';
      svg += '<text x="195" y="70" text-anchor="middle" font-size="14" font-weight="700" fill="#c85a32">第1步：－571</text>';
      svg += '<circle cx="290" cy="112" r="19" fill="' + (step === 0 ? '#d97706' : '#8aa88a') + '"/><text x="290" y="117" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">198</text>';

      if (step === 0) {
        svg += '<rect x="330" y="148" width="230" height="40" rx="10" fill="#fee2e2" stroke="#ef4444" stroke-width="1.5"/>';
        svg += '<text x="445" y="173" text-anchor="middle" font-size="14" font-weight="700" fill="#b91c1c">停在 198 了！漏掉 ＋164</text>';
        fb.textContent = '先看清上轨：算完 769－571＝198 只是走了一半，后面还有 ＋164 没走呢！';
      } else {
        svg += '<path d="M 312 96 Q 400 58 485 96" fill="none" stroke="#15803d" stroke-width="3.5"/>';
        svg += '<text x="400" y="70" text-anchor="middle" font-size="14" font-weight="700" fill="#15803d">第2步：＋164</text>';
        svg += '<circle cx="500" cy="112" r="22" fill="#15803d"/><text x="500" y="118" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">362</text>';
        svg += '<rect x="130" y="152" width="340" height="38" rx="10" fill="#dcfce7" stroke="#22c55e" stroke-width="1.5"/>';
        svg += '<text x="300" y="176" text-anchor="middle" font-size="14" font-weight="700" fill="#166534">198 ＋ 164 ＝ 362 · 两步走完，锁扣对齐！</text>';
        fb.textContent = '太棒了！走完第一步 198 后再推 ＋164，稳稳落进 362 槽口！';
        markSolved(1);
      }
    } else {
      svg += '<text x="300" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">下轨指令：151 ＋ 844 － 116（看清减号！）</text>';
      svg += '<rect x="45" y="64" width="210" height="44" rx="10" fill="#eef6ee" stroke="#4d8b55" stroke-width="1.5"/>';
      svg += '<text x="150" y="91" text-anchor="middle" font-size="15" font-weight="700" fill="#23532b">第1步：151＋844＝995</text>';
      svg += '<rect x="310" y="64" width="245" height="44" rx="10" fill="#fee2e2" stroke="#ef4444" stroke-width="1.5"/>';
      svg += '<text x="432" y="91" text-anchor="middle" font-size="14" font-weight="700" fill="#b91c1c">错看成加：995＋116＝1111 ✗</text>';
      svg += '<rect x="115" y="132" width="370" height="52" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>';
      svg += '<text x="300" y="163" text-anchor="middle" font-size="16" font-weight="700" fill="#166534">看清减号：995 － 116 ＝ 879 ✓</text>';
      fb.textContent = '看清符号方向：995 减 116 往回退到 879，绝不会越减越大变成 1111！';
      markSolved(1);
    }

    svg += '</svg>';
    stage.innerHTML = svg;
    setBtnActive(['w1Step0', 'w1Step1', 'w1Step2'], 'w1Step' + step);
  }

  // ===== Widget 2: “1”的变身盘与同分子音条 =====
  function renderW2(step) {
    var stage = document.getElementById('w2Stage');
    var fb = document.getElementById('w2Fb');
    if (!stage) return;
    var svg = '<svg viewBox="0 0 600 225" width="100%" role="img" aria-label="分数满盘与音条宽度比较图">';
    svg += '<rect x="10" y="10" width="580" height="205" rx="14" fill="#fffaf2" stroke="#e4cfa8" stroke-width="2"/>';

    if (step === 0) {
      svg += '<text x="300" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">同样大小的 1 整块，切几份全取都等于 1</text>';
      // Left bar 8/8
      for (var i = 0; i < 8; i++) {
        svg += '<rect x="' + (48 + i * 26) + '" y="68" width="26" height="44" fill="#f59e0b" stroke="#fff" stroke-width="1.5"/>';
      }
      svg += '<text x="152" y="136" text-anchor="middle" font-size="15" font-weight="700" fill="#92400e">8/8 ＝ 1 整块</text>';
      svg += '<text x="300" y="97" text-anchor="middle" font-size="24" font-weight="700" fill="#15803d">＝</text>';
      // Right bar 9/9
      for (var j = 0; j < 9; j++) {
        svg += '<rect x="' + (344 + j * (208 / 9)) + '" y="68" width="' + (208 / 9) + '" height="44" fill="#3b82f6" stroke="#fff" stroke-width="1.5"/>';
      }
      svg += '<text x="448" y="136" text-anchor="middle" font-size="15" font-weight="700" fill="#1d4ed8">9/9 ＝ 1 整块</text>';
      svg += '<text x="300" y="182" text-anchor="middle" font-size="14" font-weight="700" fill="#166534">同理：1 可以看作 5 个 1/5，也就是 5/5</text>';
      fb.textContent = '8/8 和 9/9 都是满满一整块“1”，所以天平两边一样重！';
    } else if (step === 1) {
      svg += '<text x="300" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">1 － 1/2：先变身成 2/2，再真的拿走 1 份！</text>';
      svg += '<rect x="55" y="72" width="110" height="52" rx="6" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>';
      svg += '<text x="110" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">整块 1</text>';
      svg += '<text x="190" y="104" text-anchor="middle" font-size="20" font-weight="700" fill="#5c3d1e">→</text>';
      svg += '<rect x="215" y="72" width="65" height="52" fill="#f59e0b" stroke="#fff" stroke-width="2"/>';
      svg += '<rect x="280" y="72" width="65" height="52" fill="#fde68a" stroke="#ef4444" stroke-width="2" stroke-dasharray="5,3"/>';
      svg += '<text x="247" y="103" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">1/2</text>';
      svg += '<text x="312" y="103" text-anchor="middle" font-size="13" font-weight="700" fill="#b91c1c">拿走1/2</text>';
      svg += '<text x="372" y="104" text-anchor="middle" font-size="20" font-weight="700" fill="#5c3d1e">＝</text>';
      svg += '<rect x="400" y="72" width="140" height="52" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>';
      svg += '<text x="470" y="104" text-anchor="middle" font-size="17" font-weight="700" fill="#166534">剩下 1/2 ✓</text>';
      svg += '<text x="300" y="172" text-anchor="middle" font-size="14" fill="#5c3d1e">2/2 － 1/2 ＝ 1/2（别只变身成 2/2，忘了做减法！）</text>';
      fb.textContent = '把 1 改写成 2/2 只是准备动作，减去 1/2 后剩下 1/2！';
    } else {
      svg += '<text x="300" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">同样长的铜条，切得份数越多，每一份越窄！</text>';
      var rows = [
        { n: 9, y: 58, label: '1/9（切 9 份，最窄）', color: '#6366f1' },
        { n: 6, y: 102, label: '1/6（切 6 份，居中）', color: '#0ea5e9' },
        { n: 3, y: 146, label: '1/3（切 3 份，最宽）', color: '#f59e0b' }
      ];
      rows.forEach(function (r) {
        var totalW = 324;
        var cell = totalW / r.n;
        for (var k = 0; k < r.n; k++) {
          svg += '<rect x="' + (44 + k * cell) + '" y="' + r.y + '" width="' + cell + '" height="30" fill="' + (k === 0 ? r.color : '#f3ede2') + '" stroke="#a89378" stroke-width="1"/>';
        }
        svg += '<text x="386" y="' + (r.y + 20) + '" font-size="14" font-weight="700" fill="#3f2e1e">' + r.label + '</text>';
      });
      svg += '<text x="300" y="200" text-anchor="middle" font-size="15" font-weight="700" fill="#166534">从小到大：1/9 ＜ 1/6 ＜ 1/3 ✓</text>';
      fb.textContent = '一眼看穿！切 9 份的单片最窄，切 3 份的单片最宽，所以 1/9 ＜ 1/6 ＜ 1/3！';
      markSolved(2);
    }

    svg += '</svg>';
    stage.innerHTML = svg;
    setBtnActive(['w2Step0', 'w2Step1', 'w2Step2'], 'w2Step' + step);
  }

  // ===== Widget 3: 括号木匣拆盒器 =====
  function renderW3(step) {
    var stage = document.getElementById('w3Stage');
    var fb = document.getElementById('w3Fb');
    if (!stage) return;
    var svg = '<svg viewBox="0 0 600 220" width="100%" role="img" aria-label="括号木匣先算再乘示意图">';
    svg += '<rect x="10" y="10" width="580" height="200" rx="14" fill="#fffaf2" stroke="#e4cfa8" stroke-width="2"/>';

    if (step === 0) {
      svg += '<text x="300" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">木匣一：(40 ＋ 5) × 2</text>';
      svg += '<rect x="46" y="66" width="160" height="62" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>';
      svg += '<text x="126" y="92" text-anchor="middle" font-size="14" fill="#92400e">先算括号盒里</text>';
      svg += '<text x="126" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#b45309">40 ＋ 5 ＝ 45</text>';
      svg += '<text x="235" y="104" text-anchor="middle" font-size="22" font-weight="700" fill="#5c3d1e">× 2 →</text>';
      svg += '<rect x="275" y="66" width="120" height="62" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>';
      svg += '<text x="335" y="103" text-anchor="middle" font-size="16" font-weight="700" fill="#0369a1">45 ＋ 45</text>';
      svg += '<text x="418" y="104" text-anchor="middle" font-size="22" font-weight="700" fill="#5c3d1e">＝</text>';
      svg += '<rect x="442" y="66" width="110" height="62" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>';
      svg += '<text x="497" y="104" text-anchor="middle" font-size="22" font-weight="700" fill="#166534">90 ✓</text>';
      svg += '<text x="300" y="172" text-anchor="middle" font-size="14" fill="#6b4f33">两份 45 刚好是 90（250 和 180 都太大啦）</text>';
      fb.textContent = '先算括号里 40＋5＝45，再算 45×2＝90，稳稳当当！';
    } else if (step === 1) {
      svg += '<text x="300" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">木匣二：4 × (137 － 122)</text>';
      svg += '<rect x="42" y="64" width="176" height="64" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>';
      svg += '<text x="130" y="90" text-anchor="middle" font-size="14" fill="#92400e">先算括号盒里</text>';
      svg += '<text x="130" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b45309">137 － 122 ＝ 15</text>';
      svg += '<text x="242" y="103" text-anchor="middle" font-size="18" font-weight="700" fill="#5c3d1e">× 4 →</text>';
      svg += '<rect x="276" y="64" width="150" height="64" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>';
      svg += '<text x="351" y="91" text-anchor="middle" font-size="14" font-weight="700" fill="#0369a1">4×10 ＝ 40</text>';
      svg += '<text x="351" y="114" text-anchor="middle" font-size="14" font-weight="700" fill="#0369a1">4×5 ＝ 20</text>';
      svg += '<rect x="450" y="64" width="108" height="64" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>';
      svg += '<text x="504" y="104" text-anchor="middle" font-size="22" font-weight="700" fill="#166534">60 ✓</text>';
      svg += '<text x="300" y="172" text-anchor="middle" font-size="14" fill="#6b4f33">40 ＋ 20 ＝ 60，不是 560！</text>';
      fb.textContent = '15 拆成 10 和 5 分别乘 4，40＋20＝60，一眼就能核对！';
    } else {
      svg += '<text x="300" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">拆成“整十 ＋ 个位”，进位绝不漏加！</text>';
      svg += '<rect x="44" y="66" width="244" height="110" rx="12" fill="#eef6ff" stroke="#3b82f6" stroke-width="2"/>';
      svg += '<text x="166" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#1d4ed8">16 × 3</text>';
      svg += '<text x="166" y="124" text-anchor="middle" font-size="14" fill="#1e3a8a">10×3＝30，6×3＝18</text>';
      svg += '<text x="166" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#15803d">30 ＋ 18 ＝ 48 ✓</text>';
      svg += '<rect x="312" y="66" width="244" height="110" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>';
      svg += '<text x="434" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#b45309">35 × 4</text>';
      svg += '<text x="434" y="124" text-anchor="middle" font-size="14" fill="#78350f">30×4＝120，5×4＝20</text>';
      svg += '<text x="434" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#15803d">120 ＋ 20 ＝ 140 ✓</text>';
      fb.textContent = '拆成整十和个位分别乘再相加，进位明明白白，第三把铜锁打开啦！';
      markSolved(3);
    }

    svg += '</svg>';
    stage.innerHTML = svg;
    setBtnActive(['w3Step0', 'w3Step1', 'w3Step2'], 'w3Step' + step);
  }

  // ===== Widget 4: 直边验角镜与四射线数角扇 =====
  function renderW4(step) {
    var stage = document.getElementById('w4Stage');
    var fb = document.getElementById('w4Fb');
    if (!stage) return;
    var svg = '<svg viewBox="0 0 600 225" width="100%" role="img" aria-label="半圆反例与四条射线有序数角图">';
    svg += '<rect x="10" y="10" width="580" height="205" rx="14" fill="#fffaf2" stroke="#e4cfa8" stroke-width="2"/>';

    if (step === 0) {
      svg += '<text x="300" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">角必须有“两条直直的边”——半圆有几个角？</text>';
      // Semicircle
      svg += '<path d="M 100 150 A 80 80 0 0 1 260 150 Z" fill="#fde68a" stroke="#b45309" stroke-width="3"/>';
      svg += '<circle cx="100" cy="150" r="7" fill="none" stroke="#ef4444" stroke-width="2.5"/>';
      svg += '<circle cx="260" cy="150" r="7" fill="none" stroke="#ef4444" stroke-width="2.5"/>';
      svg += '<text x="180" y="176" text-anchor="middle" font-size="13" font-weight="700" fill="#92400e">底边是直边，上面是弯弧</text>';
      // Explanation card
      svg += '<rect x="305" y="66" width="255" height="114" rx="12" fill="#fee2e2" stroke="#ef4444" stroke-width="1.8"/>';
      svg += '<text x="432" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#b91c1c">弯弧不是直边！</text>';
      svg += '<text x="432" y="128" text-anchor="middle" font-size="14" fill="#7f1d1d">直边和弯弧相交的地方</text>';
      svg += '<text x="432" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#166534">不算角 → 半圆形有 0 个角 ✓</text>';
      fb.textContent = '用直尺贴近弯月边：弧线不是直边，所以半圆形只有 0 个角！';
    } else if (step === 1) {
      svg += '<text x="300" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">同一点引出 4 条射线：按格数分队数，不重不漏！</text>';
      // Vertex O at (90, 175)
      var ox = 90, oy = 175;
      var rays = [
        { x: 265, y: 175, label: 'A', lx: 278, ly: 179 },
        { x: 252, y: 122, label: 'B', lx: 265, ly: 122 },
        { x: 215, y: 78, label: 'C', lx: 226, ly: 74 },
        { x: 160, y: 52, label: 'D', lx: 168, ly: 48 }
      ];
      rays.forEach(function (r) {
        svg += '<line x1="' + ox + '" y1="' + oy + '" x2="' + r.x + '" y2="' + r.y + '" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>';
        svg += '<text x="' + r.lx + '" y="' + r.ly + '" font-size="14" font-weight="700" fill="#5c3d1e">' + r.label + '</text>';
      });
      svg += '<circle cx="' + ox + '" cy="' + oy + '" r="5" fill="#c85a32"/>';
      svg += '<text x="72" y="182" font-size="14" font-weight="700" fill="#c85a32">O</text>';
      // Arcs showing 1-gap, 2-gap, 3-gap
      svg += '<path d="M 135 175 A 45 45 0 0 0 112 136" fill="none" stroke="#16a34a" stroke-width="2.5"/>';
      svg += '<path d="M 162 175 A 72 72 0 0 0 120 110" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="4,3"/>';
      svg += '<rect x="310" y="58" width="252" height="136" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>';
      svg += '<text x="436" y="88" text-anchor="middle" font-size="14" font-weight="700" fill="#166534">1 格小角：3 个</text>';
      svg += '<text x="436" y="114" text-anchor="middle" font-size="14" font-weight="700" fill="#1d4ed8">2 格组合角：2 个</text>';
      svg += '<text x="436" y="140" text-anchor="middle" font-size="14" font-weight="700" fill="#92400e">3 格最大角：1 个</text>';
      svg += '<text x="436" y="174" text-anchor="middle" font-size="17" font-weight="700" fill="#14532d">合计：3＋2＋1＝6 个角 ✓</text>';
      fb.textContent = '单格 3 个 ＋ 两格 2 个 ＋ 三格 1 个 ＝ 6 个角，第四把铜锁弹开啦！';
      markSolved(4);
    } else {
      svg += '<text x="300" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">观察三类三角形：最多有几个直角或钝角？</text>';
      // Acute
      svg += '<polygon points="60,155 150,155 112,80" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>';
      svg += '<text x="106" y="182" text-anchor="middle" font-size="13" font-weight="700" fill="#0369a1">3 个锐角</text>';
      // Right
      svg += '<polygon points="225,155 340,155 225,80" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>';
      svg += '<rect x="225" y="141" width="14" height="14" fill="none" stroke="#16a34a" stroke-width="2"/>';
      svg += '<text x="280" y="182" text-anchor="middle" font-size="13" font-weight="700" fill="#166534">1 个直角 ＋ 2 个锐角</text>';
      // Obtuse
      svg += '<polygon points="415,155 545,155 390,88" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>';
      svg += '<text x="470" y="182" text-anchor="middle" font-size="13" font-weight="700" fill="#b45309">1 个钝角 ＋ 2 个锐角</text>';
      svg += '<text x="300" y="206" text-anchor="middle" font-size="14" font-weight="700" fill="#14532d">发现：三角形最少 2 个锐角，最多只有 1 个直角或钝角 ✓</text>';
      fb.textContent = '不管怎么画，一个三角形里最多只能有 1 个直角或 1 个钝角！';
      markSolved(4);
    }

    svg += '</svg>';
    stage.innerHTML = svg;
    setBtnActive(['w4Step0', 'w4Step1', 'w4Step2'], 'w4Step' + step);
  }

  ['w1Step0', 'w1Step1', 'w1Step2'].forEach(function (id, idx) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function () { renderW1(idx); });
  });
  ['w2Step0', 'w2Step1', 'w2Step2'].forEach(function (id, idx) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function () { renderW2(idx); });
  });
  ['w3Step0', 'w3Step1', 'w3Step2'].forEach(function (id, idx) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function () { renderW3(idx); });
  });
  ['w4Step0', 'w4Step1', 'w4Step2'].forEach(function (id, idx) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function () { renderW4(idx); });
  });

  renderW1(0);
  renderW2(0);
  renderW3(0);
  renderW4(0);
})();
