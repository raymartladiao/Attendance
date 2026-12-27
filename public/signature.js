// Required signature: the QR code stays hidden until the participant signs.
(()=>{
const account=$('#account'),card=$('.qr-card');
card.insertAdjacentHTML('afterend',`<section class="panel" id="signBox"><h2>My signature</h2><p class="muted" id="signNote"></p><canvas id="signPad" width="600" height="210" style="width:100%;background:#fff;border-radius:12px;touch-action:none"></canvas><div class="camera-controls"><button type="button" class="btn primary" id="signSave">Save signature</button><button type="button" class="btn ghost" id="signClear">Clear</button><button type="button" class="btn ghost" id="signFull">Full screen</button></div></section>`);
const c=$('#signPad'),g=c.getContext('2d'),note=$('#signNote');g.lineWidth=4;g.lineCap=g.lineJoin='round';g.strokeStyle='#071426';
let drawing=false,drawn=false,signed=false;
const at=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height]};
c.onpointerdown=e=>{drawing=true;c.setPointerCapture(e.pointerId);g.beginPath();g.moveTo(...at(e))};
c.onpointermove=e=>{if(drawing){g.lineTo(...at(e));g.stroke();drawn=true}};
c.onpointerup=c.onpointercancel=()=>drawing=false;
// Full screen is a page overlay, so it also works on iPhone. The box moves to <body> so the glass card does not clip it.
document.head.insertAdjacentHTML('beforeend','<style>#signBox.full{position:fixed;inset:0;z-index:2147483647;margin:0;border-radius:0;background:#071426;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;overflow:auto;padding:16px}#signBox.full h2,#signBox.full p{color:#fff;margin:0}#signBox.full #signPad{width:min(100%,calc(65vh * 600 / 210))!important}</style>');
const box=$('#signBox'),home=document.createComment('signature');
const full=on=>{if(on===box.classList.contains('full'))return;if(on){box.before(home);document.body.append(box)}else home.replaceWith(box);box.classList.toggle('full',on);document.body.style.overflow=on?'hidden':'';$('#signFull').textContent=on?'Exit full screen':'Full screen'};
$('#signFull').onclick=()=>full(!box.classList.contains('full'));
addEventListener('keydown',e=>{if(e.key==='Escape')full(false)});
const clear=()=>{g.clearRect(0,0,c.width,c.height);drawn=false};
const lock=()=>{for(const el of card.children)el.style.display=signed?'':'none';card.style.display=signed?'':'none';note.textContent=signed?'Signature saved. You can draw again to replace it.':'Required: sign below to get your QR code.'};
$('#signClear').onclick=clear;
$('#signSave').onclick=async()=>{if(!drawn){note.textContent='Please draw your signature first.';return}try{await api('participant/signature','POST',{signature:c.toDataURL('image/png')});signed=true;lock();full(false)}catch(e){note.textContent=e.message}};
const load=async()=>{if(account.hidden){full(false);return}clear();signed=false;lock();try{const {signature}=await api('participant/signature');if(signature){const i=new Image();i.onload=()=>g.drawImage(i,0,0);i.src=signature;signed=true;lock()}}catch(e){note.textContent=e.message}};
new MutationObserver(load).observe(account,{attributes:true,attributeFilter:['hidden']});load();
})();
