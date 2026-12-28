const icon=d=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
// Draws the glowing circuit background
(()=>{const r=n=>Math.floor(Math.random()*n);let out='';
for(let i=0;i<22;i++){const left=i%2===0,color=['#0066FF','#FF1744','#00E5FF','#0066FF'][i%4];
 let x=left?0:1440,y=r(900);const dir=left?1:-1,a=80+r(220),b=(r(2)?1:-1)*(30+r(90)),c=60+r(200);
 const d=`M${x} ${y}h${dir*a}l${dir*Math.abs(b)} ${b}h${dir*c}`;x+=dir*(a+Math.abs(b)+c);y+=b;
 out+=`<g color="${color}" stroke="currentColor"><path d="${d}"/><circle cx="${x}" cy="${y}" r="4"/>${i<14?`<path class="pulse" pathLength="100" style="animation-delay:-${r(70)/10}s" d="${d}"/>`:''}</g>`}
for(let i=0;i<50;i++)out+=`<circle color="#00E5FF" cx="${r(1440)}" cy="${r(900)}" r="1.2"/>`;
document.body.insertAdjacentHTML('afterbegin',`<svg class="circuit" aria-hidden="true" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">${out}</svg>`)})();

// Show / Hide button under every password box
document.querySelectorAll('input[type=password]').forEach(input=>{
 const b=document.createElement('button');b.type='button';b.className='btn ghost';b.textContent='Show password';
 b.onclick=()=>{const show=input.type==='password';input.type=show?'text':'password';b.textContent=show?'Hide password':'Show password'};
 input.after(b);
 input.form?.addEventListener('reset',()=>{input.type='password';b.textContent='Show password'});
});

// Moving credit strip
const half='<span>Design and Developed by Raymart Dela Cruz Ladiao</span><b></b>'.repeat(20);
document.body.insertAdjacentHTML('beforeend',`<div class="credit noprint" role="img" aria-label="Design and Developed by Raymart Dela Cruz Ladiao"><div aria-hidden="true">${half}${half}</div></div>`);

// Dark / light mode button
(()=>{const root=document.documentElement,b=document.createElement('button');b.type='button';b.className='btn theme-toggle noprint';
const set=mode=>{root.dataset.theme=mode;b.innerHTML=mode==='light'?icon('M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z')+'Dark mode':icon('M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2')+'Light mode'};
let saved;try{saved=localStorage.getItem('theme')}catch{}
set(saved==='light'?'light':'dark');
b.onclick=()=>{set(root.dataset.theme==='light'?'dark':'light');try{localStorage.setItem('theme',root.dataset.theme)}catch{}};
document.body.append(b)})();

// Line icons in place of text symbols
(()=>{const qr='M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM21 14v7h-7',icons={scanner:'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 12h10',events:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',dashboard:'M4 20V10M10 20V4M16 20v-7M22 20H2',participants:'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM4 21c1-8 15-8 16 0',accounts:'M12 3l8 3v6c0 5-4 8-8 9c-4-1-8-4-8-9V6z',activity:'M2 12h4l3-8 5 16 3-8h5'};
document.querySelectorAll('.nav').forEach(n=>{n.firstChild.remove();n.insertAdjacentHTML('afterbegin',icon(icons[n.dataset.view]))});
document.querySelectorAll('.qr-art,#result .result-symbol').forEach(e=>e.innerHTML=icon(qr))})();

// Show each scan result as a popup
(()=>{const box=document.querySelector('#view-scanner #result');if(!box)return;
 document.body.append(box);box.textContent='';box.setAttribute('role','alert');let timer;
 const close=()=>box.classList.remove('show');box.onclick=close;
 new MutationObserver(()=>{if(!box.firstElementChild)return;box.classList.add('show');clearTimeout(timer);timer=setTimeout(close,3500)}).observe(box,{childList:true})})();
