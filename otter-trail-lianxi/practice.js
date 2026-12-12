(() => {
  'use strict';
  const id='otter-trail-lianxi', title='芦苇荡里的第二条尾巴配套练习';
  const questions=otterQuestions, solved={}, misses={}, report=window.KejianReport;
  const $=key=>document.getElementById(key);
  const box=q=>$('box-'+q.id);
  const math=text=>String(text).replace(/(\d+)\/(\d+|□)/g,
    '<span class="frac"><span>$1</span><i>/</i><span>$2</span></span>');
  function bars(q) {
    if(!q.bars)return '';
    return '<div class="diagram">'+q.bars.map(([a,b],i)=>
      '<div class="caption">'+(i?'乙':'甲')+' · '+a+'/'+b+'</div><div class="track" aria-hidden="true">'+
      Array.from({length:b},(_,j)=>'<i class="'+(j<a?(i?'sun':'wet'):'')+'">'+(j+1)+'</i>').join('')+'</div>'
    ).join('')+'</div><button type="button" class="toggle" aria-expanded="true">收起图，再想想</button>';
  }
  function field([label,type,,choices]) {
    if(type==='num')return '<label class="row part"><span>'+math(label)+'</span><input maxlength="8" inputmode="numeric" autocomplete="off"></label>';
    const opts=Array.isArray(type)?type:type==='tiles'?Array.from({length:10},(_,i)=>i+1):
      type==='sign'?['＜','＝','＞']:choices;
    const style=type==='tiles'?'taps':type==='sign'?'options symbols':opts.some(x=>x.length>10)?'options long':'options';
    return '<div class="part" role="group" aria-label="'+label+'"><div>'+math(label)+
      (type==='tiles'?'<output>0 / 10</output>':'')+'</div><div class="'+style+'">'+opts.map(x=>
        '<button type="button" aria-label="'+x+'" aria-pressed="false">'+math(x)+'</button>').join('')+'</div></div>';
  }
  function value(part,type) {
    if(type==='num') {
      const text=part.querySelector('input').value.trim().normalize('NFKC');
      return /^\d+$/.test(text)?String(Number(text)):'';
    }
    const selected=Array.from(part.querySelectorAll('[aria-pressed=true]'),b=>b.textContent);
    if(!selected.length)return '';
    if(type==='tiles')return selected.length;
    return type==='multi'?selected:selected[0];
  }
  function paint() {
    const n=questions.filter(q=>solved[q.id]).length;
    $('count').textContent='已完成 '+n+' / '+questions.length+(n===questions.length?'　全部做完了！':'');
    $('steps').innerHTML=questions.map((q,i)=>'<a href="#box-'+q.id+'" class="'+(solved[q.id]?'ok':'')+'">'+(i+1)+'</a>').join('');
    const prog=$('snProg');
    if(prog)prog.textContent=n+' / '+questions.length;
  }
  function mark(q) {
    const root=box(q);
    root.classList.add('done');
    let cells=[];
    try {
      cells=JSON.parse(localStorage.getItem('kejian-report-v1:'+id)||'{}').pageExtras?.cells||[];
    } catch {}
    root.querySelectorAll('.part').forEach((part,i)=>{
      const [,type,answer]=q.parts[i];
      if(type==='num'){part.querySelector('input').value=answer;return;}
      const chosen=type==='tiles'?(Array.isArray(cells)&&cells.length===answer?
        cells:Array.from({length:answer},(_,j)=>String(j+1))):[answer].flat();
      part.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(chosen.includes(b.textContent))));
      if(type==='tiles')part.querySelector('output').textContent=answer+' / 10';
    });
    root.querySelectorAll('.part button,.part input').forEach(el=>el.disabled=true);
    root.querySelector('.actions').hidden=true;
    root.querySelector('.actions').style.display='none';
    $('fb-'+q.id).textContent='答对了。'+q.why;
    $('ans-'+q.id).hidden=true;
  }
  function render(q,i) {
    const root=box(q);
    root.className='task';
    root.innerHTML='<h2 class="chap"><span>0'+(i+1)+'</span>'+q.tag+'</h2><p>'+q.stem+'</p>'+bars(q)+
      q.parts.map(field).join('')+
      '<div class="actions"><button type="button" class="submit primary">核对答案</button><button type="button" class="reset">重置本题</button></div>'+
      '<div class="fb" id="fb-'+q.id+'" role="status"></div><details hidden id="ans-'+q.id+'"><summary>一起看解法</summary>'+q.why+'</details>';
    const fb=$('fb-'+q.id), ans=$('ans-'+q.id);
    const parts=Array.from(root.querySelectorAll('.part'));
    if(misses[q.id]>=2)ans.hidden=false;
    root.onclick=e=>{
      const key=e.target.closest('button');
      if(!key)return;
      if(key.matches('.toggle')){
        const diagram=root.querySelector('.diagram');
        diagram.hidden=!diagram.hidden;
        key.setAttribute('aria-expanded',String(!diagram.hidden));
        key.textContent=diagram.hidden?'展开分格图':'收起图，再想想';
        return;
      }
      if(solved[q.id])return;
      if(key.matches('.reset')){render(q,i);return;}
      const part=key.closest('.part');
      if(part){
        const type=q.parts[parts.indexOf(part)][1];
        const many=type==='multi'||type==='tiles';
        const was=key.getAttribute('aria-pressed')==='true';
        if(!many)part.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
        key.setAttribute('aria-pressed',String(!many||!was));
        if(type==='tiles')part.querySelector('output').textContent=(value(part,type)||0)+' / 10';
        fb.textContent='';
        return;
      }
      if(!key.matches('.submit'))return;
      const vals=parts.map((part,k)=>value(part,q.parts[k][1]));
      if(vals.includes('')){fb.textContent='还有空白或无效内容，请选完整或填入数字。';return;}
      const correct=vals.every((v,k)=>JSON.stringify(v)===JSON.stringify(q.parts[k][2]));
      const record=vals.map(x=>Array.isArray(x)?x.join('、'):x).join('；');
      if(correct){
        solved[q.id]=1;
        if(q.parts[0][1]==='tiles'){
          const cells=Array.from(root.querySelectorAll('.taps [aria-pressed=true]'),b=>b.textContent);
          report.updatePageExtras({cells});
        }
        report.pass(q.id,record);
        mark(q);
        paint();
      }else{
        misses[q.id]=(misses[q.id]||0)+1;
        report.miss(q.id,record);
        fb.textContent=q.id==='q1'&&vals[0]==='甲段'?'较长的选对了。再让符号的开口朝着较大的分数。':q.hint;
        if(misses[q.id]>=2){ans.hidden=false;ans.open=true;}
      }
    };
  }
  function restore(){
    report.restorePractice({pageId:id,questions,solved,misses,mark,paint});
    questions.forEach((q,i)=>{
      const root=box(q);
      if(!solved[q.id]&&root.querySelector('.actions').hidden)render(q,i);
      if(!solved[q.id]&&!(misses[q.id]>=2))$('ans-'+q.id).hidden=true;
    });
  }
  $('list').innerHTML=questions.map(q=>'<article id="box-'+q.id+'"></article>').join('');
  questions.forEach(render);
  SiteNav.mount({pageId:id,reportId:id,title,dir:'../index.html',report:true,reading:false,total:questions.length,
    progress:()=>questions.filter(q=>solved[q.id]).length+' / '+questions.length});
  report.mount({id,name:title,noButton:true,questions:questions.map(q=>({id:q.id,brief:q.stem,tag:q.tag}))});
  restore();
  window.addEventListener('kejian-progress-synced',e=>{if(e.detail?.pageId===id)restore();});
})();
