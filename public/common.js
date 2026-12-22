const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
async function api(url,method='GET',body){const r=await fetch('/api/'+url,{method,headers:{'Content-Type':'application/json'},body:body&&JSON.stringify(body)});
 const d=await r.json();if(!r.ok)throw Object.assign(Error(d.error),{status:r.status});return d}
const table=(head,rows)=>rows.length?`<table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`:'<p><small>Nothing here yet.</small></p>';
