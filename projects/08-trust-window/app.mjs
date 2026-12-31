import {inventory,baseline,review,totals,prioritize,actionFor,labels} from './core.mjs';
const $=x=>document.getElementById(x);
const node=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
function render(){
 const target=$('rows');target.replaceChildren();
 let rows;
 try{rows=prioritize(review(inventory,$('reference').value,Number($('window').value)));}
 catch(e){for(const id of ['expired','due','healthy','unknown','unassigned'])$(id).textContent='—';$('status').textContent=e.message;return;}
 for(const [key,value] of Object.entries(totals(rows)))$(key).textContent=value;
 const filter=$('filter').value;
 const shown=rows.filter(r=>filter==='all'||(filter==='unassigned'?r.ownerMissing:r.state===filter));
 $('status').textContent=shown.length+' of '+rows.length+' records · '+$('reference').value+' UTC';
 if(!shown.length)target.append(node('p','No records match this view.'));
 for(const item of shown){
  const card=node('article','','record');
  const name=node('div','');name.append(node('b',item.id+' / '+item.service),node('small',(item.team||'Unassigned')+' · Expiry '+(item.expires||'not recorded')));
  const state=node('div','','state '+item.state);state.append(node('strong',item.days===null?'—':item.days+'d'),node('span',labels[item.state]));
  card.append(name,state,node('p',actionFor(item),'action'));target.append(card);
 }
}
for(const id of ['reference','window','filter'])$(id).addEventListener('change',render);
$('reset').addEventListener('click',()=>{$('reference').value=baseline;$('window').value='14';$('filter').value='all';render()});
render();
