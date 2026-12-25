/* Pure parsing and review rules. No networking or storage. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LogSignal = factory();
})(globalThis, function () {
  'use strict';
  const actions = ['sign_in', 'file_access', 'permission_change', 'sign_out'];
  const outcomes = ['success', 'denied'];
  const MAX_CHARS = 150000;
  const MAX_ROWS = 1000;
  const sample = [
    ['09:00:00','demo-alex','sign_in','success','Training portal'],
    ['09:01:00','demo-river','file_access','success','Practice document'],
    ['09:02:00','demo-alex','sign_in','denied','Training portal'],
    ['09:03:30','demo-alex','sign_in','denied','Training portal'],
    ['09:04:00','demo-river','file_access','denied','Practice archive'],
    ['09:05:00','demo-alex','sign_in','denied','Training portal'],
    ['09:07:00','demo-sam','permission_change','success','Demo workspace'],
    ['09:09:00','demo-alex','sign_in','success','Training portal'],
    ['09:12:00','demo-river','sign_out','success','Training portal'],
    ['09:14:00','demo-sam','file_access','success','Practice document']
  ].map(([time, actor, action, outcome, resource]) => JSON.stringify({
    timestamp: '2026-12-25T'+time+'Z', actor, action, outcome, resource
  })).join('\n');

  function parse(text) {
    if (typeof text !== 'string' || text.length > MAX_CHARS) throw new Error('Use text under 150,000 characters.');
    const rows = text.split(/\r?\n/).map((value,index)=>({value,line:index+1})).filter(r=>r.value.trim());
    if (!rows.length) throw new Error('Add at least one JSON log line.');
    if (rows.length > MAX_ROWS) throw new Error('Maximum 1,000 events.');
    const events = rows.map(({value,line}) => {
      let obj;
      try { obj = JSON.parse(value); } catch { throw new Error('Line '+line+': invalid JSON.'); }
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('Line '+line+': expected an event object.');
      const {timestamp,actor,action,outcome,resource} = obj;
      if (typeof timestamp !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(timestamp) ||
          !Number.isFinite(Date.parse(timestamp)) || new Date(timestamp).toISOString().replace('.000Z','Z') !== timestamp)
        throw new Error('Line '+line+': use a valid UTC timestamp, ending in Z.');
      if (typeof actor !== 'string' || !actor.trim() || actor.length > 80 ||
          typeof resource !== 'string' || !resource.trim() || resource.length > 120)
        throw new Error('Line '+line+': actor and resource must be short non-empty strings.');
      if (!actions.includes(action) || !outcomes.includes(outcome))
        throw new Error('Line '+line+': unsupported action or outcome.');
      return {id:line, timestamp, time:Date.parse(timestamp), actor, action, outcome, resource};
    });
    return events.sort((a,b)=>a.time-b.time || a.id-b.id);
  }
  function analyze(events) {
    const failed = new Map();
    return events.map(e => {
      let reason = '';
      if (e.action === 'permission_change' && e.outcome === 'success') {
        reason = 'A successful permission change deserves an authorization review.';
      } else if (e.action === 'sign_in' && e.outcome === 'denied') {
        const times = (failed.get(e.actor) || []).filter(t=>e.time-t<=300000);
        times.push(e.time);
        failed.set(e.actor,times);
        if (times.length >= 3) reason = 'At least 3 denied sign-ins for this actor in 5 minutes (including this event).';
      }
      return {...e, review:Boolean(reason), reason:reason || 'No review rule matched this event. This does not prove it is safe.'};
    });
  }
  function select(events, mode, query) {
    const q = String(query||'').trim().toLowerCase();
    return events.filter(e => (mode==='all' || (mode==='review'&&e.review) || (mode==='denied'&&e.outcome==='denied')) &&
      [e.actor,e.action,e.outcome,e.resource,e.reason].some(s=>s.toLowerCase().includes(q)));
  }
  return {parse, analyze, select, sample, MAX_CHARS};
});

