// Educational lab: deliberately finite, synthetic data and purpose-specific allowlists.
export const fields = Object.freeze([
 ['service','Service','Operational context'],['event','Action','Event category'],['outcome','Outcome','Reliability signal'],['duration','Latency bucket','Coarse performance'],
 ['actor','Demo actor','Unnecessary individual identifier'],['session','Demo session','Unnecessary correlation identifier'],['device','Demo device','Unnecessary device identifier'],['note','Demo note','Unstructured text']
]);
export const sample = Object.freeze([
 {service:'Library',event:'Read',outcome:'OK',duration:'Fast',actor:'Person-A',session:'Session-01',device:'Device-X',note:'Fictional note A'},
 {service:'Library',event:'Read',outcome:'OK',duration:'Fast',actor:'Person-B',session:'Session-02',device:'Device-Y',note:'Fictional note B'},
 {service:'Portal',event:'Save',outcome:'Retry',duration:'Slow',actor:'Person-A',session:'Session-01',device:'Device-X',note:'Fictional note C'},
 {service:'Portal',event:'Read',outcome:'OK',duration:'Fast',actor:'Person-C',session:'Session-03',device:'Device-Z',note:'Fictional note D'},
 {service:'Library',event:'Save',outcome:'Retry',duration:'Slow',actor:'Person-B',session:'Session-02',device:'Device-Y',note:'Fictional note E'},
 {service:'Portal',event:'Save',outcome:'OK',duration:'Medium',actor:'Person-D',session:'Session-04',device:'Device-W',note:'Fictional note F'},
].map(Object.freeze));
export const policies=Object.freeze({
 reliability:Object.freeze({title:'Reliability review',description:'Keep coarse operational fields per event; remove individual identifiers and free text.',keep:Object.freeze(['service','event','outcome','duration']),aggregate:false}),
 usage:Object.freeze({title:'Usage overview',description:'Count actions by service. Remove row-level outcomes, timing and individual identifiers.',keep:Object.freeze(['service','event']),aggregate:true})
});
const allowed=Object.freeze({service:['Library','Portal'],event:['Read','Save'],outcome:['OK','Retry'],duration:['Fast','Medium','Slow']});
export function minimize(records, purpose){
 if(!Object.hasOwn(policies,purpose)) throw new TypeError('Unknown purpose');
 if(!Array.isArray(records)||records.length>100) throw new TypeError('Expected at most 100 demo rows');
 const p=policies[purpose], projected=records.map(record=>{
  if(!record||typeof record!=='object'||Array.isArray(record)) throw new TypeError('Invalid row');
  return Object.fromEntries(p.keep.map(key=>{
    if(!Object.hasOwn(record,key)||!allowed[key].includes(record[key])) throw new TypeError('Invalid demo value: '+key);
    return [key,record[key]];
  }));
 });
 let rows=projected;
 if(p.aggregate){
  const counts=new Map();
  for(const {service,event} of projected){
   const key=service+'|'+event; const prior=counts.get(key);
   counts.set(key,{service,event,count:(prior?.count??0)+1});
  }
  rows=[...counts.values()].sort((a,b)=>(a.service+'|'+a.event).localeCompare(b.service+'|'+b.event));
 }
 const inputCells=records.reduce((n,r)=>n+Object.keys(r).length,0);
 const retainedCells=projected.length*p.keep.length;
 return {purpose,rows,inputRows:records.length,inputCells,removedCells:inputCells-retainedCells,outputRows:rows.length,outputCells:rows.reduce((n,r)=>n+Object.keys(r).length,0),keep:[...p.keep]};
}
