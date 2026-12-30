'use strict';
(() => {
  const pageId = 'puppet-hall-lianxi';
  const questions = PuppetHallQuestions;
  const solved = {}, misses = {}, drafts = {};
  const $ = id => document.getElementById(id);
  const range = n => Array.from({length: n}, (_, i) => i);

  function diagram(id) {
    let art = '', h = 110, alt = '';
    if (id === 'q1') {
      h = 104;
      alt = '楼下 315 个座位，楼上 8 排每排 32 个座位。';
      art = '<rect x="14" y="12" width="146" height="58" rx="10" fill="#e6f1f4" stroke="#4f7f91" stroke-width="1.4"/>'
        + '<text x="87" y="36" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0b5f6c">楼下座位</text>'
        + '<text x="87" y="57" text-anchor="middle" font-size="15" font-weight="800" fill="#1d3549">315 个</text>'
        + '<text x="180" y="47" text-anchor="middle" font-size="20" font-weight="800" fill="#9a3b22">＋</text>'
        + '<rect x="200" y="12" width="146" height="58" rx="10" fill="#fff2d6" stroke="#c78322" stroke-width="1.4"/>'
        + '<text x="273" y="36" text-anchor="middle" font-size="13.5" font-weight="700" fill="#8c321b">楼上座位</text>'
        + '<text x="273" y="57" text-anchor="middle" font-size="14" font-weight="800" fill="#1d3549">8 排 × 32 个</text>'
        + '<text x="180" y="92" text-anchor="middle" font-size="12.5" font-weight="600" fill="#574a3a">提示：先算楼上一共多少个，再和楼下相加</text>';
    } else if (id === 'q3') {
      h = 102;
      alt = '画笔占 1 段标着问号，彩笔占 5 段共 30 支。';
      const segs = range(5).map(i =>
        `<rect x="${76 + i * 50}" y="52" width="50" height="20" fill="#ffe099" stroke="#b9721b" stroke-width="1.4"/>`
      ).join('');
      art = '<text x="40" y="31" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1d3549">画笔</text>'
        + '<rect x="76" y="16" width="50" height="20" fill="#dceef2" stroke="#45788c" stroke-width="1.4"/>'
        + '<text x="101" y="31" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0b5f6c">？支</text>'
        + '<text x="40" y="67" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1d3549">彩笔</text>'
        + segs
        + '<text x="201" y="92" text-anchor="middle" font-size="13" font-weight="700" fill="#8c321b">共 5 段，一共 30 支</text>';
    } else if (id === 'q7') {
      h = 104;
      alt = '全程平均分成 10 格，经过 1 分钟乐乐从左边走了 3 格，笑笑从右边走了 2 格。';
      const x0 = 26, step = 30.8;
      let ticks = '';
      for (let i = 0; i <= 10; i++) {
        const tx = x0 + i * step;
        ticks += `<line x1="${tx}" y1="42" x2="${tx}" y2="66" stroke="#1d3549" stroke-width="${i === 0 || i === 10 ? 2 : 1.2}"/>`;
      }
      const lx = x0 + 3 * step, xx = x0 + 8 * step;
      art = `<rect x="${x0}" y="46" width="${step * 10}" height="16" rx="4" fill="#f3eee3" stroke="#b9ab94"/>`
        + `<rect x="${x0}" y="46" width="${step * 3}" height="16" rx="3" fill="#e88a6b"/>`
        + `<rect x="${xx}" y="46" width="${step * 2}" height="16" rx="3" fill="#5da7c2"/>`
        + ticks
        + `<circle cx="${lx}" cy="32" r="6" fill="#9a3b22"/><text x="${lx}" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3b22">乐乐(3/10)</text>`
        + `<circle cx="${xx}" cy="32" r="6" fill="#0b5f6c"/><text x="${xx}" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#0b5f6c">笑笑(2/10)</text>`
        + `<text x="${x0 + 10}" y="86" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3b22">乐乐家</text>`
        + `<text x="${x0 + step * 10 - 10}" y="86" text-anchor="middle" font-size="12" font-weight="700" fill="#0b5f6c">笑笑家</text>`;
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
    title: '星光木偶剧场的迎新夜配套练习',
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
    name: '星光木偶剧场的迎新夜配套练习',
    questions: questions.map(q => ({ id: q.id, brief: q.brief, tag: q.tag, category: q.category || q.tag })),
    noButton: true
  });
  restore();
  mounted.then(restore);
})();
