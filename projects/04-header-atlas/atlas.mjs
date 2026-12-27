// Header Atlas: offline educational checks of hand-written synthetic response headers.
// Not a scanner or a full browser-policy parser.
const KNOWN = new Set(['content-security-policy','content-security-policy-report-only','strict-transport-security','x-content-type-options','referrer-policy','x-frame-options','content-type']);
export const MAX_INPUT = 12000;
export const PRESETS = Object.freeze({
  basic: {title:'Unconfigured site', transport:'https', raw:'HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8'},
  mixed: {title:'Partially configured', transport:'https',raw:"HTTP/1.1 200 OK\nContent-Type: text/html\nContent-Security-Policy-Report-Only: default-src 'self'\nStrict-Transport-Security: max-age=0\nX-Content-Type-Options: nosniff\nReferrer-Policy: strict-origin-when-cross-origin\nX-Frame-Options: SAMEORIGIN"},
  baseline: {title:'Example baseline',transport:'https',raw:"HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nContent-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'\nStrict-Transport-Security: max-age=31536000\nX-Content-Type-Options: nosniff\nReferrer-Policy: strict-origin-when-cross-origin"},
  http: {title:'Wrong transport',transport:'http',raw:"HTTP/1.1 200 OK\nContent-Type: text/html\nContent-Security-Policy: default-src 'self'; frame-ancestors 'none'\nStrict-Transport-Security: max-age=31536000\nX-Content-Type-Options: nosniff\nReferrer-Policy: no-referrer"}
});
export function parseHeaders(raw) {
  if (typeof raw !== 'string' || raw.length > MAX_INPUT) throw new Error('Enter a synthetic header block of at most 12,000 characters.');
  const values = new Map(), issues = [];
  let ignored = 0;
  raw.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    if (/^HTTP\/\d(?:\.\d)?\s+\d{3}(?:\s|$)/i.test(line) && i===0) return;
    const m = /^([!#$%&'*+.^_`|~0-9A-Za-z-]+):[ \t]*(.*)$/.exec(line);
    if (!m || /[\x00-\x08\x0b-\x1f\x7f]/.test(m[2])) { issues.push(i+1); return; }
    const key = m[1].toLowerCase();
    if (!KNOWN.has(key)) { ignored++; return; } // Never retain unknown header values.
    const entry = values.get(key) || [];
    entry.push(m[2].trim()); values.set(key,entry);
  });
  return {values, issues, ignored};
}
const result=(id,title,status,why,lesson)=>({id,title,status,why,lesson});
const only=(list, allowed)=>list.length===1 && allowed.includes(list[0].toLowerCase());
function cspDirectives(text){
  const map = new Map(); let ambiguous=false;
  for(const d of text.split(';')){
    const [name,...tokens]=d.trim().split(/\s+/);
    if(!name) continue;
    const tag=name.toLowerCase();
    if(map.has(tag))ambiguous=true;
    else map.set(tag,tokens);
  }
  return {map,ambiguous};
}
const descriptions={
  script:'Content Security Policy restricts browser resource loading. A production CSP needs application-specific testing.',
  transport:'HSTS directs browsers to use HTTPS on later connections. It is ignored on insecure HTTP responses.',
  mime:'nosniff asks browsers to respect declared media types. The server must also send correct Content-Type values.',
  referrer:'Referrer-Policy limits what browsing information is sent to other destinations; choose a policy for the app.',
  frame:'frame-ancestors controls embedding. X-Frame-Options can provide a narrower legacy fallback; default-src is not a framing rule.'
};
export function review(raw, transport='https'){
  if (!['http','https'].includes(transport)) throw new Error('Choose a simulated HTTP or HTTPS response.');
  const p=parseHeaders(raw), v=p.values, checks=[];
  const get=k=>v.get(k)||[];
  const csp=get('content-security-policy'), report=get('content-security-policy-report-only');
  const policy=csp.length===1?cspDirectives(csp[0]):null;
  let s='missing', why='No enforced Content-Security-Policy found.';
  if(!csp.length && report.length){s='review';why='Report-only is useful for testing, but does not enforce the policy.'}
  if(csp.length){
    if(csp.length!==1 || policy.ambiguous){s='review';why='Multiple policies or repeated directives need a full policy review.'}
    else {
      const scripts=policy.map.get('script-src')||policy.map.get('default-src')||[];
      if(only(scripts,["'self'","'none'"]) && !policy.map.has('script-src-elem') && !policy.map.has('script-src-attr')){s='seen';why='A simple same-origin or blocked script-source baseline is present. Not a full CSP audit.';}
      else {s='review';why='The script-source policy is absent or outside this lab’s simple baseline. Review the complete policy.';}
    }
  }
  checks.push(result('script','Script source policy',s,why,descriptions.script));
  const sts=get('strict-transport-security');
  s='missing';why='No Strict-Transport-Security header found.';
  if(sts.length){
    if(transport==='http'){s='review';why='HSTS is ignored in the simulated insecure HTTP response.';}
    else if(sts.length!==1){s='review';why='Repeated HSTS fields require review.';}
    else {
      const ages=sts[0].split(';').map(x=>x.trim()).filter(x=>/^max-age\s*=/i.test(x));
      const match=ages.length===1?/^max-age\s*=\s*(\d+)$/i.exec(ages[0]):null;
      if(match && BigInt(match[1])>0n){s='seen';why='A positive max-age is specified in the simulated HTTPS response.';}
      else{s='review';why='Missing, invalid, repeated, or zero max-age; no positive duration confirmed.';}
    }
  }
  checks.push(result('transport','HTTPS continuity',s,why,descriptions.transport));
  const mime=get('x-content-type-options');
  s=mime.length===0?'missing':mime.length===1 && mime[0].toLowerCase()==='nosniff'?'seen':'review';
  checks.push(result('mime','Media type handling',s,s==='seen'?'nosniff is declared.':s==='missing'?'No X-Content-Type-Options field.':'Expected one nosniff value; review the declaration.',descriptions.mime));
  const refs=get('referrer-policy');
  const privacy=['no-referrer','same-origin','strict-origin','strict-origin-when-cross-origin'];
  s=!refs.length?'missing':refs.length===1&&privacy.includes(refs[0].toLowerCase())?'seen':'review';
  checks.push(result('referrer','Referrer privacy',s,s==='seen'?'A privacy-conscious example policy is declared.':s==='missing'?'No explicit Referrer-Policy field; browser defaults may apply.':'Policy is outside the lab’s recognized examples.',descriptions.referrer));
  s='missing';why='No explicit framing restriction found.';
  const frames=get('x-frame-options');
  if(csp.length>1||policy?.ambiguous){s='review';why='Multiple/ambiguous CSP rules require full framing-policy review.'}
  else if(policy?.map.has('frame-ancestors')){
    const tokens=policy.map.get('frame-ancestors');
    s=only(tokens,["'none'","'self'"])?'seen':'review';
    why=s==='seen'?'An enforced frame-ancestors baseline is declared.':'Review the allowed embedding origins.';
  }else if(frames.length){
    s=frames.length===1&&['deny','sameorigin'].includes(frames[0].toLowerCase())?'seen':'review';
    why=s==='seen'?'A recognized X-Frame-Options fallback is declared.':'Review the X-Frame-Options value or duplicates.';
  }
  checks.push(result('frame','Page embedding',s,why,descriptions.frame));
  const counts={seen:0,review:0,missing:0};
  checks.forEach(c=>counts[c.status]++);
  return {checks,counts,issues:p.issues,ignored:p.ignored};
}
