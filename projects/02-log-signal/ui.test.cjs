// Lightweight DOM contract tests for the actual event handlers.
// These don't simulate layout or substitute for a real browser smoke test.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const core=require('./core.js');
class Element {
  constructor(tag='div'){this.tag=tag;this.children=[];this.dataset={};this.attributes={};this.handlers={};this.textContent='';this.value='';}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  setAttribute(key,value){this.attributes[key]=value;}
  addEventListener(name,handler){this.handlers[name]=handler;}
  querySelectorAll(tag){return this.children.filter(child=>child.tag===tag);}
  fire(type){assert.equal(typeof this.handlers[type],'function');this.handlers[type]();}
}
function setup(){
  const html=fs.readFileSync(__dirname+'/index.html','utf8');
  const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
  const els=Object.fromEntries(ids.map(id=>[id,new Element()]));
  const document={getElementById:id=>els[id]||null,createElement:tag=>new Element(tag)};
  vm.runInNewContext(fs.readFileSync(__dirname+'/app.js','utf8'),{document,LogSignal:core});
  return els;
}
test('sample populates cards and inspector; normal event is selectable',()=>{
  const e=setup();e.sample.fire('click');assert.equal(e.total.textContent,10);
  assert.equal(e.reviewCount.textContent,2);assert.equal(e.deniedCount.textContent,4);assert.equal(e.actors.textContent,3);
  assert.match(e.detail.textContent,/3 denied sign-ins/);
  const first=e.list.children[0];first.fire('click');
  assert.match(e.detail.textContent,/No review rule matched/);
  assert.equal(first.attributes['aria-pressed'],'true');
});
test('filter to review, search none, reset and clear',()=>{
  const e=setup();e.sample.fire('click');e.mode.value='review';e.mode.fire('change');
  assert.equal(e.list.querySelectorAll('button').length,2);
  e.query.value='not-present';e.query.fire('input');
  assert.equal(e.list.querySelectorAll('button').length,0);
  assert.match(e.list.children[0].textContent,/No matching events/);
  e.reset.fire('click');assert.equal(e.list.querySelectorAll('button').length,10);
  e.clear.fire('click');assert.equal(e.total.textContent,0);assert.equal(e.source.value,'');
});
test('invalid pasted data removes old results and reports error',()=>{
  const e=setup();e.sample.fire('click');e.source.value='not JSON';e.analyze.fire('click');
  assert.match(e.error.textContent,/invalid JSON/);assert.equal(e.total.textContent,0);
  assert.equal(e.list.querySelectorAll('button').length,0);
  assert.equal(e['detail-title'].textContent,'Select an event');
});

