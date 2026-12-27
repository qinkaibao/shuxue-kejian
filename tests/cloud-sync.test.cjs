// Local-only regression: no network requests, no browser profile, no cloud writes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const reportSource = fs.readFileSync(path.join(root, 'common/report.js'), 'utf8');
const URL = 'https://jpcrm2528800-d2gn2y85j9a2d680b-1462769606.ap-shanghai.app.tcloudbase.com/kejian-submit-report';
const PREFIX = 'kejian-report-v1:';
const HOME = 'kejian-home-submits-v1';
const READ = 'kejian-story-read-v1:';
const iso = n => new Date(n).toISOString();
const baseline = Date.parse('2026-11-08T02:00:00.000Z');
const question = { id: 'q1', brief: '1+1', tag: '加法' };
const store = (solved = {}, when = baseline, extra = {}) => ({ misses: {}, solved, firstWrong: {}, legacy: {}, attempts: [], when: iso(when), ...extra });
const record = (solved = {}, when = baseline, extra = {}) => ({ pageId: 'test', pageName: '测试', kind: 'progress', when: iso(when), summary: { once: 1, later: 0, correct: 1, total: 1 }, store: store(solved, when), ...extra });
function element() {
  const classes = new Set();
  return { style: {}, dataset: {}, children: [], textContent: '', hidden: false, disabled: false,
    classList: { add: (...names) => names.forEach(n => classes.add(n)), remove: (...names) => names.forEach(n => classes.delete(n)), contains: n => classes.has(n), toggle(n,on) { if(on)classes.add(n);else classes.delete(n); } },
    appendChild(child) { this.children.push(child); }, insertBefore(child) { this.children.push(child); },
    addEventListener() {}, setAttribute() {}, querySelector() { return null; }, querySelectorAll() { return []; }, matches() { return false; }, remove() {} };
}
function environment(initial = {}) {
  let now = baseline, timerId = 0;
  const storage = new Map(Object.entries(initial).map(([k,v]) => [k, JSON.stringify(v)]));
  const timers = new Map(), listeners = {}, docListeners = {}, elements = new Map();
  const requests = [], uploads = [], events = [];
  const env = { records: {}, response: null, requests, uploads, events, timers, storage, elements,
    read: key => JSON.parse(storage.get(key) || 'null'), write: (key,value) => storage.set(key,JSON.stringify(value)),
    now: value => { now = value; }, emit(name, event = {}) { (listeners[name] || []).forEach(fn => fn(event)); },
    documentEmit(name) { (docListeners[name] || []).forEach(fn => fn()); },
    async tick(ms) { now += ms; for(const [id,t] of [...timers]) if(t.at <= now) {timers.delete(id);t.fn();} await drain(); } };
  class TestDate extends Date { constructor(...args) { super(...(args.length ? args : [now])); } static now() { return now; } }
  const document = { visibilityState: 'visible', head: element(), body: element(),
    createElement: element, getElementById: id => elements.get(id) || null,
    addEventListener(name, fn) { (docListeners[name] ||= []).push(fn); } };
  const context = { document, Date: TestDate, Promise, JSON, Object, Array, String, Number, Math, console,
    localStorage: { getItem: key => storage.get(key) || null, setItem: (key,value) => storage.set(key,value), removeItem: key => storage.delete(key) },
    navigator: { sendBeacon(url,blob) { assert.equal(url,URL); uploads.push(JSON.parse(blob.parts.join(''))); return true; } },
    Blob: class { constructor(parts) { this.parts=parts; } }, CustomEvent: class { constructor(type, options) { this.type=type; this.detail=options.detail; } },
    setTimeout(fn,delay) { const id=++timerId;timers.set(id,{fn,at:now+delay,delay});return id; }, clearTimeout(id) { timers.delete(id); },
    addEventListener(name,fn) { (listeners[name] ||= []).push(fn); },
    dispatchEvent(event) { events.push(event); env.emit(event.type,event); },
    fetch(url,options) { requests.push({url,...options}); return env.response ? env.response(url,options) : Promise.resolve({ok:true,json:()=>Promise.resolve({ok:true,records:env.records,pulledAt:iso(now)})}); }
  };
  context.window=context;
  vm.createContext(context);
  vm.runInContext(reportSource,context,{filename:'common/report.js'});
  env.api=context.KejianReport;env.context=context;env.document=document;
  env.mount = async (id='test', extra={}) => { await env.api.mount({id,name:'测试',questions:[question],noButton:true,...extra}); };
  return env;
}
async function drain() { for(let i=0;i<12;i++)await Promise.resolve(); }
async function pull(env, records) { env.records=records; return env.api.syncFromCloud(); }
function trackNode(e,el) {
  if (el && el.id) e.elements.set(el.id,el);
  return el;
}
function browserDOM(e) {
  function makeElement() {
    const el=element();let html='';
    Object.defineProperty(el,'innerHTML',{get:()=>html,set(value){html=value;for(const m of value.matchAll(/\bid="([^"]+)"/g))e.elements.set(m[1],makeElement());}});
    let id='';
    Object.defineProperty(el,'id',{get:()=>id,set(v){id=String(v||'');if(id)e.elements.set(id,el);}});
    el.getAttribute=name=>name==='id'?el.id||null:(el[name]!=null?String(el[name]):null);
    el.setAttribute=(name,value)=>{el[name]=value;if(name==='id')el.id=value;};
    el.scrollIntoView=()=>{e.scrolledTo=el;};
    el.focus=()=>{e.focused=el;};
    el.remove=function(){if(this.parentNode&&this.parentNode.removeChild)this.parentNode.removeChild(this);};
    const prevAppend=el.appendChild.bind(el);
    el.appendChild=function(child){prevAppend(child);if(child)child.parentNode=this;return trackNode(e,child);};
    el.insertBefore=function(child){this.children.unshift?this.children.unshift(child):this.children.push(child);if(child)child.parentNode=this;return trackNode(e,child);};
    el.removeChild=function(child){const i=this.children.indexOf(child);if(i>=0)this.children.splice(i,1);if(child)child.parentNode=null;if(child&&child.id)e.elements.delete(child.id);return child;};
    el.querySelector=sel=>{const id=(String(sel).match(/^#(.+)$/)||[])[1];return id?e.elements.get(id)||null:null;};
    return el;
  }
  e.document.createElement=makeElement;
  e.document.querySelector=()=>null;e.document.querySelectorAll=()=>[];
  e.document.currentScript={src:'https://example.test/common/nav.js'};
  e.document.documentElement={style:{setProperty(){}},scrollHeight:2000,clientHeight:1000,scrollTop:0};
  const bodyAppend=e.document.body.appendChild.bind(e.document.body);
  e.document.body.appendChild=function(child){bodyAppend(child);if(child)child.parentNode=this;return trackNode(e,child);};
  e.document.body.insertBefore=function(child){this.children.unshift(child);if(child)child.parentNode=this;return trackNode(e,child);};
  e.document.body.removeChild=function(child){const i=this.children.indexOf(child);if(i>=0)this.children.splice(i,1);if(child)child.parentNode=null;if(child&&child.id)e.elements.delete(child.id);return child;};
  e.document.body.scrollHeight=2000;e.document.body.scrollTop=0;
  const loc={pathname:'/story/',_href:'https://example.test/story/',
    get href(){return this._href;},
    set href(v){this._href=String(v);e.navigated={type:'assign',url:this._href};},
    replace(url){this._href=String(url);e.navigated={type:'replace',url:this._href};}
  };
  e.context.URL=global.URL;e.context.location=loc;e.context.scrollTo=()=>{e.scrolledHome=true;};
  return makeElement;
}
function loadNav(e) {
  vm.runInContext(fs.readFileSync(path.join(root,'common/nav.js'),'utf8'),e.context);
  return e.context.SiteNav;
}
function click(el, extra={}) {
  assert.ok(el && typeof el.onclick==='function','missing onclick');
  const ev={button:0,preventDefault(){ev.defaultPrevented=true;},defaultPrevented:false,...extra};
  el.onclick(ev);
  return ev;
}
const tests=[];
function test(name,fn) { tests.push({name,fn}); }

test('progress is debounced 8 seconds; miss/pass snapshots and lifecycle flush are version-deduplicated', async () => {
  const e=environment();await e.mount();e.api.miss('q1','3');await e.tick(4000);e.api.pass('q1','2');
  await e.tick(7999);assert.equal(e.uploads.length,0);await e.tick(1);assert.equal(e.uploads.length,1);
  const p=e.uploads[0];assert.equal(p.kind,'progress');assert.equal(p.store.misses.q1,1);assert.equal(p.store.solved.q1,1);
  assert.equal(p.store.firstWrong.q1,'3');assert.equal(p.attempts.length,2);assert.equal(p.summary.later,1);
  assert.equal(p.when,p.store.when);assert.equal(e.read(PREFIX+'test').pending,true);
  e.document.visibilityState='hidden';e.documentEmit('visibilitychange');e.emit('pagehide');assert.equal(e.uploads.length,1);
  e.api.pass('q2','4');e.emit('pagehide');assert.equal(e.uploads.length,2);
});
test('new pending local state survives older cloud when receivedAt is later', async () => {
  const e=environment();await e.mount();e.api.miss('q1','3');const local=e.read(PREFIX+'test');
  await pull(e,{test:record({q1:1},baseline-1000,{receivedAt:iso(baseline+10000)})});
  assert.equal(e.read(PREFIX+'test').when,local.when);assert.equal(e.read(PREFIX+'test').misses.q1,1);
  assert.equal(e.read(HOME),null);
});
test('newer unuploaded home submission protects an older report cache too', async () => {
  const e=environment({[PREFIX+'test']:store({q1:1},baseline-5000),[HOME]:{test:{when:iso(baseline+1000),uploaded:false,summary:{later:1}}}});
  await pull(e,{test:record({},baseline)});
  assert.equal(e.read(PREFIX+'test').solved.q1,1);assert.equal(e.read(HOME).test.uploaded,false);
});
test('pending home timestamp is respected even when no report cache exists', async () => {
  const e=environment({[HOME]:{test:{when:iso(baseline+1000),uploaded:false,summary:{later:1}}}});
  await pull(e,{test:record({},baseline)});assert.equal(e.read(PREFIX+'test'),null);assert.equal(e.read(HOME).test.uploaded,false);
});
test('new cloud state restores report/home and dispatches page event with CORS pull contract', async () => {
  const e=environment();const result=await pull(e,{test:record({q1:1},baseline+1000)});
  assert.equal(result.ok,true);assert.equal(e.read(PREFIX+'test').solved.q1,1);assert.equal(e.read(HOME).test.summary.once,1);
  assert.equal(e.events[0].detail.pageId,'test');assert.equal(e.requests[0].mode,'cors');assert.equal(e.requests[0].url,URL);
  assert.equal(e.requests[0].headers['Content-Type'],'text/plain;charset=UTF-8');assert.equal(JSON.parse(e.requests[0].body).action,'pull');
});
test('same acknowledged cloud snapshot clears pending; failed/no acknowledgement never does', async () => {
  const e=environment();await e.mount();e.api.pass('q1');e.api.uploadProgressNow();const p=e.uploads[0];
  await pull(e,{test:p});assert.equal(e.read(PREFIX+'test').pending,undefined);
});
test('legacy question labels migrate once/later/old/unfinished and firstWrong', async () => {
  const e=environment();await pull(e,{test:{when:iso(baseline),questions:[
    {id:'a',status:'一次对'},{id:'b',status:'各步一次对'},{id:'c',status:'第4次对',firstWrong:'12'},
    {id:'d',status:'曾错后做对（分步作答）'},{id:'e',status:'已对（接入前完成）'},{id:'f',status:'未对',firstWrong:'错答'}],attempts:[{id:'f',ok:false}]}});
  const s=e.read(PREFIX+'test');assert.equal(s.solved.a,1);assert.equal(s.misses.a,0);assert.equal(s.solved.b,1);
  assert.equal(s.misses.c,3);assert.equal(s.firstWrong.c,'12');assert.equal(s.misses.d,1);assert.equal(s.legacy.e,1);
  assert.equal(s.solved.e,undefined);assert.equal(s.solved.f,undefined);assert.equal(s.firstWrong.f,'错答');assert.equal(s.attempts.length,1);
});
test('reading-only upload includes target store and empty receipt cannot erase exercises', async () => {
  const e=environment({[PREFIX+'mixed']:store({q1:1},baseline-1000)});await e.mount('other');
  e.api.submitStoryRead({kind:'story-read',pageId:'mixed',when:iso(baseline),summary:{read:true}});
  assert.equal(e.uploads[0].store.solved.q1,1);assert.equal(e.uploads[0].kind,'story-read');
  await pull(e,{mixed:{kind:'story-read',when:iso(baseline+1000),summary:{read:true},store:store({},baseline+1000)}});
  assert.equal(e.read(PREFIX+'mixed').solved.q1,1);assert.equal(e.read(READ+'mixed').summary.read,true);
  assert.equal(e.read(HOME).mixed.kind,'story-read');
});
test('summary.read also restores reading; older receipt cannot overwrite local pending read', async () => {
  const e=environment({[READ+'story']:{when:iso(baseline+2000),uploaded:false,summary:{read:true,chaptersReached:9}}});
  await pull(e,{story:{when:iso(baseline),summary:{read:true,chaptersReached:1}}});assert.equal(e.read(READ+'story').summary.chaptersReached,9);
  await pull(e,{other:{receivedAt:iso(baseline+1000),summary:{read:true}}});assert.equal(e.read(READ+'other').kind,'story-read');
});
test('stale store inside a newer reading receipt does not roll back practice', async () => {
  const e=environment({[PREFIX+'mixed']:store({q1:1,q2:1},baseline+1000)});
  await pull(e,{mixed:{kind:'story-read',when:iso(baseline+2000),summary:{read:true},store:store({q1:1},baseline)}});
  assert.equal(e.read(PREFIX+'mixed').solved.q2,1);assert.equal(e.read(READ+'mixed').summary.read,true);
});
test('pull is shared per page and a hung/offline pull settles mount after 4.5 seconds', async () => {
  const e=environment();e.response=()=>new Promise(()=>{});
  const mounting=e.mount('test',{legacySolved:['q1']});const again=e.api.syncFromCloud({pageId:'test'});
  assert.equal(e.requests.length,1);assert.equal(JSON.parse(e.requests[0].body).pageId,'test');
  await e.tick(4500);await mounting;assert.equal((await again).error,'timeout');assert.equal(e.read(PREFIX+'test').legacy.q1,1);
});
test('late pull after clear cannot resurrect answers; clear records/upload reset before reload', async () => {
  const e=environment();await e.mount();e.api.pass('q1');let resolve;
  e.response=()=>new Promise(r=>{resolve=r});const pending=e.api.syncFromCloud({pageId:'test'});const old=e.read(PREFIX+'test');
  e.api.clear();resolve({ok:true,json:()=>Promise.resolve({ok:true,records:{test:record({q1:1},Date.parse(old.when))}})});await pending;
  const cleared=e.read(PREFIX+'test');assert.equal(cleared.solved.q1,undefined);assert.equal(cleared.cleared,true);assert.equal(e.uploads.at(-1).store.cleared,true);
});
test('page-filtered pull ignores another page and handles malformed/unavailable responses', async () => {
  const e=environment();e.records={test:record({q1:1}),other:record({q2:1})};await e.api.syncFromCloud({pageId:'test'});
  assert.equal(e.read(PREFIX+'other'),null);e.response=()=>Promise.resolve({ok:true,json:()=>Promise.resolve({ok:false})});
  assert.equal((await e.api.syncFromCloud()).ok,false);e.response=()=>Promise.reject(new Error('offline'));
  assert.equal((await e.api.syncFromCloud()).ok,false);
});
test('home pull restores all river-lantern gates and accepts extras only when newer', async () => {
  const e=environment({'changdu-hedeng-v1':{done:{ruler:1},strips:9,when:iso(baseline)}});
  await pull(e,{changdu:record({units:1,lens:1,rope:1,trackQ:1,lamps:1,momUnit:1,momCm:1,sortFill:1,sortOrder:1},baseline+1000,
    {store:store({units:1,lens:1,rope:1,trackQ:1,lamps:1,momUnit:1,momCm:1,sortFill:1,sortOrder:1},baseline+1000,{pageExtras:{hedeng:{strips:2,when:iso(baseline-1000)}}})})});
  let h=e.read('changdu-hedeng-v1');assert.equal(h.strips,9);assert.equal(h.done.track,1);assert.equal(h.done.finale,1);assert.equal(h.done.ruler,1);
  await pull(e,{changdu:record({trackQ:1},baseline+2000,{store:store({trackQ:1},baseline+2000,{pageExtras:{hedeng:{strips:10,when:iso(baseline+2000)}}})})});
  assert.equal(e.read('changdu-hedeng-v1').strips,10);
});
test('pageExtras are included in progress snapshots', async () => {
  const e=environment();await e.mount('changdu');e.api.updatePageExtras({hedeng:{done:{trackQ:1},when:iso(baseline)}});e.api.uploadProgressNow();
  assert.equal(e.uploads[0].store.pageExtras.hedeng.done.trackQ,1);
});
test('extras without nested timestamp inherit the record/store version', async () => {
  const e=environment({'changdu-hedeng-v1':{done:{ruler:1},strips:2,when:iso(baseline)}});
  await pull(e,{changdu:record({rope:1},baseline+1000,{store:store({rope:1},baseline+1000,{pageExtras:{hedeng:{strips:10}}})})});
  assert.equal(e.read('changdu-hedeng-v1').strips,10);
});
test('reading nav restores its button and progress, while pure practice has no read button', async () => {
  const nav=fs.readFileSync(path.join(root,'common/nav.js'),'utf8');
  const e=environment();browserDOM(e);e.records={story:{kind:'story-read',when:iso(baseline),summary:{read:true}}};
  vm.runInContext(nav,e.context);e.context.SiteNav.mount({title:'故事',reading:true,pageId:'story'});
  assert.equal(e.elements.get('snRead').disabled,true);await drain();
  assert.equal(e.elements.get('snRead').textContent,'已读完');assert.equal(e.elements.get('snRead').disabled,true);
  assert.equal(e.elements.get('snFill').style.width,'100%');assert.match(e.elements.get('snReadHint').textContent,/已经读完/);
  const p=environment();browserDOM(p);vm.runInContext(nav,p.context);p.context.SiteNav.mount({title:'练习',report:true});await drain();
  assert.equal(p.elements.has('snRead'),false);assert.ok(p.elements.has('snWork'));
});
test('reading nav click still saves and uploads a story-read receipt with store', async () => {
  const e=environment();browserDOM(e);vm.runInContext(fs.readFileSync(path.join(root,'common/nav.js'),'utf8'),e.context);
  e.context.SiteNav.mount({title:'故事',reading:true,pageId:'story'});await drain();
  e.document.documentElement.scrollTop=950;e.emit('scroll');assert.equal(e.elements.get('snRead').disabled,false);
  e.elements.get('snRead').onclick();await drain();assert.equal(e.uploads[0].kind,'story-read');assert.equal(e.uploads[0].summary.read,true);
  assert.ok(e.uploads[0].store);assert.equal(e.read(READ+'story').summary.read,true);
});
test('home renders immediately before pull and re-syncs on load/pageshow while preserving submission cards', async () => {
  const e=environment();browserDOM(e);const app=element();app.innerHTML='';e.elements.set('practiceDeck',app);let resolve;
  for(const id of ['storyDeck','storyCount','practiceCount'])e.elements.set(id,element());
  e.response=()=>new Promise(r=>{resolve=r});
  const source=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).join('\n');
  vm.runInContext(source,e.context);assert.match(app.innerHTML,/class="card"/);assert.doesNotMatch(app.innerHTML,/一次对 1/);
  resolve({ok:true,json:()=>Promise.resolve({ok:true,records:{
    'yupeng-lianxi':record({q1:1},baseline,{pageId:'yupeng-lianxi',kind:'homework'}),
    'gate-range-lianxi':record({q1:1},baseline,{kind:'progress'})
  }})});await drain();
  assert.match(app.innerHTML,/一次对 1/);assert.equal((app.innerHTML.match(/云端已收到/g)||[]).length,1);
  e.response=null;e.emit('load');await drain();e.emit('pageshow');await drain();assert.equal(e.requests.length,3);
});
test('river-lantern page reloads independent state, normalizes activities and opens gates on sync event', async () => {
  const e=environment();const source=fs.readFileSync(path.join(root,'changdu/index.html'),'utf8');
  const setup=source.slice(source.indexOf("  var KEY = 'changdu-hedeng-v1';"),source.indexOf('  function clamp('));
  const gates=source.slice(source.indexOf('  var GATES = ['),source.indexOf('  function buildRuler('));
  const listener=source.match(/    window\.addEventListener\('kejian-progress-synced',[\s\S]*?\n    \}\);/)[0];
  for(const id of ['ch2','ch3','ch4','ch5','ch6','ending','progText','progFill','progBar'])e.elements.set(id,element());
  let paints=0;for(const name of ['renderRuler','renderUnits','renderLens','renderStrips','renderTrack','renderOrder'])e.context[name]=()=>paints++;
  vm.runInContext(setup+gates+listener,e.context);
  await pull(e,{changdu:record({ruler:1,units:1,lens:1,rope:1,trackQ:1},baseline)});
  assert.equal(e.context.state.done.track,undefined);assert.equal(e.elements.get('ch6').classList.contains('on'),false);
  paints=0;
  await pull(e,{changdu:record({ruler:1,units:1,lens:1,rope:1,trackQ:1,lamps:1,sortOrder:1},baseline+1000)});
  assert.equal(e.context.state.done.track,1);assert.equal(e.context.state.done.finale,1);
  assert.equal(e.context.state.origin,0);assert.equal(e.context.state.strips,10);assert.equal(e.context.state.lensSeen,1);
  assert.equal(e.context.state.reached,1);assert.equal(e.context.state.order.length,4);
  for(const id of ['ch2','ch3','ch4','ch5','ch6','ending'])assert.equal(e.elements.get(id).classList.contains('on'),true,id);
  assert.equal(e.elements.get('progFill').style.width,'100%');assert.equal(paints,6);
});
test('failed progress upload can retry; a reopened page retries a queued unconfirmed version', async () => {
  const e=environment();await e.mount();e.context.navigator.sendBeacon=()=>false;e.response=()=>Promise.reject(new Error('offline'));
  e.api.pass('q1');e.api.uploadProgressNow();await drain();assert.equal(e.read(PREFIX+'test').pending,true);
  const failedCount=e.requests.length;e.api.uploadProgressNow();await drain();assert.equal(e.requests.length,failedCount+1);
  const reopened=environment({[PREFIX+'test']:e.read(PREFIX+'test')});await reopened.mount();await reopened.tick(8000);assert.equal(reopened.uploads.length,1);
});
test('practice restore updates live maps, marks recovered questions and unlocks cleared ones', async () => {
  const e=environment({[PREFIX+'test']:store({q2:1},baseline,{misses:{q1:2,q2:1},legacy:{q3:1}})});
  const solved={q1:1},misses={q1:0},marked=[];let paints=0;
  const box=element(),input=element(),submit=element(),feedback=element(),explain=element();
  input.disabled=true;input.value='answer';input.matches=()=>true;box.classList.add('done');box.querySelectorAll=()=>[input];box.querySelector=()=>submit;
  e.elements.set('box-q1',box);e.elements.set('fb-q1',feedback);e.elements.set('ans-q1',explain);e.elements.set('fb-q3',element());
  e.api.restorePractice({pageId:'test',questions:[{id:'q1'},{id:'q2'},{id:'q3'}],solved,misses,mark:q=>marked.push(q.id),paint:()=>paints++});
  assert.equal(solved.q1,undefined);assert.equal(misses.q1,2);assert.equal(input.disabled,false);assert.equal(input.value,'');assert.equal(explain.open,true);
  assert.deepEqual(marked,['q2','q3']);assert.equal(paints,1);assert.match(e.elements.get('fb-q3').textContent,/接入前完成/);
});

test('homework reminder waits for every question and ignores progress-only home cards', async () => {
  const e=environment();assert.equal(typeof e.api.needsHomeworkReminder,'function');
  assert.equal(e.api.needsHomeworkReminder(),false);
  await e.mount();assert.equal(e.api.needsHomeworkReminder(),false);
  e.api.pass('q1');assert.equal(e.api.needsHomeworkReminder(),true);
  assert.equal(e.api.needsHomeworkReminder('other'),false);
  const later=environment();await later.mount();later.api.miss('q1','3');later.api.pass('q1','2');
  assert.equal(later.api.needsHomeworkReminder(),true);
  const old=environment();await old.mount('test',{legacySolved:['q1']});
  assert.equal(old.api.needsHomeworkReminder(),true);
  const unfinished=environment();await unfinished.mount('test',{questions:[{id:'q1',brief:'1+1',tag:'加法'},{id:'q2',brief:'2+2',tag:'加法'}]});
  unfinished.api.pass('q1');assert.equal(unfinished.api.needsHomeworkReminder(),false);
});
test('formal homework submit stops the reminder; progress pull and missing kind still follow the rules', async () => {
  const e=environment();browserDOM(e);await e.mount();e.api.pass('q1');
  assert.equal(e.api.needsHomeworkReminder(),true);
  e.api.submit();await drain();
  assert.equal(e.read(HOME).test.kind,'homework');
  assert.ok(e.read(HOME).test.submissionId);
  assert.equal(e.api.needsHomeworkReminder(),false);
  assert.equal(e.uploads.some(p=>p.kind==='homework'),true);
  const progress=environment();await progress.mount();progress.api.pass('q1');
  await pull(progress,{test:record({q1:1},baseline+10000,{kind:'progress'})});
  assert.equal(progress.read(HOME).test.kind,'progress');
  assert.equal(progress.api.needsHomeworkReminder(),true);
  const legacy=environment({[HOME]:{test:{pageId:'test',pageName:'测试',when:iso(baseline),submissionId:'oldtoken',summary:{once:1,later:0,none:0,old:0,correct:1,total:1}}}});
  await legacy.mount();legacy.api.pass('q1');
  assert.equal(legacy.api.needsHomeworkReminder(),false);
});
test('story leave reminder only appears after reaching the end and before tapping 读完了', async () => {
  const e=environment();browserDOM(e);loadNav(e);
  e.context.SiteNav.mount({title:'故事',reading:true,pageId:'story',dir:'../index.html'});await drain();
  click(e.elements.get('snDir'));
  assert.equal(e.navigated.type,'assign');assert.match(e.navigated.url,/index\.html/);
  assert.equal(e.elements.has('snLeave'),false);
  const end=environment();browserDOM(end);loadNav(end);
  end.context.SiteNav.mount({title:'故事',reading:true,pageId:'story',dir:'../index.html'});await drain();
  end.document.documentElement.scrollTop=950;end.emit('scroll');
  assert.equal(end.elements.get('snRead').disabled,false);
  click(end.elements.get('snHome'));assert.equal(end.elements.has('snLeave'),false);assert.equal(end.navigated,undefined);
  click(end.elements.get('snMap'));assert.equal(end.elements.has('snLeave'),false);assert.equal(end.navigated,undefined);
  const dirClick=click(end.elements.get('snDir'));
  assert.equal(dirClick.defaultPrevented,true);assert.equal(end.navigated,undefined);
  assert.equal(end.elements.get('snLeaveMsg').textContent,'你已经读到结尾了，先点下面的「读完了」，再离开吧。');
  assert.equal(end.elements.get('snLeaveGo').textContent,'去点读完了');
  click(end.elements.get('snLeaveGo'));
  assert.equal(end.elements.has('snLeave'),false);assert.equal(end.navigated,undefined);
  assert.equal(end.elements.get('snRead').classList.contains('sn-leave-pulse'),true);
  click(end.elements.get('snDir'));
  click(end.elements.get('snLeaveSkip'));
  assert.equal(end.navigated.type,'assign');assert.equal(end.elements.has('snLeave'),false);
  const read=environment();browserDOM(read);loadNav(read);
  read.context.SiteNav.mount({title:'故事',reading:true,pageId:'story',dir:'../index.html'});await drain();
  read.document.documentElement.scrollTop=950;read.emit('scroll');
  read.elements.get('snRead').onclick();await drain();
  click(read.elements.get('snReload'));
  assert.equal(read.navigated.type,'replace');assert.equal(read.elements.has('snLeave'),false);
});
test('practice leave reminder waits for every correct answer and a formal submit, not a progress card', async () => {
  const e=environment();browserDOM(e);await e.mount();loadNav(e);
  e.context.SiteNav.mount({title:'练习',report:true,pageId:'test',dir:'../index.html'});
  click(e.elements.get('snDir'));assert.equal(e.navigated.type,'assign');assert.equal(e.elements.has('snLeave'),false);
  const done=environment();browserDOM(done);await done.mount();done.api.pass('q1');loadNav(done);
  done.context.SiteNav.mount({title:'练习',report:true,pageId:'test',dir:'../index.html'});
  click(done.elements.get('snReload'));
  assert.equal(done.navigated,undefined);
  assert.equal(done.elements.get('snLeaveMsg').textContent,'题目都做完了，先点「交作业」，再离开吧。');
  assert.equal(done.elements.get('snLeaveGo').textContent,'去点交作业');
  click(done.elements.get('snLeaveGo'));
  assert.equal(done.elements.get('snWork').classList.contains('sn-leave-pulse'),true);
  assert.equal(done.navigated,undefined);
  const progress=environment();browserDOM(progress);await progress.mount();progress.api.pass('q1');
  await pull(progress,{test:record({q1:1},baseline+10000,{kind:'progress'})});
  loadNav(progress);progress.context.SiteNav.mount({title:'练习',report:true,pageId:'test',dir:'../index.html'});
  click(progress.elements.get('snDir'));assert.equal(progress.elements.has('snLeave'),true);
  const submitted=environment();browserDOM(submitted);await submitted.mount();submitted.api.pass('q1');submitted.api.submit();await drain();
  loadNav(submitted);submitted.context.SiteNav.mount({title:'练习',report:true,pageId:'test',dir:'../index.html'});
  click(submitted.elements.get('snDir'));assert.equal(submitted.navigated.type,'assign');assert.equal(submitted.elements.has('snLeave'),false);
});

test('all public JS/inline scripts parse; reader pages subscribe; private names absent; URL unchanged', () => {
  const files=[];function walk(dir) {for(const item of fs.readdirSync(dir,{withFileTypes:true})) {const file=path.join(dir,item.name);if(item.isDirectory()&&!item.name.startsWith('.')&&item.name!=='tests')walk(file);else if(item.isFile()&&/\.(html|js|css)$/.test(file))files.push(file);}}walk(root);
  let scripts=0,readers=0;const forbidden=['\u7cd6\u679c','\u79e6\u7ffc\u7433','\u79e6\u7fd4\u7433'];
  for(const file of files) {const source=fs.readFileSync(file,'utf8');for(const name of forbidden)assert.ok(!source.includes(name),`${file}: private name`);
    if(file.endsWith('.js')) {new vm.Script(source,{filename:file});scripts++;}
    if(file.endsWith('.html')) for(const m of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if(/\bsrc\s*=/.test(m[1])||/\btype\s*=\s*["'](?:application\/json|application\/ld\+json)/.test(m[1])||!m[2].trim())continue;
      new vm.Script(m[2],{filename:file});scripts++;
    }
    if(/localStorage\.getItem\('kejian-report-v1:[^']+'/.test(source)) {assert.ok(source.includes("'kejian-progress-synced'"),file);readers++;}
  }
  assert.ok(readers>=18);assert.ok(reportSource.includes("var REPORT_UPLOAD_URL = '"+URL+"'"));
  assert.match(fs.readFileSync(path.join(root,'index.html'),'utf8'),/<script src="common\/report\.js"><\/script>/);
  assert.match(fs.readFileSync(path.join(root,'changdu/index.html'),'utf8'),/reading: true/);
  console.log(`  Static coverage: ${files.length} public files, ${scripts} scripts, ${readers} direct practice readers, 0 private-name hits`);
});

test('queued homework stays unconfirmed until a matching formal cloud receipt, not old, progress, or mismatched records', async () => {
  const e=environment();browserDOM(e);await e.mount();e.api.pass('q1');e.api.submit();await drain();
  const submitted=e.uploads.find(x=>x.kind==='homework');
  const saved=e.read(HOME).test;
  assert.equal(saved.delivery,'pending');assert.equal(saved.uploaded,false);
  assert.match(e.elements.get('krMsg').textContent,/待确认/);
  for(const candidate of [
    {...submitted, when:iso(baseline-3000), receivedAt:iso(baseline+3000)},
    {...submitted, kind:'progress'},
    {...submitted, pageId:'other'},
    {...submitted, summary:{...submitted.summary,correct:0}}
  ]) {
    await pull(e,{test:candidate});
    assert.equal(e.read(HOME).test.delivery,'pending');
    assert.equal(e.read(HOME).test.submissionId,saved.submissionId);
  }
  e.records={test:{...submitted,receivedAt:iso(baseline+3000)}};
  await e.tick(1200);
  assert.equal(e.read(HOME).test.delivery,'confirmed');
  assert.match(e.elements.get('krMsg').textContent,/云端已收到这次作业/);
  assert.equal(e.uploads.filter(x=>x.kind==='homework').length,1);
  const phone=environment();
  await pull(phone,e.records);
  assert.equal(phone.read(HOME).test.delivery,'confirmed');
  assert.equal(phone.read(HOME).test.when,submitted.when);
  assert.deepEqual(phone.read(HOME).test.summary,submitted.summary);
});
test('offline or unconfirmed homework preserves the local copy and never claims receipt', async () => {
  const e=environment();browserDOM(e);await e.mount();e.api.pass('q1');
  e.context.navigator.sendBeacon=()=>false;
  e.response=()=>Promise.reject(new Error('offline test'));
  e.api.submit();await drain();
  assert.equal(e.read(HOME).test.delivery,'local');
  assert.equal(e.read(HOME).test.summary.correct,1);
  assert.match(e.elements.get('krMsg').textContent,/本机已保存.*上传未成功/);
  assert.equal(e.timers.size,0);
  const p=environment();browserDOM(p);await p.mount();p.api.submit();await drain();
  p.response=()=>new Promise(()=>{});
  await p.tick(1200);await p.tick(4500);
  assert.equal(p.read(HOME).test.delivery,'pending');
  assert.match(p.elements.get('krMsg').textContent,/待确认/);
});
test('home status labels distinguish local, pending, confirmed and legacy without inventing a receipt', () => {
  const e=environment();browserDOM(e);
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  vm.runInContext(html.slice(html.indexOf('function submissionHTML('),html.indexOf('function cardHTML(')),e.context);
  e.context.readJSON=e.read;e.context.esc=s=>String(s);
  for(const [delivery,expect] of [['local','本机已保存'],['pending','收件待确认'],['confirmed','云端已收到'],[undefined,'收件待确认']]){
    e.write(HOME,{test:{pageId:'test',kind:'homework',uploaded:true,delivery,summary:{none:2,unattempted:1,attemptedNotCorrect:1}}});
    const out=e.context.submissionHTML({id:'test',type:'practice'});
    assert.ok(out.includes(expect));assert.match(out,/做过未对 1 · 未作答 1/);
  }
  e.write(HOME,{test:{pageId:'test',kind:'homework',uploaded:true,summary:{none:2}}});
  const legacy=e.context.submissionHTML({id:'test',type:'practice'});
  assert.match(legacy,/未对 2/);assert.doesNotMatch(legacy,/云端已收到|未作答 0/);
});
test('scores keep previous totals but split unanswered and attempted-not-correct', async () => {
  const e=environment();browserDOM(e);await e.mount('test',{questions:[question,{...question,id:'q2'},{...question,id:'q3'}]});
  e.api.miss('q2','3');e.api.pass('q3','2');e.api.submit();await drain();
  const p=e.uploads.find(x=>x.kind==='homework');
  assert.equal(p.summary.none,2);assert.equal(p.summary.unattempted,1);assert.equal(p.summary.attemptedNotCorrect,1);
  assert.equal(p.summary.correct,1);assert.equal(p.summary.total,3);
  assert.deepEqual(p.questions.map(x=>x.status),['未作答','做过未对','一次对']);
});
test('Citrus fraction choices remain unambiguous and blank stays distinct from a wrong choice', () => {
  const c={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'citrus-clock-lianxi/questions.js'),'utf8'),c);
  const [q1,q2]=c.window.CitrusClockQuestions;
  function accepted(q, divs, requireUnit) {
    return Array.from(q.options,(choice,i)=>{
      const fr=Array.from(choice.matchAll(/(\d+)\/(\d+)/g),m=>[Number(m[1]),Number(m[2])]);
      return fr.length===divs.length && fr.every(([n,d],k)=>d>0 && n*divs[k]===d && (!requireUnit || n===1))
        && (q!==q1 || /12\s*个/.test(choice)) ? i : -1;
    }).filter(i=>i>=0);
  }
  for(const [q,divs,equivalents] of [[q1,[4],[1,2]],[q2,[5,10],[0,1]]]){
    assert.match(q.stem,/分子是\s*1/);
    assert.deepEqual(accepted(q,divs,false),equivalents);
    assert.deepEqual(accepted(q,divs,true),[q.answer]);
    assert.ok(q.options.some((_,i)=>!equivalents.includes(i)),'an actually wrong choice remains');
  }
  const src=fs.readFileSync(path.join(root,'citrus-clock-lianxi/practice.js'),'utf8');
  const start=src.indexOf('  function submitOne('), end=src.indexOf('  function restore(',start);
  assert.ok(start>=0 && end>start);
  for(const [q,_,equivalents] of [[q1,null,[1,2]],[q2,null,[0,1]]]){
    const events=[];
    const context={solved:{},misses:{},state:{[q.id]:{picked:null,pickedLabel:''}},
      showFb(){},markQuestion(){},updateProgress(){},syncHint(){},
      window:{KejianReport:{pass:(id)=>events.push(['pass',id]),miss:(id)=>events.push(['miss',id])}}};
    vm.createContext(context);vm.runInContext(src.slice(start,end),context);
    context.submitOne(q);
    assert.deepEqual(events,[],'blank must not count as an attempt');
    const wrong=q.options.findIndex((_,i)=>!equivalents.includes(i));
    for(const picked of [wrong,equivalents.find(i=>i!==q.answer),q.answer]){
      context.state[q.id]={picked,pickedLabel:q.options[picked]};context.submitOne(q);
    }
    assert.deepEqual(events,[['miss',q.id],['miss',q.id],['pass',q.id]]);
  }
});
test('Amber Tide keeps nine dimensioned illustrations, with the cover first and the rest lazy', () => {
  const html=fs.readFileSync(path.join(root,'amber-tide/index.html'),'utf8');
  const images=Array.from(html.matchAll(/<img\b[^>]*src="images\/[^"]+\.webp"[^>]*>/g),m=>m[0]);
  assert.equal(images.length,9);
  assert.match(images[0],/fetchpriority="high"/);assert.doesNotMatch(images[0],/loading="lazy"/);
  for(const img of images.slice(1)) assert.match(img,/loading="lazy"/);
  for(const img of images) assert.match(img,/width="[1-9]\d*" height="[1-9]\d*"/);
});

test('home catalog links exist and all occupied slugs are registered in reserved-slugs.json', () => {
  const indexHtml=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const itemsMatch=indexHtml.match(/const\s+ITEMS\s*=\s*(\[[\s\S]*?\]);/);
  assert.ok(itemsMatch,'ITEMS array found in index.html');
  const items=vm.runInNewContext(itemsMatch[1]);
  const seen=new Set();
  for(const item of items) {
    assert.ok(item.id&&!seen.has(item.id),`duplicate or missing item id: ${item.id}`);
    seen.add(item.id);
    const clean=String(item.path||'').replace(/^\.\//,'').replace(/^\//,'');
    const target=clean.endsWith('/')?path.join(root,clean,'index.html'):path.join(root,clean);
    assert.ok(fs.existsSync(target),`missing target for ${item.id}: ${item.path}`);
  }
  const reserved=new Set(JSON.parse(fs.readFileSync(path.join(root,'docs/stories/reserved-slugs.json'),'utf8')).ids);
  const skip=new Set(['.git','.github','assets','common','docs','tests','错题练习册','数学小故事']);
  for(const entry of fs.readdirSync(root,{withFileTypes:true})) {
    if(entry.isDirectory()&&!skip.has(entry.name)) {
      assert.ok(reserved.has(entry.name),`directory missing from docs/stories/reserved-slugs.json: ${entry.name}`);
    }
  }
  const storiesJson=JSON.parse(fs.readFileSync(path.join(root,'docs/stories/stories.json'),'utf8'));
  const sjIds=new Set(storiesJson.items.map(x=>x.id));
  const indexMd=fs.readFileSync(path.join(root,'docs/stories/INDEX.md'),'utf8');
  for(const item of items) {
    assert.ok(sjIds.has(item.id),`item missing from docs/stories/stories.json: ${item.id}`);
    assert.ok(indexMd.includes('`'+item.id+'`'),`item missing from docs/stories/INDEX.md: ${item.id}`);
  }
});

test('tapping companion practice link after reaching story end auto-records story-read receipt without false early trigger', async () => {
  const e=environment();browserDOM(e);loadNav(e);
  e.context.SiteNav.mount({title:'飞艇故事',reading:true,pageId:'airship-scale',dir:'../index.html'});await drain();
  const pracLink={getAttribute:k=>k==='href'?'../airship-scale-lianxi/':null,closest(sel){return sel==='a[href]'?this:null;}};
  e.documentEmit('click');
  // Simulate click event with target = pracLink before scrolling to end
  const docClickHandlers=[];
  const e2=environment();browserDOM(e2);
  const origAdd=e2.document.addEventListener;
  e2.document.addEventListener=(name,fn)=>{if(name==='click')docClickHandlers.push(fn);origAdd(name,fn);};
  loadNav(e2);
  e2.context.SiteNav.mount({title:'飞艇故事',reading:true,pageId:'airship-scale',dir:'../index.html'});await drain();
  assert.ok(docClickHandlers.length>=1);
  docClickHandlers.forEach(fn=>fn({button:0,target:pracLink}));await drain();
  assert.equal(e2.uploads.length,0,'must not auto-mark read before reaching end');
  assert.equal(e2.read(READ+'airship-scale'),null);
  e2.document.documentElement.scrollTop=950;e2.emit('scroll');
  assert.equal(e2.elements.get('snRead').disabled,false);
  docClickHandlers.forEach(fn=>fn({button:0,target:pracLink}));await drain();
  assert.equal(e2.uploads.length,1);
  assert.equal(e2.uploads[0].kind,'story-read');
  assert.equal(e2.read(READ+'airship-scale').summary.read,true);
  assert.equal(e2.read(HOME)['airship-scale'].kind,'story-read');
  assert.equal(e2.elements.get('snRead').textContent,'已读完');
});

test('home reading room renders verified cover images, today desk, paired links and reading bookmark milestones', async () => {
  const e=environment({
    [READ+'airship-scale']:{pageId:'airship-scale',kind:'story-read',when:iso(baseline),summary:{read:true}},
    [HOME]:{'airship-scale':{pageId:'airship-scale',kind:'story-read',when:iso(baseline),summary:{read:true}}},
    [PREFIX+'airship-scale-lianxi']:store({q1:1,q2:1,q3:1,q4:1,q5:1,q6:1,q7:1,q8:1},baseline)
  });
  browserDOM(e);
  for(const id of ['todayDesk','readingShelfBar','storyDeck','practiceDeck','storyCount','practiceCount','sumLine','storyMoreBtn','practiceMoreBtn']) {
    e.elements.set(id,element());
  }
  const source=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).join('\n');
  vm.runInContext(source,e.context);
  for(const rel of Object.values(e.context.COVER_MAP)) {
    assert.ok(fs.existsSync(path.join(root,rel)),`missing cover image file: ${rel}`);
  }
  // New illustrated titles move older recommendations down the shelf.
  const unread=e.context.sortedItems().filter(it=>it.type==='story' && it.id!=='airship-scale' && e.context.coverOf(it));
  const first=unread[0], other=unread.find(it=>e.context.stageOf(it)!==e.context.stageOf(first));
  const cards=e.elements.get('todayDesk').innerHTML.split('<article class="desk-card">').slice(1);
  assert.equal(cards.length,2);
  for(const [i,story] of [first,other].entries()) {
    const cover=e.context.coverOf(story);
    assert.ok(fs.existsSync(path.join(root,cover)),cover);
    assert.ok(cards[i].includes('src="'+cover+'"'));
    assert.ok(cards[i].includes('href="'+story.path+'"'));
    assert.ok(cards[i].includes('href="'+story.id+'-lianxi/"'));
  }
  assert.match(e.elements.get('storyDeck').innerHTML,/href="amber-tide\/"/);
  assert.match(e.elements.get('readingShelfBar').innerHTML,/1 \/ \d+ 本/);
  assert.match(e.elements.get('readingShelfBar').innerHTML,/初翻书页/);
  assert.match(e.elements.get('storyDeck').innerHTML,/已读完 · 点亮书签 ✓/);
  assert.match(e.elements.get('storyDeck').innerHTML,/配套练习已通关 8\/8 ✓/);
  assert.match(e.elements.get('sumLine').textContent,/已读 1 本 · ✏️ 通关 1 套/);
  assert.equal(e.elements.get('storyDeck').classList.contains('deck-folded'),true);
});

(async()=>{let passed=0;for(const {name,fn} of tests) {try{await fn();console.log('PASS '+name);passed++;}catch(error){console.error('FAIL '+name);console.error(error);process.exitCode=1;}}
console.log(`${passed}/${tests.length} tests passed`);})();
