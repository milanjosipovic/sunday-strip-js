const METHODS=[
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

// Builds a worker script around the typed code. No eval: the code is part of the script.
// asValue=true treats the code as one expression; false runs it as statements (use return).
function buildWorker(input,code,expect,asValue){
  const trimmed=input.trim();
  const setup=/^[\[{]/.test(trimmed)?'const data = '+trimmed:trimmed;
  const head=`const __send=self.postMessage.bind(self),__logs=[];
console.log=(...a)=>{if(__logs.length<30)__logs.push(a.map(x=>typeof x==='string'?x:__show(x)).join(' '))};
function __show(v,d=0){if(v===undefined)return 'undefined';if(typeof v==='function')return 'function';if(typeof v==='number'||typeof v==='bigint')return String(v);
 if(typeof v==='string')return JSON.stringify(v);if(v===null||typeof v!=='object')return String(v);if(d>5)return '…';
 if(Array.isArray(v))return '['+Array.from(v.slice(0,100),x=>__show(x,d+1)).join(', ')+(v.length>100?', …':'')+']';
 if(v instanceof Map||v instanceof Set)return (v instanceof Map?'Map ':'Set ')+__show([...v],d+1);
 if(v instanceof Date)return String(v);
 const k=Object.keys(v);return k.length?'{ '+k.slice(0,100).map(n=>n+': '+__show(v[n],d+1)).join(', ')+' }':'{}'}
function __same(a,b,d=0){if(Object.is(a,b))return true;if(d>20||!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 if(Array.isArray(a)&&a.length!==b.length)return false;const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(n=>Object.prototype.hasOwnProperty.call(b,n)&&__same(a[n],b[n],d+1))}
(()=>{
`;
  const run=asValue?`const __r=(()=>(\n${code.trim().replace(/;+$/,'')}\n))();`:`const __r=(()=>{\n${code}\n})();`;
  const check=expect.trim()?`const __e=(\n${expect.trim().replace(/;+$/,'')}\n);__o.match=__same(__r,__e);__o.want=__show(__e);`:'';
  const before=head+setup+'\n;\n'+(asValue?'const __r=(()=>(\n':'const __r=(()=>{\n');
  const source=head+setup+'\n;\n'+run+`\nconst __o={got:__show(__r),logs:__logs};${check}__send(__o)\n})()`;
  return {source,offset:before.split('\n').length-1};
}
if(typeof module!=='undefined')module.exports={METHODS,buildWorker};
