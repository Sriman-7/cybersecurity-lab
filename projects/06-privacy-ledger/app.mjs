import {fields,sample,policies,minimize} from './core.mjs';
const byId=id=>document.getElementById(id);
let purpose='reliability',result;
function render(){
 result=minimize(sample,purpose);
 for(const key of Object.keys(policies)) byId(key).setAttribute('aria-pressed',String(key===purpose));
 byId('description').textContent=policies[purpose].description;
 byId('input').textContent=result.inputCells; byId('removed').textContent=result.removedCells;
 byId('rows').textContent=result.outputRows;byId('outcells').textContent=result.outputCells+' output cells';
 byId('fields').replaceChildren(...fields.map(([key,name,reason])=>{
  const row=document.createElement('div');row.className='field';
  const label=document.createElement('div'),title=document.createElement('strong'),detail=document.createElement('small');
  title.textContent=name;detail.textContent=reason;label.append(title,detail);
  const badge=document.createElement('span'); const kept=result.keep.includes(key);
  badge.className='pill '+(kept?'keep':'drop');badge.textContent=kept?'KEEP':'EXCLUDE';
  row.append(label,badge);return row;
 }));
 byId('json').textContent=JSON.stringify(result.rows,null,2);byId('feedback').textContent='';
}
for(const key of Object.keys(policies))byId(key).addEventListener('click',()=>{purpose=key;render()});
byId('download').addEventListener('click',()=>{
 const blob=new Blob([JSON.stringify(result.rows,null,2)+'\n'],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='privacy-ledger-'+purpose+'-demo.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 byId('feedback').textContent='Purpose-limited demo export prepared.';
});
render();