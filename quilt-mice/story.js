'use strict';
(() => {
  const stage = id => document.querySelector('#' + id + ' .stage');
  QuiltStage.mount(stage('hills'), [
    { label:'顶起两座', cue:'两根指头竖起来了。', hills:[0,1] },
    { label:'再顶三座', cue:'五根手指都忙起来了！', hills:[0,1,2,3,4] },
    { label:'落下两座', cue:'两座睡着了，三座还醒着。', hills:[2,3,4] }
  ], -1, {cue:'被子还平平的。', hills:[]});

  QuiltStage.mount(stage('rehearsal'), [
    { label:'进8只兔', cue:'长耳朵先到了。', groups:{ rabbit:8 } },
    { label:'进5只鼠', cue:'把耳朵折一折！', groups:{ rabbit:8, upstairs:5 } },
    { label:'出8只兔', cue:'兔子走了，老鼠还在。', groups:{ upstairs:5 } },
    { label:'出5只鼠', cue:'这下，连小尾巴也不见了。', groups:{} }
  ], 1);

  QuiltStage.mount(stage('endings'), [
    { label:'－5　爬出去', cue:'8 ＋ 5 － 8 － 5 ＝ 0', groups:{} },
    { label:'＋5　钻进来', cue:'8 ＋ 5 － 8 ＋ 5 ＝ 10', groups:{ upstairs:5, downstairs:5 } }
  ], -1, { cue:'兔子刚走，楼上的还在睡。', groups:{ upstairs:5 } });

  const mice = { upstairs:5, downstairs:5 };
  QuiltStage.mount(stage('curtain'), [
    { label:'只动左手', cue:'上排翻身，下排睡得正香。', groups:mice, awake:['upstairs'] },
    { label:'只动右手', cue:'下排翻身，上排没动。', groups:mice, awake:['downstairs'] },
    { label:'一起动', cue:'两排都醒了，谁来答话？', groups:mice, awake:['upstairs','downstairs'] }
  ], -1, {cue:'左手管上排，右手管下排。', groups:mice, awake:[]});

  const titles = [...document.querySelectorAll('.chapter h2')];
  const links = document.querySelectorAll('.chapters a');
  function currentChapter() {
    let active = 0;
    titles.forEach((h, i) => { if (h.getBoundingClientRect().top <= 240) active = i; });
    return active;
  }
  function highlight() {
    const index = currentChapter();
    links.forEach((link, i) => {
      if (index === i) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  window.SiteNav.mount({
    title:'被窝里还有谁？', pageId:'quilt-mice', reading:true, dir:'../index.html',
    progress:() => '第 ' + (currentChapter() + 1) + ' / ' + titles.length + ' 章'
  });
  const font = document.getElementById('fontToggle');
  font.addEventListener('click', () => {
    font.setAttribute('aria-pressed', String(document.body.classList.toggle('large-text')));
    window.dispatchEvent(new Event('scroll'));
  });
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('load', highlight, {passive:true});
  highlight();
})();
