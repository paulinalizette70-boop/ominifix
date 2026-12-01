'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {appFactory}=require('../server');

let base,app,folder,ownerCookie,otherCookie,caseId;
async function call(route,{method='GET',body,cookie}={}){
 const r=await fetch(base+route,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined,redirect:'manual'});
 return {status:r.status,headers:r.headers,data:r.headers.get('content-type')?.startsWith('application/json')?await r.json():null};
}

test('Omnifix - flujo de aceptación integral',async t=>{
 folder=fs.mkdtempSync(path.join(os.tmpdir(),'omnifix-test-'));app=appFactory({dataDir:folder,demoMode:false});
 await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
 base=`http://127.0.0.1:${app.server.address().port}`;
 try{
 await t.test('API responde con salud y motor de reglas',async()=>{const r=await call('/api/health');assert.equal(r.status,200);assert.equal(r.data.diagnostics,'rules');});
 await t.test('Catálogo conserva cuatro dispositivos',async()=>{const r=await call('/api/devices');assert.equal(r.data.devices.length,4);assert.equal(r.data.devices[0].type,'drone');});
 await t.test('Síntomas y guías disponibles',async()=>{const a=await call('/api/symptoms'),b=await call('/api/guides');assert.equal(a.data.symptoms.length,15);assert.equal(b.data.guides.length,6);});
 await t.test('Existen seis guías con pasos y advertencias',async()=>{for(let i=1;i<=6;i++){const r=await call(`/api/guides/${i}`);assert.equal(r.status,200);assert.ok(r.data.guide.steps.length>=3);assert.ok(r.data.guide.warnings.length>0);}});
 await t.test('Diagnóstico por reglas y causalidad',async()=>{const r=await call('/api/diagnose',{method:'POST',body:{deviceId:1,symptomIds:[1,2,3],save:false}});assert.equal(r.status,200);assert.equal(r.data.diagnosis.results[0].title,'Alimentación insuficiente');assert.ok(r.data.diagnosis.results[0].explanation.includes('No responde'));});
 await t.test('La configuración de robot usa fallas de movilidad',async()=>{const r=await call('/api/diagnose',{method:'POST',body:{deviceId:3,symptomIds:[9,10]}});assert.equal(r.status,200);assert.equal(r.data.diagnosis.results[0].title,'Rueda bloqueada o desgastada');});
 await t.test('Detención por riesgos físicos',async()=>{const r=await call('/api/diagnose',{method:'POST',body:{deviceId:1,symptomIds:[1],safetyFlags:['bateria_danada']}});assert.equal(r.data.diagnosis.blocked,true);assert.equal(r.data.diagnosis.results,undefined);});
 await t.test('Entradas inválidas no se procesan',async()=>{const cases=[{deviceId:999,symptomIds:[1]},{deviceId:1,symptomIds:[]},{deviceId:1,symptomIds:[1,1]},{deviceId:1,symptomIds:[999]},{deviceId:1,symptomIds:[1],safetyFlags:['ignorar_seguridad']}];for(const body of cases){const r=await call('/api/diagnose',{method:'POST',body});assert.equal(r.status,400);}});
 await t.test('No permite guardar diagnósticos de invitados',async()=>{const r=await call('/api/diagnose',{method:'POST',body:{deviceId:1,symptomIds:[1],save:true}});assert.equal(r.status,401);});
 await t.test('Registro seguro y cookie HttpOnly',async()=>{const r=await call('/api/auth/register',{method:'POST',body:{name:'Persona prueba',email:'personaprueba@ejemplo.local',password:'ContrasenaSegura123!'}});assert.equal(r.status,201);const cookie=r.headers.get('set-cookie');assert.match(cookie,/HttpOnly/);assert.match(cookie,/SameSite=Lax/);ownerCookie=cookie.split(';')[0];assert.ok(ownerCookie);});
 await t.test('No permite correo duplicado ni contraseña corta',async()=>{const duplicate=await call('/api/auth/register',{method:'POST',body:{name:'Otro',email:'personaprueba@ejemplo.local',password:'ContrasenaSegura123!'}});const short=await call('/api/auth/register',{method:'POST',body:{name:'Otro',email:'diferente@ejemplo.local',password:'corta'}});assert.equal(duplicate.status,409);assert.equal(short.status,400);});
 await t.test('Guarda y recupera diagnóstico del propietario',async()=>{const r=await call('/api/diagnose',{method:'POST',cookie:ownerCookie,body:{deviceId:2,symptomIds:[6],notes:'Pérdida de enlace observada',save:true}});assert.equal(r.status,200);caseId=r.data.diagnosis.caseId;assert.ok(caseId);const list=await call('/api/cases',{cookie:ownerCookie});assert.equal(list.data.cases.length,1);assert.equal(list.data.cases[0].notes,'Pérdida de enlace observada');});
 await t.test('Modifica estado del caso',async()=>{const r=await call(`/api/cases/${caseId}`,{method:'PATCH',cookie:ownerCookie,body:{status:'resuelto'}});assert.equal(r.status,200);const list=await call('/api/cases',{cookie:ownerCookie});assert.equal(list.data.cases[0].status,'resuelto');});
 await t.test('Adjunta imagen y valida firma real',async()=>{
   const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/w8AAwMCAJ+XhJ4AAAAASUVORK5CYII=','base64');
   const r=await call(`/api/cases/${caseId}/evidence`,{method:'POST',cookie:ownerCookie,body:{image:'data:image/png;base64,'+png.toString('base64'),fileName:'evidencia.png'}});assert.equal(r.status,201);
   const list=await call(`/api/cases/${caseId}/evidence`,{cookie:ownerCookie});assert.equal(list.data.evidence.length,1);
   const invalid=await call(`/api/cases/${caseId}/evidence`,{method:'POST',cookie:ownerCookie,body:{image:'data:image/png;base64,'+Buffer.from('falsa').toString('base64')}});assert.equal(invalid.status,400);
 });
 await t.test('Los casos son privados entre usuarios',async()=>{
   const reg=await call('/api/auth/register',{method:'POST',body:{name:'Otra persona',email:'segundo@ejemplo.local',password:'ContrasenaSegura234!'}});otherCookie=reg.headers.get('set-cookie').split(';')[0];
   const list=await call('/api/cases',{cookie:otherCookie});assert.equal(list.data.cases.length,0);
   const change=await call(`/api/cases/${caseId}`,{method:'PATCH',cookie:otherCookie,body:{status:'abierto'}});assert.equal(change.status,404);
   const photos=await call(`/api/cases/${caseId}/evidence`,{cookie:otherCookie});assert.equal(photos.status,404);
 });
 await t.test('Sesión invalidada al salir',async()=>{const r=await call('/api/auth/logout',{method:'POST',cookie:ownerCookie,body:{}});assert.equal(r.status,200);const list=await call('/api/cases',{cookie:ownerCookie});assert.equal(list.status,401);});
 await t.test('Inicio de sesión con contraseña verificada',async()=>{const wrong=await call('/api/auth/login',{method:'POST',body:{email:'personaprueba@ejemplo.local',password:'Equivocada000!'}});assert.equal(wrong.status,401);const good=await call('/api/auth/login',{method:'POST',body:{email:'personaprueba@ejemplo.local',password:'ContrasenaSegura123!'}});assert.equal(good.status,200);});
 await t.test('No expone archivos de la base de datos',async()=>{const r=await call('/data/omnifix.sqlite');assert.equal(r.status,404);});
 await t.test('Demo cerrada por defecto y CSP disponible',async()=>{const r=await call('/api/auth/demo',{method:'POST',body:{}});assert.equal(r.status,404);const home=await call('/');assert.equal(home.status,200);assert.match(home.headers.get('content-security-policy'),/default-src/);});
 }finally{await app.close();fs.rmSync(folder,{recursive:true,force:true});}
});
