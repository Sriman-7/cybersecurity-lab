const {test} = require('node:test');
const assert = require('node:assert/strict');
const {parse,analyze,select,sample} = require('./core.js');
const make=(timestamp,actor='demo',action='sign_in',outcome='denied')=>JSON.stringify({timestamp,actor,action,outcome,resource:'Practice'});
const at=hh=>`2026-12-25T09:${hh}Z`;
test('sample totals and explainable flags',()=>{
  const rows=analyze(parse(sample));
  assert.equal(rows.length,10);assert.equal(rows.filter(e=>e.review).length,2);
  assert.equal(rows.filter(e=>e.outcome==='denied').length,4);
  assert.equal(rows.find(e=>e.action==='permission_change').review,true);
  assert.match(rows.find(e=>e.timestamp===at('05:00')).reason,/3 denied/);
});
test('five minute inclusive boundary and chronological sort',()=>{
  const rows=analyze(parse([make(at('05:00')),make(at('00:00')),make(at('01:00'))].join('\n')));
  assert.deepEqual(rows.map(e=>e.review),[false,false,true]);
});
test('outside five minute window is not flagged',()=>{
  const rows=analyze(parse([make(at('00:00')),make(at('01:00')),make(at('05:01'))].join('\n')));
  assert.equal(rows[2].review,false);
});
test('actors and outcomes are separated',()=>{
  const rows=analyze(parse([make(at('00:00'),'a'),make(at('01:00'),'b'),make(at('02:00'),'a','sign_in','success'),make(at('03:00'),'a')].join('\n')));
  assert.equal(rows.some(e=>e.review),false);
});
test('denied permission change not flagged by successful-change rule',()=>assert.equal(analyze(parse(make(at('00:00'),'a','permission_change')))[0].review,false));
test('filters and search',()=>{
  const rows=analyze(parse(sample));assert.equal(select(rows,'review','ALEX').length,1);assert.equal(select(rows,'denied','').length,4);assert.equal(select(rows,'all','missing').length,0);
});
test('invalid JSON gives line number',()=>assert.throws(()=>parse(make(at('00:00'))+'\nno'),/Line 2/));
test('invalid dates and unsupported action',()=>{
  assert.throws(()=>parse(make('2026-02-30T09:00:00Z')),/timestamp/);
  assert.throws(()=>parse(make(at('00:00'),'a','unknown')),/unsupported/);
});
test('empty, oversize and record cap',()=>{
  assert.throws(()=>parse(' '),/at least one/);assert.throws(()=>parse('x'.repeat(150001)),/150,000/);
  assert.throws(()=>parse(Array(1001).fill(make(at('00:00'))).join('\n')),/1,000/);
});
test('malformed object or actor is rejected',()=>{
  assert.throws(()=>parse('null'),/object/);assert.throws(()=>parse(make(at('00:00'),'  ')),/actor/);
});

