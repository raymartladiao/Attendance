const express=require('express'),crypto=require('crypto'),QR=require('qrcode'),{createClient}=require('@supabase/supabase-js');
const fs=require('fs'),path=require('path');
const pages={'/admin':fs.readFileSync(path.join(__dirname,'views/admin.html'),'utf8'),'/scan':fs.readFileSync(path.join(__dirname,'views/scan.html'),'utf8')};
const sb=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
const t=name=>sb.from('qa_'+name);
const ok=async query=>{const r=await query;if(r.error)throw r.error;return r.data};
const count=async query=>{const r=await query;if(r.error)throw r.error;return r.count};
// Supabase returns at most 1000 rows per request by default, so page through
const all=async make=>{const out=[];for(let i=0;;i+=1000){const d=await ok(make().range(i,i+999));out.push(...d);if(d.length<1000)return out}};
const now=()=>{const [date,time]=new Date().toLocaleString('sv-SE',{timeZone:'Asia/Manila'}).split(' ');return{date,time}};
const log=(actor,action)=>{const n=now();return ok(t('logs').insert({at:n.date+' '+n.time,actor,action}))};
const rnd=()=>crypto.randomBytes(24).toString('hex');
const scrypt=(p,salt=rnd())=>salt+':'+crypto.scryptSync(p,salt,32).toString('hex');

const app=express();app.use(express.json({limit:'500kb'}));app.set('trust proxy',1);
app.use(express.static(path.join(__dirname,'public')));
app.get('/',(r,s)=>s.type('html').send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>QR Attend</title><link rel="stylesheet" href="/style.css"><main><section class="card"><small>QR ATTEND</small><h1>Attendance System</h1><p>Choose where you want to go.</p><p><a class="btn primary" href="/admin">Admin Dashboard</a></p><p><a class="btn" href="/scan">Attendance Scanner</a></p></section></main>`));
app.get(['/admin','/scan'],(r,s)=>s.type('html').send(pages[r.path.replace(/\/$/,'')]));
const seed=async()=>{if(process.env.ADMIN_PASSWORD)await ok(t('admins').upsert({username:'admin',hash:scrypt(process.env.ADMIN_PASSWORD)},{onConflict:'username'}))};
let ready;app.use('/api',async(r,s,next)=>{await(ready??=seed().catch(e=>{ready=null;throw e}));next()});
const cookie=(r,k)=>(r.headers.cookie||'').match(new RegExp(k+'=([a-f0-9]+)'))?.[1];
const setCookie=(s,k,v)=>s.cookie(k,v,{httpOnly:true,sameSite:'strict',secure:!!process.env.VERCEL||process.env.NODE_ENV==='production',maxAge:v?2592e6:0});
const guard=(k,table)=>async(r,s,next)=>{const v=cookie(r,k);r.user=v&&(await ok(t(table).select().eq('token',v)))[0];
 if(!r.user||r.user.active===false)return s.status(401).json({error:'Please sign in'});next()};
const admin=guard('admin','admins'),scanner=guard('scanner','scanners');
const tries={};
const limit=(r,s,next)=>{const x=tries[r.ip]??={n:0,at:Date.now()};if(Date.now()-x.at>6e5){x.n=0;x.at=Date.now()}
 ++x.n>30?s.status(429).json({error:'Too many attempts. Wait 10 minutes.'}):next()};

app.post('/api/admin/login',limit,async(r,s)=>{const a=(await ok(t('admins').select().eq('username',String(r.body.username))))[0];
 if(!a||scrypt(String(r.body.password),a.hash.split(':')[0])!==a.hash)return s.status(401).json({error:'Wrong username or password'});
 const token=rnd();await ok(t('admins').update({token}).eq('id',a.id));setCookie(s,'admin',token);await log(a.username,'Signed in');s.json({})});
app.post('/api/admin/logout',admin,async(r,s)=>{await ok(t('admins').update({token:null}).eq('id',r.user.id));setCookie(s,'admin','');s.json({})});
const records=async r=>{const find=String(r.query.q||'').toLowerCase();
 const rows=await all(()=>{let x=t('attendance').select('id,date,time,status,scanner,qa_persons(uid,name)').order('id',{ascending:false});
  if(r.query.from)x=x.gte('date',r.query.from);if(r.query.to)x=x.lte('date',r.query.to);return x});
 return rows.map(a=>({id:a.id,uid:a.qa_persons.uid,name:a.qa_persons.name,date:a.date,time:a.time,status:a.status,scanner:a.scanner})).filter(a=>(a.name+' '+a.uid).toLowerCase().includes(find))};
app.get('/api/admin/data',admin,async(r,s)=>{const head={count:'exact',head:true};
 const [total,present,every,rec,persons,scanners,logs]=await Promise.all([
  count(t('persons').select('*',head).eq('active',true)),
  count(t('attendance').select('id,qa_persons!inner(active)',head).eq('date',now().date).eq('qa_persons.active',true)),
  count(t('attendance').select('*',head)),records(r),
  all(()=>t('persons').select('id,uid,name').eq('active',true).order('name').order('id')),
  ok(t('scanners').select('id,name,active').order('name')),
  ok(t('logs').select('at,actor,action').order('id',{ascending:false}).limit(50))]);
 s.json({stats:{'Registered persons':total,'Present today':present,'Absent today':total-present,'Total attendance':every},records:rec,persons,scanners,logs})});
app.get('/api/admin/export.csv',admin,async(r,s)=>{const cell=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
 s.attachment('attendance.csv').send([['ID','Name','Date','Time','Status','Scanner'],...(await records(r)).map(({id,...x})=>Object.values(x))].map(x=>x.map(cell).join(',')).join('\r\n'))});
app.post('/api/admin/persons',admin,async(r,s)=>{const name=String(r.body.name||'').trim(),photo=String(r.body.photo||'');
 if(!name)return s.status(400).json({error:'Enter a name'});
 const p=await ok(t('persons').insert({name,photo:photo.startsWith('data:image/jpeg;base64,')?photo:''}).select('id').single());
 await ok(t('qr_codes').insert({person_id:p.id,code:'QRA:'+rnd()}));await log('admin','Registered '+name);s.json({})});
app.patch('/api/admin/persons/:id',admin,async(r,s)=>{const name=String(r.body.name||'').trim();if(name)await ok(t('persons').update({name}).eq('id',r.params.id));await log('admin','Renamed person '+r.params.id);s.json({})});
app.delete('/api/admin/persons/:id',admin,async(r,s)=>{await ok(t('persons').update({active:false}).eq('id',r.params.id));await log('admin','Removed person '+r.params.id);s.json({})});
app.get('/api/admin/persons/:id/qr',admin,async(r,s)=>{const c=(await ok(t('qr_codes').select('code').eq('person_id',r.params.id)))[0];if(!c)return s.sendStatus(404);s.type('png').send(await QR.toBuffer(c.code,{width:600,margin:2}))});
app.delete('/api/admin/attendance/:id',admin,async(r,s)=>{await ok(t('attendance').delete().eq('id',r.params.id));await log('admin','Deleted attendance '+r.params.id);s.json({})});
app.post('/api/admin/scanners',admin,async(r,s)=>{const name=String(r.body.name||'').trim();if(name){const {error}=await t('scanners').insert({name});if(error&&error.code!=='23505')throw error}await log('admin','Authorized '+name);s.json({})});
app.post('/api/admin/scanners/:id/:action',admin,async(r,s)=>{const {id,action}=r.params,u=(await ok(t('scanners').select().eq('id',id)))[0];
 if(u&&['reset','toggle'].includes(action))await ok(t('scanners').update({token:null,active:action==='toggle'?!u.active:u.active}).eq('id',id));await log('admin',action+' scanner '+id);s.json({})});

app.post('/api/scan/login',limit,async(r,s)=>{const name=String(r.body.name||'').trim().slice(0,80);
 const u=(await ok(t('scanners').select().eq('active',true))).find(x=>x.name.toLowerCase()===name.toLowerCase());
 if(!u||u.token){await log(name,'Scanner sign-in refused');return s.status(403).json({error:u?'Already signed in on another device. Ask the admin to reset it.':'This name is not authorized. Ask the admin.'})}
 const token=rnd();await ok(t('scanners').update({token}).eq('id',u.id));setCookie(s,'scanner',token);await log(u.name,'Scanner signed in');s.json({})});
app.post('/api/scan/logout',scanner,async(r,s)=>{await ok(t('scanners').update({token:null}).eq('id',r.user.id));setCookie(s,'scanner','');await log(r.user.name,'Signed out');s.json({})});
app.get('/api/scan/me',scanner,async(r,s)=>{const rows=await ok(t('attendance').select('id,date,time,status,qa_persons(name)').order('id',{ascending:false}).limit(10));
 s.json({name:r.user.name,recent:rows.map(({qa_persons,...a})=>({...a,name:qa_persons.name}))})});
app.post('/api/scan',scanner,async(r,s)=>{const c=(await ok(t('qr_codes').select('qa_persons(id,uid,name,photo,active)').eq('code',String(r.body.code||''))))[0],p=c?.qa_persons;
 if(!p?.active){await log(r.user.name,'Invalid QR code');return s.json({result:'INVALID QR CODE'})}
 const n=now(),{error}=await t('attendance').insert({person_id:p.id,...n,status:'Present',scanner:r.user.name});
 if(error&&error.code!=='23505')throw error;
 const a=await ok(t('attendance').select('date,time,status').eq('person_id',p.id).eq('date',n.date).single());
 await log(r.user.name,(error?'Duplicate scan: ':'Recorded ')+p.name);
 s.json({result:error?'ALREADY CHECKED IN':'ATTENDANCE SUCCESSFULLY RECORDED!',ok:!error,person:{name:p.name,uid:p.uid,photo:p.photo,...a}})});
app.use((e,r,s,next)=>{console.error(e);s.status(500).json({error:'Server error. Try again.'})});

module.exports=app;
if(require.main===module)app.listen(process.env.PORT||3000,()=>console.log('QR Attend running'));
