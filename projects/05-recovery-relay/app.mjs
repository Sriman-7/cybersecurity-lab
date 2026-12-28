import {scenarios,evaluatePlan,dependencyFirst,moveService} from "./relay.mjs";
const $=id=>document.getElementById(id);
function make(tag,text,classes){const el=document.createElement(tag);if(text!=null)el.textContent=text;if(classes)el.className=classes;return el}
let scenario=scenarios[0],order=[...scenario.initial];
const fmt=n=>Number.isInteger(n)?String(n):String(Math.round(n*100)/100);
const hrs=n=>fmt(n)+"h";
const names=()=>new Map(scenario.services.map(s=>[s.id,s.name]));
for(const s of scenarios){
 const b=make("button",s.name);b.type="button";b.dataset.scenario=s.id;
 b.addEventListener("click",()=>{scenario=s;order=[...s.initial];render()});
 $("scenario-tabs").append(b);
}
$("reset").addEventListener("click",()=>{order=[...scenario.initial];render()});
$("suggest").addEventListener("click",()=>{order=dependencyFirst(scenario.services);render()});
function render(focus=null){
 const result=evaluatePlan(scenario.services,order),map=names();
 for(const b of $("scenario-tabs").children)b.setAttribute("aria-pressed",String(b.dataset.scenario===scenario.id));
 $("scenario-detail").textContent=scenario.detail;
 $("scheduled").textContent=result.scheduled+"/"+scenario.services.length;
 $("elapsed").textContent=hrs(result.elapsed);
 $("rpo").textContent=result.rpoMisses;
 $("rto").textContent=result.rtoMisses;
 $("queue").replaceChildren();
 result.entries.forEach((e,i)=>{
  const li=make("li",null,"service");li.dataset.service=e.id;
  li.append(make("span",String(i+1).padStart(2,"0"),"ordinal"));
  const body=make("div");body.append(make("span",e.tier.toUpperCase(),"tier"),make("h3",e.name));
  const dl=make("dl");
  for(const [label,value] of [["Restore",hrs(e.duration)],["Snapshot age",hrs(e.backupAge)],["RPO",hrs(e.rpo)],["RTO",hrs(e.rto)]]){
   const item=make("div");item.append(make("dt",label+": "),make("dd",value));dl.append(item);
  }body.append(dl);
  body.append(make("p",e.depends.length?"Requires: "+e.depends.map(x=>map.get(x)).join(", "):"No prerequisites","dep"));
  const status=e.blocked?"Blocked: "+e.missing.map(x=>map.get(x)).join(", "):"Estimate: "+hrs(e.start)+" → "+hrs(e.finish)+(e.rtoMet?" · RTO met":" · RTO late by "+hrs(e.rtoGap));
  body.append(make("p",status,"result "+(e.blocked?"danger":e.rtoMet?"ok":"warning")));
  body.append(make("p",(e.rpoMet?"RPO met":"RPO gap "+hrs(e.rpoGap))+" · "+(e.tested?"Rehearsed":"Not rehearsed"),"result "+(e.rpoMet&&e.tested?"ok":"warning")));
  li.append(body);const controls=make("div",null,"service-controls");
  for(const [offset,symbol,dir] of [[-1,"↑","up"],[1,"↓","down"]]){
   const b=make("button",symbol);b.type="button";b.setAttribute("aria-label","Move "+e.name+" "+dir);b.dataset.focus=e.id+dir;b.disabled=(i===0&&offset===-1)||(i===result.entries.length-1&&offset===1);
   b.addEventListener("click",()=>{order=moveService(order,e.id,offset);render({id:e.id,dir});});controls.append(b);
  }li.append(controls);$("queue").append(li);
 });
 $("summary").textContent=result.allObjectivesMet?"All synthetic objectives met in this estimate; confirm with a real restore drill.":result.blocked+" blocked · "+result.untested+" without a recorded rehearsal. A green time estimate is not a verified restore.";
 $("timeline").replaceChildren(); const scale=Math.max(1,result.elapsed,...scenario.services.map(s=>s.rto));
 for(const e of result.entries){
  const item=make("div",null,"timeline-entry"),label=make("div",null,"timeline-text");
  label.append(make("span",e.name),make("span",e.blocked?"Skipped":hrs(e.start)+"–"+hrs(e.finish)));item.append(label);
  const track=make("div",null,"track");
  if(e.blocked)track.append(make("span","BLOCKED","blocked-label"));else {const bar=make("span",null,"bar "+(e.rtoMet?"":"late"));bar.style.marginLeft=(e.start/scale*100)+"%";bar.style.width=(e.duration/scale*100)+"%";track.append(bar)}
  item.append(track);$("timeline").append(item);
 }
 const advice=[];
 for(const e of result.entries){
  if(e.blocked)advice.push(e.name+": restore "+e.missing.map(x=>map.get(x)).join(", ")+" first.");
  if(!e.rpoMet)advice.push(e.name+": review backup frequency; snapshot age exceeds RPO by "+hrs(e.rpoGap)+".");
  if(e.rtoMet===false)advice.push(e.name+": reduce restore delay or revisit recovery priority; estimated RTO gap "+hrs(e.rtoGap)+".");
  if(!e.tested)advice.push(e.name+": rehearse and verify a restore in an authorized test environment.");
 }
 $("advice").replaceChildren(...(advice.length?advice:["Practice the plan regularly. Confirm backups are accessible, usable and tested."]).map(t=>make("li",t)));
 if(focus){let b=[...$("queue").querySelectorAll("button")].find(x=>x.dataset.focus===focus.id+focus.dir&&!x.disabled);
  if(!b)b=[...$("queue").querySelectorAll("button")].find(x=>x.dataset.focus.startsWith(focus.id)&&!x.disabled);b?.focus();}
}
render();
