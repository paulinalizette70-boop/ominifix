'use strict';
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { initDatabase } = require('./app/db');
const { diagnose } = require('./app/engine');
const { analyzePhoto } = require('./app/vision');

const ROOT = __dirname;
const DATA_DIR = process.env.OMNIFIX_DATA_DIR || path.join(ROOT, 'data');
const dbFile = () => path.join(DATA_DIR, 'omnifix.sqlite');
const STATIC = new Map([['/', 'index.html'], ['/index.html','index.html'], ['/styles.css','styles.css'], ['/app.js','app.js']]);
const MIME = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8'};
const MAX_JSON = 3 * 1024 * 1024;
const MAX_PHOTO = 2 * 1024 * 1024;
const SESSION_MS = 12 * 60 * 60 * 1000;

function pbkdf2(password, salt) { return crypto.pbkdf2Sync(password, salt, 210000, 32, 'sha256').toString('hex'); }
function makeHash(password) { const salt=crypto.randomBytes(16).toString('hex'); return `${salt}:${pbkdf2(password, salt)}`; }
function checkHash(password, stored) { const [salt,digest] = stored.split(':'); if (!salt||!digest) return false; const a=Buffer.from(pbkdf2(password,salt),'hex'); const b=Buffer.from(digest,'hex'); return a.length===b.length && crypto.timingSafeEqual(a,b); }
function sessionHash(token) {return crypto.createHash('sha256').update(token).digest('hex');}
function cookies(raw='') {return Object.fromEntries(raw.split(';').map(x=>x.trim().split('=').map(decodeURIComponent)).filter(x=>x.length===2));}
function securityHeaders(res){
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  res.setHeader('Cache-Control','no-store');
}
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));}
function error(res,status,msg){send(res,status,{error:msg});}
function getBody(req){return new Promise((resolve,reject)=>{
  let chunks=[],length=0,stopped=false;
  req.on('data',chunk=>{length+=chunk.length;if(stopped)return;if(length>MAX_JSON){stopped=true;reject(Object.assign(new Error('La solicitud supera el límite permitido.'),{status:413}));return;}chunks.push(chunk);});
  req.on('end',()=>{if(stopped)return;try{const parsed=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!parsed || typeof parsed!=='object' || Array.isArray(parsed))throw new Error('Formato incorrecto');resolve(parsed);}catch{reject(Object.assign(new Error('Se esperaba un objeto JSON válido.'),{status:400}));}});
  req.on('error',reject);
});}
function viewUser(user){return user?{id:user.id,name:user.name,email:user.email,role:user.role}:null;}
function photoSignature(buffer,mime){
  if(mime==='image/png') return buffer.length>8 && buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if(mime==='image/jpeg') return buffer.length>4 && buffer[0]===255 && buffer[1]===216 && buffer[buffer.length-2]===255 && buffer[buffer.length-1]===217;
  if(mime==='image/webp') return buffer.length>12 && buffer.toString('ascii',0,4)==='RIFF' && buffer.toString('ascii',8,12)==='WEBP';
  return false;
}
function appFactory(options={}) {
  const dataDir=options.dataDir||DATA_DIR;
  const db=initDatabase(path.join(dataDir,'omnifix.sqlite'));
  const attempts=new Map();
  const visionAttempts=new Map();
  const visionFn=options.visionFn || analyzePhoto;
  const demoMode=options.demoMode===true || (options.demoMode!==false && process.env.OMNIFIX_DEMO==='1');
  if(demoMode && !db.prepare('SELECT id FROM users WHERE email=?').get('demo@omnifix.local')){
    db.prepare('INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)').run('Cuenta de demostración','demo@omnifix.local',makeHash(crypto.randomBytes(40).toString('hex')),'user');
  }
  function auth(req){const t=cookies(req.headers.cookie).omx_session;if(!t||t.length!==64)return null;
    return db.prepare('SELECT u.id,u.name,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').get(sessionHash(t),Date.now())||null;
  }
  function setSession(res,user){const token=crypto.randomBytes(32).toString('hex');db.prepare('INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)').run(sessionHash(token),user.id,Date.now()+SESSION_MS);
    res.setHeader('Set-Cookie',`omx_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_MS/1000}${process.env.NODE_ENV==='production'?'; Secure':''}`);
  }
  const server=http.createServer(async (req,res)=>{
    securityHeaders(res);
    let u; try{u=new URL(req.url,'http://localhost');}catch{return error(res,400,'Ruta incorrecta.');}
    const pathname=u.pathname;
    try{
      if(req.method==='GET' && STATIC.has(pathname)){
        const file=path.join(ROOT,'public',STATIC.get(pathname));
        res.writeHead(200,{'Content-Type':MIME[path.extname(file)]});return fs.createReadStream(file).pipe(res);
      }
      if(req.method==='GET' && pathname==='/api/vision/status') return send(res,200,{enabled:Boolean(process.env.OPENAI_API_KEY || options.visionFn),provider:'OpenAI',remoteProcessing:true,localStorage:'La fotografía no se guarda automáticamente.'});
      if(req.method==='POST' && pathname==='/api/vision/analyze'){
        if(!process.env.OPENAI_API_KEY && !options.visionFn) return error(res,503,'El análisis visual necesita configurar OPENAI_API_KEY en el servidor.');
        const ip=req.socket.remoteAddress||'unknown';let used=visionAttempts.get(ip);
        if(!used || Date.now()-used.start>15*60*1000){used={start:Date.now(),count:0};visionAttempts.set(ip,used);}
        if(used.count>=6)return error(res,429,'Límite temporal de análisis visual alcanzado.');
        const payload=await getBody(req);
        const device=db.prepare('SELECT id,name,type FROM devices WHERE id=?').get(payload.deviceId);
        if(!device)return error(res,400,'Selecciona un dispositivo válido.');
        const symptoms=db.prepare('SELECT id,label FROM symptoms ORDER BY id').all();
        used.count++;
        const result=await visionFn({image:payload.image,device,symptoms});
        return send(res,200,{analysis:result});
      }
      if(req.method==='GET' && pathname==='/api/health') return send(res,200,{status:'ok',storage:'sqlite',diagnostics:'rules'});
      if(req.method==='GET' && pathname==='/api/devices') return send(res,200,{devices:db.prepare('SELECT * FROM devices ORDER BY id').all()});
      if(req.method==='GET' && pathname==='/api/symptoms') return send(res,200,{symptoms:db.prepare('SELECT id,label,group_name AS groupName FROM symptoms ORDER BY group_name,id').all()});
      if(req.method==='GET' && pathname==='/api/guides') return send(res,200,{guides:db.prepare('SELECT id,title,level,intro FROM guides ORDER BY id').all()});
      const guideMatch=pathname.match(/^\/api\/guides\/(\d+)$/);
      if(req.method==='GET' && guideMatch){const g=db.prepare('SELECT * FROM guides WHERE id=?').get(Number(guideMatch[1]));
        if(!g)return error(res,404,'Guía no encontrada.');return send(res,200,{guide:{id:g.id,title:g.title,level:g.level,intro:g.intro,steps:JSON.parse(g.steps_json),warnings:JSON.parse(g.warnings_json)}});
      }
      if(req.method==='GET' && pathname==='/api/auth/me')return send(res,200,{user:viewUser(auth(req)),demoMode});
      if(req.method==='POST' && pathname==='/api/auth/register'){
        const p=await getBody(req), name=String(p.name||'').trim(),email=String(p.email||'').trim().toLowerCase(),pw=String(p.password||'');
        if(name.length<2||name.length>80||!/^\S+@\S+\.\S+$/.test(email)||email.length>160||pw.length<10||pw.length>100)return error(res,400,'Usa un nombre válido, correo y contraseña de al menos 10 caracteres.');
        if(db.prepare('SELECT id FROM users WHERE email=?').get(email))return error(res,409,'Este correo ya está registrado.');
        const id=Number(db.prepare('INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)').run(name,email,makeHash(pw),'user').lastInsertRowid);
        const user=db.prepare('SELECT id,name,email,role FROM users WHERE id=?').get(id);setSession(res,user);return send(res,201,{user:viewUser(user)});
      }
      if(req.method==='POST' && pathname==='/api/auth/login'){
        const ip=req.socket.remoteAddress||'unknown', count=attempts.get(ip)||{count:0,since:Date.now()};
        if(Date.now()-count.since>60_000){count.count=0;count.since=Date.now();}
        if(count.count>=10)return error(res,429,'Demasiados intentos. Intenta de nuevo después.');
        const p=await getBody(req),email=String(p.email||'').trim().toLowerCase(),pw=String(p.password||'');
        const user=db.prepare('SELECT * FROM users WHERE email=?').get(email);
        if(!user||!checkHash(pw,user.password_hash)){count.count+=1;attempts.set(ip,count);return error(res,401,'Correo o contraseña incorrectos.');}
        attempts.delete(ip);setSession(res,user);return send(res,200,{user:viewUser(user)});
      }
      if(req.method==='POST' && pathname==='/api/auth/demo'){
        if(!demoMode)return error(res,404,'El modo de demostración está deshabilitado.');
        const user=db.prepare('SELECT id,name,email,role FROM users WHERE email=?').get('demo@omnifix.local');setSession(res,user);return send(res,200,{user:viewUser(user)});
      }
      if(req.method==='POST' && pathname==='/api/auth/logout'){
        const t=cookies(req.headers.cookie).omx_session;if(t)db.prepare('DELETE FROM sessions WHERE token_hash=?').run(sessionHash(t));
        res.setHeader('Set-Cookie','omx_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');return send(res,200,{ok:true});
      }
      if(req.method==='POST' && pathname==='/api/diagnose'){
        const p=await getBody(req);
        const result=diagnose(db,{deviceId:p.deviceId,symptomIds:p.symptomIds,safetyFlags:p.safetyFlags||[]});
        if(result.error)return error(res,400,result.error);
        if(p.save){const user=auth(req);if(!user)return error(res,401,'Inicia sesión para guardar el diagnóstico.');
          const notes=String(p.notes||'').trim();if(notes.length>1000)return error(res,400,'Las notas deben tener menos de 1000 caracteres.');
          const id=crypto.randomUUID();db.prepare('INSERT INTO cases (id,user_id,device_id,symptoms_json,notes,result_json,created_at) VALUES (?,?,?,?,?,?,?)').run(id,user.id,p.deviceId,JSON.stringify(p.symptomIds),notes,JSON.stringify(result),Date.now());result.caseId=id;
        }
        return send(res,200,{diagnosis:result});
      }
      if(req.method==='GET' && pathname==='/api/cases'){
        const user=auth(req);if(!user)return error(res,401,'Inicia sesión para ver tus casos.');
        const rows=db.prepare('SELECT c.id,c.notes,c.status,c.result_json,d.name AS device_name,(SELECT COUNT(*) FROM evidence e WHERE e.case_id=c.id) AS photos FROM cases c JOIN devices d ON d.id=c.device_id WHERE c.user_id=? ORDER BY c.created_at DESC LIMIT 100').all(user.id);
        return send(res,200,{cases:rows.map(x=>({id:x.id,notes:x.notes,status:x.status,deviceName:x.device_name,photos:x.photos,diagnosis:JSON.parse(x.result_json)}))});
      }
      const caseMatch=pathname.match(/^\/api\/cases\/([a-f0-9-]{36})$/);
      if(caseMatch && req.method==='PATCH'){
        const user=auth(req);if(!user)return error(res,401,'Debes iniciar sesión.');
        const c=db.prepare('SELECT id FROM cases WHERE id=? AND user_id=?').get(caseMatch[1],user.id);if(!c)return error(res,404,'Caso no encontrado.');
        const body=await getBody(req);if(!['abierto','resuelto','sin_resolver'].includes(body.status))return error(res,400,'Estado incorrecto.');
        db.prepare('UPDATE cases SET status=? WHERE id=?').run(body.status,c.id);return send(res,200,{ok:true});
      }
      const photoMatch=pathname.match(/^\/api\/cases\/([a-f0-9-]{36})\/evidence$/);
      if(photoMatch && req.method==='POST'){
        const user=auth(req);if(!user)return error(res,401,'Inicia sesión para subir evidencia.');
        const c=db.prepare('SELECT id FROM cases WHERE id=? AND user_id=?').get(photoMatch[1],user.id);if(!c)return error(res,404,'Caso no encontrado.');
        const oldCount=db.prepare('SELECT COUNT(*) AS n FROM evidence WHERE case_id=?').get(c.id).n;
        if(oldCount>=3)return error(res,400,'Máximo tres fotografías por caso.');
        const b=await getBody(req);if(typeof b.image!=='string'||!/^data:image\/(png|jpeg|webp);base64,/.test(b.image))return error(res,400,'Selecciona una imagen JPG, PNG o WebP.');
        const [header,encoded]=b.image.split(',',2);
        if(!encoded||encoded.length>Math.ceil(MAX_PHOTO*4/3)+10)return error(res,413,'La imagen supera los 2 MB permitidos.');
        const mime=header.slice(5,-7),buffer=Buffer.from(encoded,'base64');
        if(buffer.length>MAX_PHOTO || !photoSignature(buffer,mime))return error(res,400,'La imagen no tiene un formato válido.');
        const id=crypto.randomUUID(),ext={'image/png':'.png','image/jpeg':'.jpg','image/webp':'.webp'}[mime],filename=id+ext;
        const dir=path.join(dataDir,'evidence');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,filename),buffer,{flag:'wx'});
        db.prepare('INSERT INTO evidence (id,case_id,file_name,mime,storage_name,size) VALUES (?,?,?,?,?,?)').run(id,c.id,String(b.fileName||'evidencia').slice(0,100),mime,filename,buffer.length);
        return send(res,201,{ok:true,evidenceId:id});
      }
      const listEvidence=pathname.match(/^\/api\/cases\/([a-f0-9-]{36})\/evidence$/);
      if(listEvidence && req.method==='GET'){
        const user=auth(req);if(!user)return error(res,401,'Inicia sesión.');
        const c=db.prepare('SELECT id FROM cases WHERE id=? AND user_id=?').get(listEvidence[1],user.id);if(!c)return error(res,404,'Caso no encontrado.');
        return send(res,200,{evidence:db.prepare('SELECT id,file_name AS fileName,mime,size FROM evidence WHERE case_id=?').all(c.id)});
      }
      const getEvidence=pathname.match(/^\/api\/cases\/([a-f0-9-]{36})\/evidence\/([a-f0-9-]{36})$/);
      if(getEvidence && req.method==='GET'){
        const user=auth(req);if(!user)return error(res,401,'Inicia sesión.');
        const e=db.prepare('SELECT e.* FROM evidence e JOIN cases c ON c.id=e.case_id WHERE e.id=? AND c.id=? AND c.user_id=?').get(getEvidence[2],getEvidence[1],user.id);
        if(!e)return error(res,404,'Imagen no encontrada.');
        res.writeHead(200,{'Content-Type':e.mime,'Content-Disposition':'inline','X-Content-Type-Options':'nosniff'});
        return fs.createReadStream(path.join(dataDir,'evidence',e.storage_name)).pipe(res);
      }
      return error(res,404,'Ruta no encontrada.');
    }catch(e){if(res.headersSent)return;return error(res,e.status||500,e.status?e.message:'No fue posible procesar la solicitud.');}
  });
  return {server,db,close:()=>new Promise(resolve=>server.close(()=>{db.close();resolve();}))};
}
if(require.main===module){
  const app=appFactory();const port=Number(process.env.PORT||3000);app.server.listen(port,()=>console.log(`Omnifix disponible en http://localhost:${port}`));
}
module.exports={appFactory};
