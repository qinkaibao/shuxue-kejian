'use strict';
(() => {
  const pageId = 'market-crate-lianxi';
  const questions = MarketCrateQuestions;
  const solved = {}, misses = {}, drafts = {};
  const $ = id => document.getElementById(id);

  function diagram(id) {
    let art = '', h = 110, alt = '';
    if (id === 'q1') {
      h = 132;
      alt = '圆钟显示四点整，分针指着十二，时针指着四，中间跨过四大格形成钝角。';
      const cx = 180, cy = 66, r = 50;
      const a4 = (-90 + 4 * 30) * Math.PI / 180;
      const ex = (cx + r * Math.cos(a4)).toFixed(1);
      const ey = (cy + r * Math.sin(a4)).toFixed(1);
      art = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fffaf0" stroke="#8e3015" stroke-width="2"/>`
        + `<path d="M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${ex} ${ey} Z" fill="#f7c963" opacity="0.82"/>`;
      for (let i = 0; i < 12; i++) {
        const ang = (-90 + i * 30) * Math.PI / 180;
        const x1 = (cx + (r - 5) * Math.cos(ang)).toFixed(1);
        const y1 = (cy + (r - 5) * Math.sin(ang)).toFixed(1);
        const x2 = (cx + r * Math.cos(ang)).toFixed(1);
        const y2 = (cy + r * Math.sin(ang)).toFixed(1);
        art += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8c6e4b" stroke-width="1.3"/>`;
        if (i === 0 || i === 3 || i === 4 || i === 6 || i === 9) {
          const lx = (cx + (r - 13) * Math.cos(ang)).toFixed(1);
          const ly = (cy + (r - 13) * Math.sin(ang) + 4).toFixed(1);
          art += `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="11" font-weight="800" fill="#1f2d38">${i === 0 ? '12' : i}</text>`;
        }
      }
      art += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r + 13}" stroke="#1f2d38" stroke-width="2.5" stroke-linecap="round"/>`
        + `<line x1="${cx}" y1="${cy}" x2="${(cx + (r - 19) * Math.cos(a4)).toFixed(1)}" y2="${(cy + (r - 19) * Math.sin(a4)).toFixed(1)}" stroke="#9e3819" stroke-width="3.2" stroke-linecap="round"/>`
        + `<circle cx="${cx}" cy="${cy}" r="3.4" fill="#1f2d38"/>`;
    } else if (id === 'q3') {
      h = 92;
      alt = '从四百到八百的数轴，点A标在八百左边很近的位置。';
      art += '<line x1="28" y1="50" x2="332" y2="50" stroke="#1f2d38" stroke-width="2.2"/>';
      const ticks = [400, 500, 600, 700, 800];
      ticks.forEach((v, idx) => {
        const x = 44 + idx * 66;
        art += `<line x1="${x}" y1="43" x2="${x}" y2="57" stroke="#1f2d38" stroke-width="2"/>`
          + `<text x="${x}" y="76" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1f2d38">${v}</text>`;
      });
      // Point A at ~792 -> x = 44 + (392/400)*264 = 302.7
      const ax = 303;
      art += `<circle cx="${ax}" cy="50" r="5" fill="#9e3819"/>`
        + `<line x1="${ax}" y1="28" x2="${ax}" y2="44" stroke="#9e3819" stroke-width="2"/>`
        + `<text x="${ax}" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="#9e3819">A</text>`;
    } else if (id === 'q6') {
      h = 96;
      alt = '三十六米红彩带平均分成六份，第一份和接着的四份涂色表示两次共用去六分之五。';
      art += '<text x="180" y="20" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1f2d38">整根彩带长 36 米，平均分成 6 份</text>';
      for (let i = 0; i < 6; i++) {
        const fill = i === 0 ? '#f3b749' : (i < 5 ? '#d9534f' : '#ffffff');
        const txt = i === 0 ? '第1次' : (i < 5 ? '第2次' : '剩');
        const tc = i === 5 ? '#6d5e4d' : '#fff';
        art += `<rect x="${24 + i * 52}" y="30" width="50" height="40" rx="5" fill="${fill}" stroke="#8e3015" stroke-width="1.4"/>`
          + `<text x="${49 + i * 52}" y="54" text-anchor="middle" font-size="11.5" font-weight="800" fill="${tc}">${txt}</text>`;
      }
      art += '<text x="180" y="88" text-anchor="middle" font-size="12" font-weight="650" fill="#574a3a">第一次 1/6 ＋ 第二次 4/6，两次一共用去多少米？</text>';
    } else if (id === 'q8') {
      h = 104;
      alt = '双层灯笼展示架示意图，上层原有三十五个，下层原有十三个，准备从下层搬到上层使上层变成下层的五倍。';
      art += '<rect x="30" y="16" width="300" height="32" rx="8" fill="#fce8c8" stroke="#8e3015" stroke-width="1.4"/>'
        + '<text x="180" y="37" text-anchor="middle" font-size="13.5" font-weight="800" fill="#8e3015">上层原有：35 个灯笼（搬完后要变成下层的 5 倍）</text>'
        + '<rect x="30" y="58" width="300" height="32" rx="8" fill="#e3f2f5" stroke="#1c4b66" stroke-width="1.4"/>'
        + '<text x="180" y="79" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0b5f6c">下层原有：13 个灯笼（只从下层搬到上层，总数不变）</text>';
    } else return '';
    return `<div class="sketch"><svg viewBox="0 0 360 ${h}" role="img" aria-label="${alt}">${art}</svg></div>`;
  }

  function entry(q) {
    if (q.kind === 'number') {
      return `<label><input aria-label="${q.title}的答案" type="text" inputmode="numeric" maxlength="8" autocomplete="off">${q.unit}</label>`;
    }
    const cls = q.kind === 'multiple' ? 'choices is-multi' : 'choices';
    return `<div class="${cls}">` + q.options.map((v, i) =>
      `<button type="button" aria-pressed="false" data-item="${i}">${v}</button>`
    ).join('') + '</div>';
  }

  function progress() {
    const status = questions.filter(q => solved[q.id]).length + ' / ' + questions.length + ' 题';
    if ($('snProg')) $('snProg').textContent = status;
    return status;
  }

  function save() {
    KejianReport.updatePageExtras({ pageId, drafts: { ...drafts } });
  }

  function feedback(q) {
    const id = q.id, box = $('box-' + id), count = Number(misses[id] || 0), done = !!solved[id];
    box.classList.toggle('done', done);
    box.querySelectorAll('button,input').forEach(el => { el.disabled = done; });
    const tip = box.querySelector('details');
    tip.hidden = done || count < 3;
    tip.open = false;
    $('fb-' + id).textContent = done
      ? (count ? `已通过 ✓（第 ${count + 1} 次提交通过）` : '一次通过 ✓')
      : (count ? '再想想，可以修改后重新提交。' : '');
  }

  function paint(q) {
    const box = $('box-' + q.id), value = drafts[q.id] || '';
    const input = box.querySelector('input');
    if (input) input.value = value;
    else box.querySelectorAll('[data-item]').forEach(el => {
      el.setAttribute('aria-pressed', value.split(',').includes(el.getAttribute('data-item')));
    });
  }

  function grade(q) {
    if (solved[q.id]) return;
    const value = String(drafts[q.id] || '').replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).trim();
    const num = q.kind === 'number';
    if (!value || (num && !/^\d+$/.test(value))) {
      $('fb-' + q.id).textContent = num ? '先填一个非负整数，单位已经写好啦。' : '先点出你的选择，再提交。';
      return;
    }
    const picks = value.split(',');
    const answer = q.options ? picks.map(i => q.options[i]).join(' ') : value;
    const correct = (num ? Number(value) : value) === q.answer;
    if (correct) {
      KejianReport.pass(q.id, answer);
      solved[q.id] = 1;
    } else {
      KejianReport.miss(q.id, answer);
      misses[q.id] = Number(misses[q.id] || 0) + 1;
    }
    save();
    feedback(q);
    progress();
  }

  questions.forEach((q, i) => {
    const form = document.createElement('form');
    const isMulti = q.kind === 'multiple';
    form.className = 'q-card';
    form.id = 'box-' + q.id;
    form.setAttribute('aria-labelledby', 'title-' + q.id);
    form.innerHTML = `<h2 id="title-${q.id}">${i + 1}　${q.title}${isMulti ? '<span class="multi-badge">多选</span>' : ''}</h2>
      <p class="question">${q.brief}</p>${isMulti ? '<p class="multi-tip">提示：把所有正确的选项都点亮，再点“提交答案”。</p>' : ''}${diagram(q.id)}${entry(q)}
      <button class="submit primary" type="submit">提交答案</button>
      <p id="fb-${q.id}" class="fb" role="status"></p>
      <details hidden><summary>卡住了？点开看思路提示</summary><p>${q.hint}</p><p>${q.explain}</p></details>`;
    form.onsubmit = e => { e.preventDefault(); grade(q); };
    form.oninput = e => {
      if (!solved[q.id]) { drafts[q.id] = e.target.value; save(); }
    };
    form.addEventListener('click', e => {
      const item = e.target.closest('[data-item]');
      if (!item || solved[q.id]) return;
      const chosen = item.getAttribute('data-item');
      const active = new Set((drafts[q.id] || '').split(',').filter(Boolean));
      if (active.has(chosen)) active.delete(chosen);
      else { if (q.kind === 'single') active.clear(); active.add(chosen); }
      drafts[q.id] = Array.from(active).sort().join(',');
      paint(q);
      save();
    });
    $('questions').appendChild(form);
  });

  function restore() {
    let extras;
    try { extras = JSON.parse(localStorage.getItem('kejian-report-v1:' + pageId))?.pageExtras; } catch (e) {}
    questions.forEach(q => {
      const d = extras?.pageId === pageId ? extras.drafts?.[q.id] : '';
      drafts[q.id] = typeof d === 'string' ? d : '';
    });
    KejianReport.restorePractice({ pageId, questions, solved, misses, mark: feedback, paint: progress });
    questions.forEach(q => { paint(q); feedback(q); });
  }

  SiteNav.mount({
    title: '元旦集市的青铜货箱配套练习',
    pageId,
    reportId: pageId,
    report: true,
    reading: false,
    total: questions.length,
    progress,
    dir: '../index.html'
  });
  $('snMap').textContent = '选题';
  $('handIn').onclick = () => KejianReport.submit();
  $('review').onclick = () => KejianReport.open();
  window.addEventListener('kejian-progress-synced', e => { if (e.detail?.pageId === pageId) restore(); });

  const mounted = KejianReport.mount({
    id: pageId,
    name: '元旦集市的青铜货箱配套练习',
    questions: questions.map(q => ({ id: q.id, brief: q.brief, tag: q.tag, category: q.category || q.tag })),
    noButton: true
  });
  restore();
  mounted.then(restore);
})();
