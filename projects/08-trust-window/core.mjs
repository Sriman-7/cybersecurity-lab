const DAY=86400000;
export const baseline='2026-12-31';
export const inventory=[
 {id:'TW-01',service:'Harbor portal',team:'Platform',expires:'2026-12-29'},
 {id:'TW-02',service:'Beacon API',team:'Platform',expires:'2026-12-31'},
 {id:'TW-03',service:'Cedar gateway',team:'Network',expires:'2027-01-03'},
 {id:'TW-04',service:'Orbit dashboard',team:'Apps',expires:'2027-01-14'},
 {id:'TW-05',service:'Slate identity',team:'Identity',expires:'2027-01-22'},
 {id:'TW-06',service:'Meadow reports',team:'Apps',expires:'2027-03-02'},
 {id:'TW-07',service:'North relay',team:'Network',expires:null},
 {id:'TW-08',service:'Juniper archive',team:null,expires:'2027-03-14'}
];
export function dayNumber(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const ms=Date.parse(value+'T00:00:00Z');
 if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==value)return null;
 return ms/DAY;
}
export const labels={expired:'Expired',due:'Renew soon',healthy:'Outside window',unknown:'Unknown expiry'};
export function review(rows,asOf,horizon){
 const reference=dayNumber(asOf);
 if(reference===null)throw new Error('Choose a valid reference date.');
 if(![7,14,30].includes(horizon))throw new Error('Choose a 7, 14 or 30 day window.');
 return rows.map(r=>{
  const end=dayNumber(r.expires);
  const days=end===null?null:end-reference;
  const state=days===null?'unknown':days<=0?'expired':days<=horizon?'due':'healthy';
  const ownerMissing=typeof r.team!=='string'||!r.team.trim();
  return {...r,days,state,ownerMissing};
 });
}
export function totals(rows){
 const count={expired:0,due:0,healthy:0,unknown:0,unassigned:0};
 for(const r of rows){count[r.state]++;if(r.ownerMissing)count.unassigned++}
 return count;
}
const rank={expired:0,due:1,unknown:2,healthy:3};
export function prioritize(rows){
 return [...rows].sort((a,b)=>rank[a.state]-rank[b.state]||(a.days??Infinity)-(b.days??Infinity)||a.id.localeCompare(b.id));
}
export function actionFor(row){
 const actions={
 expired:'Escalate; verify current served certificate and arrange an authorized replacement.',
 due:'Schedule renewal with the service owner and confirm deployment.',
 unknown:'Confirm expiry from the approved certificate inventory.',
 healthy:'Keep the renewal date under review.'
 };
 return (row.ownerMissing?'Assign an accountable owner. ':'')+actions[row.state];
}
