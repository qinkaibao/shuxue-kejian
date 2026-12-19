(function () {
  'use strict';

  var PAGE_ID = 'cocoa-jar';
  var solved = { 1: false, 2: false, 3: false, 4: false };

  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '热可可屋的半罐谜',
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
    if (el) el.textContent = '已查清线索：' + count + ' / 4';
    var badge = document.querySelector('.clue-badge[data-clue="' + n + '"]');
    if (badge) badge.classList.add('done');
  }

  function setBtnActive(ids, activeId) {
    ids.forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.classList.toggle('active', id === activeId);
    });
  }

  // ===== Widget 1: 半罐重量剥离器 =====
  function renderW1(step) {
    var stage = document.getElementById('w1Stage');
    var fb = document.getElementById('w1Fb');
    if (!stage) return;
    var svg = '<svg viewBox="0 0 600 220" width="100%" role="img" aria-label="满罐与半罐重量剥离示意图">';
    svg += '<rect x="10" y="10" width="580" height="200" rx="14" fill="#fffaf2" stroke="#e4cfa8" stroke-width="2"/>';

    if (step === 0) {
      svg += '<text x="300" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">满罐连罐 16 千克  vs  倒出一半后连罐 9 千克</text>';
      // Full tin bar
      svg += '<rect x="52" y="66" width="80" height="40" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>';
      svg += '<text x="92" y="91" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">空罐</text>';
      svg += '<rect x="132" y="66" width="180" height="40" fill="#92400e" stroke="#78350f" stroke-width="1.5"/>';
      svg += '<text x="222" y="91" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">下半罐粉</text>';
      svg += '<rect x="312" y="66" width="180" height="40" fill="#b45309" stroke="#78350f" stroke-width="1.5"/>';
      svg += '<text x="402" y="91" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">上半罐粉</text>';
      svg += '<text x="535" y="92" text-anchor="middle" font-size="15" font-weight="700" fill="#5c3d1e">16kg</text>';
      // Half tin bar
      svg += '<rect x="52" y="128" width="80" height="40" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>';
      svg += '<text x="92" y="153" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">空罐</text>';
      svg += '<rect x="132" y="128" width="180" height="40" fill="#92400e" stroke="#78350f" stroke-width="1.5"/>';
      svg += '<text x="222" y="153" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">下半罐粉</text>';
      svg += '<rect x="312" y="128" width="180" height="40" fill="none" stroke="#ef4444" stroke-width="2" stroke-dasharray="6,4"/>';
      svg += '<text x="402" y="153" text-anchor="middle" font-size="13" font-weight="700" fill="#b91c1c">已倒出一半粉</text>';
      svg += '<text x="535" y="154" text-anchor="middle" font-size="15" font-weight="700" fill="#5c3d1e">9kg</text>';
      fb.textContent = '先比一比：满罐和半罐都有同一个空铁罐，少掉的只是“一半可可粉”！';
    } else if (step === 1) {
      svg += '<text x="300" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">第一步：16 － 9 ＝ 7 千克（这是一半可可粉！）</text>';
      svg += '<rect x="52" y="76" width="80" height="46" fill="#cbd5e1" stroke="#64748b" stroke-width="1.5"/>';
      svg += '<text x="92" y="104" text-anchor="middle" font-size="13" font-weight="700" fill="#334155">空罐</text>';
      svg += '<rect x="132" y="76" width="180" height="46" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>';
      svg += '<text x="222" y="104" text-anchor="middle" font-size="14" font-weight="700" fill="#92400e">另一半粉 ＝ 7kg</text>';
      svg += '<rect x="312" y="76" width="180" height="46" fill="#fde68a" stroke="#b45309" stroke-width="2.5"/>';
      svg += '<text x="402" y="104" text-anchor="middle" font-size="14" font-weight="700" fill="#92400e">倒出的一半 ＝ 7kg</text>';
      svg += '<text x="300" y="168" text-anchor="middle" font-size="15" font-weight="700" fill="#b45309">千万别停在这里！7 千克是一半粉，不是空罐重！</text>';
      fb.textContent = '16－9＝7 千克是倒出的“一半可可粉”，剩下的那一半可可粉也重 7 千克！';
    } else {
      svg += '<text x="300" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#166534">第二步：整罐粉 7×2＝14kg，空罐 16－14＝2kg ✓</text>';
      svg += '<rect x="52" y="74" width="108" height="50" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>';
      svg += '<text x="106" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#166534">空罐 2kg ✓</text>';
      svg += '<text x="180" y="105" text-anchor="middle" font-size="20" font-weight="700" fill="#5c3d1e">＋</text>';
      svg += '<rect x="200" y="74" width="230" height="50" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>';
      svg += '<text x="315" y="104" text-anchor="middle" font-size="15" font-weight="700" fill="#92400e">满罐可可粉：7×2＝14kg</text>';
      svg += '<text x="452" y="105" text-anchor="middle" font-size="20" font-weight="700" fill="#5c3d1e">＝</text>';
      svg += '<rect x="472" y="74" width="84" height="50" rx="8" fill="#eef6ff" stroke="#2563eb" stroke-width="2"/>';
      svg += '<text x="514" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#1d4ed8">16kg</text>';
      svg += '<text x="300" y="170" text-anchor="middle" font-size="14" font-weight="700" fill="#166534">验算半罐：2 ＋ 7 ＝ 9 千克，完全吻合！</text>';
      fb.textContent = '剥离成功！空铁罐重 2 千克，再也不会把一半粉 7 千克当成空罐啦！';
      markSolved(1);
    }

    svg += '</svg>';
    stage.innerHTML = svg;
    setBtnActive(['w1Step0', 'w1Step1', 'w1Step2'], 'w1Step' + step);
  }

  // ===== Widget 2: 双秤消篮称重器 =====
  function renderW2(step) {
    var stage = document.getElementById('w2Stage');
    var fb = document.getElementById('w2Fb');
    if (!stage) return;
    var svg = '<svg viewBox="0 0 600 220" width="100%" role="img" aria-label="双秤消篮差量计算图">';
    svg += '<rect x="10" y="10" width="580" height="200" rx="14" fill="#fffaf2" stroke="#e4cfa8" stroke-width="2"/>';

    if (step === 0) {
      svg += '<text x="300" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">左秤：2 瓶连篮 8kg  |  右秤：5 瓶连篮 17kg</text>';
      svg += '<rect x="45" y="64" width="225" height="90" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>';
      svg += '<text x="157" y="96" text-anchor="middle" font-size="15" font-weight="700" fill="#92400e">1 只木篮 ＋ 2 瓶果酱</text>';
      svg += '<text x="157" y="130" text-anchor="middle" font-size="18" font-weight="700" fill="#b45309">共 8 千克</text>';
      svg += '<rect x="315" y="64" width="240" height="90" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>';
      svg += '<text x="435" y="96" text-anchor="middle" font-size="15" font-weight="700" fill="#991b1b">1 只木篮 ＋ 5 瓶果酱</text>';
      svg += '<text x="435" y="130" text-anchor="middle" font-size="18" font-weight="700" fill="#b91c1c">共 17 千克</text>';
      svg += '<text x="300" y="186" text-anchor="middle" font-size="14" fill="#6b4f33">两只木篮完全一样，把相同部分相减抵消试试！</text>';
      fb.textContent = '两个木篮一模一样，两数相减正好把木篮的重量消掉！';
    } else if (step === 1) {
      svg += '<text x="300" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">消掉“1 只木篮 ＋ 2 瓶”，只剩多出的 3 瓶！</text>';
      svg += '<rect x="52" y="68" width="220" height="58" rx="10" fill="#fee2e2" stroke="#ef4444" stroke-width="2"/>';
      svg += '<text x="162" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#b91c1c">5 － 2 ＝ 3 瓶果酱</text>';
      svg += '<text x="300" y="103" text-anchor="middle" font-size="20" font-weight="700" fill="#5c3d1e">重</text>';
      svg += '<rect x="328" y="68" width="220" height="58" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>';
      svg += '<text x="438" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#166534">17 － 8 ＝ 9 千克</text>';
      svg += '<rect x="135" y="148" width="330" height="40" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>';
      svg += '<text x="300" y="173" text-anchor="middle" font-size="16" font-weight="700" fill="#0369a1">所以 1 瓶果酱 ＝ 9 ÷ 3 ＝ 3 千克 ✓</text>';
      fb.textContent = '多出 3 瓶刚好重 9 千克，所以每瓶果酱重 3 千克！';
    } else {
      svg += '<text x="300" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#166534">代回左秤算空木篮，再换算成“克”！</text>';
      svg += '<rect x="44" y="66" width="244" height="72" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>';
      svg += '<text x="166" y="96" text-anchor="middle" font-size="14" font-weight="700" fill="#92400e">2 瓶果酱 ＝ 2 × 3 ＝ 6 千克</text>';
      svg += '<text x="166" y="122" text-anchor="middle" font-size="15" font-weight="700" fill="#b45309">空木篮 ＝ 8 － 6 ＝ 2 千克</text>';
      svg += '<text x="306" y="108" text-anchor="middle" font-size="20" font-weight="700" fill="#166534">→</text>';
      svg += '<rect x="326" y="66" width="230" height="72" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>';
      svg += '<text x="441" y="96" text-anchor="middle" font-size="14" fill="#166534">1 千克 ＝ 1000 克</text>';
      svg += '<text x="441" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#14532d">空篮 ＝ 2000 克 ✓</text>';
      svg += '<text x="300" y="176" text-anchor="middle" font-size="14" font-weight="700" fill="#166534">验算右秤：5 × 3 ＋ 2 ＝ 17 千克，完全正确！</text>';
      fb.textContent = '空木篮重 2 千克，换算成克就是 2000 克！';
      markSolved(2);
    }

    svg += '</svg>';
    stage.innerHTML = svg;
    setBtnActive(['w2Step0', 'w2Step1', 'w2Step2'], 'w2Step' + step);
  }

  // ===== Widget 3: 份数与个数双镜盒 =====
  function renderW3(step) {
    var stage = document.getElementById('w3Stage');
    var fb = document.getElementById('w3Fb');
    if (!stage) return;
    var svg = '<svg viewBox="0 0 600 220" width="100%" role="img" aria-label="份数与个数辨析及反推整体图">';
    svg += '<rect x="10" y="10" width="580" height="200" rx="14" fill="#fffaf2" stroke="#e4cfa8" stroke-width="2"/>';

    if (step === 0 || step === 1) {
      var hl = step === 0 ? 1 : 3;
      svg += '<text x="300" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">15 块榛子酥平均分 5 格，每格 3 块</text>';
      for (var i = 0; i < 5; i++) {
        var x = 55 + i * 100;
        var active = i < hl;
        svg += '<rect x="' + x + '" y="60" width="88" height="62" rx="10" fill="' + (active ? '#fde68a' : '#f5efe6') + '" stroke="' + (active ? '#d97706' : '#c7b8a1') + '" stroke-width="2"/>';
        for (var c = 0; c < 3; c++) {
          svg += '<circle cx="' + (x + 22 + c * 22) + '" cy="91" r="8" fill="' + (active ? '#b45309' : '#c4a484') + '"/>';
        }
      }
      if (step === 0) {
        svg += '<text x="300" y="156" text-anchor="middle" font-size="15" font-weight="700" fill="#166534">端走 1 格：按份数是整盘的 1/5（不是 3/5！）</text>';
        svg += '<text x="300" y="184" text-anchor="middle" font-size="14" fill="#6b4f33">每格里面有 3 块酥，3 是“个数”，1 才是“份数”</text>';
        fb.textContent = '分数看的是“占了总份数里的几份”，不要把每份里的“颗数/块数”填到分子上！';
      } else {
        svg += '<text x="300" y="156" text-anchor="middle" font-size="15" font-weight="700" fill="#166534">端走 3/5 就是 3 格：15 ÷ 5 ＝ 3（块/份）</text>';
        svg += '<text x="300" y="184" text-anchor="middle" font-size="16" font-weight="700" fill="#b45309">3 份一共：3 × 3 ＝ 9 块 ✓</text>';
        fb.textContent = '先除分母算出 1 份有 3 块，再乘分子 3 份，得到 9 块！';
      }
    } else {
      svg += '<text x="300" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">反推整体：平均分 6 份，1/6 是 4 颗，整罐有几颗？</text>';
      for (var j = 0; j < 6; j++) {
        var bx = 42 + j * 88;
        svg += '<rect x="' + bx + '" y="64" width="76" height="58" rx="10" fill="' + (j === 0 ? '#dcfce7' : '#eef6ff') + '" stroke="' + (j === 0 ? '#16a34a' : '#3b82f6') + '" stroke-width="2"/>';
        svg += '<text x="' + (bx + 38) + '" y="90" text-anchor="middle" font-size="13" font-weight="700" fill="#1e3a8a">第' + (j + 1) + '份</text>';
        svg += '<text x="' + (bx + 38) + '" y="110" text-anchor="middle" font-size="14" font-weight="700" fill="#166534">4 颗</text>';
      }
      svg += '<rect x="145" y="146" width="310" height="44" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>';
      svg += '<text x="300" y="174" text-anchor="middle" font-size="17" font-weight="700" fill="#14532d">整罐 ＝ 4 × 6 ＝ 24 颗 ✓</text>';
      fb.textContent = '知道 1 份是 4 颗，一共有 6 份，直接乘 6 得到整罐 24 颗！';
      markSolved(3);
    }

    svg += '</svg>';
    stage.innerHTML = svg;
    setBtnActive(['w3Step0', 'w3Step1', 'w3Step2'], 'w3Step' + step);
  }

  // ===== Widget 4: 不等整体页数尺与归总排桌板 =====
  function renderW4(step) {
    var stage = document.getElementById('w4Stage');
    var fb = document.getElementById('w4Fb');
    if (!stage) return;
    var svg = '<svg viewBox="0 0 600 220" width="100%" role="img" aria-label="不等整体比较与归总排桌图">';
    svg += '<rect x="10" y="10" width="580" height="200" rx="14" fill="#fffaf2" stroke="#e4cfa8" stroke-width="2"/>';

    if (step === 0) {
      svg += '<text x="300" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">整体不一样大时，必须先各自算出具体页数！</text>';
      // Book 1: 60 pages, 1/4 = 15
      svg += '<text x="48" y="82" font-size="14" font-weight="700" fill="#1d4ed8">《雪山图鉴》60 页（读 1/4）</text>';
      svg += '<rect x="48" y="92" width="360" height="28" rx="6" fill="#e2e8f0" stroke="#94a3b8"/>';
      svg += '<rect x="48" y="92" width="90" height="28" rx="6" fill="#3b82f6"/>';
      svg += '<text x="424" y="111" font-size="14" font-weight="700" fill="#1d4ed8">60÷4＝15 页 ✓</text>';
      // Book 2: 24 pages, 1/2 = 12
      svg += '<text x="48" y="150" font-size="14" font-weight="700" fill="#b45309">《企鹅日记》24 页（读 1/2）</text>';
      svg += '<rect x="48" y="160" width="144" height="28" rx="6" fill="#e2e8f0" stroke="#94a3b8"/>';
      svg += '<rect x="48" y="160" width="72" height="28" rx="6" fill="#f59e0b"/>';
      svg += '<text x="210" y="179" font-size="14" font-weight="700" fill="#b45309">24÷2＝12 页</text>';
      fb.textContent = '60 页的 1/4 是 15 页，24 页的 1/2 是 12 页——整体不同，一定要算出具体数量再比！';
    } else {
      svg += '<text x="300" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#5c3d1e">归总排桌：先乘出不变的总人数，再按新桌数平均分！</text>';
      svg += '<rect x="44" y="64" width="210" height="64" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>';
      svg += '<text x="149" y="92" text-anchor="middle" font-size="14" fill="#92400e">原来：每桌 6 人 × 8 桌</text>';
      svg += '<text x="149" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#b45309">总人数 ＝ 48 人（不变）</text>';
      svg += '<text x="282" y="102" text-anchor="middle" font-size="22" font-weight="700" fill="#166534">→</text>';
      svg += '<rect x="310" y="64" width="246" height="64" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>';
      svg += '<text x="433" y="92" text-anchor="middle" font-size="14" fill="#166534">改摆 4 张大长桌：</text>';
      svg += '<text x="433" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#14532d">48 ÷ 4 ＝ 12 人/桌 ✓</text>';
      svg += '<text x="300" y="172" text-anchor="middle" font-size="15" font-weight="700" fill="#166534">综合算式：6 × 8 ÷ 4 ＝ 12（人）</text>';
      fb.textContent = '先乘出不变的总人数 48 人，再除以 4 张长桌，每桌坐 12 人，四条线索全部查清！';
      markSolved(4);
    }

    svg += '</svg>';
    stage.innerHTML = svg;
    setBtnActive(['w4Step0', 'w4Step1'], 'w4Step' + step);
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
  ['w4Step0', 'w4Step1'].forEach(function (id, idx) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function () { renderW4(idx); });
  });

  renderW1(0);
  renderW2(0);
  renderW3(0);
  renderW4(0);
})();
