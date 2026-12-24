// Extra features. Uses $, api and esc from the page's own script.
(()=>{
const add=(el,where,html)=>el.insertAdjacentHTML(where,html);
if($('#eventPick')){
  add($('.camera-controls'),'afterend',`<div id="headcount"><p id="countText" class="muted">No event selected</p><progress id="countBar" value="0" max="1" style="width:100%"></progress></div>
  <form id="manual" class="form-row"><input name="uid" list="absentList" placeholder="Manual check-in: name or ID" required autocomplete="off"><datalist id="absentList"></datalist><button class="btn secondary">Check in</button></form><p id="manualMessage" class="muted small" aria-live="polite"></p>
  <button id="sound" type="button" class="text-btn"></button>`);
  async function refresh(){
    const id=$('#eventPick').value;
    if($('#portal').hidden||$('#view-scanner').hidden)return;
    if(!id){$('#countText').textContent='No event selected';$('#countBar').value=0;$('#absentList').innerHTML='';return}
    try{const r=await api('events/'+id+'/report');if($('#eventPick').value!==id)return;
      const here=r.present.length,total=here+r.absent.length;
      $('#countText').textContent=`${here} of ${total} checked in · ${r.absent.length} remaining`;
      $('#countBar').max=total||1;$('#countBar').value=here;
      const html=r.absent.map(p=>`<option value="${esc(p.uid)}">${esc(p.name)}</option>`).join('');
      if($('#absentList').dataset.o!==html){$('#absentList').dataset.o=html;$('#absentList').innerHTML=html}
    }catch(e){console.error(e)}
  }
  $('#manual').onsubmit=async e=>{e.preventDefault();const f=e.target;try{const d=await api('scan/manual','POST',{uid:f.uid.value,event:$('#eventPick').value});f.reset();$('#manualMessage').textContent=d.message;await loadScanner();await refresh()}catch(x){$('#manualMessage').textContent=x.message}};
  let muted=localStorage.getItem('muted')==='1',audio;
  const label=()=>$('#sound').textContent=muted?'🔇 Sound off':'🔊 Sound on';label();
  $('#sound').onclick=()=>{muted=!muted;localStorage.setItem('muted',muted?'1':'0');label()};
  const beep=hz=>{if(muted||!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=hz;g.gain.value=.15;o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.18)};
  // Browsers only allow audio after a tap.
  addEventListener('click',()=>{audio??=new AudioContext();audio.resume()});
  new MutationObserver(()=>{const s=$('#result .result-symbol');if(s){beep(s.classList.contains('success')?880:220);refresh()}}).observe($('#result'),{childList:true});
  $('#eventPick').addEventListener('change',refresh);
  setInterval(refresh,7000);setTimeout(refresh,1500);
}
if($('#account')){
  add($('.qr-card'),'beforeend',`<details><summary>Change password</summary><form id="changePass"><label>Current password<input name="current" type="password" required autocomplete="current-password"></label><label>New password<input name="password" type="password" required minlength="8" autocomplete="new-password"></label><button class="btn secondary full">Save password</button><p id="passMessage" class="muted small" aria-live="polite"></p></form></details>`);
  $('#changePass').onsubmit=async e=>{e.preventDefault();const f=e.target;try{await api('participant/password','POST',Object.fromEntries(new FormData(f)));f.reset();$('#passMessage').textContent='Password updated.'}catch(x){$('#passMessage').textContent=x.message}};
}
})();
