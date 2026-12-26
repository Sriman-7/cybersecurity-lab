const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const core=require('./core.js');
class Element{
  constructor(tag='div'){this.tag=tag;this.children=[];this.attributes={};this.handlers={};this.dataset={};this.textContent='';this.value='';this.hidden=false;this.disabled=false;}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;}
  setAttribute(key,value){this.attributes[key]=value;}
  addEventListener(name,handler){this.handlers[name]=handler;}
  fire(type){assert.equal(typeof this.handlers[type],'function');this.handlers[type]();}
}
function setup(){
  const html=fs.readFileSync(__dirname+'/index.html','utf8');
  const els=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
  els.filter.value='all';
  const buttons=[...html.matchAll(/data-choice="([^"]+)"/g)].map(m=>{const b=new Element('button');b.dataset.choice=m[1];return b;});
  const document={getElementById:id=>els[id]||null,querySelectorAll:()=>buttons,createElement:tag=>new Element(tag)};
  vm.runInNewContext(fs.readFileSync(__dirname+'/app.js','utf8'),{document,AccessCompass:core});
  return {els,buttons};
}
test('initial queue, decision feedback and revision',()=>{
  const {els:e,buttons:b}=setup();assert.equal(e.queue.children.length,6);assert.equal(e.reviewed.textContent,'0/6');
  b[1].fire('click');assert.equal(e.reviewed.textContent,'1/6');assert.match(e.feedbackTitle?.textContent??e['feedback-title'].textContent,/Consider/);
  b[0].fire('click');assert.equal(e.reviewed.textContent,'1/6');assert.equal(e.aligned.textContent,'1');assert.equal(e['feedback-title'].textContent,'Aligned with the rubric');
});
test('pending filter, next, and reset',()=>{
  const {els:e,buttons:b}=setup();b[0].fire('click');e.filter.value='pending';e.filter.fire('change');assert.equal(e.queue.children.length,5);
  assert.equal(e['case-id'].textContent,'AC-02');b[2].fire('click');assert.match(e['feedback-text'].textContent,/inactive/);
  e.next.fire('click');assert.equal(e['case-id'].textContent,'AC-03');
  e.reset.fire('click');assert.equal(e.reviewed.textContent,'0/6');assert.equal(e.queue.children.length,6);
});
test('answered filter with no decisions shows empty view',()=>{
  const {els:e}=setup();e.filter.value='answered';e.filter.fire('change');assert.equal(e.empty.hidden,false);assert.equal(e['case-content'].hidden,true);
});

