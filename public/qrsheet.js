// Admin: all participant QR codes, 16 per short bond paper (8.5 x 11 in)
(()=>{const view=document.querySelector('#view-participants');if(!view)return;
view.insertAdjacentHTML('afterbegin','<section class="panel noprint"><h2>All QR codes</h2><p class="muted">16 per page, short bond paper (8.5 × 11 in).</p><div class="camera-controls">'+[['pdf','PDF'],['doc','Word'],['png','Image']].map(([k,n])=>`<button type="button" class="btn primary" data-sheet="${k}">${n}</button>`).join('')+'</div></section>');
const save=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)};
async function draw(people){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=1275;c.height=1650;g.fillStyle='#fff';g.fillRect(0,0,1275,1650);g.textAlign='center';
 for(let i=0;i<people.length;i++){const p=people[i],x=(i%4)*318.75,y=Math.floor(i/4)*412.5,img=new Image();img.src=p.qr;await img.decode();
  g.strokeStyle='#ccc';g.strokeRect(x,y,318.75,412.5);g.drawImage(img,x+24,y+25,270,270);g.fillStyle='#000';g.font='bold 22px Arial';g.fillText(p.name,x+159,y+330,295);g.font='20px Arial';g.fillText(p.uid,x+159,y+365,295)}
 return c}
async function docx(pages){const zip=new JSZip(),ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships/';
 zip.file('[Content_Types].xml',`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`);
 zip.file('_rels/.rels',`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${rel}officeDocument" Target="word/document.xml"/></Relationships>`);
 let links='',body='';const size='cx="7223760" cy="9348395"';
 pages.forEach((data,i)=>{const n=i+1;zip.file(`word/media/p${n}.png`,data.split(',')[1],{base64:true});links+=`<Relationship Id="rId${n}" Type="${rel}image" Target="media/p${n}.png"/>`;
  body+=`<w:p><w:pPr>${i?'<w:pageBreakBefore/>':''}<w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline><wp:extent ${size}/><wp:docPr id="${n}" name="p${n}"/><a:graphic><a:graphicData uri="${ns}drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="p${n}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${size}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`});
 zip.file('word/_rels/document.xml.rels',`<Relationships xmlns="${ns}package/2006/relationships">${links}</Relationships>`);
 zip.file('word/document.xml',`<w:document xmlns:w="${ns}wordprocessingml/2006/main" xmlns:r="${ns}officeDocument/2006/relationships" xmlns:wp="${ns}drawingml/2006/wordprocessingDrawing" xmlns:a="${ns}drawingml/2006/main" xmlns:pic="${ns}drawingml/2006/picture"><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="360" w:right="360" w:bottom="360" w:left="360" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`);
 return zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
view.addEventListener('click',async e=>{const b=e.target.closest('[data-sheet]');if(!b)return;const kind=b.dataset.sheet,label=b.textContent;b.disabled=true;b.textContent='Preparing…';
 try{const res=await fetch('/api/qr-sheet'),people=await res.json();if(!res.ok)throw Error(people.error);if(!people.length)throw Error('No participants yet.');
  if((kind==='pdf'&&!window.jspdf)||(kind==='doc'&&!window.JSZip))throw Error('Download tool did not load. Refresh and try again.');
  const pdf=kind==='pdf'&&new jspdf.jsPDF({format:'letter'}),pages=[];
  for(let i=0;i*16<people.length;i++){const c=await draw(people.slice(i*16,i*16+16));
   if(pdf){if(i)pdf.addPage();pdf.addImage(c.toDataURL('image/png'),'PNG',0,0,215.9,279.4,undefined,'FAST')}
   else if(kind==='doc')pages.push(c.toDataURL('image/png'));
   else save(await new Promise(done=>c.toBlob(done,'image/png')),`qr-codes-page-${i+1}.png`)}
  if(pdf)pdf.save('qr-codes.pdf');else if(kind==='doc')save(await docx(pages),'qr-codes.docx')
 }catch(x){alert(x.message)}finally{b.disabled=false;b.textContent=label}})})();
