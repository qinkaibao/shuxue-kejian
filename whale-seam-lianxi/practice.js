'use strict';
(() => {
  const pageId='whale-seam-lianxi', questions=WhaleQuestions;
  const solved={},misses={},drafts={};
  const $=id=>document.getElementById(id);
  const range=n=>Array.from({length:n},(_,i)=>i);
  const shell='<svg aria-hidden="true" viewBox="0 0 48 48"><path d="M18 38L7 21Q3 12 14 12Q16 6 24 9Q32 6 34 12Q45 12 41 21L30 38Q24 42 18 38Z" fill="#f6d0b7" stroke="#a35a3e" stroke-width="1.6"/><path fill="none" stroke="#bb7350" stroke-width="1.6" d="M14 12L21 34M24 9V34M34 12L27 34M17 35Q24 32 31 35"/></svg>';
  const label=(x,y,s,size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="#143754">${s}</text>`;
  function diagram(id){
    let picture='',h,alt;
    if(id==='q2'){
      h=84;alt='从左往右有两面月亮旗、三面金鱼旗、两面白旗。';
      picture='<path d="M6 10H334" stroke="#93502f" stroke-width="3"/>'+range(7).map(i=>
        `<g transform="translate(${13+i*46} 10)">
          <path d="M0 0H37V60L18.5 50L0 60Z" stroke="#395b68" fill="${i<2?'#234873':i<5?'#047776':'#fffefa'}"/>`+
        (i<2?'<path d="M21 9A13 13 0 1 0 30 29A13 13 0 0 1 21 9" fill="#ffe5a2"/>':
        i<5?'<path d="M4 14L12 21Q24 10 33 24Q24 38 12 27L4 34Z" fill="#ffc773"/><circle cx="26" cy="22" r="2" fill="#143754"/>':'')+'</g>').join('');
    }else if(id==='q3'){
      h=105;alt='尺子从零到八厘米，每厘米有十小格，蓝纸从零开始。';
      picture=label(155,19,'76 毫米')+
        '<path d="M22 26H303.2V45H22Z" fill="#107683"/><rect x="10" y="49" width="320" height="53" rx="5" fill="#ffe7ab"/>'+
        range(81).map(i=>`<path d="M${22+i*3.7} 49v${i%10?(i%5?9:15):23}" stroke="#173956"/>`+
        (i%10?'':label(22+i*3.7,91,i/10))).join('');
    }else if(id==='q4'){
      h=112;alt='两根线从同一点对齐，虚线标出一扇窗需要的长度。';
      picture=[92,68].map((n,i)=>`<path d="M18 ${22+i*39}h${n*2.5}" stroke="#d28a23" stroke-width="9" stroke-linecap="round"/>`+
        label(289,27+i*39,n+' 毫米')).join('')+
        '<path d="M218 5V83" stroke="#a64427" stroke-width="2" stroke-dasharray="4 3"/>'+label(218,102,'80 毫米');
    }else return '';
    return `<div class="sketch"><svg viewBox="0 0 340 ${h}" role="img" aria-label="${alt}">${picture}</svg></div>`;
  }
  function entry(q){
    if(q.kind==='number') return `<label><input aria-label="${q.title}的答案" type="text" inputmode="numeric" maxlength="8" autocomplete="off">${q.unit}</label>`;
    const shells=q.kind==='shells';
    const cls=shells?'shells':(q.kind==='multiple'?'choices is-multi':'choices');
    return `<div class="${cls}">`+(shells?range(10):q.options).map((value,i)=>
      `<button type="button" aria-pressed="false" data-item="${i}" ${shells?'aria-label="第'+(i+1)+'枚贝壳"':''}>${shells?shell:value}</button>`).join('')+'</div>';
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
    if(q.kind==='shells')answer='点了'+picks.length+'枚（第'+picks.map(n=>Number(n)+1).join('、')+'枚）';
    if(q.options)answer=picks.map(i=>q.options[i]).join(' ');
    const correct=(q.kind==='shells'?picks.length:num?Number(value):value)===q.answer;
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
      <p class="question">${q.brief}</p>${isMulti?'<p class="multi-tip">提示：把说得对的选项全部点亮，再点“提交答案”。</p>':''}${diagram(q.id)}${entry(q)}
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
  SiteNav.mount({title:'小鲸游不过那条白线配套练习',pageId,reportId:pageId,report:true,reading:false,total:questions.length,progress,dir:'../index.html'});
  $('snMap').textContent='选题';
  $('handIn').onclick=()=>KejianReport.submit();
  $('review').onclick=()=>KejianReport.open();
  window.addEventListener('kejian-progress-synced',e=>{if(e.detail?.pageId===pageId)restore()});
  const mounted=KejianReport.mount({
    id:pageId,
    name:'小鲸游不过那条白线配套练习',
    questions:questions.map(q=>({id:q.id,brief:q.brief,tag:q.tag,category:q.category||q.tag})),
    noButton:true
  });
  restore();
  mounted.then(restore);
})();
