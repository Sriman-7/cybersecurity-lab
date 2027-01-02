import {sample,methods,tiers,summarize,simulate} from './core.mjs';
const $=id=>document.getElementById(id);
const colors={'Action required':'action','Review evidence':'review','Strengthen':'strengthen','Ready':'ready'};
const el=(tag,text,cls)=>{const e=document.createElement(tag); if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
let records=sample.map(r=>({...r})),selected='A-01';
let strict=false,filter='all';
for(const t of tiers) {const o=el('option',t);o.value=t;$('filter').append(o)}
for(const [v,l] of Object.entries(methods)){const o=el('option',l);o.value=v;$('method').append(o)}
const pill=t=>el('span',t,'pill '+colors[t]);
function render({focusRow=false,resetStatus=true}={}){
  const {counts,rows,total}=summarize(records,strict);
  $('metrics').replaceChildren(...tiers.map(t=>{const item=el('div',undefined,'metric');item.append(el('span',t),el('b',String(counts[t]),colors[t]));return item}));
  const shown=rows.filter(r=>filter==='all'||r.tier===filter);
  const buttons=shown.map(r=>{const b=el('button',undefined,'row');b.type='button';b.dataset.id=r.id;b.setAttribute('aria-pressed',String(selected===r.id));const title=el('div');title.append(el('b',r.name),el('small',r.id+' · '+r.owner+' · '+(r.privileged?'Privileged':'Standard')));b.append(title,pill(r.tier));b.addEventListener('click',()=>{selected=r.id;render({focusRow:true})});return b});
  $('rows').replaceChildren(...buttons);
  $('count').textContent=shown.length?shown.length+' of '+total+' accounts':'No accounts match this tier.';
  const old=rows.find(r=>r.id===selected);
  if(!old) return;
  const r=old;
  $('detail-title').textContent=r.name;
  $('detail-meta').textContent=r.owner+' · '+(r.privileged?'Privileged account':'Standard account');
  const reasons=el('ul',undefined,'detail-list');r.reasons.forEach(t=>reasons.append(el('li',t)));
  $('detail').replaceChildren(pill(r.tier),reasons,el('p',r.next,'next'));
  $('method').value=r.method;$('enrolled').value=String(r.enrolled);$('recovery').value=String(r.recovery);
  if(resetStatus)$('status').textContent='';
  if(focusRow) buttons.find(b=>b.dataset.id===selected)?.focus();
}
$('strict').addEventListener('change',e=>{strict=e.target.checked;render()});
$('filter').addEventListener('change',e=>{filter=e.target.value;render()});
$('reset').addEventListener('click',()=>{records=sample.map(r=>({...r}));selected='A-01';strict=false;filter='all';$('strict').checked=false;$('filter').value='all';render();$('status').textContent='Original synthetic records restored.'});
$('simulate').addEventListener('submit',e=>{e.preventDefault();const i=records.findIndex(r=>r.id===selected);const updates={method:$('method').value,enrolled:JSON.parse($('enrolled').value),recovery:JSON.parse($('recovery').value)};try{records[i]=simulate(records[i],updates);render({resetStatus:false});$('status').textContent='Simulated evidence updated for '+records[i].name+'.'}catch(err){$('status').textContent=err.message}});
render();
