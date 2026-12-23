// Draws the glowing circuit background
(()=>{const r=n=>Math.floor(Math.random()*n);let out='';
for(let i=0;i<22;i++){const left=i%2===0,color=['#0066FF','#FF1744','#00E5FF','#0066FF'][i%4];
 let x=left?0:1440,y=r(900);const dir=left?1:-1,a=80+r(220),b=(r(2)?1:-1)*(30+r(90)),c=60+r(200);
 const d=`M${x} ${y}h${dir*a}l${dir*Math.abs(b)} ${b}h${dir*c}`;x+=dir*(a+Math.abs(b)+c);y+=b;
 out+=`<g color="${color}" stroke="currentColor"><path d="${d}"/><circle cx="${x}" cy="${y}" r="4"/>${i<14?`<path class="pulse" pathLength="100" style="animation-delay:-${r(70)/10}s" d="${d}"/>`:''}</g>`}
for(let i=0;i<50;i++)out+=`<circle color="#00E5FF" cx="${r(1440)}" cy="${r(900)}" r="1.2"/>`;
document.body.insertAdjacentHTML('afterbegin',`<svg class="circuit" aria-hidden="true" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">${out}</svg>`)})();
