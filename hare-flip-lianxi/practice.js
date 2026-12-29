'use strict';
(() => {
  const pageId='hare-flip-lianxi', questions=HareQuestions;
  const solved={},misses={},drafts={};
  const $=id=>document.getElementById(id);
  const range=n=>Array.from({length:n},(_,i)=>i);
  function diagram(id) {
    let picture='',alt='',height=90;
    if (id==='q2') {
      alt='上面是十二张小画，下面是六个待装的信封，其中三个有红色邮票。';
      const pictures=range(12).map(i=>
        `<g transform="translate(${4+i*28} 5)"><rect width="23" height="30" rx="2" fill="#fff9eb" stroke="#917551"/><path d="M2 26L12 11L21 26Z" fill="#417069"/><circle cx="6" cy="8" r="3" fill="#eeae41"/></g>`
      ).join('');
      const envelopes=range(6).map(i=>
        `<g transform="translate(${5+i*56} 50)"><rect width="49" height="33" rx="4" fill="#fffdf4" stroke="#365b67"/><path d="M0 2L24.5 21L49 2" stroke="#365b67" fill="none"/>${i<3?'<rect x="35" y="4" width="10" height="12" fill="#af402a"/>':''}</g>`
      ).join('');
      picture=pictures+envelopes;
    } else if(id==='q4') {
      height=116;
      alt='上面有两排共二十张空白小画纸，下面是四个一样大的空框，第一个框标着橙色与四分之一。';
      const cards=range(20).map(i=>{
        const col=i%10, row=Math.floor(i/10);
        return `<rect x="${22+col*30}" y="${6+row*22}" width="22" height="16" rx="2" fill="#fffdf7" stroke="#7d959e"/>`;
      }).join('');
      const boxes=range(4).map(i=>
        `<g transform="translate(${8+82*i} 62)"><rect width="74" height="44" rx="7" stroke="#31596b" stroke-width="1.4" fill="${i===0?'#f6bd6f':'#d7ecee'}"/>`+
        `<text x="37" y="27" text-anchor="middle" font-size="13" font-weight="700" fill="${i===0?'#6e2c14':'#31596b'}">${i===0?'1/4（？）':'1/4'}</text></g>`
      ).join('');
      picture=cards+boxes;
    } else return '';
    return `<div class="sketch"><svg viewBox="0 0 340 ${height}" role="img" aria-label="${alt}">${picture}</svg></div>`;
  }
  function entry(q) {
    if(q.kind==='number') return `<label><input aria-label="${q.title}的答案" type="text" inputmode="numeric" maxlength="8" autocomplete="off">${q.unit}</label>`;
    const pairs=q.kind==='pairs';
    const buttons=(pairs?range(10):q.options).map((value,i)=>{
      const name=pairs?`aria-label="第${i%5+1}列${i<5?'上':'下'}方的脚印"`:'';
      const print='<svg aria-hidden="true" viewBox="0 0 48 40"><ellipse cx="24" cy="20" rx="17" ry="8" fill="currentColor" transform="rotate(-14 24 20)"/></svg>';
      return `<button type="button" aria-pressed="false" data-item="${i}" ${name}>${pairs?print:value}</button>`;
    });
    const cls=pairs?'pairs':(q.kind==='multiple'?'choices is-multi':'choices');
    return `<div class="${cls}">${buttons.join('')}</div>`;
  }
  function progress(){
    const status=questions.filter(q=>solved[q.id]).length+' / '+questions.length+' 题';
    if($('snProg')) $('snProg').textContent=status;
    return status;
  }
  function save(){
    KejianReport.updatePageExtras({pageId,drafts:{...drafts}});
  }
  function feedback(q){
    const id=q.id, box=$('box-'+id), count=Number(misses[id]||0),done=!!solved[id];
    box.classList.toggle('done',done);
    box.querySelectorAll('button,input').forEach(el=>{el.disabled=done});
    const tip=box.querySelector('details');
    tip.hidden=done || count<3;
    tip.open=false;
    $('fb-'+id).textContent=done?(count?`已通过 ✓（第 ${count+1} 次提交通过）`:'一次通过 ✓'):(count?'再想想，可以修改后重新提交。':'');
  }
  function paint(q){
    const box=$('box-'+q.id), value=drafts[q.id]||'';
    const input=box.querySelector('input');
    if(input) input.value=value;
    else box.querySelectorAll('[data-item]').forEach(el=>{
      el.setAttribute('aria-pressed',value.split(',').includes(el.getAttribute('data-item')));
    });
  }
  function grade(q){
    if(solved[q.id])return;
    const value=String(drafts[q.id]||'').replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).trim();
    const num=q.kind==='number';
    if(!value || (num && !/^\d+$/.test(value))){
      $('fb-'+q.id).textContent=num?'先填一个非负整数，单位已经写好啦。':'先点出你的选择，再提交。';
      return;
    }
    const picks=value.split(',');
    let answer=value;
    if(q.kind==='pairs')answer=picks.map(n=>'第'+(n%5+1)+'列'+(Number(n)<5?'上':'下')).join('、');
    if(q.options)answer=picks.map(i=>q.options[i]).join(' ');
    let correct=(num?Number(value):value)===q.answer;
    if(q.kind==='pairs'){
      const selected=new Set(picks.map(Number));
      const pairs=range(5).filter(col=>selected.has(col)&&selected.has(col+5));
      correct=pairs.length===q.answer && selected.size===2*q.answer;
    }
    if(correct){
      KejianReport.pass(q.id,answer);
      solved[q.id]=1;
    }else{
      KejianReport.miss(q.id,answer);
      misses[q.id]=Number(misses[q.id]||0)+1;
    }
    save();feedback(q);progress();
  }
  questions.forEach((q,i)=>{
    const form=document.createElement('form');
    const isMulti=q.kind==='multiple';
    form.className='q-card';form.id='box-'+q.id;form.setAttribute('aria-labelledby','title-'+q.id);
    form.innerHTML=`<h2 id="title-${q.id}">${i+1}　${q.title}${isMulti?'<span class="multi-badge">多选</span>':''}</h2>
      <p class="question">${q.brief}</p>${isMulti?'<p class="multi-tip">提示：点选所有正确的算式，再点“提交答案”。</p>':''}${diagram(q.id)}${entry(q)}
      <button class="submit primary" type="submit">提交答案</button>
      <p id="fb-${q.id}" class="fb" role="status"></p>
      <details hidden><summary>卡住了？点开看思路提示</summary><p>${q.hint}</p><p>${q.explain}</p></details>`;
    form.onsubmit=e=>{e.preventDefault();grade(q)};
    form.oninput=e=>{
      if(!solved[q.id]){drafts[q.id]=e.target.value;save()}
    };
    form.addEventListener('click',e=>{
      const item=e.target.closest('[data-item]');
      if(!item||solved[q.id])return;
      const chosen=item.getAttribute('data-item');
      const active=new Set((drafts[q.id]||'').split(',').filter(Boolean));
      if(active.has(chosen))active.delete(chosen);
      else{if(q.kind==='single')active.clear();active.add(chosen)}
      drafts[q.id]=Array.from(active).sort().join(',');
      paint(q);save();
    });
    $('questions').appendChild(form);
  });
  function restore(){
    let extras;
    try{extras=JSON.parse(localStorage.getItem('kejian-report-v1:'+pageId))?.pageExtras}catch(e){}
    questions.forEach(q=>{
      const d=extras?.pageId===pageId?extras.drafts?.[q.id]:'';
      drafts[q.id]=typeof d==='string'?d:'';
    });
    KejianReport.restorePractice({pageId,questions,solved,misses,mark:feedback,paint:progress});
    questions.forEach(q=>{paint(q);feedback(q)});
  }
  SiteNav.mount({title:'等我穿好另一只袜子配套练习',pageId,reportId:pageId,report:true,reading:false,total:questions.length,progress,dir:'../index.html'});
  $('snMap').textContent='选题';
  $('handIn').onclick=()=>KejianReport.submit();
  $('review').onclick=()=>KejianReport.open();
  window.addEventListener('kejian-progress-synced',e=>{if(e.detail?.pageId===pageId)restore()});
  const mounted=KejianReport.mount({
    id:pageId,
    name:'等我穿好另一只袜子配套练习',
    questions:questions.map(q=>({id:q.id,brief:q.brief,tag:q.tag,category:q.category||q.tag})),
    noButton:true
  });
  restore();
  mounted.then(restore);
})();
