/** Pure, offline, synthetic backup-recovery planner. Time values are hours. */
export const scenarios = [
  {id:"weekday", name:"Weekday interruption", detail:"Five fictional services. Some backups are too old; an archive restore has never been rehearsed.",
   services:[
    {id:"identity",name:"Identity services",tier:"Foundation",depends:[],duration:1,backupAge:2,rpo:4,rto:3,tested:true},
    {id:"records",name:"Records database",tier:"Data",depends:["identity"],duration:2,backupAge:6,rpo:4,rto:6,tested:true},
    {id:"portal",name:"Customer portal",tier:"Application",depends:["identity","records"],duration:1,backupAge:2,rpo:4,rto:7,tested:true},
    {id:"support",name:"Support desk",tier:"Application",depends:["portal"],duration:1,backupAge:9,rpo:8,rto:8,tested:true},
    {id:"archive",name:"File archive",tier:"Storage",depends:[],duration:3,backupAge:20,rpo:24,rto:12,tested:false}
  ], initial:["portal","archive","identity","support","records"]},
  {id:"rehearsed",name:"After a backup drill",detail:"Recent fictional snapshots and shorter restore estimates. The same dependencies still apply.",
   services:[
    {id:"identity",name:"Identity services",tier:"Foundation",depends:[],duration:1,backupAge:1,rpo:4,rto:3,tested:true},
    {id:"records",name:"Records database",tier:"Data",depends:["identity"],duration:1,backupAge:2,rpo:4,rto:6,tested:true},
    {id:"portal",name:"Customer portal",tier:"Application",depends:["identity","records"],duration:1,backupAge:1,rpo:4,rto:7,tested:true},
    {id:"support",name:"Support desk",tier:"Application",depends:["portal"],duration:1,backupAge:3,rpo:8,rto:8,tested:true},
    {id:"archive",name:"File archive",tier:"Storage",depends:[],duration:2,backupAge:8,rpo:24,rto:12,tested:true}
  ],initial:["archive","support","portal","identity","records"]}
];
function validNumber(n,positive=false){return Number.isFinite(n)&&(positive?n>0:n>=0);}
export function validateServices(services){
 if(!Array.isArray(services)||!services.length||services.length>50)throw new Error("Expected 1–50 services");
 const map=new Map();
 for(const s of services){
  if(!s||typeof s.id!=="string"||!s.id||typeof s.name!=="string"||!s.name||map.has(s.id))throw new Error("Invalid or duplicate service");
  if(!validNumber(s.duration,true)||!validNumber(s.backupAge)||!validNumber(s.rpo)||!validNumber(s.rto)||typeof s.tested!=="boolean")throw new Error("Invalid restore, backup or objective value");
  if(!Array.isArray(s.depends)||new Set(s.depends).size!==s.depends.length)throw new Error("Invalid dependencies");
  map.set(s.id,s);
 }
 for(const s of services)for(const dep of s.depends)if(!map.has(dep)||dep===s.id)throw new Error("Unknown or self dependency");
 const visiting=new Set(),visited=new Set();
 function visit(id){
  if(visiting.has(id))throw new Error("Dependency cycle");
  if(visited.has(id))return;
  visiting.add(id);for(const d of map.get(id).depends)visit(d);
  visiting.delete(id);visited.add(id);
 }
 for(const id of map.keys())visit(id);
 return map;
}
export function dependencyFirst(services){
 const map=validateServices(services),done=new Set(),order=[];
 while(order.length<map.size){
  const next=services.filter(s=>!done.has(s.id)&&s.depends.every(d=>done.has(d)))
   .sort((a,b)=>a.rto-b.rto||a.duration-b.duration||(a.id<b.id?-1:a.id>b.id?1:0))[0];
  order.push(next.id);done.add(next.id);
 }
 return order;
}
export function moveService(order,id,offset){
 if(!Array.isArray(order)||!Number.isInteger(offset)||![-1,1].includes(offset)||!order.includes(id))throw new Error("Invalid move");
 const next=[...order],i=next.indexOf(id),j=i+offset;
 if(j<0||j>=next.length)return next;
 [next[i],next[j]]=[next[j],next[i]];return next;
}
export function evaluatePlan(services,order){
 const map=validateServices(services);
 if(!Array.isArray(order)||order.length!==map.size||new Set(order).size!==map.size||order.some(id=>!map.has(id)))throw new Error("Plan must contain each service exactly once");
 let time=0;const restored=new Set(),entries=[];
 for(const id of order){
  const s=map.get(id),missing=s.depends.filter(x=>!restored.has(x));
  const rpoGap=Math.max(0,s.backupAge-s.rpo);
  const blocked=missing.length>0;
  const start=blocked?null:time;const finish=blocked?null:time+s.duration;
  if(!blocked){time=finish;restored.add(id);}
  entries.push({...s,missing,blocked,start,finish,rpoGap,rpoMet:rpoGap===0,
   rtoGap:blocked?null:Math.max(0,finish-s.rto),rtoMet:blocked?null:finish<=s.rto});
 }
 return {entries,elapsed:time,scheduled:restored.size,blocked:entries.filter(e=>e.blocked).length,
 rpoMisses:entries.filter(e=>!e.rpoMet).length,rtoMisses:entries.filter(e=>e.rtoMet===false).length,
 untested:entries.filter(e=>!e.tested).length,allObjectivesMet:entries.every(e=>!e.blocked&&e.rpoMet&&e.rtoMet&&e.tested)};
}
