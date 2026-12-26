'use strict';
const $=id=>document.getElementById(id);
const {cases,choices,recommendation,decide,summarize,visibleCases}=AccessCompass;
const names={keep:'Keep',review:'Investigate',remove:'Propose removal'};
let decisions={}, selected=cases[0].id;
function node(tag,text,cls){const x=document.createElement(tag);x.textContent=text;if(cls)x.className=cls;return x;}
const buttons=[...document.querySelectorAll('[data-choice]')];
function select(id){selected=id;render();}
function render(){
  const stats=summarize(decisions);
  $('reviewed').textContent=stats.completed+'/'+stats.total;
  $('aligned').textContent=String(stats.aligned);
  $('remaining').textContent=String(stats.remaining);
  const visible=visibleCases(decisions,$('filter').value);
  if(!visible.some(c=>c.id===selected))selected=visible[0]?.id??null;
  $('queue').replaceChildren();
  for(const c of visible){
    const row=node('button','','row');row.type='button';row.setAttribute('aria-current',String(c.id===selected));
    const info=node('span',c.id+' · '+c.actor);info.append(node('small',c.resource));
    row.append(info,node('span',decisions[c.id]?'Reviewed':'Pending',decisions[c.id]?'state done':'state'));
    row.addEventListener('click',()=>select(c.id));$('queue').append(row);
  }
  const c=cases.find(x=>x.id===selected);
  $('case-content').hidden=!c;$('empty').hidden=!!c;if(!c)return;
  $('case-id').textContent=c.id;$('case-title').textContent=c.actor+' · '+c.resource;$('case-role').textContent=c.role;
  $('case-status').textContent=decisions[c.id]?'Reviewed':'Pending review';
  $('facts').replaceChildren();
  for(const [label,value] of [['Granted',c.grant],['Required',c.needed],['Identity',c.active?'Active':'Inactive'],['Grant validity',c.expired?'Expired':'Current'],['Approval',c.approval||'Not linked']]){
    const fact=node('div','','fact');fact.append(node('small',label),node('strong',value));$('facts').append(fact);
  }
  $('context').textContent=c.context;
  for(const b of buttons)b.setAttribute('aria-pressed',String(decisions[c.id]===b.dataset.choice));
  const answered=choices.includes(decisions[c.id]);$('feedback').hidden=!answered;
  if(answered){
    const expected=recommendation(c);const matched=expected.choice===decisions[c.id];
    $('feedback').className='feedback'+(matched?' good':'');
    $('feedback-title').textContent=matched?'Aligned with the rubric':'Consider: '+names[expected.choice];
    $('feedback-text').textContent=expected.reason;
  }
  $('next').disabled=!cases.some(x=>!decisions[x.id]&&x.id!==selected);
}
for(const b of buttons)b.addEventListener('click',()=>{
  if(!selected)return;
  decisions=decide(decisions,selected,b.dataset.choice);
  // Keep feedback visible if the case was answered from the pending-only view.
  $('filter').value='all';render();
});
$('filter').addEventListener('change',render);
$('reset').addEventListener('click',()=>{decisions={};selected=cases[0].id;$('filter').value='all';render();});
$('next').addEventListener('click',()=>{
  const i=cases.findIndex(c=>c.id===selected);
  const ordered=[...cases.slice(i+1),...cases.slice(0,i)];
  const next=ordered.find(c=>!decisions[c.id]);if(next){$('filter').value='all';select(next.id);}
});
render();

