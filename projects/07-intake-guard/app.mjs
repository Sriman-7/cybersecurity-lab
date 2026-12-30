import {sample,parseAndValidate} from './core.mjs';
const $=id=>document.getElementById(id);
let report=null;
function node(tag,text,cls){const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;}
function render(){
 const container=$('results');container.replaceChildren();
 if(!report){container.append(node('p','Validate a batch to see row decisions.','hint'));return;}
 const filtered=report.results.filter(r=>$('filter').value==='all'||($('filter').value==='accepted'?r.accepted:!r.accepted));
 if(!filtered.length)container.append(node('p','No records in this view.','hint'));
 for(const r of filtered){
  const el=node('article','','row '+(r.accepted?'':'held'));
  el.append(node('b',String(r.number).padStart(2,'0')+' / '+r.id),node('span',r.accepted?'ACCEPTED':'HELD','tag'));
  const ul=node('ul','','reasons');
  for(const reason of r.reasons){const li=node('li','');li.append(node('strong',reason.code),document.createTextNode(reason.message));ul.append(li);}
  if(r.accepted)ul.append(node('li','Schema, types and uniqueness passed.'));
  el.append(ul);container.append(el);
 }
}
function invalidate(message){report=null;for(const k of ['total','pass','hold'])$(k).textContent='—';$('export').disabled=true;$('status').textContent=message;render();}
function run(){
 try{report=parseAndValidate($('input').value);}
 catch(e){invalidate(e.message);return;}
 const n=report.results.length,a=report.accepted.length;
 $('total').textContent=n;$('pass').textContent=a;$('hold').textContent=n-a;
 $('export').disabled=a===0;$('status').textContent=a+' accepted; '+(n-a)+' held. Review before importing.';render();
}
function load(){$('input').value=JSON.stringify(sample,null,2);run();}
$('load').addEventListener('click',load);$('run').addEventListener('click',run);
$('input').addEventListener('input',()=>invalidate('Batch changed. Validate again before export.'));
$('filter').addEventListener('change',render);
$('export').addEventListener('click',()=>{
 if(!report?.accepted.length)return;
 const url=URL.createObjectURL(new Blob([JSON.stringify(report.accepted,null,2)+'\n'],{type:'application/json'}));
 const link=document.createElement('a');link.href=url;link.download='accepted-fictional-members.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
load();
