(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.AccessCompass=factory();
})(globalThis,function(){
  'use strict';
  const choices=Object.freeze(['keep','review','remove']);
  const cases=Object.freeze([
    {id:'AC-01',actor:'Avery',role:'Support analyst',resource:'Ticket queue',grant:'Read',needed:'Read',active:true,approval:'APR-101',expired:false,context:'Current support duty; approved read-only access.'},
    {id:'AC-02',actor:'Blake',role:'Former contractor',resource:'Project files',grant:'Write',needed:'None',active:false,approval:'APR-102',expired:false,context:'Contract ended; identity is inactive.'},
    {id:'AC-03',actor:'Casey',role:'Marketing analyst',resource:'Campaign reports',grant:'Admin',needed:'Read',active:true,approval:'APR-103',expired:false,context:'Role requires viewing reports, not administration.'},
    {id:'AC-04',actor:'Drew',role:'Temporary reviewer',resource:'Training archive',grant:'Read',needed:'Read',active:true,approval:'APR-104',expired:true,context:'Temporary grant ended yesterday.'},
    {id:'AC-05',actor:'Emery',role:'Developer',resource:'Demo repository',grant:'Write',needed:'Write',active:true,approval:'',expired:false,context:'Business need matches, but no approval record is linked.'},
    {id:'AC-06',actor:'Finley',role:'Team lead',resource:'Project notes',grant:'Write',needed:'Write',active:true,approval:'APR-106',expired:false,context:'Active role, documented approval, matching access.'}
  ].map(Object.freeze));
  const rank=Object.freeze({None:0,Read:1,Write:2,Admin:3});
  function recommendation(grant){
    if(!grant.active || grant.expired){
      const reasons=[];
      if(!grant.active) reasons.push('Identity is inactive');
      if(grant.expired) reasons.push('the grant is expired');
      return {choice:'remove',reason:reasons.join('; ')+'. Propose removal through the owner; do not change access directly.'};
    }
    if(!grant.approval || rank[grant.grant]>rank[grant.needed]){
      const reasons=[];
      if(!grant.approval) reasons.push('Approval evidence is missing');
      if(rank[grant.grant]>rank[grant.needed]) reasons.push('the granted level exceeds the role’s stated need');
      return {choice:'review',reason:reasons.join('; ')+'. Ask the owner to verify and reduce access if appropriate.'};
    }
    return {choice:'keep',reason:'Active identity, current approval and no excess privilege in this fictional inventory. Revisit at the next review.'};
  }
  function decide(decisions,id,choice){
    if(!cases.some(c=>c.id===id))throw new Error('Unknown case');
    if(!choices.includes(choice))throw new Error('Unknown decision');
    return {...decisions,[id]:choice};
  }
  function summarize(decisions){
    let completed=0,aligned=0;
    for(const c of cases){
      if(choices.includes(decisions[c.id])) {
        completed++;
        if(decisions[c.id]===recommendation(c).choice)aligned++;
      }
    }
    return {total:cases.length,completed,aligned,remaining:cases.length-completed};
  }
  function visibleCases(decisions,filter){
    return cases.filter(c=>filter==='all'||(filter==='pending'&&!choices.includes(decisions[c.id]))||(filter==='answered'&&choices.includes(decisions[c.id])));
  }
  return Object.freeze({cases,choices,recommendation,decide,summarize,visibleCases});
});

