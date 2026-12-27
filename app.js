const $=id=>document.getElementById(id);
const KEY='strip-notes-v1';
let data={};try{data=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
let cur=METHODS.find(m=>'#'+m.id===location.hash)||METHODS[0];
let col=null, worker=null, mode='tasks', n=0;
const timers={}, chain={};
const rec=id=>data[id]||(data[id]={notes:'',code:'',input:'',run:'',expect:'',tries:0,solved:0,at:0});
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(data));return true}catch(e){return false}};
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}

function save(id){
  rec(id).at=Date.now();const ok=local();
  $('saved').textContent=col?'Saving…':ok?'Saved on this device.':'Not saved: this browser blocks storage.';
  if(!col)return;
  clearTimeout(timers[id]);timers[id]=setTimeout(()=>push(id),900);
}
function push(id){
  chain[id]=(chain[id]||Promise.resolve()).then(()=>col.doc(id).set({...rec(id)}))
   .then(()=>{$('saved').textContent='Saved to your account.'})
   .catch(()=>{$('saved').textContent='Account sync failed. A copy is on this device.'});
}
const task=(id=cur.id,i=n)=>{const r=rec(id);r.tasks=r.tasks||{};return r.tasks[i]||(r.tasks[i]={code:'',hints:0,done:false})};
const solved=id=>TASKS[id].every((_,i)=>rec(id).tasks?.[i]?.done);
function nav(){
  $('nav').replaceChildren(...METHODS.map(m=>{const b=el('button',(solved(m.id)?'★ ':'')+m.label);
    b.setAttribute('aria-current',m===cur);b.onclick=()=>{cur=m;n=0;location.hash=m.id;draw()};return b}));
  const n=METHODS.filter(m=>solved(m.id)).length;
  $('score').textContent=n?`${n} of ${METHODS.length} stars earned. Keep drawing.`:'Solve the task. Ask for a hint when stuck.';
}
function stats(){const t=TASKS[cur.id];$('stats').textContent=mode==='tasks'?`Solved: ${t.filter((_,i)=>rec(cur.id).tasks?.[i]?.done).length} of ${t.length}`:''}
function stop(){if(worker){worker.terminate();worker=null}$('run').disabled=false}
const FIELDS={code:'pad',expect:'expect',notes:'notes'};
// code saved by the two-box version is joined into the single editor
const saved=(r,f)=>{if(f==='code'&&mode==='tasks')return r.tasks?.[n]?.code||'';if(f==='code'&&r.pad===undefined){const i=(r.input||'').trim();return [i&&(/^[\[{]/.test(i)?'const data = '+i+';':i),r.run].filter(Boolean).join('\n')}return r[FIELDS[f]]||''};
const fill=skip=>{for(const f in FIELDS)if(!skip||document.activeElement!==$(f))$(f).value=saved(rec(cur.id),f)};
function quiz(){
  const t=TASKS[cur.id][n],on=mode==='tasks';
  $('quiz').hidden=$('hint').hidden=$('hints').hidden=!on;
  $('expect').hidden=$('guessLabel').hidden=on;
  $('run').textContent=on?'Check it!':'Run it!';
  $('pick').replaceChildren(...TASKS[cur.id].map((_,i)=>{const b=el('button',(rec(cur.id).tasks?.[i]?.done?'★ ':'')+'Task '+(i+1));
    b.setAttribute('aria-current',i===n);b.onclick=()=>{n=i;draw()};return b}));
  $('prompt').textContent=t.prompt;
  const [args,want]=t.tests[0];
  $('example').textContent='input:  '+args.map(a=>JSON.stringify(a)).join(', ')+'\noutput: '+JSON.stringify(want);
  const h=rec(cur.id).tasks?.[n]?.hints||0;
  $('hints').replaceChildren(...t.hints.slice(0,h).map(x=>el('li',x)));
  $('hint').textContent=h<t.hints.length?'Ask for a hint':'No more hints';$('hint').disabled=h>=t.hints.length;
}
function draw(){
  stop();nav();stats();quiz();
  $('title').textContent=cur.label;$('task').textContent=cur.task;
  $('code').placeholder=mode==='tasks'?'Write a function that solves the task…':'Try anything here…';
  fill();$('out').hidden=true;
}
function tab(name){mode=name;const notes=name==='notes';$('notesBox').hidden=!notes;$('practice').hidden=notes;
  for(const [id,v] of [['tabP','tasks'],['tabF','free'],['tabN','notes']])$(id).setAttribute('aria-pressed',name===v);draw()}
$('tabP').onclick=()=>tab('tasks');$('tabF').onclick=()=>tab('free');$('tabN').onclick=()=>tab('notes');
$('hint').onclick=()=>{task().hints++;save(cur.id);quiz()};
let last=$('code');
for(const f in FIELDS){const t=$(f);t.spellcheck=false;
  if(f!=='notes'){t.autocomplete='off';t.setAttribute('autocorrect','off');t.setAttribute('autocapitalize','off');t.onfocus=()=>last=t}
  t.oninput=()=>{if(f==='code'&&mode==='tasks')task().code=t.value;else rec(cur.id)[FIELDS[f]]=t.value;save(cur.id)}}
function insert(text){const t=last;t.focus();t.setRangeText(text,t.selectionStart,t.selectionEnd,'end');t.dispatchEvent(new Event('input'))}
let escaped=false;
for(const f of['code','expect'])$(f).onkeydown=e=>{
  if(e.key==='Escape'){escaped=true;return}
  if(e.key==='Tab'&&!e.shiftKey&&!escaped){e.preventDefault();insert('  ')}
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('run').click()}
  else if(e.key==='Enter'&&!e.isComposing){e.preventDefault();const t=e.target,before=t.value.slice(0,t.selectionStart),line=before.slice(before.lastIndexOf('\n')+1);
    insert('\n'+line.match(/^\s*/)[0]+(/[{\[(]\s*$/.test(line)?'  ':''))}
  escaped=false;
};
for(const k of['  ','{','}','(',')','[',']','=>','=',':',"'",';','.',',','<','+','!','&&','?']){
  const b=el('button',k==='  '?'tab':k);b.onpointerdown=e=>e.preventDefault();b.onclick=()=>insert(k);$('keys').append(b)}

let armed=0;
$('clear').onclick=()=>{
  if(Date.now()-armed>3000){armed=Date.now();$('clear').textContent='Tap again to erase';setTimeout(()=>$('clear').textContent='Fresh page',3000);return}
  armed=0;$('clear').textContent='Fresh page';if(mode==='tasks'){$('code').value='';task().code=''}else for(const f of['code','expect']){$(f).value='';rec(cur.id)[FIELDS[f]]=''}save(cur.id);$('out').hidden=true;
};

// turn a failed test into the next question, without giving the answer away
function question(r){
  if(r.error)return /is not a function/.test(r.error)?'What type of value are you calling that method on?':/not defined/.test(r.error)?'Where was that name created, and can your function see it?':'Read the error aloud. Which line could cause it?';
  if(r.changed)return 'Your function altered its input. How could it work on a copy or build something new?';
  if(r.undef)return 'You got undefined back. Which line is supposed to return the answer? Check the callback too.';
  if(r.kind!==r.wantKind)return `The task expects a ${r.wantKind}, but you returned a ${r.kind}. Where does the type change?`;
  if(r.kind==='list'&&r.len!==r.wantLen)return `Your list has ${r.len} items instead of ${r.wantLen}. Which items should not be there, or are missing?`;
  return 'Walk through this input by hand. At which step does your code do something different?';
}
function judge(d,code){
  const uses=cur.id!=='functions'&&(['keys','values','entries'].includes(cur.id)?'Object.'+cur.id:'.'+cur.id);
  const bare=code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm,'');
  if(d.none)return report(false,'Where is it?',[['Can you wrap your solution in a function that takes the input and returns the answer?']]);
  const failed=d.results.find(r=>!r.pass||r.changed);
  const missing=uses&&!bare.includes(uses+'(');
  const ok=!failed&&!missing;
  if(ok){task().done=true;save(cur.id);nav();stats();quiz()}
  if(failed)return report(false,'Not yet. Think about this:',[[question(failed),`input:    ${failed.args}\n${failed.error?failed.error:`expected: ${failed.want}\nyou got:  ${failed.got}`}`]]);
  if(missing)return report(false,'It works! But…',[[`Can you solve it again using ${uses}()? What would it replace?`]]);
  report(true,'KA-POW! Correct!',[['Can you explain each line in your own words? Try writing it in My notes.']]);
}
function report(good,title,lines,logs){
  const o=$('out');o.hidden=false;o.replaceChildren(el('h2',title,good?'ok':'no'));
  const ul=el('ul');for(const [head,detail] of lines){const li=el('li',head);if(detail)li.append(el('pre',detail));ul.append(li)}o.append(ul);
  if(logs&&logs.length)o.append(el('div','Your console.log:'),el('pre',logs.join('\n')));
  o.scrollIntoView({block:'nearest',behavior:'smooth'});
}
$('run').onclick=()=>{
  const m=cur;
  // phone keyboards love curly quotes
  const read=f=>$(f).value.replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"');
  const code=read('code'),expect=mode==='tasks'?'':read('expect');
  const tests=mode==='tasks'?TASKS[m.id][n].tests:null;
  const names=[...code.matchAll(/(?:function\s*\*?\s*|(?:const|let|var)\s+)([A-Za-z_$][\w$]*)/g)].map(x=>x[1]);
  if(!code.trim())return report(false,'Blank panel!',[[tests?'What is the first thing you know about the task? Start there.':'Write some code first.']]);
  stop();$('run').disabled=true;
  const blob=src=>URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
  const url=blob('('+workerMain+')()'),logs=[];
  worker=new Worker(url);
  const count=ok=>{const r=rec(m.id);r.tries++;if(ok)r.solved++;save(m.id)};
  const done=()=>{clearTimeout(clock);URL.revokeObjectURL(url);stop()};
  const crash=(message,line)=>{count(false);report(false,'CRUNCH! Code error',[[message,line?'line '+line:'']],logs)};
  const clock=setTimeout(()=>{done();count(false);report(false,'Still running…',[['Stopped after 3 seconds. Look for a loop that never ends.']],logs)},3000);
  worker.onmessage=({data:d})=>{
    if(d.log!==undefined)return logs.push(d.log);
    done();
    if(d.error){
      if(!d.syntax)return crash(d.error,d.line);
      // the code never ran, so loading it as a script is safe and tells us the line
      const u=blob(code);$('run').disabled=true;worker=new Worker(u);
      const end=line=>{URL.revokeObjectURL(u);stop();crash(d.error,line)};
      worker.onerror=e=>{e.preventDefault();end(e.lineno)};
      const w=worker;setTimeout(()=>{if(worker===w)end()},1000);
      return;
    }
    count(d.match===true);
    if(tests)return judge(d,code);
    const lines=d.got===null?(logs.length?[]:[['Nothing to show yet.','Use console.log(...) or end with a variable name.']]):[['Last value',d.got]];
    report(d.match!==false,d.match===true?'KA-POW! Correct!':d.match===false?'Not quite!':'It ran!',lines,logs);
  };
  worker.onerror=e=>{e.preventDefault();done();crash(e.message||'Your code could not run.')};
  worker.postMessage({code,expect,tests,names:[...new Set(names)]});
};

draw();
window.addEventListener('hashchange',()=>{const m=METHODS.find(m=>'#'+m.id===location.hash);if(m&&m!==cur){cur=m;n=0;draw()}});

// account sync: read first, newest copy of each method wins
(async()=>{
  try{
    const db=await window.claude?.use('db'),user=await window.claude?.use('user');
    const uid=user&&await user.id();if(!db||!uid)return;
    const c=db.collection('data/users/'+uid),snap=await c.get();
    const remote={};for(const d of snap.docs)remote[d.id]=d.data();
    col=c;
    for(const m of METHODS){
      const r=remote[m.id],l=data[m.id];
      if(r&&(!l||r.at>l.at)){data[m.id]={...r};
        if(m===cur){fill(true);stats();quiz()}}
      else if(l&&l.at&&(!r||l.at>r.at))push(m.id);
    }
    local();nav();
  }catch(e){$('saved').textContent='Account sync unavailable. Saving on this device only.'}
})();
