// Synthetic account readiness classroom model; no credentials, no remote requests.
export const sample = Object.freeze([
  {id:'A-01',name:'Finance workspace',owner:'Finance',privileged:true,method:'sms',enrolled:true,recovery:true},
  {id:'A-02',name:'Support console',owner:'Support',privileged:true,method:'passkey',enrolled:true,recovery:true},
  {id:'A-03',name:'Design board',owner:'Creative',privileged:false,method:'totp',enrolled:true,recovery:true},
  {id:'A-04',name:'Training portal',owner:'People',privileged:false,method:'none',enrolled:false,recovery:false},
  {id:'A-05',name:'Inventory dashboard',owner:'Operations',privileged:false,method:'sms',enrolled:true,recovery:true},
  {id:'A-06',name:'Build workspace',owner:'Engineering',privileged:true,method:'totp',enrolled:true,recovery:true},
  {id:'A-07',name:'Shared calendar',owner:'People',privileged:false,method:'passkey',enrolled:null,recovery:true},
  {id:'A-08',name:'Documentation hub',owner:'Engineering',privileged:false,method:'passkey',enrolled:true,recovery:null},
].map(Object.freeze));
export const methods = Object.freeze({none:'No MFA',sms:'SMS code',totp:'Authenticator code',passkey:'Passkey / security key'});
export const tiers = Object.freeze(['Action required','Review evidence','Strengthen','Ready']);
const order = Object.fromEntries(tiers.map((t,i)=>[t,i]));
const tri = x => x===true || x===false || x===null;
export function classify(record, allResistant=false) {
  const valid = record && typeof record === 'object' && typeof record.privileged==='boolean'
    && Object.hasOwn(methods,record.method) && tri(record.enrolled) && tri(record.recovery);
  if (!valid) return {tier:'Review evidence',reasons:['Missing or invalid required fields.'],next:'Verify the inventory record before making a decision.'};
  const {method,privileged,enrolled,recovery}=record;
  const resistant=method==='passkey';
  const urgent=[],unknown=[],improve=[];
  if(method==='none') urgent.push('No MFA method recorded.');
  if(enrolled===false) urgent.push('Enrollment test failed or has not been completed.');
  if(recovery===false) urgent.push('Recovery procedure is not verified.');
  if((privileged||allResistant)&&!resistant&&method!=='none') urgent.push('This policy requires a phishing-resistant method.');
  if(enrolled===null) unknown.push('Enrollment evidence is unknown.');
  if(recovery===null) unknown.push('Recovery evidence is unknown.');
  if(method==='sms' && !privileged && !allResistant) improve.push('SMS is not phishing-resistant; move to a stronger method.');
  const reasons=[...urgent,...unknown,...improve];
  if(urgent.length) return {tier:'Action required',reasons,next:'Arrange an owner-approved enrollment or recovery validation.'};
  if(unknown.length) return {tier:'Review evidence',reasons,next:'Collect enrollment and recovery evidence.'};
  if(improve.length) return {tier:'Strengthen',reasons,next:'Plan a stronger MFA method.'};
  return {tier:'Ready',reasons:['Method and evidence satisfy the selected fictional policy.'],next:'Periodically review recovery and enrollment evidence.'};
}
export function summarize(records, allResistant=false) {
  const counts=Object.fromEntries(tiers.map(t=>[t,0]));
  const rows=records.map(r=>({...r,...classify(r,allResistant)}));
  for(const r of rows) counts[r.tier]++;
  rows.sort((a,b)=>order[a.tier]-order[b.tier]||String(a.id).localeCompare(String(b.id)));
  return {counts,rows,total:rows.length};
}
export function simulate(record, updates) {
  const allowed=['method','enrolled','recovery'];
  if(!record||typeof updates!=='object'||updates===null||Object.keys(updates).some(k=>!allowed.includes(k))) throw new TypeError('Only classroom evidence and method may change.');
  const next={...record,...updates};
  if(!Object.hasOwn(methods,next.method)||!tri(next.enrolled)||!tri(next.recovery)) throw new TypeError('Invalid simulated evidence.');
  return next;
}
