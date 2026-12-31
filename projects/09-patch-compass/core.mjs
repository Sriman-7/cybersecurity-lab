export const inventory = [
 {id:'PT-101',name:'Atlas gateway',severity:'high',exposure:'public',criticality:'critical',control:false,owner:'Platform'},
 {id:'PT-102',name:'Maple reporting',severity:'medium',exposure:'internal',criticality:'standard',control:true,owner:'Data'},
 {id:'PT-103',name:'Cedar checkout',severity:'critical',exposure:'public',criticality:'critical',control:true,owner:'Commerce'},
 {id:'PT-104',name:'Reed archive',severity:'low',exposure:'isolated',criticality:'standard',control:true,owner:'Records'},
 {id:'PT-105',name:'Haven identity',severity:'high',exposure:'internal',criticality:'critical',control:false,owner:''},
 {id:'PT-106',name:'Moss staging',severity:'unknown',exposure:'internal',criticality:'standard',control:false,owner:'Engineering'},
 {id:'PT-107',name:'Sable worker',severity:'medium',exposure:'public',criticality:'standard',control:false,owner:'Platform'},
 {id:'PT-108',name:'Opal console',severity:'critical',exposure:'isolated',criticality:'standard',control:true,owner:'Support'}
];
const levels = {critical:4, high:3,medium:2,low:1};
const exposure = {public:3,internal:1,isolated:0};
const importance = {critical:2,standard:0};
export const labels={urgent:'Urgent',planned:'Planned',routine:'Routine',verify:'Verify evidence'};
export function classify(record,{creditControls=false}={}){
 if(!record || typeof record!=='object') throw new TypeError('Record required');
 const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
 const gap = typeof record.owner!=='string'||!record.owner.trim();
 if(!own(levels,record.severity)||!own(exposure,record.exposure)||!own(importance,record.criticality)||typeof record.control!=='boolean')
   return {...record,ownerGap:gap,score:null,tier:'verify',reason:'Incomplete or unknown impact, exposure, criticality or controls; verify the evidence before scheduling.'};
 const reduction=creditControls&&record.control?1:0;
 const score=Math.max(0,levels[record.severity]+exposure[record.exposure]+importance[record.criticality]-reduction);
 const tier=score>=7?'urgent':score>=4?'planned':'routine';
 return {...record,ownerGap:gap,score,tier,reason:'Severity '+levels[record.severity]+' + exposure '+exposure[record.exposure]+' + criticality '+importance[record.criticality]+' − control credit '+reduction+'.'};
}
export const review=(rows,options)=>rows.map(r=>classify(r,options)).sort((a,b)=>{
 const rank={urgent:0,verify:1,planned:2,routine:3};
 return rank[a.tier]-rank[b.tier] || (b.score??0)-(a.score??0)||String(a.id).localeCompare(String(b.id));
});
export function summarize(rows){return rows.reduce((a,r)=>{a[r.tier]++;a.gaps+=Number(r.ownerGap);return a;},{urgent:0,planned:0,routine:0,verify:0,gaps:0});}
export function nextStep(row){return (row.ownerGap?'Assign an accountable owner. ':'')+({urgent:'Review immediately; agree mitigation and validation.',verify:'Resolve evidence gaps before assigning priority.',planned:'Schedule in the next approved maintenance window.',routine:'Track in routine maintenance; verify after changes.'}[row.tier]);}
