import test from 'node:test';
import assert from 'node:assert/strict';
// Minimal DOM seam tests the actual event handlers, independent of browser layout.
class El{
 constructor(){this.value='';this.textContent='';this.children=[];this.dataset={};this.attributes={};this.listeners={};this.hidden=false}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attributes[k]=v}
 addEventListener(k,fn){this.listeners[k]=fn}
 trigger(k){this.listeners[k]?.()}
}
const ids=['findings','problem','headers','transport','seen','review','missing','parse-note','run','reset'];
const elements=Object.fromEntries(ids.map(i=>[i,new El()]));
const presets=['basic','mixed','baseline','http'].map(id=>Object.assign(new El(),{dataset:{preset:id}}));
globalThis.document={getElementById:id=>elements[id],querySelectorAll:()=>presets,createElement:()=>new El()};
await import('./app.mjs');
test('initial partial example renders five findings and counts',()=>{assert.equal(elements.seen.textContent,'3');assert.equal(elements.review.textContent,'2');assert.equal(elements.findings.children.length,5)});
test('preset button and transport input update findings',()=>{presets[2].trigger('click');assert.equal(elements.seen.textContent,'5');assert.equal(presets[2].attributes['aria-pressed'],'true');elements.transport.value='http';elements.transport.trigger('change');assert.equal(elements.review.textContent,'1')});
test('review reports bad syntax and reset restores selected preset',()=>{elements.headers.value='broken line';elements.run.trigger('click');assert.match(elements['parse-note'].textContent,/Unparsed lines: 1/);elements.reset.trigger('click');assert.equal(elements.seen.textContent,'5');assert.equal(elements['parse-note'].textContent,'')});
test('oversized block shows error and clears old results',()=>{elements.headers.value='x'.repeat(12001);elements.run.trigger('click');assert.equal(elements.problem.hidden,false);assert.equal(elements.seen.textContent,'—');assert.equal(elements.findings.children.length,0)});
