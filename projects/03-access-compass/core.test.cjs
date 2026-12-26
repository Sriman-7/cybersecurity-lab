const {test}=require('node:test');
const assert=require('node:assert/strict');
const {cases,recommendation,decide,summarize,visibleCases}=require('./core.js');
test('six distinct fictional grants with all rubric outcomes',()=>{
  assert.equal(cases.length,6);assert.equal(new Set(cases.map(c=>c.id)).size,6);
  assert.deepEqual(cases.map(c=>recommendation(c).choice),['keep','remove','review','remove','review','keep']);
});
test('inactive identity takes priority over other review flags',()=>{
  assert.equal(recommendation({...cases[1],approval:''}).choice,'remove');
});
test('expired grant takes priority over excess access',()=>{
  assert.equal(recommendation({...cases[2],expired:true}).choice,'remove');
});
test('missing approval and excess privileges have reasons',()=>{
  assert.match(recommendation(cases[2]).reason,/exceeds/);
  assert.match(recommendation(cases[4]).reason,/missing/);
});
test('decisions are immutable and revisions do not inflate count',()=>{
  const original={};const one=decide(original,'AC-01','review');const revised=decide(one,'AC-01','keep');
  assert.deepEqual(original,{});assert.equal(one['AC-01'],'review');
  assert.deepEqual(summarize(revised),{total:6,completed:1,aligned:1,remaining:5});
});
test('invalid decision and id rejected',()=>{
  assert.throws(()=>decide({},'AC-99','keep'),/Unknown case/);
  assert.throws(()=>decide({},'AC-01','grant'),/Unknown decision/);
});
test('answered and pending views',()=>{
  const decisions=decide({},'AC-02','remove');
  assert.deepEqual(visibleCases(decisions,'answered').map(c=>c.id),['AC-02']);
  assert.equal(visibleCases(decisions,'pending').length,5);
  assert.equal(visibleCases(decisions,'all').length,6);
});
test('correct completion and zero reset',()=>{
  const all=Object.fromEntries(cases.map(c=>[c.id,recommendation(c).choice]));
  assert.deepEqual(summarize(all),{total:6,completed:6,aligned:6,remaining:0});
  assert.deepEqual(summarize({}),{total:6,completed:0,aligned:0,remaining:6});
});

