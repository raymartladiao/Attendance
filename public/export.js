// PDF, Word and image exports. They reuse the CSV data, so the dashboard filters still apply.
(()=>{
const csv=document.querySelector('#csv');if(!csv)return;
csv.hidden=true;csv.style.display='none';
csv.insertAdjacentHTML('afterend',['pdf','docx','png'].map(k=>`<button type="button" class="btn secondary" data-export="${k}">${{pdf:'PDF',docx:'Word',png:'Image'}[k]}</button>`).join(''));
const lib=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('Could not load the export tool. Check your internet.'))};document.head.append(s)});
const parse=t=>{const rows=[[]];let v='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c!=='"')v+=c;else if(t[i+1]==='"'){v+='"';i++}else q=false}else if(c==='"')q=true;else if(c===','){rows.at(-1).push(v);v=''}else if(c==='\n'){rows.at(-1).push(v);v='';rows.push([])}else if(c!=='\r'&&c!=='\ufeff')v+=c}if(v||rows.at(-1).length)rows.at(-1).push(v);return rows.filter(r=>r.length).map(r=>r.map(x=>x.replace(/^'(?=[=+\-@])/,'')))};
const save=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const isSig=v=>String(v).startsWith('data:image/');
const picture=src=>new Promise(done=>{const i=new Image();i.onload=()=>done(i);i.onerror=()=>done(null);i.src=src});
const make={
  async pdf({title,subtitle,head,rows,file}){
    await lib('https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js');
    await lib('https://cdn.jsdelivr.net/npm/jspdf-autotable@5.0.7/dist/jspdf.plugin.autotable.min.js');
    const d=new jspdf.jsPDF({orientation:'landscape'});d.text(title,14,15);d.setFontSize(10);d.text(subtitle,14,21);
    d.autoTable({head:[head],body:rows.map(r=>r.map(v=>isSig(v)?'':v)),startY:26,styles:{minCellHeight:16,valign:'middle'},columnStyles:{1:{cellWidth:45}},
      didDrawCell:c=>{const v=c.section==='body'&&rows[c.row.index][c.column.index];if(v&&isSig(v))d.addImage(v,'PNG',c.cell.x+2,c.cell.y+1,40,14)}});
    d.save(file+'.pdf')},
  async docx({title,subtitle,head,rows,file}){
    await lib('https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js');
    const x=window.docx,bytes=u=>Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0));
    const cell=(v,bold)=>new x.TableCell({children:[new x.Paragraph({children:[isSig(v)?new x.ImageRun({data:bytes(v),transformation:{width:120,height:42}}):new x.TextRun({text:String(v),bold,size:18})]})]});
    const table=new x.Table({width:{size:100,type:x.WidthType.PERCENTAGE},rows:[head,...rows].map((r,i)=>new x.TableRow({tableHeader:!i,children:r.map(v=>cell(v,!i))}))});
    const d=new x.Document({sections:[{properties:{page:{size:{orientation:x.PageOrientation.LANDSCAPE}}},children:[new x.Paragraph({text:title,heading:x.HeadingLevel.HEADING_1}),new x.Paragraph(subtitle),table]}]});
    save(await x.Packer.toBlob(d),file+'.docx')},
  async png({title,subtitle,head,rows,file}){
    const all=[head,...rows],pics=await Promise.all(all.map(r=>Promise.all(r.map(v=>isSig(v)?picture(v):null))));
    const c=document.createElement('canvas'),g=c.getContext('2d'),font=b=>g.font=(b?'bold ':'')+'22px sans-serif';
    font(true);const w=head.map((_,i)=>Math.max(...all.map(r=>isSig(r[i])?180:g.measureText(r[i]).width),i===1?180:0)+36);
    c.width=Math.ceil(w.reduce((a,b)=>a+b,60));c.height=160+all.length*70;
    g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#071426';g.font='bold 34px sans-serif';g.fillText(title,30,56);font();g.fillText(subtitle,30,96);
    all.forEach((r,n)=>{const y=120+n*70;g.fillStyle=n?'#cbd5e1':'#dbeafe';g.fillRect(30,n?y+69:y,c.width-60,n?1:70);g.fillStyle='#071426';font(!n);let x=30;r.forEach((v,i)=>{if(pics[n][i])g.drawImage(pics[n][i],x+18,y+4,180,62);else if(!isSig(v))g.fillText(v,x+18,y+43);x+=w[i]})});
    c.toBlob(b=>save(b,file+'.png'))}
};
window.reportExport=(kind,title,subtitle,head,rows,file)=>make[kind]({title,subtitle,head,rows,file});
document.querySelectorAll('[data-export]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const res=await fetch(csv.getAttribute('href'));if(!res.ok)throw new Error('Could not get the records. Sign in again.');const [head,...body]=parse(await res.text()),sig=await api('signatures'),at=n=>head.indexOf(n);
const cols=['Name','Signature','Status','Date','Time','Event','Scanner'];
const rows=body.map(r=>cols.map(n=>n==='Signature'?(r[at('Status')]==='Present'&&sig[r[at('ID')]])||'':r[at(n)]||''));
await reportExport(b.dataset.export,'Attendance Report','',cols.map(n=>n==='Scanner'?'Checked by':n),rows,'attendance-report')}catch(e){alert(e.message)}b.disabled=false});
})();
