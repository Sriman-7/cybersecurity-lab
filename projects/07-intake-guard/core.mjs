export const fields = ['memberId','team','role','active'];
export const teams = ['ORBIT','NOVA','ATLAS'];
export const roles = ['reader','editor'];
export const sample = [
 {memberId:'LAB-001',team:'ORBIT',role:'reader',active:true},
 {memberId:'LAB-002',team:'NOVA',role:'editor',active:false},
 {memberId:'LAB-003',team:'ATLAS',role:'reader',active:true},
 {memberId:'LAB-004',team:'NOVA',role:'owner',active:true},
 {memberId:'LAB-005',team:'ORBIT',active:true},
 {memberId:'LAB-006',team:'ATLAS',role:'reader',active:true,extra:'demo'},
 {memberId:'LAB-007',team:'NOVA',role:'reader',active:true},
 {memberId:'LAB-007',team:'ORBIT',role:'editor',active:false},
 {memberId:'LAB-008',team:'ATLAS',role:'reader',active:'yes'},
 {memberId:'LAB-009',team:'ORBIT',role:'reader',active:false}
];
const idValid = v => typeof v === 'string' && /^LAB-[0-9]{3}$/.test(v);
const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
export function validate(rows) {
 if (!Array.isArray(rows)) throw new Error('Input must be a JSON array.');
 if (rows.length > 200) throw new Error('Limit: 200 fictional records.');
 const counts = new Map();
 for (const row of rows) if (record(row) && idValid(row.memberId)) counts.set(row.memberId,(counts.get(row.memberId)||0)+1);
 const results = rows.map((row,index) => {
  const reasons = [];
  const add = (code,message) => reasons.push({code,message});
  if (!record(row)) add('shape','Expected an object.');
  else {
   for(const f of fields) if(!Object.hasOwn(row,f)) add('missing','Missing '+f);
   if(Object.keys(row).some(k=>!fields.includes(k))) add('unknown','Unexpected field present');
   if(Object.hasOwn(row,'memberId') && !idValid(row.memberId)) add('invalid','memberId must match LAB-000');
   if(Object.hasOwn(row,'team') && !teams.includes(row.team)) add('invalid','Team must be ORBIT, NOVA or ATLAS');
   if(Object.hasOwn(row,'role') && !roles.includes(row.role)) add('invalid','Role must be reader or editor');
   if(Object.hasOwn(row,'active') && typeof row.active !== 'boolean') add('invalid','Active must be true or false');
   if(counts.get(row.memberId)>1) add('duplicate','Duplicate ID — every occurrence held');
  }
  return {number:index+1,id:record(row)&&idValid(row.memberId)?row.memberId:'—',reasons,accepted:reasons.length===0,
    value:reasons.length===0?Object.fromEntries(fields.map(f=>[f,row[f]])):null};
 });
 return {results,accepted:results.filter(r=>r.accepted).map(r=>r.value)};
}
export function parseAndValidate(text) {
 if(typeof text!=='string'||text.length>60000) throw new Error('Input exceeds the 60,000 character limit.');
 let rows;
 try { rows=JSON.parse(text); } catch { throw new Error('Invalid JSON. Review syntax, then run again.'); }
 return validate(rows);
}
