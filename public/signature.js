// Required signature: the QR code stays hidden until the participant signs.
(()=>{
const account=$('#account'),card=$('.qr-card');
card.insertAdjacentHTML('afterend',`<section class="panel" id="signBox"><h2>My signature</h2><p class="muted" id="signNote"></p><canvas id="signPad" width="600" height="210" style="width:100%;background:#fff;border-radius:12px;touch-action:none"></canvas><div class="camera-controls"><button type="button" class="btn primary" id="signSave">Save signature</button><button type="button" class="btn ghost" id="signClear">Clear</button><button type="button" class="btn ghost" id="signFull">Full screen</button></div></section>`);
const c=$('#signPad'),g=c.getContext('2d'),note=$('#signNote');g.lineWidth=4;g.lineCap=g.lineJoin='round';g.strokeStyle='#071426';
let drawing=false,drawn=false,signed=false;
const at=e=>{const b=c.getBoundingClientRect();if(c.closest('#signBox').classList.contains('full')&&sideways.matches)return[(e.clientY-b.top)*c.width/b.height,(b.right-e.clientX)*c.height/b.width];return[(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height]};
c.onpointerdown=e=>{drawing=true;c.setPointerCapture(e.pointerId);g.beginPath();g.moveTo(...at(e))};
c.onpointermove=e=>{if(drawing){g.lineTo(...at(e));g.stroke();drawn=true}};
c.onpointerup=c.onpointercancel=()=>drawing=false;
// Full screen is a page overlay, so it also works on iPhone. The box moves to <body> so the glass card does not clip it.
document.head.insertAdjacentHTML('beforeend',`<style>
#signBox.full{position:fixed;inset:0;z-index:2147483647;margin:0;max-width:none;width:100%;height:100%;height:100dvh;box-sizing:border-box;border-radius:0;background:#071426!important;display:flex;flex-direction:column;align-items:center;gap:8px;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom))}
#signBox.full h2,#signBox.full p{color:#fff!important;-webkit-text-fill-color:#fff;margin:0;text-align:center}
#signBox.full #signPad{flex:1;min-height:0;width:100%!important}
#signBox.full .camera-controls{flex-wrap:wrap;justify-content:center;margin:0}
#signBox.full .btn.ghost{color:#fff!important;-webkit-text-fill-color:#fff;background:#1e293b!important;border:1px solid #94a3b8!important;opacity:1!important}
@media (orientation:portrait) and (pointer:coarse){#signBox.full{inset:auto;top:0;left:100%;width:100vh;width:100dvh;height:100vw;height:100dvw;transform-origin:0 0;transform:rotate(90deg);padding:12px 48px}}
</style>`);
const sideways=matchMedia('(orientation:portrait) and (pointer:coarse)');
// The drawing is trimmed to its ink and centered, so it keeps its shape on any canvas size.
const trimmed=()=>{const {width:w,height:h}=c,d=g.getImageData(0,0,w,h).data;let l=w,t=h,r=-1,b=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}if(r<0)return null;const out=document.createElement('canvas');out.width=r-l+1;out.height=b-t+1;out.getContext('2d').drawImage(c,l,t,out.width,out.height,0,0,out.width,out.height);return out};
const place=(ink,target)=>{if(!ink)return;const k=Math.min((target.width-20)/ink.width,(target.height-20)/ink.height),w=ink.width*k,h=ink.height*k;target.getContext('2d').drawImage(ink,(target.width-w)/2,(target.height-h)/2,w,h)};
const pen=()=>{g.lineWidth=4;g.lineCap=g.lineJoin='round';g.strokeStyle='#071426'};
const resize=(w,h)=>{const ink=trimmed();c.width=w;c.height=h;pen();place(ink,c)};
const box=$('#signBox'),home=document.createComment('signature');
const full=on=>{if(on===box.classList.contains('full'))return;if(on){box.before(home);document.body.append(box)}else home.replaceWith(box);box.classList.toggle('full',on);document.body.style.overflow=on?'hidden':'';$('#signFull').textContent=on?'Exit full screen':'Full screen';
// Also hide the browser bars where the device allows it.
if(on)document.documentElement.requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
on?resize(c.clientWidth,c.clientHeight):resize(600,210)};
addEventListener('resize',()=>{if(box.classList.contains('full')&&!drawing&&(c.width!==c.clientWidth||c.height!==c.clientHeight))resize(c.clientWidth,c.clientHeight)});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)full(false)});
$('#signFull').onclick=()=>full(!box.classList.contains('full'));
addEventListener('keydown',e=>{if(e.key==='Escape')full(false)});
const clear=()=>{g.clearRect(0,0,c.width,c.height);drawn=false};
const lock=()=>{for(const el of card.children)el.style.display=signed?'':'none';card.style.display=signed?'':'none';note.textContent=signed?'Signature saved. You can draw again to replace it.':'Required: sign below to get your QR code.'};
const report=()=>{const out=document.createElement('canvas');out.width=600;out.height=210;place(trimmed(),out);return out.toDataURL('image/png')};
$('#signClear').onclick=clear;
$('#signSave').onclick=async()=>{if(!drawn){note.textContent='Please draw your signature first.';return}try{await api('participant/signature','POST',{signature:report()});signed=true;lock();full(false)}catch(e){note.textContent=e.message}};
const load=async()=>{if(account.hidden){full(false);return}clear();signed=false;lock();try{const {signature}=await api('participant/signature');if(signature){const i=new Image();i.onload=()=>g.drawImage(i,0,0);i.src=signature;signed=true;lock()}}catch(e){note.textContent=e.message}};
new MutationObserver(load).observe(account,{attributes:true,attributeFilter:['hidden']});load();
})();
