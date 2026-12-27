const METHODS=[
['functions','Warm up with plain functions.','Functions'],
['map','Build a new array from what the callback returns for each item.'],
['filter','Keep only the items where the callback is truthy.'],
['reduce','Boil an array down to one value.'],
['forEach','Run the callback once per item. It returns nothing.'],
['find','Get the first matching item, or undefined.'],
['findIndex','Get the index of the first match, or -1.'],
['some','Is at least one item a match?'],
['every','Do all items match?'],
['includes','Is the value in the array?'],
['flat','Un-nest arrays.'],
['sort','Put items in order. It changes the original array.'],
['keys','List the property names of an object.','Object.keys()'],
['values','List the property values of an object.','Object.values()'],
['entries','Turn an object into [key, value] pairs.','Object.entries()']
].map(([id,task,label])=>({id,task,label:label||'.'+id+'()'}));

// The worker runs your code as a normal script, with any names you like.
function workerMain(){
  const send=self.postMessage.bind(self);let logs=0;const seen=[];
  function show(v,d=0){
    if(v===undefined)return 'undefined';if(typeof v==='function')return 'ƒ '+(v.name||'anonymous');
    if(typeof v==='number'||typeof v==='bigint'||typeof v==='symbol')return String(v);
    if(typeof v==='string')return JSON.stringify(v);if(v===null||typeof v!=='object')return String(v);if(d>5)return '…';
    if(Array.isArray(v))return '['+Array.from(v.slice(0,100),x=>show(x,d+1)).join(', ')+(v.length>100?', …':'')+']';
    if(v instanceof Map||v instanceof Set)return (v instanceof Map?'Map ':'Set ')+show([...v],d+1);
    if(v instanceof Date||v instanceof Error)return String(v);
    const k=Object.keys(v);return k.length?'{ '+k.slice(0,100).map(n=>n+': '+show(v[n],d+1)).join(', ')+' }':'{}';
  }
  function same(a,b,d=0){
    if(Object.is(a,b)||a===b)return true;
    if(typeof a==='number'&&typeof b==='number')return Math.abs(a-b)<1e-9;
    if(d>20||!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
    if(a instanceof Map||a instanceof Set)return b instanceof a.constructor&&same([...a],[...b],d+1);
    if(Array.isArray(a)&&a.length!==b.length)return false;
    const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(n=>Object.prototype.hasOwnProperty.call(b,n)&&same(a[n],b[n],d+1));
  }
  const loose=s=>s.replace(/[\s"'`;]/g,'');
  for(const name of ['log','info','warn','error','debug','table'])console[name]=(...args)=>{
    for(const a of args){let copy=a;try{copy=structuredClone(a)}catch(e){}seen.push(copy)}
    if(logs++<100)send({log:args.map(a=>typeof a==='string'?a:show(a)).join(' ')});
  };
  const fail=e=>send({error:String(e),syntax:e instanceof SyntaxError,line:(/panel\.js:(\d+)/.exec(e&&e.stack)||[])[1]});
  self.onunhandledrejection=e=>fail(e.reason);
  self.onmessage=async({data:{code,expect,tests,names}})=>{
    try{
      if(tests){
        // try every function you declared, whatever it is called
        const list=names.map(n=>`typeof ${n}==='function'?${n}:null`).join(',');
        const found=(0,eval)(code+'\n;['+list+']\n//# sourceURL=panel.js').filter(Boolean);
        if(!found.length)return send({done:true,none:true});
        let best=null;
        for(const f of found.reverse()){
          const results=tests.map(([args,want])=>{
            const input=structuredClone(args),before=show(input);
            try{const got=f(...input);return {pass:same(got,want),changed:show(input)!==before,args:args.map(a=>show(a)).join(', '),got:show(got),want:show(want),undef:got===undefined,kind:Array.isArray(got)?'list':typeof got,wantKind:Array.isArray(want)?'list':typeof want,len:got&&got.length,wantLen:want&&want.length}}
            catch(e){return {pass:false,args:args.map(a=>show(a)).join(', '),error:String(e)}}
          });
          const score=results.filter(r=>r.pass&&!r.changed).length;
          if(!best||score>best.score)best={score,results};
        }
        return send({done:true,results:best.results});
      }
      const run=src=>(0,eval)(src+'\n//# sourceURL=panel.js');
      let value;
      try{value=run(code)}catch(e){
        // allow top-level return and await
        if(!(e instanceof SyntaxError)||!/return|await/i.test(e.message))throw e;
        value=run((/\bawait\b/.test(code)?'(async()=>{':'(()=>{')+code+'\n})()');
      }
      value=await value;
      await new Promise(r=>setTimeout(r,250)); // let timers and promises log
      const out={done:true,got:value===undefined?null:show(value)};
      if(expect.trim()){
        const results=value===undefined?seen:[value,...seen];
        const text=loose(expect);
        let guess,parsed=false;try{guess=(0,eval)('('+expect.trim().replace(/;+$/,'')+'\n)');parsed=true}catch(e){}
        out.match=results.some(r=>(parsed&&same(r,guess))||loose(show(r))===text);
        if(!results.length&&parsed)out.match=guess===undefined;
      }
      send(out);
    }catch(e){fail(e)}
  };
}
if(typeof module!=='undefined')module.exports={METHODS};
