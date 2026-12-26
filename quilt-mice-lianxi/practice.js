'use strict';
(() => {
  const pageId = 'quilt-mice-lianxi';
  const questions = quiltQuestions;
  const report = window.KejianReport;
  const solved = {};
  const misses = {};
  const views = new Map();
  const progress = () => questions.filter(q => solved[q.id]).length + ' / ' + questions.length;

  function paint() {
    const bar = document.getElementById('snProg');
    if (bar) bar.textContent = progress();
  }

  function saveDrafts() {
    const drafts = {};
    for (const [id, view] of views) drafts[id] = view.value;
    report.updatePageExtras({ pageId, drafts });
  }

  function reflect(q) {
    const view = views.get(q.id);
    const done = Boolean(solved[q.id]);
    view.box.classList.toggle('done', done);
    if (done) view.value = q.answer;
    for (const option of view.options) {
      option.setAttribute('aria-pressed', String(view.value === option.textContent));
      option.disabled = done;
    }
    if (view.input) {
      if (view.input.value !== view.value) view.input.value = view.value;
      view.input.disabled = done;
    }
    const count = Number(misses[q.id] || 0);
    view.submit.disabled = done;
    view.submit.textContent = done ? (count ? '已通过 ✓（第 ' + (count+1) + ' 次提交通过）' : '一次通过 ✓') : '提交答案';
    view.explanation.hidden = done || count < 3;
    if (view.explanation.hidden) view.explanation.open = false;
    if (done) view.feedback.textContent = '';
  }

  function restore() {
    let drafts = {};
    try {
      const saved = JSON.parse(localStorage.getItem('kejian-report-v1:' + pageId));
      const source = saved?.pageExtras?.pageId ?? saved?.pageId;
      if (source && source !== pageId) return;
      if (source === pageId) drafts = saved.pageExtras?.drafts || {};
    } catch { /* Storage may be disabled. */ }
    report.restorePractice({ pageId, questions, solved, misses, mark:reflect, paint });
    for (const q of questions) {
      const view = views.get(q.id);
      const draft = drafts[q.id];
      view.value = (q.options ? q.options.includes(draft) : typeof draft === 'string') ? draft : '';
      view.feedback.textContent = misses[q.id] && !solved[q.id] ? '再想一想，改好后重新提交。' : '';
      reflect(q);
    }
    paint();
  }

  function check(q, view) {
    if (solved[q.id]) return;
    const answer = view.value.trim().replace(/[０-９]/g, d => String(d.charCodeAt(0) - 65296));
    if (!answer || (view.input && !/^\d+$/.test(answer))) {
      view.feedback.textContent = view.input ? '先填一个数，再提交。' : '先选一个答案，再提交。';
      return;
    }
    const correct = view.input ? Number(answer) === Number(q.answer) : answer === q.answer;
    if (correct) {
      solved[q.id] = 1;
      report.pass(q.id, answer);
    } else {
      misses[q.id] = (misses[q.id] || 0) + 1;
      report.miss(q.id, answer);
      view.feedback.textContent = '再想一想，改好后重新提交。';
    }
    reflect(q);
    paint();
  }

  questions.forEach((q, i) => {
    const box = document.createElement('article');
    box.id = 'box-' + q.id;
    box.className = 'exercise q-card';
    const field = q.options
      ? `<div class="choices" role="group" aria-labelledby="${q.id}">${q.options.map(option =>
          `<button type="button" aria-pressed="false">${option}</button>`).join('')}</div>`
      : `<label>${q.field}<input type="text" inputmode="numeric" maxlength="5" autocomplete="off">${q.unit}</label>`;
    box.innerHTML = `<h2 id="${q.id}">${i + 1}　${q.brief}</h2>
      <p>${q.prompt}</p>
      ${q.scenes ? '<div class="stage"></div>' : ''}
      <form>
        ${field}
        <div class="controls">
          <button type="submit" class="primary submit">提交答案</button>
        </div>
        <p class="fb" id="fb-${q.id}" role="status"></p>
        <details class="hint-box" id="hint-${q.id}" hidden><summary>卡住了？点开看思路提示</summary><p>${q.hint}</p></details>
      </form>`;
    document.getElementById('questions').appendChild(box);
    const view = {
      box, value:'', options:box.querySelectorAll('.choices button'), input:box.querySelector('input'),
      submit:box.querySelector('.submit'),
      feedback:box.querySelector('.fb'), explanation:box.querySelector('details')
    };
    views.set(q.id, view);
    if (q.scenes) QuiltStage.mount(box.querySelector('.stage'), q.scenes, q.prelude ? -1 : 0, q.prelude);

    function change(value) {
      if (solved[q.id]) return;
      view.value = value;
      view.feedback.textContent = '';
      reflect(q);
      saveDrafts();
    }
    for (const button of view.options) button.addEventListener('click', () => change(button.textContent));
    view.input?.addEventListener('input', () => change(view.input.value));
    box.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      check(q, view);
    });
  });

  window.SiteNav.mount({
    title:'被窝里还有谁？ · 练习', pageId, reportId:pageId, report:true, reading:false, total:questions.length,
    progress, dir:'../index.html'
  });
  window.addEventListener('kejian-progress-synced', event => {
    if (event.detail?.pageId === pageId) restore();
  });
  document.getElementById('submitBtn')?.addEventListener('click', () => report.submit());
  document.getElementById('reviewBtn')?.addEventListener('click', () => report.open());
  const ready = report.mount({ id:pageId, name:'被窝里还有谁？配套练习', questions, noButton:true });
  restore();
  Promise.resolve(ready).then(restore);
})();
