import {PRESETS,review} from './atlas.mjs';
const $=id=>document.getElementById(id);
const buttons=[...document.querySelectorAll('[data-preset]')];
const names={seen:'Baseline seen',review:'Needs review',missing:'Not declared'};
let selected='mixed';
function element(tag,cls,content){const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el;}
function run(){
  const dest=$('findings');dest.replaceChildren();$('problem').hidden=true;
  try{
    const report=review($('headers').value,$('transport').value);
    for(const key of Object.keys(names))$(key).textContent=String(report.counts[key]);
    for(const c of report.checks){
      const box=element('section','finding'), head=element('div','fhead');
      head.append(element('h3','',c.title),element('span','badge '+c.status,names[c.status]));
      const details=element('details');details.append(element('summary','','What it means'),element('p','',c.lesson));
      box.append(head,element('p','',c.why),details);dest.append(box);
    }
    const note=[];
    if(report.issues.length)note.push('Unparsed lines: '+report.issues.join(', ')+'. Fix syntax; findings may be incomplete.');
    if(report.ignored)note.push(report.ignored+' unrelated header field(s) ignored.');
    $('parse-note').textContent=note.join(' ');
  }catch(e){
    for(const key of Object.keys(names))$(key).textContent='—';
    $('parse-note').textContent='';$('problem').textContent=e.message;$('problem').hidden=false;
  }
}
function preset(id){selected=id;$('headers').value=PRESETS[id].raw;$('transport').value=PRESETS[id].transport;for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.preset===id));run();}
buttons.forEach(b=>b.addEventListener('click',()=>preset(b.dataset.preset)));
$('run').addEventListener('click',run);$('reset').addEventListener('click',()=>preset(selected));$('transport').addEventListener('change',run);
preset(selected);
