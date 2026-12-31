import {inventory,review,summarize,labels,nextStep} from './core.mjs';
const $=id=>document.getElementById(id), el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n};
function render(){
 const rows=review(inventory,{creditControls:$('credit').checked}), t=summarize(rows), filter=$('filter').value;
 const metrics=$('metrics');metrics.replaceChildren();
 for(const [key,label] of [...Object.entries(labels),['gaps','Missing owner']]){const div=el('div','','metric');div.dataset.tier=key;div.append(el('b',String(t[key])),el('span',label));metrics.append(div)}
 const visible=rows.filter(r=>filter==='all'||(filter==='gaps'?r.ownerGap:r.tier===filter));$('count').textContent=visible.length+' of '+rows.length+' records displayed';
 $('rows').replaceChildren();
 for(const r of visible){const row=el('article','');const left=el('div','');left.append(el('span',labels[r.tier]+' · '+(r.score??'—'),'pill '+r.tier),el('p',r.id,'small'));const center=el('div','');center.append(el('strong',r.name),el('p',r.reason,'small'),el('p',r.severity+' severity · '+r.exposure+' · '+r.criticality+' asset','small'));const right=el('div','');right.append(el('strong',r.ownerGap?'Owner unassigned':r.owner,r.ownerGap?'gap':''),el('p',nextStep(r),'small'));row.append(left,center,right);$('rows').append(row)}
 if(!visible.length)$('rows').append(el('p','No records match this filter.'));
}
$('filter').addEventListener('change',render);$('credit').addEventListener('change',render);$('reset').addEventListener('click',()=>{$('filter').value='all';$('credit').checked=false;render()});render();