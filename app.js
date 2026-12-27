const $=id=>document.getElementById(id);
const KEY='strip-notes-v1';
let data={};try{data=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
let cur=METHODS.find(m=>'#'+m.id===location.hash)||METHODS[0];
let col=null, worker=null;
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
function nav(){
  $('nav').replaceChildren(...METHODS.map(m=>{const b=el('button',(rec(m.id).solved?'★ ':'')+m.label);
    b.setAttribute('aria-current',m===cur);b.onclick=()=>{cur=m;location.hash=m.id;draw()};return b}));
  const n=METHODS.filter(m=>rec(m.id).solved).length;
  $('score').textContent=n?`${n} of ${METHODS.length} stars earned. Keep drawing.`:'Your data, your code. Predict it, then run it.';
}
function stats(){const r=rec(cur.id);$('stats').textContent=`Runs: ${r.tries} · Correct guesses: ${r.solved}`}
function stop(){if(worker){worker.terminate();worker=null}$('run').disabled=false}
const FIELDS={input:'input',code:'run',expect:'expect',notes:'notes'};
const fill=skip=>{for(const f in FIELDS)if(!skip||document.activeElement!==$(f))$(f).value=rec(cur.id)[FIELDS[f]]||''};
function draw(){
  stop();nav();stats();
  $('title').textContent=cur.label;$('task').textContent=cur.task;
  $('code').placeholder=cur.label.startsWith('Object')?cur.label.slice(0,-2)+'(data)':'data.'+cur.id+'(…)';
  fill();$('out').hidden=true;
}
function tab(notes){$('notesBox').hidden=!notes;$('practice').hidden=notes;$('out').hidden=true;
  $('tabN').setAttribute('aria-pressed',notes);$('tabP').setAttribute('aria-pressed',!notes)}
$('tabN').onclick=()=>tab(true);$('tabP').onclick=()=>tab(false);
let last=$('code');
for(const f in FIELDS){const t=$(f);t.spellcheck=false;
  if(f!=='notes'){t.autocomplete='off';t.setAttribute('autocorrect','off');t.setAttribute('autocapitalize','off');t.onfocus=()=>last=t}
  t.oninput=()=>{rec(cur.id)[FIELDS[f]]=t.value;save(cur.id)}}
function insert(text){const t=last;t.focus();t.setRangeText(text,t.selectionStart,t.selectionEnd,'end');t.dispatchEvent(new Event('input'))}
let escaped=false;
for(const f of['input','code','expect'])$(f).onkeydown=e=>{
  if(e.key==='Escape'){escaped=true;return}
  if(e.key==='Tab'&&!e.shiftKey&&!escaped){e.preventDefault();insert('  ')}
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('run').click()}
  escaped=false;
};
for(const k of['  ','{','}','(',')','[',']','=>','=',':',"'",';','.',',','<','+','!','&&','?']){
  const b=el('button',k==='  '?'tab':k);b.onpointerdown=e=>e.preventDefault();b.onclick=()=>insert(k);$('keys').append(b)}

let armed=0;
$('clear').onclick=()=>{
  if(Date.now()-armed>3000){armed=Date.now();$('clear').textContent='Tap again to erase';setTimeout(()=>$('clear').textContent='Fresh page',3000);return}
  armed=0;$('clear').textContent='Fresh page';for(const f of['input','code','expect']){$(f).value='';rec(cur.id)[FIELDS[f]]=''}save(cur.id);$('out').hidden=true;
};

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
  const input=read('input'),code=read('code'),expect=read('expect');
  if(!input.trim()||!code.trim())return report(false,'Blank panel!',[['Fill in box 1 and box 2 first.']]);
  stop();$('run').disabled=true;
  const count=ok=>{const r=rec(m.id);r.tries++;if(ok)r.solved++;save(m.id);nav();stats()};
  // try the code as one expression first, then as several lines
  const attempt=asValue=>{
    const {source,offset}=buildWorker(input,code,expect,asValue);
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
    worker=new Worker(url);
    const done=()=>{clearTimeout(clock);URL.revokeObjectURL(url);stop()};
    const clock=setTimeout(()=>{done();count(false);report(false,'Still running…',[['Stopped after 2 seconds. Look for a loop that never ends.']])},2000);
    worker.onmessage=({data:d})=>{done();count(d.match===true);
      const lines=[['Result',d.got]];
      if(d.want!==undefined)lines.push(['Your guess',d.want]);
      if(d.got==='undefined'&&!asValue)lines.push(['Nothing was returned. With several lines, end with return.']);
      report(d.match!==false,d.match===true?'KA-POW! Correct!':d.match===false?'Not quite!':'It ran!',lines,d.logs);
    };
    worker.onerror=e=>{e.preventDefault();done();
      if(asValue&&/SyntaxError/.test(e.message)){$('run').disabled=true;return attempt(false)}
      count(false);
      const line=e.lineno-offset;
      report(false,'CRUNCH! Code error',[[e.message||'Your code could not run.',line>0&&line<=code.split('\n').length?`in box 2, line ${line}`:'Check your brackets, commas and quotes in all boxes.']]);
    };
  };
  attempt(true);
};

draw();
window.addEventListener('hashchange',()=>{const m=METHODS.find(m=>'#'+m.id===location.hash);if(m&&m!==cur){cur=m;draw()}});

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
        if(m===cur){fill(true);stats()}}
      else if(l&&l.at&&(!r||l.at>r.at))push(m.id);
    }
    local();nav();
  }catch(e){$('saved').textContent='Account sync unavailable. Saving on this device only.'}
})();
