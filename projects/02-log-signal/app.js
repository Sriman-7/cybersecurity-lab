'use strict';
const $ = id => document.getElementById(id);
const {parse,analyze,select,sample} = LogSignal;
let events = [], selected = null;
const pretty = s => s.replaceAll('_',' ').replace(/^./, c=>c.toUpperCase());
function node(tag,text,cls){const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el;}
function inspect(event){
  selected=event?.id??null;
  $('detail-title').textContent=event?pretty(event.action):'Select an event';
  $('detail').textContent=event?event.reason:'Choose a timeline row to read the review reason.';
  $('metadata').replaceChildren();
  if(event) for(const [key,value] of [['Time',event.timestamp],['Actor',event.actor],['Outcome',pretty(event.outcome)],['Resource',event.resource],['Review',event.review?'Needs review':'No rule matched']]){
    $('metadata').append(node('dt',key),node('dd',value));
  }
  for(const b of $('list').querySelectorAll('button')) b.setAttribute('aria-pressed',String(Number(b.dataset.id)===selected));
}
function render(){
  $('total').textContent=events.length;
  $('reviewCount').textContent=events.filter(e=>e.review).length;
  $('deniedCount').textContent=events.filter(e=>e.outcome==='denied').length;
  $('actors').textContent=new Set(events.map(e=>e.actor)).size;
  const visible=select(events,$('mode').value,$('query').value);
  $('summary').textContent=events.length?visible.length+' of '+events.length+' events · UTC time':'Load sample logs to start.';
  $('list').replaceChildren();
  if(!visible.length) $('list').append(node('p',events.length?'No matching events. Reset filters to see all events.':'Your event timeline will appear here.','empty'));
  for(const event of visible) {
    const button=node('button','','event');button.dataset.id=event.id;button.type='button';button.setAttribute('aria-pressed','false');
    const time=node('time',event.timestamp.slice(11,19));time.dateTime=event.timestamp;
    const desc=node('span','');desc.append(node('strong',pretty(event.action)),node('span',event.actor+' · '+pretty(event.outcome),'actor'));
    button.append(time,desc,node('span',event.review?'Review':'No flag',event.review?'tag flag':'tag'));
    button.addEventListener('click',()=>inspect(event));$('list').append(button);
  }
  inspect(visible.find(e=>e.id===selected)||visible.find(e=>e.review)||visible[0]||null);
}
function resetFilters(){ $('query').value='';$('mode').value='all';render(); }
function load(text){
  try {
    const next=analyze(parse(text));events=next;selected=null;$('error').textContent='';resetFilters();
  } catch(err) {
    events=[];selected=null;render();$('error').textContent=err.message+' No events were loaded.';
  }
}
$('sample').addEventListener('click',()=>{$('source').value=sample;load(sample);});
$('analyze').addEventListener('click',()=>load($('source').value));
$('clear').addEventListener('click',()=>{$('source').value='';events=[];selected=null;$('error').textContent='';resetFilters();});
$('reset').addEventListener('click',resetFilters);
$('mode').addEventListener('change',render);
$('query').addEventListener('input',render);

